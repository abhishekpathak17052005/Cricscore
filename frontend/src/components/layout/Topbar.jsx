import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../ui/button.jsx';

export default function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="hpl-panel flex items-center justify-between p-4 md:p-5">
      <div>
        <div className="hpl-chip">Professional Cricket Operations</div>
        <h1 className="mt-3 text-xl font-semibold md:text-2xl">Hrushikesh Premier League</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right md:block">
          <div className="text-sm font-medium">{user?.name || 'Guest'}</div>
          <div className="text-xs text-slate-400">{user?.role || 'VIEWER'}</div>
        </div>
        {user ? <Button variant="outline" onClick={logout}>Logout</Button> : null}
      </div>
    </header>
  );
}
