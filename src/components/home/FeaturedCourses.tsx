import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { CatalogCourse } from '@/lib/catalog-courses'
import { CourseCard } from '@/components/courses/CourseCard'

export function FeaturedCourses({ courses }: { courses: CatalogCourse[] }) {
  if (courses.length === 0) return null

  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Choose your course
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Open a course to see its lessons and a free video before you decide.
            </p>
          </div>

          <Link
            href="/explore"
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white min-h-11 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
          >
            View all courses
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>

        {/* Course grid */}
        <ul className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
          {courses.map((course, idx) => (
            <li
              key={course.id}
              className={`min-w-0 ${idx >= 3 ? 'hidden lg:block' : idx >= 2 ? 'hidden sm:block' : ''}`}
            >
              <CourseCard course={course} variant="featured" priority={idx === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
