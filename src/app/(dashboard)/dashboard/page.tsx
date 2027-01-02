import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROLES, isInstructorRole } from '@/lib/roles'
import { ErrorAlert } from '@/components/ui/error-alert'
import type { InstructorSummary, LearnerSummary } from './_types'
import CoordinatorDashboard from './_components/CoordinatorDashboard'
import InstructorDashboard from './_components/InstructorDashboard'
import LearnerDashboard from './_components/LearnerDashboard'
import LearningPackageCard from './_components/LearningPackageCard'
import { formatAccessEnd, learningPackageEnabled, ROADMAP, SPOKEN_ARABIC_COURSE_ID } from '@/lib/learning-package'
import { getLearnerModuleStatusMap } from '@/lib/learner-module-status'
import { groupModulesBySection } from '@/lib/course-modules'
import { lessonLabel } from '@/lib/programme'
import { loadReaderInclusion } from '@/lib/reader-entitlement'
import { createAdminClient } from '@/utils/supabase/admin'
import { buildCourseRoadmap } from '@/lib/learner-roadmap'
import CoursePath from './_components/CoursePath'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Step 1: Get the current user
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Step 2: Get the user's profile (role + name)
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single()

  const role = profile?.role ?? ROLES.LEARNER
  const name = profile?.full_name ?? user.email?.split('@')[0] ?? 'there'
  const isAdmin = role === ROLES.ADMIN
  const isInstructor = isInstructorRole(role)

  // ── Coordinator: simple static page ──────────────────────
  if (role === ROLES.COORDINATOR) {
    return <CoordinatorDashboard name={name} />
  }

  // ── Instructor / Admin: single RPC call ──────────────────
  if (isInstructor) {
    const { data: rpcData, error } = await supabase.rpc('dashboard_instructor_summary_v1')

    if (error) {
      console.error('[DashboardPage] instructor RPC error:', error.message)
      return (
        <div className="p-4">
          <ErrorAlert title="Failed to load dashboard">Please refresh the page.</ErrorAlert>
        </div>
      )
    }

    const summary = rpcData as InstructorSummary
    return <InstructorDashboard name={name} isAdmin={isAdmin} courses={summary.courses ?? []} />
  }

  // ── Learner: single RPC call ─────────────────────────────
  const { data: rpcData, error } = await supabase.rpc('dashboard_learner_summary_v1')

  if (error) {
    console.error('[DashboardPage] learner RPC error:', error.message)
    return <div className="p-4 text-red-600">Failed to load dashboard. Please refresh.</div>
  }

  const summary = rpcData as LearnerSummary
  const owned = learningPackageEnabled() ? (summary.enrolled_courses ?? []).find((c) => c.id === SPOKEN_ARABIC_COURSE_ID) : undefined
  if (!owned) return <LearnerDashboard name={name} summary={summary} />

  const [{ data: enrolment }, { data: modules }, { data: sections }, reader] = await Promise.all([
    supabase
      .from('enrollments').select('access_expires_at')
      .eq('learner_id', user.id).eq('course_id', SPOKEN_ARABIC_COURSE_ID).maybeSingle(),
    supabase
      .from('modules').select('id, title, type, available_from, sort_order, week_index, section_id')
      .eq('course_id', SPOKEN_ARABIC_COURSE_ID).order('sort_order', { ascending: true }),
    supabase
      .from('sections').select('id, title, sort_order')
      .eq('course_id', SPOKEN_ARABIC_COURSE_ID).order('sort_order', { ascending: true }),
    loadReaderInclusion(createAdminClient(), user.id, SPOKEN_ARABIC_COURSE_ID),
  ])
  if (!enrolment) return <LearnerDashboard name={name} summary={summary} />

  // The week is the module's position. The stored week_index is 1 for lessons in later modules too.
  const groups = groupModulesBySection(modules ?? [], sections ?? [])
  const lessons = groups.flatMap((s, i) => s.mods.map((m) => ({ ...m, week: i + 1 })))
  const status = await getLearnerModuleStatusMap(supabase, SPOKEN_ARABIC_COURSE_ID, user.id, lessons)
  const now = new Date()
  // Work waiting for a teacher's mark is done as far as the learner is concerned.
  const nextLesson = lessons.find((m) => !status[m.id]?.complete && !status[m.id]?.in_grading && !(m.available_from && new Date(m.available_from) > now))
  const roadmap = buildCourseRoadmap(groups, status, now)
  // The status lookup answers "nothing done" when it fails. Never show that, or send the learner back to lesson one.
  const statusKnown = !(roadmap.done === 0 && owned.completed_modules > 0)
  const courseHref = `/courses/${SPOKEN_ARABIC_COURSE_ID}`
  return (
    <LearnerDashboard
      name={name}
      summary={summary}
      programme={
        <LearningPackageCard
          courseHref={courseHref}
          progress={owned.progress}
          completed={owned.completed_modules}
          total={owned.total_modules}
          allDone={lessons.length > 0 && lessons.every((m) => status[m.id]?.complete)}
          next={statusKnown && nextLesson ? {
            href: `${courseHref}/modules/${nextLesson.id}`,
            label: `Week ${nextLesson.week}: ${lessonLabel(nextLesson.type, nextLesson.title)}`,
          } : null}
          accessEnds={formatAccessEnd(enrolment.access_expires_at)}
          reader={reader}
          statusKnown={statusKnown}
          tallies={statusKnown ? [['Videos', roadmap.videos], ['Quizzes', roadmap.quizzes], ['Assignments', roadmap.assignments]] : []}
          inGrading={statusKnown ? roadmap.inGrading : 0}
          story={statusKnown && nextLesson ? ROADMAP[nextLesson.week - 1]?.story ?? null : null}
        />
      }
      path={statusKnown && roadmap.stages.length === ROADMAP.length
        ? <CoursePath courseId={SPOKEN_ARABIC_COURSE_ID} stages={roadmap.stages} unit="Week" topicFor={(s) => ROADMAP[s.number - 1].topic} />
        : undefined}
    />
  )
}
