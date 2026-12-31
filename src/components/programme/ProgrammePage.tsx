import type { ReactNode } from 'react'
import Image from 'next/image'
import { headers } from 'next/headers'
import { ChevronDown, ClipboardCheck, FileText, Video } from 'lucide-react'
import { HomeFooter } from '@/components/home/HomeFooter'
import { formatINR } from '@/lib/course-price'
import { resolveStorefrontCheckoutUrl } from '@/lib/deployment-environment'
import { ROADMAP, SUPPORT_WHATSAPP_URL } from '@/lib/learning-package'
import { lessonLabel, PROGRAMME, READER_PARTS, STOREFRONT_ORIGIN, WEEK_OUTCOMES } from '@/lib/programme'
import { isValidDemoVideoUrl } from '@/lib/video-url'
import { DemoLesson } from './DemoLesson'
import { ReaderSample } from './ReaderSample'

export type ProgrammeSection = { id: string; title: string; mods: { id: string; title: string; type: string }[] }
type Product = 'bundle' | 'course' | 'reader'

const { counts } = PROGRAMME
const LESSON_ICON = { video: Video, mcq: ClipboardCheck } as const

function BuyLink({ href, children, primary = false, className = '' }: { href: string | null; children: ReactNode; primary?: boolean; className?: string }) {
  const style = `inline-flex min-h-12 items-center justify-center rounded-lg px-5 text-center font-semibold ${className} ${
    primary ? 'bg-brand-goldlight text-brand-ink hover:bg-brand-gold' : 'border border-brand/40 bg-white text-brand hover:bg-brand-ivory'
  }`
  // Preview builds never send anyone to the live checkout.
  if (!href) return <span aria-disabled="true" className={`${style} cursor-not-allowed opacity-60`}>{children}</span>
  return <a href={href} className={style}>{children}</a>
}

function Heading({ id, children, lead }: { id: string; children: ReactNode; lead?: ReactNode }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="font-display text-3xl font-semibold leading-tight text-brand-ink text-balance sm:text-4xl">{children}</h2>
      {lead && <p className="mt-3 leading-relaxed text-slate-600">{lead}</p>}
    </div>
  )
}

const WRAP = 'mx-auto w-full max-w-6xl px-4 sm:px-6'

