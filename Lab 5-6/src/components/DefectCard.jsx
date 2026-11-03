import Badge from './Badge.jsx'

// One defect report with its Edit and Delete buttons
function DefectCard({ defect, onEdit, onDelete }) {
  return (
    <article className="card">
      <div className="card-top">
        <h3>
          {defect.section} <span className="km">KM {defect.km}</span>
        </h3>
        <div className="badges">
          <Badge text={defect.severity} kind={defect.severity.toLowerCase()} />
          <Badge text={defect.status} kind={defect.status.toLowerCase().replace(' ', '-')} />
        </div>
      </div>
      <p className="defect-type">{defect.defectType}</p>
      <p className="note">{defect.note}</p>
      <div className="card-bottom">
        <span className="meta">
          {defect.inspector} · {defect.reportedOn}
        </span>
        <div className="card-actions">
          <button className="btn btn-ghost" onClick={() => onEdit(defect)}>
            Edit
          </button>
          <button className="btn btn-danger" onClick={() => onDelete(defect.id)}>
            Delete
          </button>
        </div>
      </div>
    </article>
  )
}

export default DefectCard
