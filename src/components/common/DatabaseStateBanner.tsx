import Link from 'next/link'

export function DatabaseStateBanner({
  title,
  message,
  isError = false,
}: {
  title: string
  message: string
  isError?: boolean
}) {
  return (
    <div
      className={`rounded-2xl border p-6 ${
        isError
          ? 'border-red-300 bg-red-50 text-red-950'
          : 'border-ink/15 bg-white text-ink'
      }`}
    >
      <h3 className="text-lg font-extrabold">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed opacity-85">{message}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href="/admin/login"
          className="inline-flex min-h-10 items-center rounded-full bg-ink px-4 text-xs font-extrabold text-white"
        >
          Open Admin Dashboard
        </Link>
      </div>
    </div>
  )
}
