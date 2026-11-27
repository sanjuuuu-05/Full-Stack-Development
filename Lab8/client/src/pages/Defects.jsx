import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Table2, LayoutGrid, Download, Plus, SearchX, Copy } from 'lucide-react';
import useFetch from '../api/useFetch.js';
import { api, API_URL } from '../api/client.js';
import { useMeta } from '../context/MetaContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import FilterBar from '../components/FilterBar.jsx';
import DefectTable from '../components/DefectTable.jsx';
import DefectCard from '../components/DefectCard.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { downloadCsv } from '../utils/format.js';

const savedView = () => {
  try { const v = localStorage.getItem('tg-view'); if (v) return v; } catch { /* storage blocked */ }
  return window.innerWidth < 900 ? 'cards' : 'table';
};

export default function Defects() {
  const [params, setParams] = useSearchParams();
  const meta = useMeta();
  const toast = useToast();
  const [view, setView] = useState(savedView);
  const [doomed, setDoomed] = useState(null);
  const [busy, setBusy] = useState(false);

  const query = { limit: 8, ...Object.fromEntries(params) };
  const queryString = new URLSearchParams(query).toString();
  const { data, error, loading, reload } = useFetch((signal) => api.list(query, signal), queryString);

  const setFilter = (key, value) => setParams((old) => {
    const next = new URLSearchParams(old);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page'); // a new filter starts on page 1
    return next;
  }, { replace: true });

  const chooseView = (name) => {
    setView(name);
    try { localStorage.setItem('tg-view', name); } catch { /* storage blocked */ }
  };

  const changeStatus = async (defect, status) => {
    try {
      const result = await api.setStatus(defect._id, status);
      toast(result.message);
      reload();
    } catch (err) {
      toast(Object.values(err.errors)[0] ?? err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      const result = await api.remove(doomed._id);
      toast(result.message);
      reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
      setDoomed(null);
    }
  };

  const exportCsv = async () => {
    try {
      const result = await api.list({ ...query, limit: undefined, page: undefined });
      downloadCsv(result.data);
      toast(`Exported ${result.count} records to CSV`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const copyRequest = async () => {
    try {
      await navigator.clipboard.writeText(`${API_URL}/items?${queryString}`);
      toast('Request address copied');
    } catch {
      toast('Copy is blocked in this browser', 'error');
    }
  };

  const actions = { statuses: meta.statuses, onStatus: changeStatus, onDelete: setDoomed };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl">Defect register</h1>
          <p className="text-soft" aria-live="polite">{data ? `${data.total} matching ${data.total === 1 ? 'record' : 'records'}` : 'Loading records'}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex rounded-lg border border-edge bg-panel p-1" role="group" aria-label="Layout">
            {[['table', Table2, 'Table'], ['cards', LayoutGrid, 'Cards']].map(([name, Icon, label]) => (
              <button key={name} onClick={() => chooseView(name)} aria-pressed={view === name}
                className={`flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition ${view === name ? 'bg-rail text-white dark:bg-white dark:text-night' : 'text-soft hover:text-ink'}`}>
                <Icon size={15} />{label}
              </button>
            ))}
          </div>
          <button className="btn btn-ghost" onClick={exportCsv}><Download size={16} />Export CSV</button>
          <Link to="/defects/new" className="btn btn-primary"><Plus size={16} />Report defect</Link>
        </div>
      </div>

      <FilterBar params={params} onChange={setFilter} onClear={() => setParams({}, { replace: true })} />

      <button onClick={copyRequest} title="Copy request address"
        className="flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-lg bg-night px-4 py-2.5 text-left text-sm text-blue-100">
        <b className="rounded bg-clear px-2 py-0.5 text-white">GET</b>
        <code className="min-w-0 flex-1 truncate">/api/items?{decodeURIComponent(queryString.replace(/\+/g, ' '))}</code>
        <Copy size={15} className="shrink-0" />
      </button>

      <div className={`h-1 overflow-hidden rounded-full ${loading ? 'skeleton' : ''}`} />

      {error ? <ErrorState error={error} onRetry={reload} />
        : !data ? <div className="skeleton h-96" role="status" aria-label="Loading records" />
        : data.data.length === 0 ? (
          <div className="panel pop-in flex flex-col items-center gap-3 p-14 text-center">
            <SearchX size={40} className="text-soft" />
            <h2 className="text-3xl">No records match</h2>
            <p className="text-soft">Remove a filter or report a new defect.</p>
            <button className="btn btn-dark" onClick={() => setParams({}, { replace: true })}>Clear all filters</button>
          </div>
        ) : (
          <div className={`transition-opacity duration-300 ${loading ? 'opacity-60' : ''}`}>
            {view === 'table'
              ? <DefectTable defects={data.data} {...actions} />
              : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {data.data.map((d, i) => <DefectCard key={d._id} defect={d} delay={i * 45} {...actions} />)}
                </div>}
          </div>
        )}

      {data && <Pagination page={data.page} pages={data.pages} onPage={(n) => setFilter('page', String(n))} />}
      {doomed && <ConfirmDialog defect={doomed} busy={busy} onConfirm={confirmDelete} onCancel={() => setDoomed(null)} />}
    </div>
  );
}
