import { AdminAuthProvider } from '@/components/admin/AdminAuthContext'
import { getAdminSession } from '@/lib/auth'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession()
  const initialAdmin = session
    ? { name: session.name, email: session.email, type: 'admin' as const }
    : null

  return <AdminAuthProvider initialAdmin={initialAdmin}>{children}</AdminAuthProvider>
}
