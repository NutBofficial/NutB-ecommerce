'use client'

import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'

interface InventoryItem {
  id: number
  product_name: string
  product_sku: string
  variant_name: string | null
  stock_quantity: number
  low_stock_threshold: number
}

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([])

  async function load() {
    const res = await fetch('/api/admin/inventory')
    const d = await res.json()
    setItems(d.items || [])
  }

  useEffect(() => {
    load()
  }, [])

  async function save(item: InventoryItem) {
    await fetch('/api/admin/inventory', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inventoryId: item.id,
        stockQuantity: Number(item.stock_quantity),
        lowStockThreshold: Number(item.low_stock_threshold),
      }),
    })
    await load()
  }

  return (
    <AdminShell title="Inventory">
      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white p-5">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink/15 text-xs uppercase text-[#514d67]">
              <th className="py-2">Product</th>
              <th className="py-2">SKU</th>
              <th className="py-2">Stock Qty</th>
              <th className="py-2">Low-Stock Alert</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {items.map((item) => {
              const isLow = item.stock_quantity <= item.low_stock_threshold
              return (
                <tr key={item.id} className={isLow ? 'bg-red-50/60' : ''}>
                  <td className="py-3 font-bold">
                    {item.product_name}
                    {item.variant_name && (
                      <div className="text-xs font-normal text-[#514d67]">{item.variant_name}</div>
                    )}
                  </td>
                  <td className="py-3 text-xs">{item.product_sku}</td>
                  <td className="py-3">
                    <input
                      type="number"
                      value={item.stock_quantity}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x) =>
                            x.id === item.id ? { ...x, stock_quantity: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-24 rounded-lg border border-ink/25 px-2 py-1"
                    />
                  </td>
                  <td className="py-3">
                    <input
                      type="number"
                      value={item.low_stock_threshold}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x) =>
                            x.id === item.id
                              ? { ...x, low_stock_threshold: Number(e.target.value) }
                              : x
                          )
                        )
                      }
                      className="w-24 rounded-lg border border-ink/25 px-2 py-1"
                    />
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => save(item)}
                      className="rounded-full bg-cobalt px-4 py-1.5 text-xs font-extrabold text-white"
                    >
                      Save
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  )
}
