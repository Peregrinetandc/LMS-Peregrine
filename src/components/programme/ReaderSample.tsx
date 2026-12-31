'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ExternalLink, Pause, Play } from 'lucide-react'
import { READER_SAMPLE_URL, SAMPLE_LESSON } from '@/lib/programme'

/** Lesson 1 of the Reader, readable and playable here without signing in. */
export function ReaderSample() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const [playAll, setPlayAll] = useState(false)
  const [failed, setFailed] = useState(false)

  const stop = useCallback(() => {
    audioRef.current?.pause()
    setActive(null)
    setPlayAll(false)
  }, [])
  useEffect(() => () => audioRef.current?.pause(), [])

  const play = (index: number, continueAfter: boolean) => {
    const audio = (audioRef.current ??= new Audio())
    setFailed(false)
    setPlayAll(continueAfter)
    setActive(index)
    audio.onended = () => (continueAfter && index + 1 < SAMPLE_LESSON.lines.length ? play(index + 1, true) : stop())
    audio.src = SAMPLE_LESSON.lines[index].audio
    audio.play().catch((error: unknown) => {
      // Starting another line interrupts the previous one; that is not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return
      stop()
      setFailed(true)
    })
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-brand-gold/40 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-gold/25 px-4 py-4 sm:px-6">
        <div>
          <h3 className="font-display text-xl font-semibold text-brand-ink">{SAMPLE_LESSON.title}</h3>
          <p lang="ar" dir="rtl" className="font-arabic text-left text-lg text-slate-600">{SAMPLE_LESSON.titleAr}</p>
        </div>
        <button type="button" onClick={() => (playAll ? stop() : play(0, true))} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-ink">
          {playAll ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
          {playAll ? 'Stop' : 'Play the whole story'}
        </button>
      </div>
      <p className="px-4 pt-4 text-sm leading-relaxed text-slate-600 sm:px-6">{SAMPLE_LESSON.context}</p>
      <ol dir="rtl" className="max-h-[26rem] space-y-1 overflow-y-auto px-2 py-4 sm:px-4" tabIndex={0} aria-label="Story lines">
        {SAMPLE_LESSON.lines.map((line, i) => {
          const on = active === i
          return (
            <li key={line.audio}>
              <button type="button" onClick={() => (on ? stop() : play(i, false))} aria-pressed={on} className={`flex w-full items-start gap-3 rounded-lg px-2 py-2 text-right ${on ? 'bg-emerald-50' : 'hover:bg-brand-ivory'}`}>
                <span className={`mt-1 flex size-8 shrink-0 items-center justify-center rounded-full ${on ? 'bg-brand text-white' : 'bg-brand-ivory text-brand ring-1 ring-brand-gold/40'}`}>
                  {on ? <Pause aria-hidden className="size-3.5" /> : <Play aria-hidden className="size-3.5" />}
                  <span className="sr-only">{on ? 'Stop' : 'Play'} line {i + 1}</span>
                </span>
                <span lang="ar" className="font-arabic text-xl leading-loose text-brand-ink">
                  <span className="text-[#8a6a2c]">{line.speaker}: </span>{line.text}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      {failed && <p role="alert" className="px-4 pb-3 text-sm text-red-700 sm:px-6">The audio did not start. Check your connection and tap again.</p>}
      <details className="border-t border-brand-gold/25 px-4 py-1 sm:px-6">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-brand">Key words from this story</summary>
        <table className="mb-4 w-full text-sm">
          <thead><tr className="text-left text-slate-500"><th scope="col" className="py-1 font-medium">Gulf</th><th scope="col" className="py-1 font-medium">Meaning</th><th scope="col" className="py-1 text-right font-medium">Fusha</th></tr></thead>
          <tbody>
            {SAMPLE_LESSON.vocabulary.map((w) => (
              <tr key={w.khaliji} className="border-t border-slate-100">
                <td lang="ar" dir="rtl" className="font-arabic py-1.5 text-left text-lg text-brand-ink">{w.khaliji}</td>
                <td className="py-1.5 text-slate-700">{w.meaning}</td>
                <td lang="ar" dir="rtl" className="font-arabic py-1.5 text-right text-lg text-slate-600">{w.fusha}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <div className="border-t border-brand-gold/25 px-4 py-1 sm:px-6">
        <a href={READER_SAMPLE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand underline underline-offset-4">
          Open the full free sample <ExternalLink aria-hidden className="size-4" /><span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  )
}
