import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { SeverityBadge, StatusBadge } from './Badges.jsx';
import { formatDate } from '../utils/format.js';

export function RowActions({ defect, onDelete }) {
  return (
    <div className="flex justify-end gap-1">
      <Link to={`/defects/${defect.code}`} className="icon-btn" aria-label={`View ${defect.code}`} title="View"><Eye size={17} /></Link>
      <Link to={`/defects/${defect.code}/edit`} className="icon-btn" aria-label={`Edit ${defect.code}`} title="Edit"><Pencil size={17} /></Link>
      <button onClick={() => onDelete(defect)} className="icon-btn hover:!text-stop" aria-label={`Delete ${defect.code}`} title="Delete"><Trash2 size={17} /></button>
    </div>
  );
}

// "Move to next stage" is offered straight from the register.
export function StatusSelect({ defect, statuses, onStatus }) {
  return (
    <label className="relative inline-block cursor-pointer rounded-md focus-within:ring-2 focus-within:ring-board" title="Change status">
      <StatusBadge status={defect.status} />
      <select aria-label={`Status of ${defect.code}`} value={defect.status} onChange={(e) => onStatus(defect, e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0">
        {statuses.map((s) => <option key={s}>{s}</option>)}
      </select>
    </label>
  );
}

export default function DefectTable({ defects, statuses, onStatus, onDelete }) {
  return (
    <div className="panel overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead className="bg-rail text-white">
          <tr>
            {['Code', 'Defect', 'Location', 'Severity', 'Status', 'Reported'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {defects.map((d, i) => (
            <tr key={d._id} className="page-in border-t border-edge transition-colors hover:bg-board/10" style={{ animationDelay: `${i * 35}ms` }}>
              <td className="px-4 py-3 font-display text-lg font-bold whitespace-nowrap">{d.code}</td>
              <td className="px-4 py-3">
                <Link to={`/defects/${d.code}`} className="font-semibold hover:underline">{d.title}</Link>
                <span className="block text-soft">{d.category}, reported by {d.inspector}</span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">km {d.km}<span className="block text-soft">{d.section}, {d.line} line</span></td>
              <td className="px-4 py-3"><SeverityBadge severity={d.severity} /></td>
              <td className="px-4 py-3"><StatusSelect defect={d} statuses={statuses} onStatus={onStatus} /></td>
              <td className="px-4 py-3 whitespace-nowrap">{formatDate(d.reportedOn)}</td>
              <td className="px-2 py-3"><RowActions defect={d} onDelete={onDelete} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
