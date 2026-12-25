import { resolveStorefrontCheckoutUrl } from './deployment-environment.ts'

// Courses sold only on the central storefront (same default and switches as the direct-order API).
// Returns the storefront purchase URL, or null when the LMS may sell the course itself.
export function storefrontCourseUrl(
  env: Record<string, string | undefined>,
  host: string | null,
  courseId: string
): string | null {
  if (env.LMS_DIRECT_CHECKOUT_ENABLED === 'true') return null
  const ids = (env.STOREFRONT_COURSE_IDS || '23c9297a-a4c2-4237-baa7-244646de1662')
    .split(',').map((v) => v.trim()).filter(Boolean)
  if (!ids.includes(courseId)) return null
  const target = resolveStorefrontCheckoutUrl(env, host, 'course')
  return target.ok ? target.url : null
}

/**
 * Is the Course open for purchase on the storefront right now? The storefront decides; this page only repeats it.
 * No answer, a slow answer or an unexpected answer counts as closed, so the page never offers a purchase that cannot be completed.
 */
export async function storefrontCourseOpen(storefrontHref: string, fetchFn: typeof fetch = fetch): Promise<boolean> {
  try {
    const url = new URL('/api/storefront/status', storefrontHref)
    const init = { signal: AbortSignal.timeout(3000), next: { revalidate: 60 } } as RequestInit
    const res = await fetchFn(url, init)
    if (!res.ok) return false
    const status = (await res.json()) as { salesEnabled?: unknown; availableSkus?: unknown } | null
    return status?.salesEnabled === true && Array.isArray(status.availableSkus) && status.availableSkus.includes('SKU_LMS_SPOKEN_ARABIC')
  } catch {
    return false
  }
}
