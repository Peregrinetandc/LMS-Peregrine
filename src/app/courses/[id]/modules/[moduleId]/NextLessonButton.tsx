'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query/query-keys'

interface NextLessonButtonProps {
  courseId: string
  currentModuleId: string
  nextModule: { id: string; title: string; locked: boolean; unlockAt: string | null } | null
  initialCompleted: boolean
  nextDisabledReason: string
}

export default function NextLessonButton({ 
  courseId, 
  currentModuleId,
  nextModule, 
  initialCompleted, 
  nextDisabledReason 
}: NextLessonButtonProps) {
  const queryClient = useQueryClient()
  const moduleProgressQuery = useQuery({
    queryKey: queryKeys.moduleProgress({ moduleId: currentModuleId }),
    queryFn: async () => ({ completed: initialCompleted }),
    initialData: { completed: initialCompleted },
    enabled: false,
    staleTime: Infinity,
  })
  const isCompleted = Boolean(moduleProgressQuery.data?.completed)
  const quizInProgress = useQuery({
    queryKey: queryKeys.quizInProgress(),
    queryFn: () => false,
    initialData: false,
    enabled: false,
    staleTime: Infinity,
  }).data

  useEffect(() => {
    if (!initialCompleted) return
    queryClient.setQueryData(queryKeys.moduleProgress({ moduleId: currentModuleId }), {
      completed: true,
    })
  }, [currentModuleId, initialCompleted, queryClient])

  if (!nextModule) return null
  if (quizInProgress) return null

  const canGoNext = isCompleted && !nextModule.locked

  return (
    <div className="space-y-2 pt-2">
      <div className="flex justify-end">
        {canGoNext ? (
          <Link
            href={`/courses/${courseId}/modules/${nextModule.id}`}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 sm:w-auto text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <span className="truncate">Next: {nextModule.title}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-slate-200 px-5 py-2.5 sm:w-auto text-sm font-semibold text-slate-600"
            title={nextDisabledReason}
          >
            Next lesson
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
      {!canGoNext && (
        <p className="text-right text-xs text-slate-500">{nextDisabledReason}</p>
      )}
    </div>
  )
}