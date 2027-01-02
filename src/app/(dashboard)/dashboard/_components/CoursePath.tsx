import Link from 'next/link'
import { Check } from 'lucide-react'
import type { RoadmapStage } from '@/lib/learner-roadmap'
import { cn } from '@/lib/utils'

/** The course as a route with one stop per week. A list on phones, a horizontal line on wide screens. */
export default function CoursePath({
  courseId, stages, unit, topicFor,
}: {
  courseId: string
  stages: RoadmapStage[]
  unit: 'Week' | 'Part'
  topicFor: (stage: RoadmapStage) => string
}) {
  if (stages.length === 0) return null
  return (
    <section aria-labelledby="course-path" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="course-path" className="text-lg font-bold text-slate-900">Your {stages.length}-{unit.toLowerCase()} path</h2>
        <Link href={`/courses/${courseId}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-blue-600 hover:underline">All lessons</Link>
      </div>
      <ol className={cn('mt-2 lg:grid', stages.length <= 8 && 'lg:grid-flow-col lg:auto-cols-fr')}>
        {stages.map((s, i) => {
          const isLast = i === stages.length - 1
          const line = cn('absolute bg-slate-200', (s.state === 'done' || s.waiting) && 'bg-blue-500')
          return (
            <li key={s.id} className="relative">
              {!isLast && <span aria-hidden className={cn(line, 'left-[17px] top-11 bottom-[-0.5rem] w-0.5 lg:left-10 lg:right-0 lg:top-[26px] lg:bottom-auto lg:h-0.5 lg:w-auto')} />}
              <Link
                href={s.lessonId ? `/courses/${courseId}/modules/${s.lessonId}` : `/courses/${courseId}`}
                aria-current={s.state === 'current' ? 'step' : undefined}
                className="group flex min-h-14 items-start gap-3.5 py-2 lg:block lg:pr-3"
              >
                <span
                  className={cn(
                    'relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold tabular-nums transition-colors',
                    s.state === 'done' && 'border-blue-600 bg-blue-600 text-white',
                    s.state === 'current' && 'border-blue-700 bg-brand-goldlight text-brand-ink',
                    s.state === 'upcoming' && (s.waiting ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-300 bg-white text-slate-600 group-hover:border-blue-500'),
                  )}
                >
                  {s.state === 'done' ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden /> : s.number}
                </span>
                <span className="min-w-0 flex-1 lg:mt-2.5 lg:block">
                  <span className={cn('block text-sm leading-snug group-hover:underline', s.state === 'current' ? 'font-bold text-slate-900' : 'font-medium text-slate-700')}>
                    <span className="sr-only">{unit} {s.number}: </span>{topicFor(s)}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-600 tabular-nums">
                    {s.state === 'done' ? 'Finished' : s.waiting ? 'Being graded' : `${s.done} of ${s.total} done`}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
