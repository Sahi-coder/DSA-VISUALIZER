function ComplexityCard({ complexity }) {
  if (!complexity) {
    return null
  }

  const fifthMetric = complexity.requirement
    ? { label: complexity.requirementLabel ?? 'Input', value: complexity.requirement }
    : { label: 'Stable', value: complexity.stable }

  const metrics = [
    { label: 'Best Time', value: complexity.best },
    { label: 'Average Time', value: complexity.average },
    { label: 'Worst Time', value: complexity.worst },
    { label: 'Space', value: complexity.space },
    fifthMetric,
  ]

  return (
    <section
      aria-label="Time and Space Complexity"
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Complexity Summary
      </h2>
      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {metrics.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950"
          >
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              {item.label}
            </dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default ComplexityCard
