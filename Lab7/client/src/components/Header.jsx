// The rail under the title doubles as a request indicator: a lamp travels along it
// while the app is talking to the server.
export default function Header({ busy }) {
  return (
    <header className="masthead">
      <div className="masthead-inner">
        <h1>TrackGuard AI</h1>
        <p>Railway defect reports, stored in MongoDB</p>
      </div>
      <div className="rail" data-busy={busy} aria-hidden="true">
        <span className="lamp" />
      </div>
    </header>
  )
}
