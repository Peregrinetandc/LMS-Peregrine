import { cleanSectionTitle } from './section-title.ts'

// Turns a course's sections, lessons and the learner's existing status flags into the dashboard roadmap.
// Pure and read-only: it never decides access or completion, it only arranges what the database returned.

export type RoadmapLessonInput = { id: string; title: string; type: string | null; available_from: string | null }
export type RoadmapGroupInput = { id: string; title: string; mods: RoadmapLessonInput[] }
export type RoadmapStatus = { complete: boolean; overdue?: boolean; in_grading?: boolean; isFailed?: boolean }

export type StageState = 'done' | 'current' | 'upcoming'
export type RoadmapStage = {
  id: string
  number: number
  title: string
  done: number
  total: number
  state: StageState
  /** Everything left in this stage has been handed in and is waiting for a grade. */
  waiting: boolean
  /** First unfinished lesson of the stage (or its first lesson when finished). */
  lessonId: string | null
}
export type NextLesson = { id: string; title: string; type: string | null; stageNumber: number; stageTitle: string; positionInStage: number; stageTotal: number }
export type Tally = { done: number; total: number }
export type CourseRoadmap = {
  stages: RoadmapStage[]
  next: NextLesson | null
  done: number
  total: number
  percent: number
  videos: Tally
  quizzes: Tally
  assignments: Tally
  /** Submitted and waiting for the instructor. */
  inGrading: number
}

export function buildCourseRoadmap(
  groups: RoadmapGroupInput[],
  status: Record<string, RoadmapStatus | undefined>,
  now: Date = new Date(),
): CourseRoadmap {
  const isDone = (id: string) => !!status[id]?.complete
  const tally = (type: string): Tally => {
    const items = groups.flatMap((g) => g.mods).filter((m) => m.type === type)
    return { done: items.filter((m) => isDone(m.id)).length, total: items.length }
  }

  const visible = groups.filter((g) => g.mods.length > 0)
  let next: NextLesson | null = null
  visible.forEach((g, i) => {
    if (next) return
    // Work already handed in and waiting for a grade is not something the learner can act on.
    const at = g.mods.findIndex(
      (m) => !isDone(m.id) && !status[m.id]?.in_grading && !(m.available_from && new Date(m.available_from) > now),
    )
    if (at < 0) return
    const m = g.mods[at]
    next = {
      id: m.id, title: m.title, type: m.type, stageNumber: i + 1,
      stageTitle: cleanSectionTitle(g.title), positionInStage: at + 1, stageTotal: g.mods.length,
    }
  })
  const currentNumber = (next as NextLesson | null)?.stageNumber ?? null

  const stages = visible.map((g, i): RoadmapStage => {
    const done = g.mods.filter((m) => isDone(m.id)).length
    const complete = done === g.mods.length
    return {
      id: g.id, number: i + 1, title: cleanSectionTitle(g.title), done, total: g.mods.length,
      state: complete ? 'done' : currentNumber === i + 1 ? 'current' : 'upcoming',
      waiting: !complete && g.mods.every((m) => isDone(m.id) || !!status[m.id]?.in_grading),
      lessonId: (g.mods.find((m) => !isDone(m.id)) ?? g.mods[0])?.id ?? null,
    }
  })

  const total = visible.reduce((n, g) => n + g.mods.length, 0)
  const done = stages.reduce((n, s) => n + s.done, 0)
  return {
    stages, next, done, total,
    percent: total > 0 ? Math.round((done * 100) / total) : 0,
    videos: tally('video'), quizzes: tally('mcq'), assignments: tally('assignment'),
    inGrading: groups.flatMap((g) => g.mods).filter((m) => status[m.id]?.in_grading && !isDone(m.id)).length,
  }
}
