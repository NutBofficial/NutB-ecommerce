const adminCache = new Map<string, { data: unknown; updatedAt: number }>()

export function getAdminCache<T>(key: string): T | null {
  const entry = adminCache.get(key)
  return entry ? (entry.data as T) : null
}

export function setAdminCache<T>(key: string, data: T): void {
  adminCache.set(key, { data, updatedAt: Date.now() })
}

export function clearAdminCache(prefix?: string): void {
  if (!prefix) {
    adminCache.clear()
    return
  }
  for (const key of adminCache.keys()) {
    if (key.startsWith(prefix)) {
      adminCache.delete(key)
    }
  }
}

