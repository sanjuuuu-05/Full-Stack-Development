// Height-animated container: content slides open and closed instead of popping in.
export default function Collapse({ open, children, className = '' }) {
  return (
    <div className={`collapse ${open ? 'open' : ''} ${className}`} aria-hidden={!open}>
      <div className="collapse-inner">{children}</div>
    </div>
  )
}
