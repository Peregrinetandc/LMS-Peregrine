import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')

test('every assignment route accepts the app token or the website cookies', () => {
  for (const r of ['upload', 'turn-in', 'unsubmit', 'submission', 'files/[fileId]']) {
    const s = read(`app/api/assignments/${r}/route.ts`)
    assert.match(s, /const user = await getRequestUser\(request\)\s+if \(!user\) \{\s+return NextResponse\.json\(\{ error: 'Unauthorized' \}, \{ status: 401 \}\)/)
  }
})
test('account deletion takes a token only, and removes the sign-in last', () => {
  const s = read('app/api/account/delete/route.ts')
  assert.doesNotMatch(s, /getRequestUser|supabase\/server|cookies\(/)
  const order = ["confirm !== 'DELETE'", 'ROLES.LEARNER', "from('course_payments')", 'deleteFileFromDrive(id)', 'admin.deleteUser(user.id)'].map((x) => s.indexOf(x))
  assert.ok(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1])), String(order))
})
test('payment rows outlive the account', () => {
  const s = readFileSync(new URL('../supabase/migrations/20261228090000_keep_payment_records.sql', import.meta.url), 'utf8')
  for (const t of ['course_payments', 'bundle_orders']) assert.match(s, new RegExp(`${t}_user_id_fkey foreign key \\(user_id\\) references auth\\.users\\(id\\) on delete set null`))
})
