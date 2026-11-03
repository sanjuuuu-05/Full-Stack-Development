function StatsBar({ total, open, high }) {
  return (
    <div className="stats">
      <div className="stat">
        <span className="stat-number">{total}</span>
        <span className="stat-label">Total reports</span>
      </div>
      <div className="stat">
        <span className="stat-number">{open}</span>
        <span className="stat-label">Still open</span>
      </div>
      <div className="stat">
        <span className="stat-number stat-hot">{high}</span>
        <span className="stat-label">High severity</span>
      </div>
    </div>
  )
}

export default StatsBar
