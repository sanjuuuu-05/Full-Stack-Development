import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SEVERITY_COLOR, formatDate } from '../utils/format.js';

// Becomes true just after the first paint, so bars can grow from zero.
function useGrown() {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setGrown(true), 60);
    return () => clearTimeout(timer);
  }, []);
  return grown;
}

export function CategoryBars({ items }) {
  const grown = useGrown();
  const navigate = useNavigate();
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <ul className="space-y-1">
      {[...items].sort((a, b) => b.count - a.count).map((item) => (
        <li key={item.name}>
          <button onClick={() => navigate(`/defects?category=${encodeURIComponent(item.name)}`)}
            className="group grid w-full cursor-pointer grid-cols-[9.5rem_1fr_2rem] items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-page">
            <span className="truncate font-medium">{item.name}</span>
            <span className="h-3 rounded-full bg-page group-hover:bg-edge">
              <span className="block h-full rounded-full bg-rail transition-[width] duration-1000 ease-out group-hover:bg-caution dark:bg-sky-400"
                style={{ width: grown ? `${(item.count / max) * 100}%` : 0 }} />
            </span>
            <span className="text-right font-semibold tabular-nums">{item.count}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function SeverityDonut({ items }) {
  const grown = useGrown();
  const navigate = useNavigate();
  const total = items.reduce((sum, i) => sum + i.count, 0);
  const R = 52;
  const length = 2 * Math.PI * R;
  let before = 0;

  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <svg viewBox="0 0 140 140" className="size-44" role="img" aria-label={`${total} active defects by severity`}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--edge)" strokeWidth="18" />
        {items.map((item) => {
          const part = total ? (item.count / total) * length : 0;
          const offset = before;
          before += part;
          return (
            <circle key={item.name} cx="70" cy="70" r={R} fill="none" stroke={SEVERITY_COLOR[item.name]} strokeWidth="18"
              strokeDasharray={`${grown ? Math.max(part - 1.5, 0) : 0} ${length}`} strokeDashoffset={-offset}
              transform="rotate(-90 70 70)" style={{ transition: 'stroke-dasharray 1s ease-out' }} />
          );
        })}
        <text x="70" y="72" textAnchor="middle" fontSize="34" fontWeight="700" fill="var(--ink)" className="font-display">{total}</text>
        <text x="70" y="90" textAnchor="middle" fontSize="12" fill="var(--soft)">active</text>
      </svg>
      <ul className="min-w-36 space-y-1">
        {[...items].reverse().map((item) => (
          <li key={item.name}>
            <button onClick={() => navigate(`/defects?severity=${item.name}`)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-page">
              <i className="size-3 rounded-sm" style={{ background: SEVERITY_COLOR[item.name] }} />
              <span className="flex-1 text-left">{item.name}</span>
              <b className="tabular-nums">{item.count}</b>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TrendChart({ days }) {
  const grown = useGrown();
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...days.map((d) => d.count));
  const sum = days.reduce((total, d) => total + d.count, 0);
  const shown = hover ?? null;
  return (
    <div>
      <p className="h-6 text-sm text-soft" aria-live="polite">
        {shown ? `${formatDate(shown.date)}: ${shown.count} reported` : `${sum} reports in 14 days. Point at a bar for the date.`}
      </p>
      <div className="mt-3 flex h-40 items-end gap-1.5 border-b border-edge">
        {days.map((day) => (
          <div key={day.date} tabIndex="0" aria-label={`${formatDate(day.date)}: ${day.count} reports`}
            onMouseEnter={() => setHover(day)} onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(day)} onBlur={() => setHover(null)}
            className="group flex h-full flex-1 items-end">
            <div className="w-full rounded-t-md bg-rail/80 transition-all duration-700 ease-out group-hover:bg-caution dark:bg-sky-400/80"
              style={{ height: grown ? `${Math.max((day.count / max) * 100, 3)}%` : '3%' }} />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-soft">
        <span>{formatDate(days[0].date)}</span><span>{formatDate(days.at(-1).date)}</span>
      </div>
    </div>
  );
}
