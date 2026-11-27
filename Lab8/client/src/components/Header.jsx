import { Link } from 'react-router-dom';
import { Search, Moon, Sun, Plus } from 'lucide-react';
import Navigation from './Navigation.jsx';
import useTheme from '../utils/useTheme.js';

export default function Header({ onSearch }) {
  const [dark, toggleTheme] = useTheme();
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-rail/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 py-3">
          <img src="/favicon.svg" alt="" className="size-9 ring-1 ring-white/20 rounded-lg" />
          <span className="font-display text-2xl font-bold tracking-wide">TrackGuard</span>
        </Link>
        <Navigation />
        <div className="ml-auto flex items-center gap-2 py-3 md:order-last">
          <button onClick={onSearch} aria-label="Search defects"
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm text-blue-100 transition hover:bg-white/20">
            <Search size={16} />
            <span className="hidden lg:inline">Quick search</span>
            <kbd className="hidden rounded bg-white/15 px-1.5 text-xs lg:inline">Ctrl K</kbd>
          </button>
          <button onClick={toggleTheme} aria-label={dark ? 'Use light theme' : 'Use dark theme'}
            className="grid size-9 cursor-pointer place-items-center rounded-lg bg-white/10 transition hover:rotate-12 hover:bg-white/20">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link to="/defects/new" className="btn btn-primary !py-2"><Plus size={17} /><span className="hidden sm:inline">Report defect</span></Link>
        </div>
      </div>
    </header>
  );
}
