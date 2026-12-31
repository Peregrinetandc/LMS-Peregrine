import { PEREGRINE_AI_ENABLED, PEREGRINE_AI_HREF } from '@/lib/peregrine-ai'
import Link from 'next/link'
import Image from 'next/image'
import { LogOut, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DashboardNavDrawer, { type NavLinkSections } from '@/components/DashboardNavDrawer'
import NotificationBell from '@/components/notifications/NotificationBell'


export type SiteNavbarUser = {
  name: string
  roleLabel: string
  isAdmin: boolean
  isInstructor: boolean
  isCardCoordinator: boolean
  isLearner: boolean
  navSections: NavLinkSections
}

export function SiteNavbar({ user }: { user?: SiteNavbarUser }) {
  const homeHref = user ? '/dashboard' : '/'

  return (
    <nav className="sticky top-0 z-30 border-b border-[#c5a059]/35 bg-[#022c22] text-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-16 min-w-0 items-center justify-between gap-2 py-2 sm:gap-3">
          <div className="flex min-w-0 items-center gap-4">
            <Link href={homeHref} className="flex min-w-0 items-center gap-2 shrink">
              <Image
                src="/logo.png"
                alt="Peregrine Academy"
                width={45}
                height={45}
                className="h-9 w-9 shrink-0 rounded-full border border-[#c5a059]/40 sm:h-10 sm:w-10"
              />
              <span className="truncate text-sm font-bold tracking-wide text-white sm:text-base">
                Peregrine Academy
              </span>
            </Link>
            {/* Visitors only: signed-in learners get one navigation, with no shop link. */}
            {!user && (
            <div className="hidden items-center gap-3 border-l border-white/15 pl-4 text-xs font-semibold text-emerald-100/85 md:flex">
              <a href="https://peregrineacademy.in/" className="transition hover:text-[#e4caa0]">
                Home
              </a>
              <a href="https://arabic.peregrineacademy.in/dashboard" className="transition hover:text-[#e4caa0]">
                Digital Reader
              </a>
              <Link href={homeHref} className="border-b border-[#c5a059] pb-0.5 text-white">
                Course
              </Link>
            </div>
            )}
          </div>

          {user ? <AuthedActions user={user} /> : <PublicActions />}
        </div>
      </div>
    </nav>
  )
}

function PublicActions() {
  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
      <Button variant="ghost" size="sm" asChild className="hidden px-2 text-emerald-50 hover:bg-white/10 hover:text-white sm:inline-flex sm:px-3">
        <Link href="/explore">Explore</Link>
      </Button>
      <Button variant="ghost" size="sm" asChild className="px-2 text-emerald-50 hover:bg-white/10 hover:text-white sm:px-3">
        <Link href="/login">Sign in</Link>
      </Button>
      <Button size="sm" asChild className="bg-[#e4caa0] px-3 font-bold text-[#022c22] hover:bg-[#c5a059] sm:px-4">
        <Link href="/signup" aria-label="Get started with Peregrine">
          Get started
        </Link>
      </Button>
    </div>
  )
}

function AuthedActions({ user }: { user: SiteNavbarUser }) {
  const { name, roleLabel, isAdmin, isInstructor, isCardCoordinator, isLearner, navSections } = user
  const roleChipClass = isAdmin
    ? 'bg-red-500/20 text-red-100 border border-red-300/30 capitalize'
    : isCardCoordinator
      ? 'bg-amber-400/20 text-amber-100 border border-amber-300/30'
      : isInstructor
        ? 'bg-purple-500/20 text-purple-100 border border-purple-300/30 capitalize'
        : 'bg-emerald-500/20 text-[#e4caa0] border border-[#c5a059]/40 capitalize'

  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-3">
      <NotificationBell />
      <div className="hidden flex-col items-end sm:flex">
        <span className="text-sm font-semibold text-white">{name}</span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${roleChipClass}`}>
          {roleLabel}
        </span>
      </div>
      {PEREGRINE_AI_ENABLED && (
      <a
        href={PEREGRINE_AI_HREF}
        target="_blank"
        rel="noopener noreferrer"
        title="Peregrine AI"
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[#e4caa0] transition hover:bg-white/10"
      >
        <Sparkles className="h-4 w-4 shrink-0" />
        <span className="hidden text-sm font-semibold sm:inline">AI</span>
      </a>
      )}
      <form action="/auth/signout" method="post" className="hidden sm:block">
        <button
          type="submit"
          title="Sign out"
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-emerald-100/80 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </form>
      <DashboardNavDrawer
        name={name}
        role={roleLabel}
        sections={navSections}
        hideTriggerBelowLg={isLearner}
      />
    </div>
  )
}
