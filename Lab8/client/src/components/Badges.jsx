import { CircleDot, Wrench, CircleCheck } from 'lucide-react';
import { SEVERITY_COLOR } from '../utils/format.js';

export function SeverityBadge({ severity }) {
  const color = SEVERITY_COLOR[severity];
  const bars = ['Low', 'Medium', 'High', 'Critical'].indexOf(severity) + 1;
  return (
    <span className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
      style={{ background: `${color}1f` }}>
      <span aria-hidden="true" className="flex items-end gap-0.5">
        {[1, 2, 3, 4].map((n) => (
          <i key={n} className="w-[3px] rounded-sm" style={{ height: 3 + n * 2, background: n <= bars ? color : 'var(--edge)' }} />
        ))}
      </span>
      {severity}
    </span>
  );
}

const STATUS = {
  Open: { icon: CircleDot, style: 'text-stop dark:text-red-400 border-current' },
  'In Progress': { icon: Wrench, style: 'text-amber-700 dark:text-amber-400 border-current' },
  Resolved: { icon: CircleCheck, style: 'text-clear dark:text-emerald-400 border-current' },
};

export function StatusBadge({ status }) {
  const { icon: Icon, style } = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${style}`}>
      <Icon size={13} />{status}
    </span>
  );
}
