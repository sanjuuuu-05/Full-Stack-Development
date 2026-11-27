import { Link } from 'react-router-dom';
import { API_URL } from '../api/client.js';

export default function Footer() {
  return (
    <footer className="mt-10 bg-night text-blue-100">
      {/* a strip of rail and sleepers */}
      <div aria-hidden="true" className="h-4 border-y-2 border-slate-400/60"
        style={{ background: 'repeating-linear-gradient(90deg,#5b4636 0 7px,transparent 7px 22px)' }} />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="font-display text-2xl font-bold text-white">TrackGuard</p>
          <p className="mt-2 max-w-xs text-sm">Report track defects, follow repairs and keep every section safe to run.</p>
        </div>
        <ul className="space-y-2 text-sm">
          <li><Link className="hover:text-board" to="/">Control room</Link></li>
          <li><Link className="hover:text-board" to="/defects">Defect register</Link></li>
          <li><Link className="hover:text-board" to="/defects/new">Report a defect</Link></li>
          <li><Link className="hover:text-board" to="/api-console">API console</Link></li>
        </ul>
        <div className="text-sm">
          <p>Built with React, Tailwind CSS, Express and MongoDB.</p>
          <p className="mt-2 break-all text-blue-300">API: {API_URL}</p>
          <p className="mt-2 text-blue-300">Stations and records are sample data for a lab project.</p>
        </div>
      </div>
    </footer>
  );
}
