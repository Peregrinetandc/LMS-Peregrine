import Link from 'next/link'
import { BookOpen, ExternalLink } from 'lucide-react'
import { READER_URL } from '@/lib/learning-package'

export default function LearningPackageCard({ accessEnds }: { accessEnds: string | null }) {
  return (
    <section aria-labelledby="learning-package" className="rounded-2xl border border-[#c5a059]/35 bg-white p-5 shadow-sm">
      <h2 id="learning-package" className="text-[15px] font-bold text-[#022c22]">My Learning Package</h2>
      <p className="mt-1 text-sm text-slate-600">
        {accessEnds ? `Your course access runs until ${accessEnds}.` : 'Use your course and the Digital Reader together.'}
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Link href="/dashboard/learning-package" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#064e3b] px-4 text-sm font-semibold text-white transition hover:bg-[#022c22]">
          See my learning plan
        </Link>
        <a href={`${READER_URL}/dashboard`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#c5a059]/50 bg-[#fcfaf7] px-4 text-sm font-semibold text-[#022c22] transition hover:bg-[#f7f4ed]">
          <BookOpen aria-hidden className="h-4 w-4 text-[#064e3b]" /> Open my book <ExternalLink aria-hidden className="h-3.5 w-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
      <p className="mt-2.5 text-xs text-slate-500">The Digital Reader comes with the Complete Package. It has its own sign-in: use the email from your order.</p>
    </section>
  )
}
