import type { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronRight, Flame } from 'lucide-react'
import { PageHeader } from '@/components/ui/primitives'
import type { CourseRoadmap, RoadmapStage } from '@/lib/learner-roadmap'
import type { LearnerSummary } from '../_types'
import ContinueLearning from './ContinueLearning'
import CoursePath from './CoursePath'
import DueAssignmentRow from './DueAssignmentRow'
import NextLessonHero from './NextLessonHero'

const DUE_ASSIGNMENTS_HREF = '/dashboard/due-assignments'
const STREAK_HREF = '/dashboard/streak'

/** The course shown at the top: the one the learner used most recently. */
export type FocusCourse = {
  id: string
  title: string
  roadmap: CourseRoadmap
  unit: 'Week' | 'Part'
  /** Topic per stage number, when known. Falls back to the section title from the database. */
  topics: Record<number, string>
}

export default function LearnerDashboard({
  name, summary, focus = null, practice = null,
}: {
  name: string
  summary: LearnerSummary
  focus?: FocusCourse | null
  practice?: ReactNode
}) {
  const enrolled = summary.enrolled_courses ?? []
  const due = summary.due_assignments ?? []
  const streak = summary.streak ?? 0
  const dueTotal = summary.due_assignments_count ?? due.length
  const dueShown = due.slice(0, 3)

  const others = enrolled
    .filter((c) => c.id !== focus?.id)
    .map((c) => ({ id: c.id, course_code: c.course_code, title: c.title, thumbnail_url: c.thumbnail_url ?? undefined, progress: c.progress }))

  const topicFor = (s: RoadmapStage) => focus?.topics[s.number] ?? s.title
  const next = focus?.roadmap.next
  const stageLabel = focus && next
    ? `${focus.unit} ${next.stageNumber}: ${focus.topics[next.stageNumber] ?? next.stageTitle}`
    : null

  return (
    <div className="space-y-4 px-2 py-3 sm:space-y-5 sm:px-0 sm:py-0">
      {focus ? (
        <>
          <NextLessonHero name={name} courseId={focus.id} courseTitle={focus.title} roadmap={focus.roadmap} stageLabel={stageLabel} />
          <CoursePath courseId={focus.id} stages={focus.roadmap.stages} unit={focus.unit} topicFor={topicFor} />
        </>
      ) : (
        <>
          <PageHeader title={`Welcome back, ${name}`} />
          <ContinueLearning enrolledCourses={others} />
        </>
      )}

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        {practice}
        <div className="space-y-4 sm:space-y-5">
          <section aria-labelledby="due" className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-3 px-5 pt-5">
              <h2 id="due" className="text-lg font-bold text-slate-900">Assignments due</h2>
              {dueTotal > dueShown.length && (
                <Link href={DUE_ASSIGNMENTS_HREF} className="inline-flex min-h-11 items-center gap-0.5 text-sm font-semibold text-blue-600 hover:underline">
                  See all {dueTotal}<ChevronRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
            </div>
            {dueShown.length > 0 ? (
              <ul className="mt-2 divide-y divide-slate-100">
                {dueShown.map((a) => <li key={a.assignment_id}><DueAssignmentRow assignment={a} /></li>)}
              </ul>
            ) : (
              <p className="px-5 pb-5 pt-1 text-sm text-slate-600">Nothing with a deadline right now.</p>
            )}
          </section>

          <Link href={STREAK_HREF} className="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 transition-colors hover:border-blue-300">
            <Flame className={streak > 0 ? 'h-6 w-6 shrink-0 text-amber-600' : 'h-6 w-6 shrink-0 text-slate-400'} aria-hidden />
            <span className="min-w-0 flex-1 text-sm text-slate-700">
              {streak > 0
                ? <><strong className="font-bold text-slate-900">{streak} {streak === 1 ? 'day' : 'days'}</strong> of study in a row</>
                : 'Finish a lesson today to start a study streak'}
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
          </Link>
        </div>
      </div>

      {focus && others.length > 0 && <ContinueLearning enrolledCourses={others} title="Your other courses" />}
    </div>
  )
}
