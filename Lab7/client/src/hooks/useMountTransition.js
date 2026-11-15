import { useEffect, useState } from 'react'

// Keeps an element mounted long enough to play its exit animation.
// Returns [mounted, visible]: render while `mounted`, add the "open" class while `visible`.
export default function useMountTransition(open, ms = 260) {
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (open) {
      setMounted(true)
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
      return () => cancelAnimationFrame(raf)
    }
    setVisible(false)
    const t = setTimeout(() => setMounted(false), ms)
    return () => clearTimeout(t)
  }, [open, ms])

  return [mounted, visible]
}
