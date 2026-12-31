const steps = [
  { title: 'Watch', text: 'Short video lessons, taught in Malayalam. Go back to any lesson as often as you like.' },
  { title: 'Check', text: 'A quiz after each topic shows what you know and what to watch again.' },
  { title: 'Practise', text: 'Send in the assignment. With the Complete Package, use the same Arabic in the matching Reader story.' },
]

export function FeaturesSection() {
  return (
    <section className="border-t border-slate-200 bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">How each week works</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-blue-600 pt-4">
              <h3 className="text-lg font-bold text-slate-900"><span className="tabular-nums text-blue-600">{i + 1}.</span> {s.title}</h3>
              <p className="mt-1.5 text-base leading-relaxed text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
