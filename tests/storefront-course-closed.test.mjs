import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { storefrontCourseOpen } from '../src/lib/storefront-course-sale.ts'

const href = 'https://www.peregrineacademy.in/?product=course#checkout-terminal'
const COURSE = 'SKU_LMS_SPOKEN_ARABIC'
const answer = (body, ok = true) => async (url) => { answer.url = String(url); return { ok, json: async () => body } }

test('open only when the storefront names the course as open', async () => {
  assert.equal(await storefrontCourseOpen(href, answer({ salesEnabled: true, availableSkus: [COURSE] })), true)
  assert.equal(answer.url, 'https://www.peregrineacademy.in/api/storefront/status')
  assert.equal(await storefrontCourseOpen(href, answer({ salesEnabled: true, availableSkus: ['SKU_BOOK_KHALIJI_STORIES'] })), false)
  assert.equal(await storefrontCourseOpen(href, answer({ salesEnabled: false, availableSkus: [COURSE] })), false)
})
test('an error, a bad answer or no answer counts as closed', async () => {
  for (const f of [answer({}, false), answer(null), answer({}), answer({ salesEnabled: true, availableSkus: COURSE }), async () => { throw new Error('offline') }, async () => ({ ok: true, json: async () => { throw new Error('not JSON') } })]) {
    assert.equal(await storefrontCourseOpen(href, f), false)
  }
})
test('a closed course shows a message and no purchase link', () => {
  const s = readFileSync(new URL('../src/components/EnrollButton.tsx', import.meta.url), 'utf8')
  const closed = s.slice(s.indexOf('purchaseClosed) {'), s.indexOf('// Courses sold on the central storefront'))
  assert.match(closed, /Temporarily unavailable/)
  assert.doesNotMatch(closed, /href=|<Button|formatINR/)
  const page = readFileSync(new URL('../src/app/courses/[id]/page.tsx', import.meta.url), 'utf8')
  assert.equal(page.match(/purchaseClosed=\{purchaseClosed\}/g).length, page.match(/<EnrollButton/g).length)
})
