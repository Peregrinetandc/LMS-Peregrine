import { SUPPORT_WHATSAPP_URL } from '@/lib/learning-package'

export function CtaBanner() {
  return (
    <section className="bg-navy py-14">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Not sure which one suits you?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
          Tell us whether you can read Arabic and what you need it for. We will help you choose.
        </p>
        <div className="mt-8">
          <a
            href={SUPPORT_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-700"
          >
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
