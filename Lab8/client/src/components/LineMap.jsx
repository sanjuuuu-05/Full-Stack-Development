import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import SignalHead from './SignalHead.jsx';
import { SEVERITY_COLOR } from '../utils/format.js';

const WIDTH = 1100;
const LEFT = 60;
const RIGHT = 1040;
const Y = { Up: 92, Down: 172 };

// A schematic of the whole line. Each unresolved defect sits at its real kilometre.
export default function LineMap({ sections, defects, selected, onSelect }) {
  const navigate = useNavigate();
  const [hover, setHover] = useState(null);
  const [moving, setMoving] = useState(true);

  const start = sections[0].startKm;
  const end = sections.at(-1).endKm;
  const x = (km) => LEFT + ((km - start) / (end - start)) * (RIGHT - LEFT);
  const stations = [
    ...sections.map((s) => ({ name: s.name.split(' to ')[0], km: s.startKm })),
    { name: sections.at(-1).name.split(' to ')[1], km: end },
  ];

  const train = (line) => {
    const path = line === 'Up' ? [`${LEFT - 90}`, `${RIGHT + 30}`] : [`${RIGHT + 30}`, `${LEFT - 90}`];
    return (
      <g className="train" transform={`translate(0 ${Y[line] - 8})`} opacity="0.95">
        <animateTransform attributeName="transform" type="translate" dur={line === 'Up' ? '19s' : '24s'}
          repeatCount="indefinite" values={`${path[0]} ${Y[line] - 8};${path[1]} ${Y[line] - 8}`} />
        {[0, 25, 50].map((offset) => (
          <rect key={offset} x={offset} width="23" height="16" rx="4" fill="#e8eef8" />
        ))}
        {[4, 29, 54].map((offset) => <rect key={offset} x={offset} y="4" width="15" height="5" rx="1.5" fill="#0b2545" />)}
        <circle cx={line === 'Up' ? 72 : 1} cy="12" r="2.5" fill="#ffc620" />
      </g>
    );
  };

  return (
    <div className="relative">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${WIDTH} 250`} className="block w-full min-w-[820px]" role="group" aria-label="Line diagram with unresolved defects"
          ref={(svg) => svg && (moving ? svg.unpauseAnimations() : svg.pauseAnimations())}>
          {/* highlight for the chosen section */}
          {sections.map((s) => (
            <rect key={s.id} x={x(s.startKm)} y="52" width={x(s.endKm) - x(s.startKm)} height="160" rx="10"
              className="cursor-pointer transition-[fill] duration-300 hover:fill-white/5"
              fill={selected === s.id ? 'rgba(255,198,32,0.13)' : 'transparent'}
              onClick={() => onSelect(selected === s.id ? null : s.id)} />
          ))}

          {Object.entries(Y).map(([line, y]) => (
            <g key={line} pointerEvents="none">
              <line x1={LEFT - 20} x2={RIGHT + 40} y1={y} y2={y} stroke="#6f5845" strokeWidth="18" strokeDasharray="4 9" />
              <line x1={LEFT - 20} x2={RIGHT + 40} y1={y - 5} y2={y - 5} stroke="#9fb3cf" strokeWidth="2" />
              <line x1={LEFT - 20} x2={RIGHT + 40} y1={y + 5} y2={y + 5} stroke="#9fb3cf" strokeWidth="2" />
              <text x="4" y={y + 4} fill="#9db0cb" fontSize="12" fontWeight="600">{line}</text>
            </g>
          ))}
          <g pointerEvents="none">{train('Up')}{train('Down')}</g>

          {stations.map((station, i) => (
            <g key={station.name} transform={`translate(${x(station.km)} 0)`} pointerEvents="none">
              <line y1="52" y2="212" stroke="#ffc620" strokeOpacity="0.45" strokeDasharray="2 5" />
              <g transform={`translate(${i === 0 ? -14 : i === stations.length - 1 ? -90 : -52} 12)`}>
                <rect width="104" height="30" rx="4" fill="#ffc620" />
                <text x="52" y="20" textAnchor="middle" fill="#061426" fontSize="16" fontWeight="700" className="font-display">{station.name}</text>
              </g>
              <text y="232" textAnchor="middle" fill="#9db0cb" fontSize="12">km {station.km}</text>
            </g>
          ))}

          {defects.map((d) => (
            <g key={d._id} transform={`translate(${x(d.km)} ${Y[d.line]})`} tabIndex="0" role="link"
              aria-label={`${d.code}, ${d.severity}, ${d.title}, kilometre ${d.km}, ${d.line} line`}
              className="cursor-pointer outline-none [&:focus-visible>circle:last-child]:stroke-[#ffc620]"
              opacity={selected && selected !== d.section ? 0.3 : 1}
              onClick={() => navigate(`/defects/${d.code}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/defects/${d.code}`)}
              onMouseEnter={() => setHover(d)} onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(d)} onBlur={() => setHover(null)}>
              {d.severity === 'Critical' && <circle r="7" fill="none" stroke="#ff5a61" strokeWidth="2" className="pulse-ring" />}
              <circle r="15" fill="transparent" />
              <circle r={hover?._id === d._id ? 11 : 8} fill={SEVERITY_COLOR[d.severity]} stroke="#fff" strokeWidth="2.5" style={{ transition: 'r .2s' }} />
            </g>
          ))}

          {hover && (
            <g transform={`translate(${Math.min(Math.max(x(hover.km), 135), WIDTH - 135)} ${hover.line === 'Up' ? 108 : 92})`} pointerEvents="none" className="fade-in">
              <rect x="-130" width="260" height="54" rx="8" fill="#fff" />
              <text x="-118" y="21" fontSize="13" fontWeight="600" fill="#10213a">{hover.title.length > 34 ? `${hover.title.slice(0, 33)}…` : hover.title}</text>
              <text x="-118" y="41" fontSize="12" fill="#56677f">{hover.code} at km {hover.km}, {hover.severity.toLowerCase()} severity</text>
            </g>
          )}
        </svg>

        {/* one signal per section, lined up under it */}
        <div className="relative h-24 w-full min-w-[820px]">
          {sections.map((s) => (
            <button key={s.id} onClick={() => onSelect(selected === s.id ? null : s.id)} aria-pressed={selected === s.id}
              className={`absolute top-1 flex -translate-x-1/2 cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition hover:-translate-y-0.5 ${selected === s.id ? 'border-board bg-white/10' : 'border-white/10 hover:bg-white/5'}`}
              style={{ left: `${(x((s.startKm + s.endKm) / 2) / WIDTH) * 100}%` }}>
              <SignalHead aspect={s.aspect} />
              <span className="whitespace-nowrap">
                <span className="block font-display text-lg leading-tight font-bold text-white">{s.id}</span>
                <span className="block text-xs text-blue-200">{s.active} active</span>
                <span className="block text-xs text-blue-200">{s.speedLimit ? `${s.speedLimit} km/h limit` : 'No limit'}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <button onClick={() => setMoving((m) => !m)} className="absolute -top-12 right-0 flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20">
        {moving ? <Pause size={13} /> : <Play size={13} />}{moving ? 'Pause trains' : 'Run trains'}
      </button>
    </div>
  );
}
