import { useLayoutEffect, useRef } from 'react'

// FLIP list animation: when cards are added, removed or filtered, the cards that stay
// glide from their old position to the new one instead of jumping.
export default function useFlip(containerRef) {
  const prev = useRef(new Map())

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const next = new Map()
    el.querySelectorAll('[data-flip]').forEach((node) => {
      const id = node.dataset.flip
      const pos = { x: node.offsetLeft, y: node.offsetTop }
      next.set(id, pos)
      const old = prev.current.get(id)
      if (old && !reduce) {
        const dx = old.x - pos.x
        const dy = old.y - pos.y
        if (dx || dy) {
          node.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
            { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          )
        }
      }
    })
    prev.current = next
  })
}
