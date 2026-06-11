import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import AppShell from './components/layout/AppShell.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterAdminPage from './pages/RegisterAdminPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import TournamentsPage from './pages/TournamentsPage.jsx';
import TeamsPage from './pages/TeamsPage.jsx';
import PlayersPage from './pages/PlayersPage.jsx';
import MatchesPage from './pages/MatchesPage.jsx';
import LiveCenterPage from './pages/LiveCenterPage.jsx';
import PointsTablePage from './pages/PointsTablePage.jsx';
import StatisticsPage from './pages/StatisticsPage.jsx';
import AwardsPage from './pages/AwardsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SearchPage from './pages/SearchPage.jsx';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-white">Loading HPL...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/register-admin" element={user ? <Navigate to="/" replace /> : <RegisterAdminPage />} />
      <Route
        element={<ProtectedRoute><AppShell /></ProtectedRoute>}
      >
        <Route index element={<DashboardPage />} />
        <Route path="tournaments" element={<TournamentsPage />} />
        <Route path="teams" element={<TeamsPage />} />
        <Route path="players" element={<PlayersPage />} />
        <Route path="matches" element={<MatchesPage />} />
        <Route path="live" element={<LiveCenterPage />} />
        <Route path="points" element={<PointsTablePage />} />
        <Route path="stats" element={<StatisticsPage />} />
        <Route path="awards" element={<AwardsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="search" element={<SearchPage />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}
