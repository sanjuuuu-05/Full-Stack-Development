import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Printer, Check, Gauge } from 'lucide-react';
import useFetch from '../api/useFetch.js';
import { api } from '../api/client.js';
import { useMeta } from '../context/MetaContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { SeverityBadge, StatusBadge } from '../components/Badges.jsx';
import { formatDate, formatDateTime } from '../utils/format.js';

export default function DefectDetail() {
  const { id } = useParams(); // path parameter
  const meta = useMeta();
  const toast = useToast();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const { data, error, loading, reload } = useFetch((signal) => api.get(id, signal), id);

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data || (loading && data.data.code !== id.toUpperCase() && data.data._id !== id)) return <div className="skeleton h-96" role="status" aria-label="Loading record" />;

  const d = data.data;
  const section = meta.sections.find((s) => s.id === d.section);
  const stage = meta.statuses.indexOf(d.status);

  const move = async (status) => {
    setBusy(true);
    try {
      toast((await api.setStatus(d._id, status)).message);
      reload();
    } catch (err) {
      toast(Object.values(err.errors)[0] ?? err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      toast((await api.remove(d._id)).message);
      navigate('/defects');
    } catch (err) {
      toast(err.message, 'error');
      setBusy(false);
      setConfirming(false);
    }
  };

  const facts = [
    ['Category', d.category], ['Section', section?.name], ['Line', `${d.line} line`], ['Kilometre', d.km],
    ['Inspector', d.inspector], ['Email', <a key="e" className="underline" href={`mailto:${d.inspectorEmail}`}>{d.inspectorEmail}</a>],
    ['Reported on', formatDate(d.reportedOn)], ['Last changed', formatDateTime(d.updatedAt)],
  ];

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link to="/defects" className="flex items-center gap-2 font-semibold text-soft hover:text-ink"><ArrowLeft size={17} />Back to register</Link>
        <div className="flex gap-3">
          <button className="btn btn-ghost" onClick={() => window.print()}><Printer size={16} />Print</button>
          <Link to={`/defects/${d.code}/edit`} className="btn btn-dark"><Pencil size={16} />Edit</Link>
          <button className="btn btn-danger" onClick={() => setConfirming(true)}><Trash2 size={16} />Delete</button>
        </div>
      </div>

      <header className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-night p-6 text-white sm:p-8">
        <div>
          <p className="font-display text-2xl font-bold text-board">{d.code}</p>
          <h1 className="text-4xl sm:text-5xl">{d.title}</h1>
          <div className="mt-3 flex flex-wrap gap-3 rounded-lg"><SeverityBadge severity={d.severity} /><span className="dark"><StatusBadge status={d.status} /></span></div>
        </div>
        {d.speedLimit && d.status !== 'Resolved' ? (
          <div role="img" aria-label={`Speed limit ${d.speedLimit} kilometres per hour`} className="pop-in grid size-28 place-items-center rounded-full border-[10px] border-stop bg-white font-display text-5xl font-bold text-night">{d.speedLimit}</div>
        ) : <p className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3"><Gauge size={18} />No speed limit in force</p>}
      </header>

      <section className="panel p-6">
        <h2 className="text-3xl">Repair progress</h2>
        <ol className="mt-5 grid grid-cols-3">
          {meta.statuses.map((status, i) => {
            const reached = i <= stage;
            const entry = d.history.findLast((h) => h.status === status);
            return (
              <li key={status} className="relative flex flex-col items-center text-center">
                {i > 0 && <span aria-hidden="true" className="absolute top-5 right-1/2 h-1.5 w-full bg-edge"><span className="block h-full bg-clear transition-[width] duration-700" style={{ width: reached ? '100%' : 0 }} /></span>}
                <button onClick={() => move(status)} disabled={busy || i === stage} aria-label={`Mark ${status}`}
                  className={`relative z-10 grid size-11 cursor-pointer place-items-center rounded-full border-4 font-bold transition duration-300 hover:scale-110 disabled:cursor-default disabled:hover:scale-100 ${reached ? 'border-clear bg-clear text-white' : 'border-edge bg-panel text-soft'} ${i === stage ? 'ring-4 ring-board' : ''}`}>
                  {reached ? <Check size={18} /> : i + 1}
                </button>
                <span className="mt-2 font-semibold">{status}</span>
                <span className="text-xs text-soft">{reached && entry ? formatDateTime(entry.at) : 'Not yet'}</span>
              </li>
            );
          })}
        </ol>
        <p className="no-print mt-4 text-center text-sm text-soft">Select a stage to update the record.</p>
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="panel p-6 lg:col-span-3">
          <h2 className="text-3xl">Details</h2>
          <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {facts.map(([label, value]) => <div key={label} className="border-b border-edge pb-2"><dt className="text-sm text-soft">{label}</dt><dd className="font-semibold break-words">{value}</dd></div>)}
          </dl>
        </section>
        <section className="panel p-6 lg:col-span-2">
          <h2 className="text-3xl">Notes</h2>
          <p className="mt-3 break-words whitespace-pre-line">{d.notes || <span className="text-soft">No notes added.</span>}</p>
          <h2 className="mt-7 text-3xl">History</h2>
          <ul className="mt-3 space-y-3 border-l-2 border-edge pl-4">
            {[...d.history].reverse().map((h, i) => (
              <li key={i} className="relative"><span className="absolute top-1.5 -left-[23px] size-3 rounded-full bg-board" /><b>{h.status}</b><span className="block text-sm text-soft">{formatDateTime(h.at)}</span></li>
            ))}
          </ul>
        </section>
      </div>
      {confirming && <ConfirmDialog defect={d} busy={busy} onConfirm={remove} onCancel={() => setConfirming(false)} />}
    </div>
  );
}
