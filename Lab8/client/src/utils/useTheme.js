import { useState } from 'react';
import { flushSync } from 'react-dom';

export default function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggle = () => {
    const next = !dark;
    const apply = () => {
      document.documentElement.classList.toggle('dark', next);
      flushSync(() => setDark(next));
    };
    try { localStorage.setItem('tg-theme', next ? 'dark' : 'light'); } catch { /* storage blocked */ }
    // Cross-fade between themes in browsers that support view transitions.
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
  };

  return [dark, toggle];
}
