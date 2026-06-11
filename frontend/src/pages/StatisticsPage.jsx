import { useQuery } from '@tanstack/react-query';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import api from '../lib/api.js';

function LeaderboardCard({ title, rows, valueKey, suffix = '' }) {
  return (
    <Card>
      <CardContent>
        <div className="hpl-card-title">{title}</div>
        <div className="mt-4 space-y-3">
          {rows.slice(0, 5).map((row, index) => (
            <div key={row.id || row.name || index} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="text-sm text-white">{row.name || row.fullName}</div>
              <div className="text-lg font-semibold text-hpl-gold">{row[valueKey]}{suffix}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function StatisticsPage() {
  const { data } = useQuery({
    queryKey: ['statistics-page'],
    queryFn: async () => {
      const tournaments = await api.get('/tournaments');
      const tournament = tournaments.data.data[0] || null;
      if (!tournament) return null;
      const response = await api.get(`/statistics/tournaments/${tournament.id}/summary`);
      return response.data.data;
    },
    retry: false
  });

  return (
    <div>
      <SectionHeader title="Player Statistics" subtitle="Leaderboards for runs, wickets, sixes, fours, strike rate, economy, and catches." />
      <div className="grid gap-4 xl:grid-cols-2">
        <LeaderboardCard title="Most Runs" rows={data?.mostRuns || []} valueKey="runs" />
        <LeaderboardCard title="Most Wickets" rows={data?.mostWickets || []} valueKey="wickets" />
        <LeaderboardCard title="Most Sixes" rows={data?.mostSixes || []} valueKey="sixes" />
        <LeaderboardCard title="Most Fours" rows={data?.mostFours || []} valueKey="fours" />
      </div>
    </div>
  );
}
