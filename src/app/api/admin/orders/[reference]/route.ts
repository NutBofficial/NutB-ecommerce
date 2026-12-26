import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi } from '@/lib/auth/guards'
import {
  addOrderShipment,
  findOrderByReference,
  updateOrderStatusByAdmin,
  type OrderRow,
} from '@/repositories/order.repository'
import { sendTransactionalEmail } from '@/lib/brevo/client'
import { writeAuditLog } from '@/repositories/admin.repository'

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ reference: string }> }
) {
  const guard = await requireAdminApi('orders.manage')
  if (guard.error) return guard.error
  const { reference } = await context.params
  const data = await findOrderByReference(reference)
  if (!data) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  return NextResponse.json(data)
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ reference: string }> }
) {
  const guard = await requireAdminApi('orders.manage')
  if (guard.error) return guard.error
  const { reference } = await context.params
  const data = await findOrderByReference(reference)
  if (!data) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

  const body = (await req.json()) as {
    orderStatus?: OrderRow['order_status']
    paymentStatus?: OrderRow['payment_status']
    note?: string
    shipment?: {
      carrier: string
      trackingNumber: string
      trackingUrl?: string
    }
  }

  if (body.shipment?.carrier && body.shipment?.trackingNumber) {
    await addOrderShipment({
      orderId: data.order.id,
      carrier: body.shipment.carrier,
      trackingNumber: body.shipment.trackingNumber,
      trackingUrl: body.shipment.trackingUrl,
      adminId: guard.session.sub,
    })

    await sendTransactionalEmail({
      templateKey: 'order_shipped',
      toEmail: data.order.customer_email,
      toName: data.order.customer_name,
      orderId: data.order.id,
      fallbackSubject: `Your NUTB Order ${data.order.order_reference} Has Shipped!`,
      fallbackTitle: 'Order Shipped',
      fallbackBodyHtml: `<p>Your order <strong>{{orderReference}}</strong> has shipped via {{carrier}}. Tracking Number: <strong>{{trackingNumber}}</strong></p>`,
      variables: {
        orderReference: data.order.order_reference,
        carrier: body.shipment.carrier,
        trackingNumber: body.shipment.trackingNumber,
      },
    }).catch(() => undefined)
  } else if (body.orderStatus) {
    await updateOrderStatusByAdmin({
      orderId: data.order.id,
      orderStatus: body.orderStatus,
      paymentStatus: body.paymentStatus,
      note: body.note,
      adminId: guard.session.sub,
    })

    if (body.orderStatus === 'delivered' || body.orderStatus === 'cancelled') {
      const tpl = body.orderStatus === 'delivered' ? 'order_delivered' : 'order_cancelled'
      await sendTransactionalEmail({
        templateKey: tpl,
        toEmail: data.order.customer_email,
        toName: data.order.customer_name,
        orderId: data.order.id,
        fallbackSubject: `Order ${body.orderStatus}: ${data.order.order_reference} | NUTB`,
        fallbackTitle: `Order ${body.orderStatus}`,
        fallbackBodyHtml: `<p>Your NUTB order <strong>{{orderReference}}</strong> status is now ${body.orderStatus}.</p>`,
        variables: { orderReference: data.order.order_reference },
      }).catch(() => undefined)
    }
  }

  await writeAuditLog({
    actorType: 'admin',
    actorId: guard.session.sub,
    action: 'order.update',
    entityType: 'order',
    entityId: reference,
    details: body as unknown as Record<string, unknown>,
  }).catch(() => undefined)

  return NextResponse.json({ ok: true })
}
