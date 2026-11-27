import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CornerDownLeft } from 'lucide-react';
import useFetch from '../api/useFetch.js';
import useDebounce from '../utils/useDebounce.js';
import { api } from '../api/client.js';
import { SeverityBadge } from './Badges.jsx';

export default function CommandSearch({ onClose }) {
  const ref = useRef(null);
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [selected, setSelected] = useState(0);
  const query = useDebounce(text.trim(), 200);
  const { data } = useFetch((signal) => api.list({ search: query || undefined, limit: 6 }, signal), query);
  const results = data?.data ?? [];

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const open = (defect) => {
    onClose();
    navigate(`/defects/${defect.code}`);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setSelected((i) => (i + step + results.length) % (results.length || 1));
    }
    if (event.key === 'Enter' && results[selected]) open(results[selected]);
  };

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}
      aria-label="Quick search"
      className="pop-in mx-auto mt-[12vh] w-[min(94vw,600px)] overflow-hidden rounded-2xl border border-edge bg-panel text-ink shadow-2xl backdrop:bg-night/70 backdrop:backdrop-blur-sm">
      <label className="flex items-center gap-3 border-b border-edge px-4">
        <Search size={18} className="text-soft" />
        <input autoFocus value={text} onKeyDown={onKeyDown}
          onChange={(e) => { setText(e.target.value); setSelected(0); }}
          placeholder="Search by code, title, inspector or category"
          className="w-full bg-transparent py-4 focus-visible:!outline-0" />
      </label>
      <ul className="max-h-[50vh] overflow-auto p-2">
        {results.map((d, i) => (
          <li key={d._id}>
            <button onClick={() => open(d)} onMouseEnter={() => setSelected(i)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-lg p-3 text-left ${i === selected ? 'bg-page' : ''}`}>
              <span className="w-18 shrink-0 text-sm font-semibold text-soft">{d.code}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{d.title}</span>
              <SeverityBadge severity={d.severity} />
              <CornerDownLeft size={14} className={i === selected ? '' : 'invisible'} />
            </button>
          </li>
        ))}
        {data && results.length === 0 && <li className="p-8 text-center text-soft">No defect matches “{query}”. Try a shorter word.</li>}
      </ul>
    </dialog>
  );
}
