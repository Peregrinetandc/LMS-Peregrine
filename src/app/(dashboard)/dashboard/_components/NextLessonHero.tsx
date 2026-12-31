import Link from 'next/link'
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react'
import type { CourseRoadmap, Tally } from '@/lib/learner-roadmap'

const ACTION: Record<string, string> = {
  video: 'Watch the lesson', mcq: 'Take the quiz', assignment: 'Do the assignment', feedback: 'Give feedback',
}

/** The one thing to do next, with overall progress. */
export default function NextLessonHero({
  name, courseId, courseTitle, roadmap, stageLabel,
}: {
  name: string
  courseId: string
  courseTitle: string
  roadmap: CourseRoadmap
  /** "Week 2: Numbers, time and calendar" for the stage holding the next lesson. */
  stageLabel: string | null
}) {
  const { next, percent, done, total, inGrading } = roadmap
  const finished = total > 0 && done === total

  return (
    <section aria-labelledby="next-lesson" className="overflow-hidden rounded-2xl bg-primary text-white">
      <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-end">
        <div className="min-w-0">
          <p className="text-sm text-white/80">Welcome back, {name}</p>
          <p className="mt-4 text-sm font-semibold text-gold">{next ? stageLabel : courseTitle}</p>
          <h1 id="next-lesson" className="mt-1 text-2xl font-bold leading-tight tracking-tight text-balance break-words sm:text-3xl">
            {next ? next.title : finished ? 'You have finished every lesson' : 'You are up to date'}
          </h1>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-white/80">
            {next
              ? `Lesson ${next.positionInStage} of ${next.stageTotal} this week. Your place is saved as you finish each one.`
              : finished
                ? 'Go back to any lesson while your access lasts.'
                : 'There is nothing new to open right now.'}
          </p>
          <Link
            href={next ? `/courses/${courseId}/modules/${next.id}` : `/courses/${courseId}`}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold px-6 text-base font-bold text-blue-950 transition hover:brightness-105 active:translate-y-px focus-visible:outline-white sm:w-auto"
          >
            {next ? (ACTION[next.type ?? ''] ?? 'Open the lesson') : 'Open the course'}
            <ArrowRight className="h-5 w-5" aria-hidden />
          </Link>
          {inGrading > 0 && (
            <p className="mt-3 flex items-center gap-1.5 text-sm text-white/80">
              <Clock className="h-4 w-4 shrink-0" aria-hidden />
              {inGrading === 1 ? '1 assignment is' : `${inGrading} assignments are`} waiting for your instructor.
            </p>
          )}
        </div>

        <div className="border-t border-white/15 pt-5 lg:border-0 lg:pt-0">
          <p className="flex items-baseline justify-between gap-3">
            <span className="text-4xl font-bold tabular-nums">{percent}%</span>
            <span className="text-sm text-white/80 tabular-nums">{done} of {total} done</span>
          </p>
          <div role="progressbar" aria-label="Course progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-gold" style={{ width: `${percent}%` }} />
          </div>
          <dl className="mt-4 space-y-1.5 text-sm">
            <TallyRow label="Videos" tally={roadmap.videos} />
            <TallyRow label="Quizzes passed" tally={roadmap.quizzes} />
            <TallyRow label="Assignments passed" tally={roadmap.assignments} />
          </dl>
        </div>
      </div>
    </section>
  )
}

function TallyRow({ label, tally }: { label: string; tally: Tally }) {
  if (tally.total === 0) return null
  const complete = tally.done === tally.total
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-white/80">{label}</dt>
      <dd className="flex items-center gap-1.5 font-semibold tabular-nums">
        {complete && <CheckCircle2 className="h-4 w-4 text-gold" aria-label="Complete" />}
        {tally.done}/{tally.total}
      </dd>
    </div>
  )
}
