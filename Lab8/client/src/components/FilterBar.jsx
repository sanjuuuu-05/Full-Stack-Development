import { useEffect, useRef, useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import useDebounce from '../utils/useDebounce.js';
import { useMeta } from '../context/MetaContext.jsx';

// Every control writes to the URL (?category=...), and the URL becomes the API query.
export default function FilterBar({ params, onChange, onClear }) {
  const meta = useMeta();
  const urlSearch = params.get('search') ?? '';
  const [text, setText] = useState(urlSearch);
  const debounced = useDebounce(text);
  const input = useRef(null);

  useEffect(() => setText(urlSearch), [urlSearch]);
  useEffect(() => {
    if (debounced === text && debounced !== urlSearch) onChange('search', debounced);
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  // Press "/" to jump to the search box.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        e.preventDefault();
        input.current.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const dropdown = (name, label, options) => (
    <select aria-label={label} className="field cursor-pointer" value={params.get(name) ?? ''} onChange={(e) => onChange(name, e.target.value)}>
      <option value="">{label}</option>
      {options.map(([value, text_]) => <option key={value} value={value}>{text_}</option>)}
    </select>
  );
  const same = (list) => list.map((v) => [v, v]);
  const chips = ['search', 'category', 'severity', 'status', 'section', 'line'].filter((k) => params.get(k));

  return (
    <div className="panel space-y-3 p-4">
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-soft" />
        <input ref={input} type="search" aria-label="Search defects" className="field !pl-11" value={text}
          onChange={(e) => setText(e.target.value)} placeholder="Search code, title, inspector or notes (press /)" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {dropdown('category', 'All categories', same(meta.categories))}
        {dropdown('severity', 'All severities', same(meta.severities))}
        {dropdown('status', 'All statuses', same(meta.statuses))}
        {dropdown('section', 'All sections', meta.sections.map((s) => [s.id, s.name]))}
        {dropdown('line', 'Both lines', meta.lines.map((l) => [l, `${l} line`]))}
        <select aria-label="Sort by" className="field cursor-pointer" value={params.get('sort') ?? 'newest'} onChange={(e) => onChange('sort', e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="severity">Most severe first</option>
          <option value="km">By kilometre</option>
        </select>
      </div>
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal size={15} className="text-soft" />
          {chips.map((key) => (
            <button key={key} onClick={() => onChange(key, '')} aria-label={`Remove ${key} filter`}
              className="pop-in flex cursor-pointer items-center gap-1.5 rounded-full bg-board/25 px-3 py-1 text-sm font-medium hover:bg-board/45">
              {key}: {params.get(key)}<X size={13} />
            </button>
          ))}
          <button onClick={onClear} className="cursor-pointer text-sm font-semibold text-soft underline hover:text-ink">Clear all</button>
        </div>
      )}
    </div>
  );
}
