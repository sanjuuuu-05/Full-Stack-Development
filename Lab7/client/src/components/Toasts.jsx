import { useEffect, useState } from 'react'

function Toast({ item, onDone }) {
  const [out, setOut] = useState(false)
  useEffect(() => {
    const a = setTimeout(() => setOut(true), 3000)
    const b = setTimeout(() => onDone(item.id), 3350)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [item.id, onDone])
  return (
    <div className={`toast ${item.type} ${out ? 'out' : ''}`} role="status">
      {item.message}
    </div>
  )
}

export default function Toasts({ items, onDone }) {
  return (
    <div className="toasts" aria-live="polite">
      {items.map((t) => (
        <Toast key={t.id} item={t} onDone={onDone} />
      ))}
    </div>
  )
}
