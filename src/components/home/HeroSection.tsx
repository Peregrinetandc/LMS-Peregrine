import Link from 'next/link'

export function HeroSection() {
  return (
    <section className="bg-primary text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <p lang="ar" dir="rtl" className="w-fit text-3xl font-semibold text-gold sm:text-4xl">يا هلا والله</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl">
          Your spoken Arabic course is here.
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/85">
          Sign in to watch your lessons, take the quizzes and carry on from where you stopped.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-gold px-7 text-base font-bold text-blue-950 transition hover:brightness-105 focus-visible:outline-white">
            Sign in to my course
          </Link>
          <Link href="/explore" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/40 px-7 text-base font-semibold text-white transition hover:bg-white/10 focus-visible:outline-white">
            See the course
          </Link>
        </div>
        <p className="mt-5 text-sm text-white/80">Just paid? Use the email from your order. Your invitation may be in Spam.</p>
      </div>
    </section>
  )
}
