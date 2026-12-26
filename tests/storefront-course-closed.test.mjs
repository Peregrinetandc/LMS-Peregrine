import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { storefrontProductsUrl, storefrontSale } from '../src/lib/storefront-course-sale.ts'

const href = 'https://www.peregrineacademy.in/?product=course#checkout-terminal'
const [READER, COURSE, PACKAGE] = ['SKU_BOOK_KHALIJI_STORIES', 'SKU_LMS_SPOKEN_ARABIC', 'SKU_BUNDLE_ALL_IN_ONE']
const prices = { [READER]: { payableInr: 499 }, [COURSE]: { payableInr: 1499 }, [PACKAGE]: { payableInr: 1799 } }
const answer = (body, ok = true) => async (url) => { answer.url = String(url); return { ok, json: async () => body } }
const closed = { courseOpen: false, readerOpen: false, coursePrice: null, packageOffer: null }

test('today: only the Reader is open, so no course or package purchase is offered', async () => {
  const s = await storefrontSale(href, answer({ salesEnabled: true, availableSkus: [READER] }))
  assert.deepEqual(s, { ...closed, readerOpen: true })
  assert.equal(answer.url, 'https://www.peregrineacademy.in/api/storefront/status')
})
test('after clearance: course price, package link, and the value worked out from the storefront prices', async () => {
  const s = await storefrontSale(href, answer({ salesEnabled: true, availableSkus: [READER, COURSE, PACKAGE], prices }))
  assert.equal(s.courseOpen, true)
  assert.equal(s.coursePrice, 1499)
  assert.deepEqual(s.packageOffer, { href: 'https://www.peregrineacademy.in/?product=bundle#checkout-terminal', extra: 300, saving: 199 })
})
test('missing or wrong prices never invent a saving', async () => {
  for (const p of [undefined, {}, { [COURSE]: { payableInr: '1499' } }, { ...prices, [PACKAGE]: { payableInr: 0 } }]) {
    const s = await storefrontSale(href, answer({ salesEnabled: true, availableSkus: [COURSE, PACKAGE], prices: p }))
    assert.equal(s.packageOffer.extra, null)
    assert.equal(s.packageOffer.saving, null)
  }
})
test('an error, a bad answer, paused sales or no answer counts as closed', async () => {
  for (const f of [answer({}, false), answer(null), answer({}), answer({ salesEnabled: true, availableSkus: COURSE }), answer({ salesEnabled: false, availableSkus: [COURSE] }), async () => { throw new Error('offline') }, async () => ({ ok: true, json: async () => { throw new Error('not JSON') } })]) {
    assert.deepEqual(await storefrontSale(href, f), closed)
  }
})
test('a closed course keeps its page, shows both languages, and links to the products with nothing selected', () => {
  assert.equal(storefrontProductsUrl(href), 'https://www.peregrineacademy.in/#products')
  const s = readFileSync(new URL('../src/components/EnrollButton.tsx', import.meta.url), 'utf8')
  const part = s.slice(s.indexOf('!sale.courseOpen) {'), s.indexOf('// Courses sold on the central storefront'))
  assert.match(part, /temporarily unavailable/)
  assert.match(part, /lang="ml"/)
  assert.match(part, /Explore learning options/)
  assert.doesNotMatch(part, /product=|storefrontHref}>|formatINR/)
  const page = readFileSync(new URL('../src/app/courses/[id]/page.tsx', import.meta.url), 'utf8')
  assert.equal(page.match(/sale=\{sale\}/g).length, page.match(/<EnrollButton/g).length)
})
