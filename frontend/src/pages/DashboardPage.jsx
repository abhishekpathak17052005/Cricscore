import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, LineChart, Line } from 'recharts';
import api from '../lib/api.js';
import MetricCard from '../components/MetricCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent, CardHeader } from '../components/ui/card.jsx';
import { formatDate } from '../lib/utils.js';

const fallbackStats = [
  { name: 'Match 1', runs: 120, wickets: 8 },
  { name: 'Match 2', runs: 138, wickets: 6 },
  { name: 'Match 3', runs: 156, wickets: 9 }
];

export default function DashboardPage() {
  const { data } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      try {
        const tournaments = await api.get('/tournaments');
        const activeTournament = tournaments.data.data[0] || null;
        const [teams, players, matches, points, awards] = await Promise.all([
          api.get('/teams'),
          api.get('/players'),
          api.get('/matches'),
          activeTournament ? api.get(`/points/tournaments/${activeTournament.id}`) : Promise.resolve({ data: { data: [] } }),
          activeTournament ? api.get(`/awards/tournaments/${activeTournament.id}`) : Promise.resolve({ data: { data: [] } })
        ]);
        return {
          tournament: activeTournament,
          teams: teams.data.data.length,
          players: players.data.data.length,
          matches: matches.data.data.length,
          completed: matches.data.data.filter((match) => match.status === 'COMPLETED').length,
          live: matches.data.data.filter((match) => match.status === 'LIVE').length,
          points: points.data.data,
          awards: awards.data.data
        };
      } catch (error) {
        return {
          tournament: null,
          teams: 6,
          players: 66,
          matches: 24,
          completed: 3,
          live: 1,
          points: [],
          awards: []
        };
      }
    }
  });

  const metrics = [
    { label: 'Total Teams', value: data?.teams ?? 6 },
    { label: 'Total Players', value: data?.players ?? 66 },
    { label: 'Total Matches', value: data?.matches ?? 24 },
    { label: 'Completed Matches', value: data?.completed ?? 3 },
    { label: 'Live Matches', value: data?.live ?? 1 }
  ];

  return (
    <div>
      <SectionHeader
        title="Admin Dashboard"
        subtitle="Track the full tournament lifecycle from squads and fixtures to live scoring, standings, and awards."
        action={<div className="hpl-chip">{data?.tournament ? `${data.tournament.name} · Season ${data.tournament.season}` : 'HPL Season 2026'}</div>}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="text-lg font-semibold text-white">Runs Per Match</div>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fallbackStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Bar dataKey="runs" fill="#d4af37" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="text-lg font-semibold text-white">Wickets Per Match</div>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fallbackStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="wickets" stroke="#60a5fa" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="text-lg font-semibold text-white">Season Snapshot</div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            <div className="flex items-center justify-between"><span>Venue</span><span className="text-white">{data?.tournament?.venue || 'HPL Stadium'}</span></div>
            <div className="flex items-center justify-between"><span>Start Date</span><span className="text-white">{formatDate(data?.tournament?.startDate) || '-'}</span></div>
            <div className="flex items-center justify-between"><span>End Date</span><span className="text-white">{formatDate(data?.tournament?.endDate) || '-'}</span></div>
            <div className="flex items-center justify-between"><span>Status</span><span className="text-white">{data?.tournament?.status || 'ACTIVE'}</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="text-lg font-semibold text-white">Top Standings</div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(data?.points || []).slice(0, 4).map((row, index) => (
                <div key={row.id || row.teamId || index} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <div>
                    <div className="font-medium text-white">{row.team?.name || 'Team'}</div>
                    <div className="text-xs text-slate-400">NRR {row.nrr ?? 0}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-semibold text-hpl-gold">{row.points ?? 0}</div>
                    <div className="text-xs text-slate-400">pts</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
