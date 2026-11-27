import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, ListChecks, Terminal } from 'lucide-react';

const LINKS = [
  { to: '/', label: 'Control room', icon: LayoutDashboard },
  { to: '/defects', label: 'Defect register', icon: ListChecks },
  { to: '/api-console', label: 'API console', icon: Terminal },
];

export default function Navigation() {
  const { pathname } = useLocation();
  const active = pathname === '/' ? 0 : pathname.startsWith('/defects') ? 1 : pathname === '/api-console' ? 2 : -1;

  return (
    <nav aria-label="Main" className="order-last w-full md:order-none md:w-auto">
      <ul className="relative grid grid-cols-3 md:w-[30rem]">
        {LINKS.map(({ to, label, icon: Icon }, i) => (
          <li key={to}>
            <NavLink to={to} end={to === '/'}
              className={`flex items-center justify-center gap-2 py-3 text-[13px] font-semibold transition sm:text-sm md:py-5 ${active === i ? 'text-board' : 'text-blue-100 hover:text-white'}`}>
              <Icon size={16} className="hidden sm:block" />{label}
            </NavLink>
          </li>
        ))}
        {/* the yellow marker slides to the current page */}
        <span aria-hidden="true" className="absolute bottom-0 left-0 h-1 w-1/3 rounded-t-full bg-board transition-all duration-500 ease-[cubic-bezier(0.3,1.3,0.4,1)]"
          style={{ transform: `translateX(${Math.max(active, 0) * 100}%)`, opacity: active < 0 ? 0 : 1 }} />
      </ul>
    </nav>
  );
}
