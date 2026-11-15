import useCountUp from '../hooks/useCountUp'

function Stat({ label, value, tone }) {
  const shown = useCountUp(value)
  return (
    <div className={`stat ${tone || ''}`}>
      <span className="stat-num">{shown}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

export default function StatsBar({ defects }) {
  const count = (s) => defects.filter((d) => d.status === s).length
  return (
    <section className="stats" aria-label="Summary">
      <Stat label="Total reports" value={defects.length} />
      <Stat label="Open" value={count('Open')} tone="open" />
      <Stat label="In progress" value={count('In Progress')} tone="progress" />
      <Stat label="Resolved" value={count('Resolved')} tone="resolved" />
    </section>
  )
}
