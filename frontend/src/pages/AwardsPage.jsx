import { useQuery } from '@tanstack/react-query';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import api from '../lib/api.js';

export default function AwardsPage() {
  const { data } = useQuery({
    queryKey: ['awards-page'],
    queryFn: async () => {
      const tournaments = await api.get('/tournaments');
      const tournament = tournaments.data.data[0] || null;
      if (!tournament) return { tournament: null, awards: [], computed: null };
      const [awards, computed] = await Promise.all([
        api.get(`/awards/tournaments/${tournament.id}`),
        api.post(`/awards/tournaments/${tournament.id}/compute`)
      ]);
      return { tournament, awards: awards.data.data, computed: computed.data.data };
    },
    retry: false
  });

  const awardTiles = data?.computed ? [
    ['Best Batsman', data.computed.bestBatsman],
    ['Best Bowler', data.computed.bestBowler],
    ['Best All Rounder', data.computed.bestAllRounder],
    ['Best Fielder', data.computed.bestFielder],
    ['Emerging Player', data.computed.emergingPlayer],
    ['Man Of The Tournament', data.computed.manOfTheTournament]
  ] : [];

  return (
    <div>
      <SectionHeader title="Tournament Awards" subtitle="Auto-calculate the season's best batsman, bowler, fielder, all-rounder, and man of the tournament." />
      <div className="grid gap-4 xl:grid-cols-2">
        {awardTiles.map(([label, player]) => (
          <Card key={label}>
            <CardContent>
              <div className="hpl-card-title">{label}</div>
              <div className="mt-3 text-xl font-semibold text-white">{player?.fullName || player?.name || 'Awaiting stats'}</div>
              <div className="mt-2 text-sm text-slate-300">Tournament points: {player?.tournamentPoints ?? 0}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <CardContent>
          <div className="hpl-card-title">Award Ledger</div>
          <div className="mt-4 space-y-3">
            {(data?.awards || []).map((award) => (
              <div key={award.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                <div className="text-white">{award.type.replaceAll('_', ' ')}</div>
                <div className="text-slate-300">{award.player?.fullName || 'Team award'} {award.note ? `· ${award.note}` : ''}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
