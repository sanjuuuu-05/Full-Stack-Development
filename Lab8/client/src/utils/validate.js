import { today } from './format.js';

// The same rules as the Mongoose model. The server checks again, so this is for quick feedback.
export function validateDefect(values, sections) {
  const errors = {};
  const required = {
    title: 'Title', category: 'Category', severity: 'Severity', section: 'Section', line: 'Line',
    km: 'Kilometre', inspector: 'Inspector name', inspectorEmail: 'Inspector email', reportedOn: 'Report date',
  };
  for (const [field, label] of Object.entries(required)) {
    if (!String(values[field] ?? '').trim()) errors[field] = `${label} is required`;
  }

  const title = values.title.trim();
  if (!errors.title && title.length < 5) errors.title = 'Title needs at least 5 characters';

  const section = sections.find((s) => s.id === values.section);
  if (!errors.km && section) {
    const km = Number(values.km);
    if (!Number.isFinite(km) || km < section.startKm || km > section.endKm) {
      errors.km = `Kilometre must be between ${section.startKm} and ${section.endKm} for this section`;
    }
  }
  if (!errors.inspector && !/^[A-Za-z][A-Za-z .'-]+$/.test(values.inspector.trim())) {
    errors.inspector = 'Use letters only, at least 2 characters';
  }
  if (!errors.inspectorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.inspectorEmail.trim())) {
    errors.inspectorEmail = 'Enter a valid email address';
  }
  if (!errors.reportedOn && values.reportedOn > today()) errors.reportedOn = 'Report date cannot be in the future';

  if (values.speedLimit !== '') {
    const speed = Number(values.speedLimit);
    if (speed < 10 || speed > 130) errors.speedLimit = 'Speed limit must be between 10 and 130 km/h';
  } else if (values.severity === 'Critical' && values.status !== 'Resolved') {
    errors.speedLimit = 'A critical defect needs a speed limit until it is resolved';
  }
  if (values.notes.length > 500) errors.notes = 'Notes can be at most 500 characters';
  return errors;
}
