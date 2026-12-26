'use client'

import { useRef, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { finalPrice, formatINR } from '@/lib/course-price'
import { storefrontProductsUrl, type StorefrontSale } from '@/lib/storefront-course-sale'

function isAlreadyEnrolledError(error: { code?: string; message?: string }): boolean {
  if (error.code === '23505') return true
  const m = (error.message ?? '').toLowerCase()
  return m.includes('duplicate') || m.includes('unique constraint') || m.includes('already exists')
}

export default function EnrollButton({
  courseId,
  courseTitle = 'Course enrollment',
  price = 0,
  discountPercent = 0,
  isAuthenticated = true,
  storefrontHref = null,
  sale = null,
  compact = false,
}: {
  courseId: string
  courseTitle?: string
  price?: number
  discountPercent?: number
  isAuthenticated?: boolean
  storefrontHref?: string | null
  /** What the storefront sells right now. While the course is closed, explain it and offer no purchase. */
  sale?: StorefrontSale | null
  /** For the bar fixed to the bottom of a phone screen: buttons only. The full explanation is in the page itself. */
  compact?: boolean
}) {
  // courseTitle retained for caller compatibility; checkout page derives its own.
  void courseTitle
  const [loading, setLoading] = useState(false)
  const busyRef = useRef(false)
  const queryClient = useQueryClient()
  const router = useRouter()
  const pathname = usePathname()

  const final = finalPrice({ price, discount_percent: discountPercent })
  const paid = final > 0

  const goToLogin = (target: string, notice: 'auth_required' | 'enroll_required') => {
    const redirectTo = encodeURIComponent(target)
    router.push(`/login?redirect=${redirectTo}&notice=${notice}`)
  }

  const enrollFree = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      goToLogin(pathname, 'enroll_required')
      return
    }
    const { error } = await supabase.from('enrollments').insert({
      course_id: courseId,
      learner_id: user.id,
    })
    if (error && !isAlreadyEnrolledError(error)) {
      toast.error('Could not enroll', { description: error.message })
      return
    }
    await queryClient.invalidateQueries({ queryKey: ['courses', 'catalog'] })
    await router.refresh()
  }

  const handleClick = async () => {
    if (paid) {
      const target = `/checkout/${courseId}`
      if (!isAuthenticated) {
        goToLogin(target, 'auth_required')
        return
      }
      router.push(target)
      return
    }

    if (!isAuthenticated) {
      goToLogin(pathname, 'enroll_required')
      return
    }
    if (busyRef.current) return
    busyRef.current = true
    setLoading(true)
    try {
      await enrollFree()
    } finally {
      busyRef.current = false
      setLoading(false)
    }
  }

  const label = loading
    ? 'Enrolling…'
    : paid
      ? `Buy for ${formatINR(final)}`
      : 'Enroll now'

  if (paid && storefrontHref && sale && !sale.courseOpen) {
    if (compact) {
      return (
        <div role="status" className="space-y-1.5 text-center text-[13px] font-medium leading-tight text-amber-900">
          <p>Temporarily unavailable · <span lang="ml">ഇപ്പോൾ അഡ്മിഷൻ ഇല്ല</span></p>
          <Button asChild variant="outline" className="w-full min-h-11">
            <a href={storefrontProductsUrl(storefrontHref)}>Explore learning options</a>
          </Button>
        </div>
      )
    }
    return (
      <div role="status" className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-center text-sm text-amber-900">
        <p className="font-semibold">This course is temporarily unavailable to new students</p>
        <p lang="ml">ഈ കോഴ്സിലേക്ക് ഇപ്പോൾ പുതിയ അഡ്മിഷൻ ഇല്ല. നിലവിലുള്ള പഠിതാക്കൾക്ക് പഠനം തുടരാം.</p>
        {sale.readerOpen && <p>Can you already read Arabic? The Digital Reader is available now.</p>}
        <Button asChild variant="outline" className="w-full min-h-11 bg-white">
          <a href={storefrontProductsUrl(storefrontHref)}>Explore learning options</a>
        </Button>
      </div>
    )
  }

  // Courses sold on the central storefront: purchase there, never through the paused LMS checkout.
  if (paid && storefrontHref) {
    const offer = sale?.packageOffer
    if (compact && offer) {
      return (
        <div className="grid grid-cols-2 gap-2">
          <Button asChild className="min-h-11"><a href={storefrontHref}>Buy Course</a></Button>
          <Button asChild variant="outline" className="min-h-11 whitespace-normal text-[13px] leading-tight"><a href={offer.href}>Explore Complete Package</a></Button>
        </div>
      )
    }
    return (
      <div className="space-y-2">
        <Button asChild size="lg" className="w-full min-h-11">
          <a href={storefrontHref}>Buy Course{` · ${formatINR(sale?.coursePrice ?? final)}`}</a>
        </Button>
        {offer && (
          <>
            <Button asChild size="lg" variant="outline" className="w-full min-h-11">
              <a href={offer.href}>Explore Complete Package</a>
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {offer.extra !== null
                ? `For ${formatINR(offer.extra)} more than the course alone, you also get the full Digital Reader.`
                : 'The course and the full Digital Reader together.'}
              {offer.saving !== null && ` You save ${formatINR(offer.saving)}.`}
            </p>
          </>
        )}
      </div>
    )
  }

  return (
    <Button
      type="button"
      onClick={handleClick}
      disabled={loading}
      size="lg"
      className="w-full min-h-11"
    >
      {label}
    </Button>
  )
}
