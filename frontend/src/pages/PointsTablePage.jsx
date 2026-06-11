import { useQuery } from '@tanstack/react-query';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import api from '../lib/api.js';

export default function PointsTablePage() {
  const { data } = useQuery({
    queryKey: ['points-page'],
    queryFn: async () => {
      const tournaments = await api.get('/tournaments');
      const tournament = tournaments.data.data[0] || null;
      if (!tournament) return { tournament: null, rows: [] };
      const points = await api.get(`/points/tournaments/${tournament.id}`);
      return { tournament, rows: points.data.data };
    },
    retry: false
  });

  return (
    <div>
      <SectionHeader title="Points Table" subtitle="The table ranks teams by points first and then net run rate." action={<div className="hpl-chip">{data?.tournament?.season || 'Season 2026'}</div>} />

      <Card>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th className="py-3">Pos</th>
                <th>Team</th>
                <th>Pld</th>
                <th>Won</th>
                <th>Lost</th>
                <th>Tied</th>
                <th>NR</th>
                <th>Pts</th>
                <th>NRR</th>
              </tr>
            </thead>
            <tbody>
              {(data?.rows || []).map((row, index) => (
                <tr key={row.id || row.teamId} className="border-t border-white/10">
                  <td className="py-4 text-hpl-gold">{row.position || index + 1}</td>
                  <td className="font-medium text-white">{row.team?.name || 'Team'}</td>
                  <td className="text-slate-300">{row.played}</td>
                  <td className="text-slate-300">{row.won}</td>
                  <td className="text-slate-300">{row.lost}</td>
                  <td className="text-slate-300">{row.tied}</td>
                  <td className="text-slate-300">{row.noResult}</td>
                  <td className="text-white">{row.points}</td>
                  <td className="text-slate-300">{Number(row.nrr ?? 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
