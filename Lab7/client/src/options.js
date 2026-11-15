export const DEFECT_TYPES = ['Crack', 'Misalignment', 'Surface Wear', 'Loose Fastener', 'Corrosion', 'Ballast Wash-out', 'Other']
export const SEVERITIES = ['Low', 'Medium', 'High']
export const STATUSES = ['Open', 'In Progress', 'Resolved']

export const today = () => new Date().toISOString().slice(0, 10)

export const emptyForm = () => ({
  inspector: '',
  section: '',
  km: '',
  reportedOn: today(),
  defectType: DEFECT_TYPES[0],
  severity: 'Medium',
  status: 'Open',
  note: '',
})

// Same normalisation the server uses, so the form can warn before submitting
export const dupKey = (d) =>
  `${String(d.section || '').trim().toLowerCase()}|${Number(d.km)}|${String(d.defectType || '').trim().toLowerCase()}`

export const hasLocation = (d) => String(d.section || '').trim() !== '' && String(d.km) !== '' && !Number.isNaN(Number(d.km))

export const formatDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export const validate = (f) => {
  const e = {}
  if (!f.inspector.trim()) e.inspector = 'Enter the inspector name'
  if (!f.section.trim()) e.section = 'Enter the section'
  if (String(f.km).trim() === '' || Number.isNaN(Number(f.km))) e.km = 'Enter the kilometre marker'
  else if (Number(f.km) < 0) e.km = 'Kilometre marker cannot be negative'
  if (!f.reportedOn) e.reportedOn = 'Pick the report date'
  return e
}
