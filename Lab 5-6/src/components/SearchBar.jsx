function SearchBar({ value, onChange }) {
  return (
    <input
      className="search"
      type="search"
      value={value}
      onChange={onChange}
      placeholder="Search by inspector, section, defect type or note…"
      aria-label="Search defect reports"
    />
  )
}

export default SearchBar
