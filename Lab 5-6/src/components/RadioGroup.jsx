// Reusable group of radio buttons
function RadioGroup({ label, name, value, onChange, options }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="radio-row">
        {options.map((option) => (
          <label key={option} className={value === option ? 'radio-pill selected' : 'radio-pill'}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={onChange} />
            {option}
          </label>
        ))}
      </div>
    </div>
  )
}

export default RadioGroup
