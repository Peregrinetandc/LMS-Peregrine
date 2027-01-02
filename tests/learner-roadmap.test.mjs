import test from 'node:test'
import assert from 'node:assert/strict'
import { buildCourseRoadmap } from '../src/lib/learner-roadmap.ts'
import { cleanSectionTitle } from '../src/lib/section-title.ts'

const lesson = (id, type, available_from = null) => ({ id, title: id.toUpperCase(), type, available_from })
const groups = [
  { id: 's1', title: '### MODULE 1', mods: [lesson('v1', 'video'), lesson('q1', 'mcq'), lesson('a1', 'assignment')] },
  { id: 's2', title: '### MODULE 2 ', mods: [lesson('v2', 'video'), lesson('q2', 'mcq')] },
  { id: 'empty', title: 'Empty', mods: [] },
]
const done = { complete: true }

test('markdown heading marks are removed for display only', () => {
  assert.equal(cleanSectionTitle('### MODULE 1'), 'MODULE 1')
  assert.equal(cleanSectionTitle('Colours & C# basics'), 'Colours & C# basics')
  assert.equal(cleanSectionTitle(null), '')
})
test('a new learner starts at the first lesson', () => {
  const r = buildCourseRoadmap(groups, {})
  assert.equal(r.next.id, 'v1')
  assert.deepEqual(r.stages.map((s) => s.state), ['current', 'upcoming'])
  assert.deepEqual([r.done, r.total, r.percent], [0, 5, 0])
})
test('work waiting for a grade does not block the next lesson, and is not counted as finished', () => {
  const r = buildCourseRoadmap(groups, { v1: done, q1: done, a1: { complete: false, in_grading: true } })
  assert.equal(r.next.id, 'v2')
  assert.deepEqual(r.stages.map((s) => s.state), ['upcoming', 'current'])
  assert.deepEqual(r.stages.map((s) => s.waiting), [true, false])
  assert.equal(r.inGrading, 1)
  assert.deepEqual(r.assignments, { done: 0, total: 1 })
})
test('lessons not open yet are not offered', () => {
  const locked = [{ id: 's', title: 'S', mods: [lesson('x', 'video', '2099-01-01T00:00:00Z')] }]
  assert.equal(buildCourseRoadmap(locked, {}).next, null)
})
test('a finished course has no next lesson', () => {
  const r = buildCourseRoadmap(groups, { v1: done, q1: done, a1: done, v2: done, q2: done })
  assert.equal(r.next, null)
  assert.equal(r.percent, 100)
  assert.deepEqual(r.stages.map((s) => s.state), ['done', 'done'])
})
test('an empty course does not divide by zero', () => {
  assert.equal(buildCourseRoadmap([], {}).percent, 0)
})
