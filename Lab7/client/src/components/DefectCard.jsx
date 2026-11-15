import { formatDate } from '../options'

const NEXT = { Open: 'Start work', 'In Progress': 'Mark resolved', Resolved: 'Reopen' }

export default function DefectCard({ defect: d, delay, leaving, highlight, onEdit, onDelete, onAdvance }) {
  const cls = ['card', `sev-${d.severity.toLowerCase()}`, leaving ? 'leaving' : '', highlight ? 'pulse' : '']
  return (
    <article id={`defect-${d.id}`} data-flip={d.id} className={cls.join(' ')} style={{ '--delay': `${delay}ms` }}>
      <div className="card-top">
        <h3>{d.defectType}</h3>
        <span className={`badge sev ${d.severity.toLowerCase()}`}>{d.severity}</span>
      </div>
      <p className="where">
        {d.section}, km {d.km}
      </p>
      {d.note && <p className="note">{d.note}</p>}
      <div className="card-meta">
        <span>{d.inspector}</span>
        <span>{formatDate(d.reportedOn)}</span>
        <span className={`badge status ${d.status.replace(' ', '-').toLowerCase()}`}>{d.status}</span>
      </div>
      <div className="card-actions">
        <button type="button" className="btn ghost" onClick={() => onAdvance(d)}>
          {NEXT[d.status]}
        </button>
        <button type="button" className="btn ghost" onClick={() => onEdit(d)}>
          Edit
        </button>
        <button type="button" className="btn ghost danger" onClick={() => onDelete(d)}>
          Delete
        </button>
      </div>
    </article>
  )
}
