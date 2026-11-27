import { useState } from 'react';
import { Send, ArrowDown } from 'lucide-react';
import { API_URL } from '../api/client.js';

const SAMPLE = {
  title: 'Broken fish plate at joint', category: 'Loose Fastening', severity: 'Medium', section: 'HAR', line: 'Up', km: 46.8,
  inspector: 'Asha Menon', inspectorEmail: 'asha.menon@trackguard.example', reportedOn: '2026-01-15', notes: 'Created from the API console',
};

const PRESETS = [
  ['All records', 'GET', '/items'],
  ['One record (path parameter)', 'GET', '/items/TG-0001'],
  ['Filter by category (query)', 'GET', '/items?category=Rail Fracture'],
  ['Filter by category (path)', 'GET', '/items/category/Drainage'],
  ['Search and sort', 'GET', '/items?search=rail&sort=severity'],
  ['Records in a section', 'GET', '/items/section/LHV?status=Open'],
  ['Dashboard numbers', 'GET', '/items/stats'],
  ['Add a record', 'POST', '/items', SAMPLE],
  ['Update a record', 'PUT', '/items/TG-0001', { ...SAMPLE, title: 'Updated from the console', km: 47.2 }],
  ['Delete a record', 'DELETE', '/items/TG-0001'],
  ['Empty record (validation)', 'POST', '/items', {}],
];

const METHOD_COLOR = { GET: 'bg-clear', POST: 'bg-blue-600', PUT: 'bg-amber-600', PATCH: 'bg-purple-600', DELETE: 'bg-stop' };
const FLOW = ['React UI', 'Axios', 'Express server', 'Route', 'Controller', 'MongoDB', 'JSON response', 'UI updates'];

export default function ApiConsole() {
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/items');
  const [body, setBody] = useState('');
  const [result, setResult] = useState(null);
  const [sending, setSending] = useState(false);
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(method);

  const choose = ([, m, p, b]) => {
    setMethod(m); setPath(p); setBody(b ? JSON.stringify(b, null, 2) : ''); setResult(null);
  };

  const send = async (event) => {
    event.preventDefault();
    setSending(true);
    const started = performance.now();
    try {
      const response = await fetch(API_URL + path, {
        method,
        headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
        body: hasBody ? body : undefined,
      });
      const text = await response.text();
      let shown = text;
      try { shown = JSON.stringify(JSON.parse(text), null, 2); } catch { /* not JSON */ }
      setResult({ status: response.status, ms: Math.round(performance.now() - started), text: shown });
    } catch {
      setResult({ status: 0, ms: 0, text: 'Cannot reach the API. Start the Express server, then send again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-5xl">API console</h1>
        <p className="text-soft">Send real requests to the Express server. POST, PUT and DELETE change the database.</p>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
        <ul className="panel p-2">
          {PRESETS.map((preset) => (
            <li key={preset[0]}>
              <button onClick={() => choose(preset)} className="flex w-full cursor-pointer items-center gap-3 rounded-lg p-2.5 text-left text-sm font-medium transition-all hover:bg-page hover:pl-4">
                <span className={`w-16 shrink-0 rounded py-0.5 text-center text-xs font-semibold text-white ${METHOD_COLOR[preset[1]]}`}>{preset[1]}</span>{preset[0]}
              </button>
            </li>
          ))}
        </ul>
        <div className="min-w-0 space-y-4">
          <form onSubmit={send} className="panel space-y-3 p-4">
            <div className="flex flex-wrap gap-2">
              <select aria-label="Method" value={method} onChange={(e) => setMethod(e.target.value)} className="field !w-32 font-semibold">
                {Object.keys(METHOD_COLOR).map((m) => <option key={m}>{m}</option>)}
              </select>
              <input aria-label="Path" value={path} onChange={(e) => setPath(e.target.value)} className="field min-w-40 flex-1 font-mono !text-sm" />
              <button className="btn btn-primary" disabled={sending}><Send size={16} />{sending ? 'Sending' : 'Send request'}</button>
            </div>
            <p className="text-sm break-all text-soft">{API_URL}{path}</p>
            {hasBody && <textarea aria-label="JSON body" rows="12" spellCheck="false" value={body} onChange={(e) => setBody(e.target.value)} className="field font-mono !text-sm" />}
          </form>
          <div className="overflow-hidden rounded-2xl bg-night text-blue-100" aria-live="polite">
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 text-sm">
              <span className="font-semibold">Response</span>
              {result && <><b className={`rounded px-2 py-0.5 text-white ${result.status >= 200 && result.status < 300 ? 'bg-clear' : 'bg-stop'}`}>{result.status || 'Failed'}</b><span>{result.ms} ms</span></>}
            </div>
            <pre key={result?.text} className="fade-in max-h-[30rem] overflow-auto p-4 text-[13px] leading-relaxed">{result?.text ?? 'Choose a request on the left or type your own, then send it.'}</pre>
          </div>
        </div>
      </div>
      <section className="panel p-6">
        <h2 className="text-3xl">How a request travels</h2>
        <ol className="mt-4 grid gap-1 sm:grid-cols-4 sm:gap-3 xl:grid-cols-8">
          {FLOW.map((step, i) => (
            <li key={step} className="flex flex-col items-center gap-1">
              <span className="w-full rounded-lg border-2 border-edge px-2 py-3 text-center text-sm font-semibold transition hover:-translate-y-1 hover:border-board hover:bg-board/15">{i + 1}. {step}</span>
              {i < FLOW.length - 1 && <ArrowDown size={15} className="text-soft sm:hidden" />}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
