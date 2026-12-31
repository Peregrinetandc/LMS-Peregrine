import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { lessonLabel, PROGRAMME, READER_PARTS, SAMPLE_LESSON, WEEK_OUTCOMES } from '../src/lib/programme.ts'
import { resolveStorefrontCheckoutUrl } from '../src/lib/deployment-environment.ts'
import { loadReaderInclusion, readerInclusion } from '../src/lib/reader-entitlement.ts'

const root = new URL('../', import.meta.url)
const read = (p) => readFileSync(new URL(p, root), 'utf8')
const page = read('src/components/programme/ProgrammePage.tsx')

test('January prices, with no discount wording on any customer page', () => {
  assert.deepEqual([PROGRAMME.packagePrice, PROGRAMME.coursePrice, PROGRAMME.readerPrice], [1799, 1499, 499])
  for (const p of ['src/components/programme/ProgrammePage.tsx', 'src/lib/programme.ts', 'src/app/page.tsx']) {
    assert.doesNotMatch(read(p), /% off|line-through|discount|\bsale\b|limited time|save ₹|1,?998/i, p)
  }
})
test('no claims the founder ruled out', () => {
  assert.doesNotMatch(page, /testimonial|certificate|fluen(t|cy)|live (class|coaching|session)|\d+\+? (students|learners)/i)
  assert.match(page, /optional AI conversation preview/)
})
test('the Course-only option says it has no Reader, and the Package comes first', () => {
  assert.match(page, /Does not include the Reader/)
  assert.ok(page.indexOf("buy('bundle')") < page.indexOf('buy(product)'))
})
test('eight weeks, 26 activities, five Reader parts covering lessons 1 to 40', () => {
  const c = PROGRAMME.counts
  assert.equal(c.videos + c.quizzes + c.assignments, c.activities)
  assert.equal(WEEK_OUTCOMES.length, c.weeks)
  assert.deepEqual(READER_PARTS.map((p) => p.lessons), ['1–8', '9–16', '17–24', '25–32', '33–40'])
})
test('every sample line has its audio file', () => {
  assert.equal(SAMPLE_LESSON.lines.length, 13)
  for (const l of SAMPLE_LESSON.lines) assert.ok(existsSync(new URL(`public${l.audio}`, root)), l.audio)
})
test('lesson titles read as normal text', () => {
  assert.equal(lessonLabel('video', 'GREETINGS & SELF - INTRODUCTION'), 'Greetings & Self-Introduction')
  assert.equal(lessonLabel('video', 'PART3   CALENDAR'), 'Calendar (part 3)')
  assert.equal(lessonLabel('video', 'CLOTHES , COLOURS & SHOPPING'), 'Clothes, Colours & Shopping')
  assert.equal(lessonLabel('video', 'Written normally'), 'Written normally')
  assert.equal(lessonLabel('mcq', 'MCQ QUIZ'), 'Quiz')
  assert.equal(lessonLabel('assignment', 'ASSIGNMENT: MODULE 1'), 'Assignment')
})
test('Reader shown for a Package, hidden for Course only, neutral when not known', () => {
  assert.equal(readerInclusion([{ includes_reader: false }, { includes_reader: true }]), 'included')
  assert.equal(readerInclusion([{ includes_reader: false }]), 'not_included')
  assert.equal(readerInclusion([{ includes_reader: false }, { includes_reader: null }]), 'unknown')
  assert.equal(readerInclusion([]), 'unknown')
})
test('a missing column or missing server key never breaks the learner home', async () => {
  assert.equal(await loadReaderInclusion(null, 'u', 'c'), 'unknown')
  const q = { select: () => q, eq: () => q, is: () => q, gt: async () => ({ data: null, error: { code: '42703' } }) }
  assert.equal(await loadReaderInclusion({ from: () => q }, 'u', 'c'), 'unknown')
})
test('enrolled learners never see a price on the course page', () => {
  const course = read('src/app/courses/[id]/page.tsx')
  assert.match(course, /\{!isEnrolled && \(\s*<div[^]*?Price/)
  assert.doesNotMatch(course, /bundleCta/)
})
test('each buy button opens its own product, whatever the configured address says', () => {
  const env = { NEXT_PUBLIC_SITE_URL: 'https://learn.peregrineacademy.in', STOREFRONT_CHECKOUT_URL: 'https://www.peregrineacademy.in/?product=course#checkout-terminal' }
  for (const product of ['bundle', 'course', 'reader']) {
    assert.equal(new URL(resolveStorefrontCheckoutUrl(env, null, product).url).searchParams.get('product'), product)
  }
})
test('review fixes: installed app identity, honest finished state, separate Reader buyers keep a link', () => {
  assert.match(read('src/app/manifest.ts'), /id: "\/",/)
  const card = read('src/app/(dashboard)/dashboard/_components/LearningPackageCard.tsx')
  assert.match(card, /allDone \? 'You have finished every lesson' : 'No new lesson is open right now'/)
  assert.match(card, /Bought the Reader separately\?/)
})
