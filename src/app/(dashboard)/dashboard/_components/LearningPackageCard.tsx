import Link from 'next/link'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { READER_URL, SUPPORT_WHATSAPP_URL, type RoadmapWeek } from '@/lib/learning-package'

/** Read → listen → speak: links this week's lesson to its matching Reader story. Links only; it grants nothing. */
export default function LearningPackageCard({ accessEnds, week }: { accessEnds: string | null; week: RoadmapWeek | null }) {
  const story = week?.story ?? null
  return (
    <section aria-labelledby="learning-package" className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 id="learning-package" className="text-lg font-bold text-slate-900">Practise with the Digital Reader</h2>
      {story ? (
        <>
          <p className="mt-1 text-sm text-slate-600">This week’s story: Lesson {story.lesson}, “{story.title}”. {story.why}</p>
          <p lang="ar" dir="rtl" className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-2xl font-semibold text-blue-900">{story.listen}</p>
          <p className="mt-3 text-sm text-slate-700"><span className="font-semibold">Then say it yourself:</span> {story.speak}</p>
        </>
      ) : (
        <p className="mt-1 text-sm text-slate-600">
          {week ? 'No story matches this week. Watch the video again and repeat the words aloud, or read any story you like.' : 'Read and listen to the 40 stories alongside your course.'}
        </p>
      )}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <a href={`${READER_URL}/dashboard`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">
          Continue reading <ExternalLink aria-hidden className="h-4 w-4" /><span className="sr-only">(opens in a new tab)</span>
        </a>
        <Link href="/dashboard/learning-package" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold text-blue-700 hover:bg-blue-50">
          See the full plan <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-slate-600">The Reader comes with the Complete Package and has its own sign-in. Use the email from your order.</p>
      <p className="mt-4 border-t border-slate-100 pt-2 text-sm text-slate-600">
        {accessEnds ? <>Course access until <strong className="font-semibold text-slate-900">{accessEnds}</strong>. </> : null}
        <a href={SUPPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-blue-700 underline">Get help on WhatsApp</a>
      </p>
    </section>
  )
}
