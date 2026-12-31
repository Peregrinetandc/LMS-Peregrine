import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROLES, isInstructorRole } from '@/lib/roles'
import { ErrorAlert } from '@/components/ui/error-alert'
import type { InstructorSummary, LearnerSummary } from './_types'
import CoordinatorDashboard from './_components/CoordinatorDashboard'
import InstructorDashboard from './_components/InstructorDashboard'
import LearnerDashboard, { type FocusCourse } from './_components/LearnerDashboard'
import { groupModulesBySection } from '@/lib/course-modules'
import { getLearnerModuleStatusMap } from '@/lib/learner-module-status'
import { buildCourseRoadmap } from '@/lib/learner-roadmap'
import LearningPackageCard from './_components/LearningPackageCard'
import { formatAccessEnd, learningPackageEnabled, SPOKEN_ARABIC_COURSE_ID, ROADMAP } from '@/lib/learning-package'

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
    return (
      <div className="p-4">
        <ErrorAlert title="Your dashboard did not load">Your progress is saved. Please refresh the page.</ErrorAlert>
      </div>
    )
  }

  const summary = rpcData as LearnerSummary
  const focus = await loadFocusCourse(supabase, user.id, summary)

  // Shown to every owner of the course, even when the roadmap could not be loaded.
  const showPractice = learningPackageEnabled() && (summary.enrolled_courses ?? []).some((c) => c.id === SPOKEN_ARABIC_COURSE_ID)
  const { data: enrolment } = showPractice
    ? await supabase
        .from('enrollments').select('access_expires_at')
        .eq('learner_id', user.id).eq('course_id', SPOKEN_ARABIC_COURSE_ID).maybeSingle()
    : { data: null }
  const week = focus?.id === SPOKEN_ARABIC_COURSE_ID
    ? ROADMAP.find((w) => w.module === focus.roadmap.next?.stageNumber) ?? null
    : null

  return (
    <LearnerDashboard
      name={name}
      summary={summary}
      focus={focus}
      practice={enrolment ? <LearningPackageCard accessEnds={formatAccessEnd(enrolment.access_expires_at)} week={week} /> : null}
    />
  )
}

/** Lessons and status of the most recently used course. Any failure returns null and the simpler dashboard is shown. */
async function loadFocusCourse(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  summary: LearnerSummary,
): Promise<FocusCourse | null> {
  const course = summary.enrolled_courses?.[0]
  if (!course) return null
  const [modules, sections] = await Promise.all([
    supabase.from('modules')
      .select('id, title, type, available_from, sort_order, week_index, section_id')
      .eq('course_id', course.id).order('sort_order', { ascending: true }),
    supabase.from('sections').select('id, title, sort_order')
      .eq('course_id', course.id).order('sort_order', { ascending: true }),
  ])
  if (modules.error || sections.error || !modules.data?.length) {
    if (modules.error || sections.error) console.error('[DashboardPage] roadmap error:', modules.error?.message ?? sections.error?.message)
    return null
  }
  const status = await getLearnerModuleStatusMap(supabase, course.id, userId, modules.data)
  const roadmap = buildCourseRoadmap(groupModulesBySection(modules.data, sections.data ?? []), status)
  // The status lookup falls back to "nothing done" on error. Never show that as a learner's real progress.
  if (roadmap.done === 0 && course.completed_modules > 0) return null

  const isSpokenArabic = course.id === SPOKEN_ARABIC_COURSE_ID && roadmap.stages.length === ROADMAP.length
  return {
    id: course.id, title: course.title, roadmap,
    unit: isSpokenArabic ? 'Week' : 'Part',
    topics: isSpokenArabic ? Object.fromEntries(ROADMAP.map((w) => [w.module, w.topic])) : {},
  }
}
