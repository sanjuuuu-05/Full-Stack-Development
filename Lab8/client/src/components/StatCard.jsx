import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

// Counts up to the value once it arrives.
function useCountUp(value) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let frame;
    const began = performance.now();
    const tick = (now) => {
      const t = Math.min((now - began) / 800, 1);
      setShown(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}

export default function StatCard({ label, value, hint, icon: Icon, color, to }) {
  const shown = useCountUp(value);
  return (
    <Link to={to} className="panel group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 transition-all group-hover:w-2.5" style={{ background: color }} />
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold text-soft">{label}</p>
        <Icon size={22} style={{ color }} className="transition duration-300 group-hover:scale-125" />
      </div>
      <p className="mt-1 font-display text-5xl font-bold tabular-nums">{shown}</p>
      <p className="mt-1 text-sm text-soft">{hint}</p>
    </Link>
  );
}
