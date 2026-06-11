import { NavLink } from 'react-router-dom';
import { Trophy, Shield, Users, CircleDot, Table2, Award, FileDown, Search } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const items = [
  { to: '/', label: 'Dashboard', icon: Trophy },
  { to: '/tournaments', label: 'Tournaments', icon: Shield },
  { to: '/teams', label: 'Teams', icon: Users },
  { to: '/players', label: 'Players', icon: CircleDot },
  { to: '/matches', label: 'Matches', icon: Table2 },
  { to: '/live', label: 'Live Center', icon: CircleDot },
  { to: '/points', label: 'Points Table', icon: Trophy },
  { to: '/stats', label: 'Statistics', icon: Award },
  { to: '/reports', label: 'Reports', icon: FileDown },
  { to: '/search', label: 'Search', icon: Search }
];

export default function Sidebar() {
  return (
    <aside className="hidden border-r border-white/10 bg-black/20 p-6 lg:block">
      <div className="hpl-panel p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-hpl-gold text-black font-black">H</div>
          <div>
            <div className="text-lg font-semibold">HPL</div>
            <div className="text-xs uppercase tracking-[0.28em] text-slate-400">Hrushikesh Premier League</div>
          </div>
        </div>
        <nav className="mt-8 space-y-2">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => cn('flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition', isActive ? 'bg-hpl-gold text-black' : 'text-slate-300 hover:bg-white/5 hover:text-white')}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
