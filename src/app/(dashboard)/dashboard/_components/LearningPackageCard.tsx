import Image from 'next/image'
import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { READER_URL } from '@/lib/learning-package'
import type { ReaderInclusion } from '@/lib/reader-entitlement'
import type { Tally } from '@/lib/learner-roadmap'

type Props = {
  courseHref: string
  progress: number
  completed: number
  total: number
  /** Every lesson is complete, including marked assignments. */
  allDone: boolean
  /** The first unfinished lesson that is already open. Null can also mean locked, being marked or not loaded. */
  next: { href: string; label: string } | null
  accessEnds: string | null
  reader: ReaderInclusion
  /** False when lesson status could not be read; the card then makes no claim about what is next. */
  statusKnown?: boolean
  tallies?: [string, Tally][]
  /** Assignments handed in and waiting for a mark. */
  inGrading?: number
  /** The Reader lesson that matches this week. */
  story?: { lesson: number; title: string } | null
}

/** The learner's programme: continue the course, continue the book. Nothing is sold here. */
export default function LearningPackageCard({ courseHref, progress, completed, total, allDone, next, accessEnds, reader, statusKnown = true, tallies = [], inGrading = 0, story = null }: Props) {
  const showReader = reader !== 'not_included'
  return (
    <section aria-labelledby="my-programme" className={`grid items-start gap-4 ${showReader ? 'lg:grid-cols-[1.5fr_1fr]' : ''}`}>
      <div className="flex flex-col rounded-2xl bg-brand-ink p-5 text-white sm:p-7">
        <h2 id="my-programme" className="text-sm font-semibold text-brand-goldlight">Spoken Emirati Arabic</h2>
        <p className="font-display mt-1 text-2xl font-semibold leading-snug sm:text-3xl">{next ? next.label : !statusKnown ? 'Your lessons are ready' : allDone ? 'You have finished every lesson' : 'No new lesson is open right now'}</p>
        <div className="mt-5">
          <Progress value={progress} aria-label="Course progress" className="h-2 bg-white/20 [&>div]:bg-brand-goldlight" />
          <p className="mt-2 text-sm text-emerald-50/85">{completed} of {total} lessons done</p>
          {tallies.length > 0 && (
            <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {tallies.map(([label, t]) => (
                <div key={label} className="flex gap-1.5"><dt className="text-emerald-50/85">{label}</dt><dd className="font-semibold tabular-nums">{t.done}/{t.total}</dd></div>
              ))}
            </dl>
          )}
          {inGrading > 0 && <p className="mt-2 text-sm text-emerald-50/85">{inGrading === 1 ? '1 assignment is' : `${inGrading} assignments are`} waiting for your instructor.</p>}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href={next?.href ?? courseHref} className="inline-flex min-h-12 items-center rounded-lg bg-brand-goldlight px-6 font-semibold text-brand-ink hover:bg-brand-gold">
            {next ? 'Continue Learning' : allDone ? 'Review the course' : 'See your lessons'}
          </Link>
          <Link href={courseHref} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">All lessons</Link>
          <Link href="/dashboard/learning-package" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Eight-week plan</Link>
        </div>
        {!showReader && (
          // The LMS cannot see a Reader bought in a separate order, so that buyer still needs a way in.
          <p className="mt-4 text-sm text-emerald-50/75">Bought the Reader separately? <a href={`${READER_URL}/dashboard`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">Open the Reader</a></p>
        )}
        {accessEnds && <p className="mt-4 text-sm text-emerald-50/75">Your course access runs until {accessEnds}.</p>}
      </div>

      {showReader && (
        <div className="flex gap-4 rounded-2xl border border-brand-gold/40 bg-white p-5">
          <Image src="/programme/khaliji-front-cover-400.webp" alt="" width={400} height={600} sizes="96px" className="h-auto w-24 shrink-0 self-start rounded" />
          <div className="flex min-w-0 flex-col">
            <h2 className="font-display text-xl font-semibold text-brand-ink">Khaliji Arabic Through Stories</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {reader === 'included'
                ? 'The Reader opens at the page where you stopped. Sign in with the email from your order.'
                : 'If your order included the Reader, sign in there with the email from your order.'}
            </p>
            {story && <p className="mt-3 text-sm leading-relaxed text-slate-700"><strong className="font-semibold">This week’s story:</strong> Lesson {story.lesson}, “{story.title}”</p>}
            <a href={`${READER_URL}/dashboard`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-lg bg-brand px-5 font-semibold text-white hover:bg-brand-ink">
              {reader === 'included' ? 'Continue Reading' : 'Open the Reader'} <ExternalLink aria-hidden className="size-4" /><span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      )}
    </section>
  )
}
