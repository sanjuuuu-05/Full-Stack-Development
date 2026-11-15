// Radio group with a thumb that slides between options.
export default function SegmentedRadio({ name, label, options, value, onChange }) {
  const index = Math.max(0, options.indexOf(value))
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="seg" data-value={value} style={{ '--n': options.length, '--i': index }}>
        <span className="seg-thumb" aria-hidden="true" />
        {options.map((o) => (
          <label key={o} className={o === value ? 'on' : ''}>
            <input type="radio" name={name} value={o} checked={o === value} onChange={() => onChange(name, o)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
