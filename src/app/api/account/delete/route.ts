import { NextResponse } from 'next/server'
import { requireAdminApi } from '@/utils/supabase/admin'
import { bearerToken, userFromToken } from '@/utils/supabase/request'
import { deleteFileFromDrive } from '@/utils/google-drive'
import { ROLES } from '@/lib/roles'

export const runtime = 'nodejs'
export const maxDuration = 60

const failed = () => NextResponse.json({ error: 'Deletion could not be completed' }, { status: 500 })
const isGone = (e: unknown) => {
  const x = e as { code?: number | string; status?: number; response?: { status?: number } }
  return [x?.code, x?.status, x?.response?.status].some((c) => Number(c) === 404)
}

/**
 * Deletes the signed-in learner's own account, as Google Play and the App Store require.
 * Accepts a token only, never cookies, so another website cannot trigger it.
 *
 * Needs migration 20261228090000_keep_payment_records.sql. Without it, a learner with payment
 * rows gets an error and keeps the account: user_id cannot be cleared, so the steps stop there.
 */
export async function POST(request: Request) {
  const token = bearerToken(request)
  const user = token ? await userFromToken(token) : null
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = (await request.json().catch(() => null)) as { confirm?: string } | null
  if (body?.confirm !== 'DELETE') return NextResponse.json({ error: 'Confirmation missing' }, { status: 400 })

  const gate = requireAdminApi()
  if (!gate.ok) return gate.response
  const db = gate.admin

  // Staff own courses and grades. Their accounts are closed by hand.
  const { data: profile, error: profileError } = await db.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profileError) return failed()
  if (profile && profile.role !== ROLES.LEARNER) {
    return NextResponse.json({ error: 'Staff accounts cannot be deleted here' }, { status: 403 })
  }

  // 1. Payment rows stay for tax records, without the person. First, so that a missing migration
  // stops everything before any of the learner's work is touched.
  const nobody = `deleted-${crypto.randomUUID()}@deleted.invalid`
  const steps = [
    await db.from('course_payments').update({ user_id: null }).eq('user_id', user.id),
    await db.from('bundle_orders').update({ user_id: null, contact_email: nobody, reader_email: nobody }).eq('user_id', user.id),
  ]
  const problem = steps.find((s) => s.error)?.error
  if (problem) {
    console.error('account delete: payment rows', problem.code)
    return failed()
  }

  // 2. Assignment files in Google Drive. The database rows that point to them go in step 3.
  const { data: submissions, error: subError } = await db
    .from('submissions')
    .select('drive_file_id, submission_files(drive_file_id)')
    .eq('learner_id', user.id)
  if (subError) return failed()
  const files = new Set<string>()
  for (const s of submissions ?? []) {
    for (const id of [s.drive_file_id, ...(s.submission_files ?? []).map((f) => f.drive_file_id)]) if (id) files.add(id)
  }
  for (const id of files) {
    try {
      await deleteFileFromDrive(id)
    } catch (e) {
      if (isGone(e)) continue
      console.error('account delete: a Drive file could not be removed')
      return failed()
    }
  }

  // 3. The sign-in. Profile, enrolments, progress, quizzes and submissions go with it (ON DELETE CASCADE).
  const { error } = await db.auth.admin.deleteUser(user.id)
  if (error) {
    console.error('account delete: sign-in', error.code)
    return failed()
  }
  return NextResponse.json({ deleted: true })
}
