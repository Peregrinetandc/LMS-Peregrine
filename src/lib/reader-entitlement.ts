import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Whether this learner's course came with the Reader. Display only: the Reader checks its own access,
 * so nothing here grants or removes a product.
 *  included      an active Package order
 *  not_included  every active order is known to be course-only
 *  unknown       bought before the storefront reported this, or it could not be read
 */
export type ReaderInclusion = 'included' | 'not_included' | 'unknown'
export type GrantRow = { includes_reader: boolean | null }

export function readerInclusion(grants: GrantRow[] | null | undefined): ReaderInclusion {
  if (!grants?.length) return 'unknown'
  if (grants.some((g) => g.includes_reader === true)) return 'included'
  return grants.every((g) => g.includes_reader === false) ? 'not_included' : 'unknown'
}

/** Learners cannot read the grants table, so this needs the server-side client. Any failure means "unknown". */
export async function loadReaderInclusion(admin: SupabaseClient | null, userId: string, courseId: string): Promise<ReaderInclusion> {
  if (!admin) return 'unknown'
  const { data, error } = await admin
    .from('storefront_course_access_grants')
    .select('includes_reader')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .is('revoked_at', null)
    .gt('access_expires_at', new Date().toISOString())
  if (error) {
    console.warn('[reader-entitlement] could not read grants', error.code)
    return 'unknown'
  }
  return readerInclusion(data as GrantRow[])
}
