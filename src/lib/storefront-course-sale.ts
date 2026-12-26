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

export type StorefrontSale = {
  courseOpen: boolean
  readerOpen: boolean
  /** What the course costs on the storefront today. Null when the storefront does not say. */
  coursePrice: number | null
  /** Set only while the Complete Package is open. extra and saving are null when prices are not known. */
  packageOffer: { href: string; extra: number | null; saving: number | null } | null
}

const CLOSED: StorefrontSale = { courseOpen: false, readerOpen: false, coursePrice: null, packageOffer: null }

/** The storefront home page, at the three products. Nothing is selected for the visitor. */
export function storefrontProductsUrl(storefrontHref: string): string {
  return new URL('/#products', storefrontHref).toString()
}

/**
 * What the storefront is selling right now. The storefront decides; this page only repeats it, so prices live in one place.
 * No answer, a slow answer or an unexpected answer counts as closed, so the page never offers a purchase that cannot be completed.
 */
export async function storefrontSale(storefrontHref: string, fetchFn: typeof fetch = fetch): Promise<StorefrontSale> {
  try {
    const init = { signal: AbortSignal.timeout(3000), next: { revalidate: 60 } } as RequestInit
    const res = await fetchFn(new URL('/api/storefront/status', storefrontHref), init)
    if (!res.ok) return CLOSED
    const status = (await res.json()) as {
      salesEnabled?: unknown
      availableSkus?: unknown
      prices?: Record<string, { payableInr?: unknown } | undefined>
    } | null
    if (status?.salesEnabled !== true || !Array.isArray(status.availableSkus)) return CLOSED
    const open = status.availableSkus as unknown[]
    const price = (sku: string) => {
      const value = status.prices?.[sku]?.payableInr
      return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
    }
    const course = price('SKU_LMS_SPOKEN_ARABIC')
    const reader = price('SKU_BOOK_KHALIJI_STORIES')
    const pack = price('SKU_BUNDLE_ALL_IN_ONE')
    const packageUrl = new URL(storefrontHref)
    packageUrl.searchParams.set('product', 'bundle')
    const positive = (n: number) => (n > 0 ? Math.round(n * 100) / 100 : null)
    return {
      courseOpen: open.includes('SKU_LMS_SPOKEN_ARABIC'),
      readerOpen: open.includes('SKU_BOOK_KHALIJI_STORIES'),
      coursePrice: course,
      packageOffer: open.includes('SKU_BUNDLE_ALL_IN_ONE')
        ? {
            href: packageUrl.toString(),
            extra: pack !== null && course !== null ? positive(pack - course) : null,
            saving: pack !== null && course !== null && reader !== null ? positive(course + reader - pack) : null,
          }
        : null,
    }
  } catch {
    return CLOSED
  }
}
