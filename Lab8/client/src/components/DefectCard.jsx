import { Link } from 'react-router-dom';
import { MapPin, User, Gauge } from 'lucide-react';
import { SeverityBadge } from './Badges.jsx';
import { RowActions, StatusSelect } from './DefectTable.jsx';
import { formatDate, SEVERITY_COLOR } from '../utils/format.js';

export default function DefectCard({ defect: d, statuses, onStatus, onDelete, delay = 0 }) {
  return (
    <article className="panel pop-in flex flex-col overflow-hidden transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl" style={{ animationDelay: `${delay}ms` }}>
      <span aria-hidden="true" className="h-1.5" style={{ background: SEVERITY_COLOR[d.severity] }} />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <span className="font-display text-xl font-bold">{d.code}</span>
          <StatusSelect defect={d} statuses={statuses} onStatus={onStatus} />
        </div>
        <h3 className="text-2xl leading-tight"><Link to={`/defects/${d.code}`} className="hover:underline">{d.title}</Link></h3>
        <div className="flex flex-wrap items-center gap-2 text-sm"><SeverityBadge severity={d.severity} /><span className="text-soft">{d.category}</span></div>
        <ul className="space-y-1.5 text-sm text-soft">
          <li className="flex items-center gap-2"><MapPin size={15} />km {d.km}, {d.section}, {d.line} line</li>
          <li className="flex items-center gap-2"><User size={15} />{d.inspector}</li>
          <li className="flex items-center gap-2"><Gauge size={15} />{d.speedLimit && d.status !== 'Resolved' ? `${d.speedLimit} km/h limit` : 'No speed limit'}</li>
        </ul>
        <div className="mt-auto flex items-center justify-between border-t border-edge pt-2">
          <span className="text-sm text-soft">{formatDate(d.reportedOn)}</span>
          <RowActions defect={d} onDelete={onDelete} />
        </div>
      </div>
    </article>
  );
}
