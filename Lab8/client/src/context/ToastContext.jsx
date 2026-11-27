import { createContext, useCallback, useContext, useState } from 'react';
import { CircleCheck, CircleAlert, X } from 'lucide-react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

let nextId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback(
    (message, type = 'success') => {
      const id = ++nextId;
      setToasts((list) => [...list.slice(-3), { id, message, type }]);
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="fixed right-4 bottom-4 z-50 flex w-[min(92vw,380px)] flex-col gap-3">
        {toasts.map((toast) => (
          <div key={toast.id} role={toast.type === 'error' ? 'alert' : 'status'}
            className="pop-in relative overflow-hidden rounded-xl bg-night text-white shadow-2xl ring-1 ring-white/10">
            <div className="flex items-start gap-3 p-4">
              {toast.type === 'error'
                ? <CircleAlert className="shrink-0 text-red-400" size={20} />
                : <CircleCheck className="shrink-0 text-emerald-400" size={20} />}
              <p className="flex-1 text-sm font-medium">{toast.message}</p>
              <button onClick={() => dismiss(toast.id)} aria-label="Dismiss message"
                className="cursor-pointer text-white/60 hover:text-white"><X size={16} /></button>
            </div>
            <span className={`block h-1 origin-left ${toast.type === 'error' ? 'bg-stop' : 'bg-clear'}`}
              style={{ animation: 'shrink 4.5s linear forwards' }} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
