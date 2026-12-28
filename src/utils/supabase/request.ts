import { createClient as createTokenClient, type User } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/server'

/** Reads "Authorization: Bearer <token>", as sent by the mobile app. */
export function bearerToken(request: Request): string | null {
  const match = request.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)
  return match?.[1] ?? null
}

/** Asks the auth server who a token belongs to. Never trusts the token's own contents. */
export async function userFromToken(token: string): Promise<User | null> {
  const supabase = createTokenClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  )
  const { data, error } = await supabase.auth.getUser(token)
  return error ? null : data.user
}

/**
 * The signed-in learner: the mobile app sends a token, the website sends its cookies.
 * A request that carries a bad token is refused and does not fall back to cookies.
 */
export async function getRequestUser(request: Request): Promise<User | null> {
  if (request.headers.has('authorization')) {
    const token = bearerToken(request)
    return token ? userFromToken(token) : null
  }
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()
  return error ? null : data.user
}