/** The single public page for the flagship programme, shown at / and at the course address. */
export async function ProgrammePage({ demoVideoUrl, sections, embedded = false, signedIn = false }: { demoVideoUrl: string | null; sections: ProgrammeSection[]; embedded?: boolean; signedIn?: boolean }) {
  const host = (await headers()).get('host')
  const buy = (product: Product) => {
    const target = resolveStorefrontCheckoutUrl(process.env, host, product)
    return target.ok ? target.url : null
  }
  const hasDemo = isValidDemoVideoUrl(demoVideoUrl)
  const packageHref = buy('bundle')
  const price = formatINR(PROGRAMME.packagePrice)

  return (
    <div className={`bg-brand-ivory ${embedded ? '-my-1 mx-[calc(50%-50vw)] sm:-my-8' : ''}`}>
      <section aria-labelledby="programme-title" className="bg-brand-ink text-white">
        <div className={`${WRAP} grid items-center gap-8 py-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14`}>
          <div>
            <p className="text-sm font-semibold text-brand-goldlight">{PROGRAMME.name}</p>
            <h1 id="programme-title" className="font-display mt-3 text-4xl font-semibold leading-[1.1] text-balance sm:text-5xl">Learn the Arabic people speak in the Gulf</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-emerald-50/90">
              An 8-week Spoken Emirati Arabic course taught in Malayalam, and a Reader with {counts.stories} Gulf Arabic stories to practise with. One programme, one year of access.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <BuyLink href={packageHref} primary>Get the programme for {price}</BuyLink>
              <a href="#try" className="inline-flex min-h-12 items-center justify-center rounded-lg px-5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Try a free lesson</a>
            </div>
            <p className="mt-3 text-sm text-emerald-50/75">One payment for both. No automatic renewal.</p>
          </div>
          <div className="flex items-center gap-5 rounded-2xl bg-white/5 p-5 ring-1 ring-brand-gold/30 sm:gap-7 sm:p-7">
            <Image src="/programme/khaliji-front-cover-800.webp" alt="Cover of Khaliji Arabic Through Stories" width={800} height={1200} priority sizes="(min-width: 640px) 190px, 120px" className="h-auto w-28 shrink-0 rounded-md shadow-2xl sm:w-44" />
            <dl className="grid gap-3 sm:gap-4">
              {[[counts.videos, 'video lessons'], [`${counts.quizzes} + ${counts.assignments}`, 'quizzes and assignments'], [counts.stories, 'Gulf Arabic stories'], [counts.clips, 'audio clips (AI voices)']].map(([n, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-emerald-50/80">{label}</dt>
                  <dd className="font-display text-2xl font-semibold text-brand-goldlight sm:text-3xl">{n}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="try" aria-labelledby="try-title" className="scroll-mt-16 py-12 sm:py-20">
        <div className={WRAP}>
          <Heading id="try-title" lead={`${hasDemo ? 'Watch the first lesson and read' : 'Read'} the first story here. You do not need an account.`}>Try it before you decide</Heading>
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
            {hasDemo && <div className="lg:sticky lg:top-20">
              <h3 className="mb-3 font-semibold text-brand-ink">From the Course</h3>
              <DemoLesson videoUrl={demoVideoUrl} />
            </div>}
            <div className="min-w-0">
              <h3 className="mb-3 font-semibold text-brand-ink">From the Reader</h3>
              <ReaderSample />
            </div>
          </div>
        </div>
      </section>

      <section id="curriculum" aria-labelledby="curriculum-title" className="scroll-mt-16 border-y border-brand-gold/25 bg-white py-12 sm:py-20">
        <div className={WRAP}>
          <Heading id="curriculum-title" lead={`${counts.activities} learning activities: ${counts.videos} video lessons, ${counts.quizzes} quizzes and ${counts.assignments} assignments. Study at your own pace for one year.`}>Eight weeks, one situation at a time</Heading>
          <div className="mt-8 divide-y divide-brand-gold/25 border-y border-brand-gold/25">
            {sections.map((section, i) => {
              const week = ROADMAP[i]
              return (
                <details key={section.id} open={i === 0} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center gap-4 py-3 [&::-webkit-details-marker]:hidden">
                    <span className="w-16 shrink-0 text-sm font-semibold text-[#8a6a2c]">Week {i + 1}</span>
                    <span className="min-w-0 flex-1 font-semibold text-brand-ink">{week?.topic ?? section.title}</span>
                    <ChevronDown aria-hidden className="size-5 shrink-0 text-brand transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="pb-5 sm:pl-20">
                    {WEEK_OUTCOMES[i] && <p className="text-slate-700">{WEEK_OUTCOMES[i]}</p>}
                    <ul className="mt-3 space-y-2 text-sm text-slate-700">
                      {section.mods.map((mod) => {
                        const Icon = LESSON_ICON[mod.type as keyof typeof LESSON_ICON] ?? FileText
                        return <li key={mod.id} className="flex items-center gap-2.5"><Icon aria-hidden className="size-4 shrink-0 text-brand" />{lessonLabel(mod.type, mod.title)}</li>
                      })}
                    </ul>
                    {week?.story && <p className="mt-3 text-sm text-slate-600">Practise in the Reader: story {week.story.lesson}, “{week.story.title}”</p>}
                  </div>
                </details>
              )
            })}
          </div>

          <h3 className="font-display mt-12 text-2xl font-semibold text-brand-ink">The Reader: Khaliji Arabic Through Stories</h3>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">{counts.stories} stories in five parts. Every story has audio, key words in English and a comparison with Fusha. The stories are in Arabic script and are not fully translated, so start with the Course if you cannot read Arabic yet.</p>
          <div className="mt-6 divide-y divide-brand-gold/25 border-y border-brand-gold/25">
            {READER_PARTS.map((part) => (
              <details key={part.lessons} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-4 py-3 [&::-webkit-details-marker]:hidden">
                  <span className="w-16 shrink-0 text-sm font-semibold text-[#8a6a2c]">{part.lessons}</span>
                  <span className="min-w-0 flex-1 font-semibold text-brand-ink">{part.title}</span>
                  <ChevronDown aria-hidden className="size-5 shrink-0 text-brand transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-sm text-slate-700 sm:pl-20">Includes {part.stories.map((s) => `“${s}”`).join(', ')}.</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="who-title" className="py-12 sm:py-20">
        <div className={WRAP}>
          <Heading id="who-title">Who should enrol</Heading>
          <dl className="mt-8 grid gap-8 md:grid-cols-3">
            {[
              ['Working in the Gulf, or planning to', 'You want the Arabic used in shops, taxis, offices and homes in the UAE.'],
              ['Starting from zero', 'The Course is explained in Malayalam, so you do not need any Arabic to begin.'],
              ['Already reading Arabic', 'You know Fusha and want to understand and use everyday Gulf speech.'],
            ].map(([title, text]) => (
              <div key={title} className="border-t-2 border-brand-gold pt-4">
                <dt className="font-semibold text-brand-ink">{title}</dt>
                <dd className="mt-2 leading-relaxed text-slate-600">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="educator-title" className="bg-brand-navy py-12 text-white sm:py-20">
        <div className={WRAP}>
          <h2 id="educator-title" className="font-display text-3xl font-semibold sm:text-4xl">Dr. Muhammed Swalih T</h2>
          <p className="mt-2 font-semibold text-brand-goldlight">Educator and academic director</p>
          <p className="mt-4 max-w-2xl leading-relaxed text-slate-200">
            PhD, The English and Foreign Languages University (EFLU), Hyderabad. Assistant Professor, MES Kalladi College (Autonomous), Mannarkkad. Author of Khaliji Arabic Through Stories.
          </p>
        </div>
      </section>

      <section id="price" aria-labelledby="price-title" className="scroll-mt-16 py-12 sm:py-20">
        <div className={WRAP}>
          <Heading id="price-title" lead="One payment, one year of access. No automatic renewal.">Get the complete programme</Heading>
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-2xl bg-brand-ink p-6 text-white sm:p-8">
              <h3 className="text-lg font-semibold">{PROGRAMME.name}</h3>
              <p className="font-display mt-2 text-5xl font-semibold text-brand-goldlight">{price}</p>
              <p className="mt-1 text-emerald-50/80">Course and Reader, with one year of access to both</p>
              <ul className="mt-6 space-y-2 leading-relaxed">
                <li>Spoken Emirati Arabic course, taught in Malayalam</li>
                <li>{counts.videos} video lessons, {counts.quizzes} quizzes, {counts.assignments} assignments</li>
                <li>Digital Reader with {counts.stories} stories and {counts.clips} audio clips made with AI voices</li>
              </ul>
              <BuyLink href={packageHref} primary className="mt-7 w-full sm:w-auto">Get the programme for {price}</BuyLink>
              <p className="mt-3 text-sm text-emerald-50/75">You pay on our secure payment page at peregrineacademy.in.</p>
            </div>
            <div className="divide-y divide-brand-gold/30 rounded-2xl border border-brand-gold/40 bg-white px-6">
              {([
                ['Course only', PROGRAMME.coursePrice, 'The 8-week video course. Does not include the Reader.', 'course', 'Buy the Course only'],
                ['Reader only', PROGRAMME.readerPrice, 'The 40 stories with audio, for people who already read Arabic.', 'reader', 'Buy the Reader only'],
              ] as const).map(([title, amount, text, product, label]) => (
                <div key={product} className="py-6">
                  <h3 className="flex items-baseline justify-between gap-3 font-semibold text-brand-ink"><span>{title}</span><span>{formatINR(amount)}</span></h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{text} One year of access.</p>
                  <BuyLink href={buy(product)} className="mt-4 w-full text-sm">{label}</BuyLink>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="questions-title" className="border-t border-brand-gold/25 bg-white py-12 sm:py-20">
        <div className={WRAP}>
          <Heading id="questions-title">Questions</Heading>
          <div className="mt-6 max-w-3xl divide-y divide-brand-gold/25 border-y border-brand-gold/25">
            {[
              ['How do I start after paying?', 'Your access links appear after payment and are sent to your email. Sign in to the Course and the Reader with the email address you used to pay.'],
              ['I already bought the Course or the Reader. What changes?', 'Nothing. You keep the access you were sold, on the same terms.'],
              ['Is the AI tutor part of the programme?', 'No. The Reader has an optional AI conversation preview with a daily limit. It may be unavailable and is not part of what you pay for.'],
            ].map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold text-brand-ink [&::-webkit-details-marker]:hidden">{q}<ChevronDown aria-hidden className="size-5 shrink-0 text-brand transition-transform group-open:rotate-180" /></summary>
                <p className="pb-5 leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-slate-600">
            Something else? <a href={SUPPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline underline-offset-4">Message us on WhatsApp</a> or read the <a href={`${STOREFRONT_ORIGIN}/refund-cancellation-policy`} className="font-semibold text-brand underline underline-offset-4">refund policy</a>.
          </p>
        </div>
      </section>

      <HomeFooter />
      {/* Phones only: keeps the one main action in reach. Sits above the learner bar when signed in. */}
      <div className={`sticky z-20 border-t border-brand-gold/40 bg-white px-4 py-2.5 lg:hidden ${signedIn ? 'bottom-[calc(3.25rem+env(safe-area-inset-bottom,0px))]' : 'bottom-0 pb-[max(0.625rem,env(safe-area-inset-bottom))]'}`}>
        <BuyLink href={packageHref} primary className="w-full">Get the programme for {price}</BuyLink>
      </div>
    </div>
  )
}
