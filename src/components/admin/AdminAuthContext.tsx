'use client'

import { usePathname, useRouter } from 'next/navigation'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface AdminInfo {
  name: string
  email: string
  type?: 'admin'
}

const AdminAuthContext = createContext<{
  admin: AdminInfo | null
  loading: boolean
  clearAdmin: () => void
}>({
  admin: null,
  loading: false,
  clearAdmin: () => undefined,
})

export function AdminAuthProvider({
  children,
  initialAdmin = null,
}: {
  children: ReactNode
  initialAdmin?: AdminInfo | null
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [admin, setAdmin] = useState<AdminInfo | null>(initialAdmin)
  const isLoginPage = pathname === '/admin/login'
  const [loading, setLoading] = useState(!isLoginPage && !initialAdmin)

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false)
      return
    }
    if (admin) {
      setLoading(false)
      return
    }
    let active = true
    fetch('/api/admin/auth/me')
      .then((r) => {
        if (!r.ok) {
          router.push('/admin/login')
          return null
        }
        return r.json()
      })
      .then((d) => {
        if (active && d?.admin) setAdmin(d.admin)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [isLoginPage, admin, router])

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        clearAdmin: () => setAdmin(null),
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  return useContext(AdminAuthContext)
}
