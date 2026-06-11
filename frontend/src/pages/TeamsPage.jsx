import { useQuery } from '@tanstack/react-query';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import api from '../lib/api.js';

export default function TeamsPage() {
  const { data } = useQuery({
    queryKey: ['teams-page'],
    queryFn: async () => {
      const [teams, players] = await Promise.all([api.get('/teams'), api.get('/players')]);
      return { teams: teams.data.data, players: players.data.data };
    },
    retry: false
  });

  const rosterCounts = (data?.players || []).reduce((accumulator, player) => {
    accumulator[player.teamId] = (accumulator[player.teamId] || 0) + 1;
    return accumulator;
  }, {});
  const playerNameById = (data?.players || []).reduce((accumulator, player) => {
    accumulator[player.id] = player.fullName;
    return accumulator;
  }, {});

  return (
    <div>
      <SectionHeader title="Team Management" subtitle="Maintain the six franchises, ownership, colors, captains, and player rosters." action={<div className="hpl-chip">{data?.teams?.length || 0} franchises</div>} />

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {(data?.teams || []).map((team) => (
          <Card key={team.id} className="overflow-hidden">
            <CardContent>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-black text-black" style={{ backgroundColor: team.color || '#d4af37' }}>
                    {team.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white">{team.name}</h3>
                    <p className="text-sm text-slate-400">{team.ownerName}</p>
                  </div>
                </div>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">{rosterCounts[team.id] || 0} players</span>
              </div>
              <div className="mt-5 space-y-2 text-sm text-slate-300">
                <div className="flex items-center justify-between"><span>Captain</span><span className="text-white">{playerNameById[team.captainId] || 'TBA'}</span></div>
                <div className="flex items-center justify-between"><span>Vice Captain</span><span className="text-white">{playerNameById[team.viceCaptainId] || 'TBA'}</span></div>
                <div className="flex items-center justify-between"><span>Color</span><span className="text-white">{team.color}</span></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
