const LAMPS = [['red', '#ff4d55'], ['amber', '#ffb31a'], ['green', '#2ee08a']];
const MEANING = { red: 'Stop: critical defect', amber: 'Caution: high severity defect', green: 'Clear' };

export default function SignalHead({ aspect }) {
  return (
    <span role="img" aria-label={MEANING[aspect]} title={MEANING[aspect]}
      className="flex flex-col gap-1 rounded-full bg-black/70 p-1 ring-1 ring-white/20">
      {LAMPS.map(([name, color]) => (
        <i key={name} className="size-3 rounded-full transition-all duration-500"
          style={name === aspect ? { background: color, boxShadow: `0 0 10px 2px ${color}` } : { background: '#2a3446' }} />
      ))}
    </span>
  );
}
