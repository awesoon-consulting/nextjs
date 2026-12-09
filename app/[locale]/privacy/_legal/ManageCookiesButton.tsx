'use client'

export default function ManageCookiesButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event('open-cookie-manager'))}
      className="inline-flex min-h-11 items-center rounded-lg bg-secondary px-5 py-2.5 text-sm font-semibold text-text-inverse transition-colors hover:bg-secondary-light focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
    >
      {label}
    </button>
  )
}
