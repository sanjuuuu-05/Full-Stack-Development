import TextField from './TextField.jsx'
import SelectField from './SelectField.jsx'
import RadioGroup from './RadioGroup.jsx'
import { SECTIONS, DEFECT_TYPES, SEVERITIES, STATUSES } from '../options.js'

// The same form is used to Create a new report and to Update an existing one
function DefectForm({ form, onChange, onSubmit, onCancel, isEditing, message }) {
  return (
    <form className="panel" onSubmit={onSubmit}>
      <h2>{isEditing ? 'Update defect report' : 'File a defect report'}</h2>

      <TextField label="Inspector name" name="inspector" value={form.inspector} onChange={onChange} placeholder="e.g. R. Adebayo" />
      <SelectField label="Track section" name="section" value={form.section} onChange={onChange} options={SECTIONS} placeholder="Select a section" />

      <div className="two-col">
        <TextField label="KM marker" name="km" type="number" value={form.km} onChange={onChange} placeholder="42.3" />
        <TextField label="Date" name="reportedOn" type="date" value={form.reportedOn} onChange={onChange} />
      </div>

      <RadioGroup label="Defect type" name="defectType" value={form.defectType} onChange={onChange} options={DEFECT_TYPES} />
      <RadioGroup label="Severity" name="severity" value={form.severity} onChange={onChange} options={SEVERITIES} />
      <SelectField label="Status" name="status" value={form.status} onChange={onChange} options={STATUSES} />

      <TextField label="Defect note" name="note" multiline value={form.note} onChange={onChange} placeholder="Describe what you see…" />

      {message && <p className="form-message">{message}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {isEditing ? 'Save changes' : 'File report'}
        </button>
        {isEditing && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default DefectForm
