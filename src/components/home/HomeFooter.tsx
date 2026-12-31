import Link from 'next/link'
import Image from 'next/image'

const STORE = 'https://peregrineacademy.in'
const LEGAL = [
  ['Privacy policy', '/privacy-policy'],
  ['Terms and conditions', '/terms-and-conditions'],
  ['Refund policy', '/refund-cancellation-policy'],
  ['Contact', '/contact-us'],
] as const

export function HomeFooter() {
  return (
    <footer className="bg-brand-ink py-10 text-emerald-50/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="" width={36} height={36} className="shrink-0 rounded-full" />
          <div>
            <p className="font-semibold text-white">Peregrine Academy</p>
            <p className="text-sm">Operated by Peregrine Training &amp; Consulting</p>
          </div>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <Link href="/login" className="inline-flex min-h-11 items-center hover:text-white">Sign in</Link>
          {LEGAL.map(([label, path]) => <a key={path} href={`${STORE}${path}`} className="inline-flex min-h-11 items-center hover:text-white">{label}</a>)}
        </nav>
      </div>
      <p className="mx-auto mt-6 max-w-6xl px-4 text-sm sm:px-6">&copy; {new Date().getFullYear()} Peregrine Academy</p>
    </footer>
  )
}
