import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { SiteNavbar } from '@/components/site/SiteNavbar'
import { ProgrammePage } from '@/components/programme/ProgrammePage'
import { groupModulesBySection } from '@/lib/course-modules'
import { PROGRAMME } from '@/lib/programme'

export const metadata: Metadata = {
  title: { absolute: `${PROGRAMME.name} | Peregrine Academy` },
  description: 'An 8-week Spoken Emirati Arabic course taught in Malayalam, and a Reader with 40 Gulf Arabic stories. Try a lesson and a story free.',
  alternates: { canonical: 'https://learn.peregrineacademy.in/' },
}

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  const [course, modules, sections] = await Promise.all([
    supabase.from('courses').select('demo_video_url').eq('id', PROGRAMME.courseId).maybeSingle(),
    supabase.from('modules').select('id, title, type, sort_order, week_index, section_id').eq('course_id', PROGRAMME.courseId).order('sort_order', { ascending: true }),
    supabase.from('sections').select('id, title, sort_order').eq('course_id', PROGRAMME.courseId).order('sort_order', { ascending: true }),
  ])

  return (
    <div className="min-h-screen bg-brand-ivory">
      <SiteNavbar />
      <main>
        <ProgrammePage
          demoVideoUrl={course.data?.demo_video_url ?? null}
          sections={groupModulesBySection(modules.data ?? [], sections.data ?? [])}
        />
      </main>
    </div>
  )
}
