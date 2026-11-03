// Reusable labelled input (text, number, date) and textarea
function TextField({ label, name, type = 'text', value, onChange, placeholder, multiline = false }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {multiline ? (
        <textarea id={name} name={name} rows="3" value={value} onChange={onChange} placeholder={placeholder} />
      ) : (
        <input id={name} name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} />
      )}
    </div>
  )
}

export default TextField
