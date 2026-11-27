import { useRef, useState } from 'react';
import { CircleAlert, Save } from 'lucide-react';
import { useMeta } from '../context/MetaContext.jsx';
import { validateDefect } from '../utils/validate.js';
import { today, SEVERITY_COLOR } from '../utils/format.js';

const EMPTY = {
  title: '', category: '', severity: '', status: 'Open', section: '', line: '', km: '',
  inspector: '', inspectorEmail: '', reportedOn: today(), speedLimit: '', notes: '',
};

export const toFormValues = (defect) => {
  if (!defect) return { ...EMPTY };
  const values = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, defect[k] ?? '']));
  values.reportedOn = defect.reportedOn.slice(0, 10);
  return values;
};

function Field({ name, label, error, hint, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {error
        ? <p id={`${name}-error`} className="pop-in mt-1.5 flex items-start gap-1.5 text-sm font-medium text-stop dark:text-red-400"><CircleAlert size={15} className="mt-0.5 shrink-0" />{error}</p>
        : hint && <p className="mt-1.5 text-sm text-soft">{hint}</p>}
    </div>
  );
}

// A row of large buttons that behaves like radio buttons.
function Choice({ name, options, value, onChange, error }) {
  return (
    <div role="radiogroup" id={name} className="grid auto-cols-fr grid-flow-col gap-2">
      {options.map((option) => {
        const color = SEVERITY_COLOR[option] ?? '#ffc620';
        return (
          <label key={option} className={`flex cursor-pointer items-center justify-center rounded-lg border-2 px-1 py-2 text-sm font-semibold transition hover:-translate-y-0.5 has-focus-visible:ring-4 has-focus-visible:ring-board/50 ${error ? 'border-stop' : 'border-edge'}`}
            style={value === option ? { borderColor: color, background: `${color}2b` } : undefined}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={onChange} className="sr-only" />
            {option}
          </label>
        );
      })}
    </div>
  );
}

export default function DefectForm({ initial, submitLabel, onSubmit, onCancel, onValues, values }) {
  const meta = useMeta();
  const form = useRef(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [shake, setShake] = useState(false);
  const section = meta.sections.find((s) => s.id === values.section);

  const change = (event) => {
    const { name, value } = event.target;
    onValues({ ...values, [name]: value });
    if (errors[name]) setErrors(({ [name]: _, ...rest }) => rest);
  };

  const showErrors = (found) => {
    setErrors(found);
    setShake(true);
    // Move the user to the first problem.
    requestAnimationFrame(() => {
      const first = form.current?.querySelector('[data-invalid="true"]');
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      first?.querySelector('input, select, textarea')?.focus({ preventScroll: true });
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validateDefect(values, meta.sections);
    if (Object.keys(found).length) return showErrors(found);
    setSaving(true);
    try {
      await onSubmit({
        ...values,
        km: Number(values.km),
        speedLimit: values.speedLimit === '' ? null : Number(values.speedLimit),
      });
    } catch (error) {
      showErrors(error.errors ?? {});
    } finally {
      setSaving(false);
    }
  };

  const input = (name, extra = {}) => ({
    id: name, name, value: values[name], onChange: change,
    className: `field ${errors[name] ? 'field-error' : ''}`,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    ...extra,
  });
  const field = (name, label, children, more = {}) => (
    <div data-invalid={Boolean(errors[name])} className={more.className}>
      <Field name={name} label={label} error={errors[name]} hint={more.hint}>{children}</Field>
    </div>
  );
  const options = (list) => list.map((v) => <option key={v}>{v}</option>);
  const count = Object.keys(errors).length;
  const done = ['title', 'category', 'severity', 'section', 'line', 'km', 'inspector', 'inspectorEmail', 'reportedOn']
    .filter((k) => String(values[k]).trim()).length;

  return (
    <form ref={form} onSubmit={submit} noValidate className={`panel space-y-8 p-5 sm:p-7 ${shake ? 'shake' : ''}`} onAnimationEnd={() => setShake(false)}>
      <div>
        <div className="flex justify-between text-sm text-soft"><span>Required fields filled</span><span>{done} of 9</span></div>
        <div className="mt-1.5 h-2 rounded-full bg-page"><div className="h-full rounded-full bg-clear transition-[width] duration-500" style={{ width: `${(done / 9) * 100}%` }} /></div>
      </div>
      {count > 0 && <p role="alert" className="rounded-lg bg-stop/10 px-4 py-3 font-semibold text-stop dark:text-red-400">Check {count} {count === 1 ? 'field' : 'fields'} marked below.</p>}

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-display text-2xl font-bold">What is wrong</legend>
        {field('title', 'Title', <input {...input('title', { maxLength: 80, placeholder: 'Hairline crack on rail head' })} />, { className: 'sm:col-span-2', hint: `${values.title.length} of 80 characters` })}
        {field('category', 'Category', <select {...input('category')}><option value="">Choose a category</option>{options(meta.categories)}</select>)}
        {field('status', 'Status', <select {...input('status')}>{options(meta.statuses)}</select>)}
        {field('severity', 'Severity', <Choice name="severity" options={meta.severities} value={values.severity} onChange={change} error={errors.severity} />, { className: 'sm:col-span-2' })}
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-display text-2xl font-bold">Where it is</legend>
        {field('section', 'Section',
          <select {...input('section')}><option value="">Choose a section</option>{meta.sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>)}
        {field('line', 'Line', <Choice name="line" options={meta.lines} value={values.line} onChange={change} error={errors.line} />)}
        {field('km', 'Kilometre', <input type="number" step="0.1" {...input('km', { placeholder: section ? String(section.startKm + 1.5) : '27.4' })} />,
          { hint: section ? `This section runs from km ${section.startKm} to km ${section.endKm}` : 'Choose a section to see its range' })}
        {field('speedLimit', 'Speed limit in km/h', <input type="number" min="10" max="130" step="5" {...input('speedLimit', { placeholder: 'Leave empty for none' })} />,
          { hint: values.severity === 'Critical' && values.status !== 'Resolved' ? 'Required for a critical defect' : 'Optional, 10 to 130' })}
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-display text-2xl font-bold">Who found it</legend>
        {field('inspector', 'Inspector name', <input {...input('inspector', { autoComplete: 'name', placeholder: 'Asha Menon' })} />)}
        {field('inspectorEmail', 'Inspector email', <input type="email" {...input('inspectorEmail', { autoComplete: 'email', placeholder: 'asha@trackguard.example' })} />)}
        {field('reportedOn', 'Report date', <input type="date" max={today()} {...input('reportedOn')} />)}
        {field('notes', 'Notes', <textarea rows="4" {...input('notes', { maxLength: 500, placeholder: 'What you saw and any temporary fix' })} />,
          { className: 'sm:col-span-2', hint: `${values.notes.length} of 500 characters` })}
      </fieldset>

      <div className="flex flex-wrap justify-end gap-3 border-t border-edge pt-5">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn-ghost" onClick={() => { onValues({ ...initial }); setErrors({}); }}>Reset form</button>
        <button type="submit" className="btn btn-primary" disabled={saving}><Save size={17} />{saving ? 'Saving' : submitLabel}</button>
      </div>
    </form>
  );
}
