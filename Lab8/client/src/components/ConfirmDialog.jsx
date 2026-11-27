import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';

// Uses the native <dialog>, which traps keyboard focus and closes on Escape.
export default function ConfirmDialog({ defect, busy, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} onClose={onCancel}
      className="pop-in m-auto w-[min(92vw,420px)] rounded-2xl border border-edge bg-panel p-6 text-ink shadow-2xl backdrop:bg-night/70 backdrop:backdrop-blur-sm">
      <div className="grid size-12 place-items-center rounded-full bg-stop/15 text-stop"><Trash2 /></div>
      <h2 className="mt-4 text-2xl">Delete {defect.code}?</h2>
      <p className="mt-1 text-soft">“{defect.title}” will be removed from the database. This cannot be undone.</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn btn-ghost" onClick={onCancel}>Keep record</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting' : 'Delete record'}</button>
      </div>
    </dialog>
  );
}
