import { useRef } from 'react'
import Collapse from './Collapse'
import SegmentedRadio from './SegmentedRadio'
import { DEFECT_TYPES, SEVERITIES, STATUSES, formatDate } from '../options'

function Field({ label, error, children }) {
  const last = useRef('')
  if (error) last.current = error
  return (
    <div className={`field ${error ? 'bad' : ''}`}>
      <label>
        <span className="field-label">{label}</span>
        {children}
      </label>
      <Collapse open={!!error}>
        <span className="field-error">{last.current}</span>
      </Collapse>
    </div>
  )
}

export default function DefectForm({ form, errors, editing, saving, duplicateHint, onChange, onSubmit, onCancel, onViewDuplicate }) {
  const lastDup = useRef(null)
  if (duplicateHint) lastDup.current = duplicateHint
  const dup = lastDup.current

  const set = (e) => onChange(e.target.name, e.target.value)

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(false)
      }}
    >
      <h2 key={editing ? 'edit' : 'new'} className="form-title">
        {editing ? 'Edit defect report' : 'File a defect report'}
      </h2>

      <Field label="Inspector" error={errors.inspector}>
        <input name="inspector" value={form.inspector} onChange={set} autoComplete="off" />
      </Field>

      <div className="two">
        <Field label="Section" error={errors.section}>
          <input name="section" value={form.section} onChange={set} placeholder="Section 14B" autoComplete="off" />
        </Field>
        <Field label="Kilometre" error={errors.km}>
          <input name="km" type="number" step="0.1" min="0" value={form.km} onChange={set} />
        </Field>
      </div>

      <div className="two">
        <Field label="Defect type">
          <select name="defectType" value={form.defectType} onChange={set}>
            {DEFECT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Reported on" error={errors.reportedOn}>
          <input name="reportedOn" type="date" value={form.reportedOn} onChange={set} />
        </Field>
      </div>

      <SegmentedRadio name="severity" label="Severity" options={SEVERITIES} value={form.severity} onChange={onChange} />
      <SegmentedRadio name="status" label="Status" options={STATUSES} value={form.status} onChange={onChange} />

      <Field label="Note">
        <textarea name="note" rows="3" value={form.note} onChange={set} />
      </Field>

      <Collapse open={!!duplicateHint}>
        {dup && (
          <div className="dup-hint" role="alert">
            <p>
              <strong>Already reported.</strong> {dup.defectType} at {dup.section}, km {dup.km} is still {dup.status.toLowerCase()} (filed by{' '}
              {dup.inspector} on {formatDate(dup.reportedOn)}).
            </p>
            <button type="button" className="link" onClick={() => onViewDuplicate(dup.id)}>
              Show that report
            </button>
          </div>
        )}
      </Collapse>

      <div className="form-actions">
        <button type="submit" className="btn primary" disabled={saving}>
          <span className={`spinner ${saving ? 'on' : ''}`} aria-hidden="true" />
          {editing ? 'Save changes' : 'Save report'}
        </button>
        <Collapse open={editing} className="inline">
          <button type="button" className="btn ghost" onClick={onCancel}>
            Cancel edit
          </button>
        </Collapse>
      </div>
    </form>
  )
}
