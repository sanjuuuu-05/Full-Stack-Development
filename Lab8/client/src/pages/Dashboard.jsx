import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, OctagonAlert, CircleCheck, Database, ArrowRight, RotateCw } from 'lucide-react';
import useFetch from '../api/useFetch.js';
import { api } from '../api/client.js';
import LineMap from '../components/LineMap.jsx';
import StatCard from '../components/StatCard.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { CategoryBars, SeverityDonut, TrendChart } from '../components/Charts.jsx';
import { SeverityBadge, StatusBadge } from '../components/Badges.jsx';
import { formatDate } from '../utils/format.js';

export default function Dashboard() {
  const [section, setSection] = useState(null);
  const { data, error, loading, reload } = useFetch(
    (signal) => Promise.all([api.stats(signal), api.list({ sort: 'severity' }, signal)]), 'dashboard');

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) {
    return <div className="space-y-5" role="status" aria-label="Loading dashboard"><div className="skeleton h-96" /><div className="grid gap-4 sm:grid-cols-4">{[1, 2, 3, 4].map((n) => <div key={n} className="skeleton h-36" />)}</div></div>;
  }

  const [{ data: stats }, { data: defects }] = data;
  const active = defects.filter((d) => d.status !== 'Resolved');
  const queue = active.filter((d) => !section || d.section === section).slice(0, 5);
  const stopped = stats.sections.filter((s) => s.aspect === 'red');
  const cautious = stats.sections.filter((s) => s.aspect === 'amber');
  const headline = stopped.length
    ? `${stopped.length === 1 ? '1 section needs' : `${stopped.length} sections need`} urgent repair`
    : cautious.length ? `${cautious.length === 1 ? '1 section is' : `${cautious.length} sections are`} under caution` : 'All sections are clear';
  const resolvedShare = stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl bg-night p-5 text-white shadow-xl sm:p-8"
        style={{ backgroundImage: 'radial-gradient(120% 90% at 80% 0%, #163a6b 0%, transparent 60%)' }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl sm:text-6xl">{headline}</h1>
            <p className="mt-2 max-w-xl text-blue-200">
              {active.length} unresolved {active.length === 1 ? 'defect' : 'defects'} between {stats.sections[0].name.split(' to ')[0]} and {stats.sections.at(-1).name.split(' to ')[1]}. Select a marker to open it, or a signal to focus on one section.
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/defects/new" className="btn btn-primary">Report defect</Link>
            <button onClick={reload} className="btn bg-white/10 text-white hover:bg-white/20" aria-label="Refresh data"><RotateCw size={16} className={loading ? 'animate-spin' : ''} />Refresh</button>
          </div>
        </div>
        <div className="mt-16">
          <LineMap sections={stats.sections} defects={active} selected={section} onSelect={setSection} />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="All records" value={stats.total} hint="Stored in MongoDB" icon={Database} color="#4f7fd9" to="/defects" />
        <StatCard label="Active defects" value={stats.active} hint="Open or in progress" icon={Activity} color="#f08c00" to="/defects?sort=severity" />
        <StatCard label="Critical now" value={stats.critical} hint="Speed limit in force" icon={OctagonAlert} color="#d92d35" to="/defects?severity=Critical" />
        <StatCard label="Resolved" value={stats.resolved} hint={`${resolvedShare}% of all records`} icon={CircleCheck} color="#12935a" to="/defects?status=Resolved" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="panel p-5 lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-3xl">{section ? `Repair queue for ${section}` : 'Repair queue'}</h2>
            <Link to={section ? `/defects?section=${section}` : '/defects'} className="flex items-center gap-1 text-sm font-semibold text-soft hover:text-ink">Open register<ArrowRight size={15} /></Link>
          </div>
          <ul className="mt-3 divide-y divide-edge">
            {queue.map((d) => (
              <li key={d._id}>
                <Link to={`/defects/${d.code}`} className="group flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg px-2 py-3 transition-all hover:bg-page hover:pl-4">
                  <div className="min-w-48 flex-1">
                    <p className="font-semibold">{d.title}</p>
                    <p className="text-sm text-soft">{d.code} at km {d.km}, {d.line} line, {formatDate(d.reportedOn)}</p>
                  </div>
                  <SeverityBadge severity={d.severity} /><StatusBadge status={d.status} />
                </Link>
              </li>
            ))}
            {queue.length === 0 && <li className="py-10 text-center text-soft">Nothing waiting for repair here.</li>}
          </ul>
        </section>
        <section className="panel p-5 lg:col-span-2">
          <h2 className="mb-4 text-3xl">Active by severity</h2>
          <SeverityDonut items={stats.bySeverity} />
        </section>
        <section className="panel p-5 lg:col-span-3">
          <h2 className="mb-3 text-3xl">Records by category</h2>
          <CategoryBars items={stats.byCategory} />
        </section>
        <section className="panel p-5 lg:col-span-2">
          <h2 className="mb-3 text-3xl">Reporting trend</h2>
          <TrendChart days={stats.trend} />
        </section>
      </div>
    </div>
  );
}
