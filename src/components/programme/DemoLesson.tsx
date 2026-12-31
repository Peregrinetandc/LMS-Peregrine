'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'
import VideoModule from '@/components/VideoModule'
import { extractYouTubeId, isValidDemoVideoUrl } from '@/lib/video-url'

/** The course's own free first lesson. YouTube loads only after the visitor presses play. */
export function DemoLesson({ videoUrl }: { videoUrl: string | null }) {
  const [playing, setPlaying] = useState(false)
  const id = videoUrl ? extractYouTubeId(videoUrl) : null
  if (!videoUrl || !isValidDemoVideoUrl(videoUrl)) return null
  // The course editor also accepts Vimeo.
  if (!id) return <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black"><VideoModule contentUrl={videoUrl} className="size-full" /></div>
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-brand-ink ring-1 ring-brand-gold/40">
      {playing ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title="Free lesson: Greetings and self-introduction"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label="Play the free lesson: Greetings and self-introduction" className="group absolute inset-0 size-full text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="size-full object-cover" />
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-ink/90 via-brand-ink/20 to-transparent" />
          <span aria-hidden className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-goldlight text-brand-ink shadow-lg transition-transform group-hover:scale-105">
            <Play className="ml-1 size-7 fill-current" />
          </span>
          <span className="absolute inset-x-0 bottom-0 p-4 text-white">
            <span className="block font-semibold">Week 1: Greetings and self-introduction</span>
            <span className="block text-sm text-white/80">Free lesson, taught in Malayalam</span>
          </span>
        </button>
      )}
    </div>
  )
}
