import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-2">
      <button className="btn btn-ghost !px-3" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft size={17} /></button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button key={n} onClick={() => onPage(n)} aria-current={n === page ? 'page' : undefined}
          className={`btn !px-4 ${n === page ? 'btn-dark' : 'btn-ghost'}`}>{n}</button>
      ))}
      <button className="btn btn-ghost !px-3" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight size={17} /></button>
    </nav>
  );
}
