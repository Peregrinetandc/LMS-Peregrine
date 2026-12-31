/** Same shape as the learner dashboard, so the page does not jump when it arrives. */
export default function DashboardHomeLoading() {
  return (
    <div role="status" className="animate-pulse space-y-4 px-2 py-3 sm:space-y-5 sm:px-0 sm:py-0">
      <span className="sr-only">Loading your dashboard</span>
      <div className="h-96 rounded-2xl bg-blue-100 sm:h-72" />
      <div className="h-[32rem] rounded-2xl bg-slate-200/60 lg:h-52" />
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <div className="h-72 rounded-2xl bg-slate-200/60" />
        <div className="h-72 rounded-2xl bg-slate-200/60" />
      </div>
    </div>
  )
}
