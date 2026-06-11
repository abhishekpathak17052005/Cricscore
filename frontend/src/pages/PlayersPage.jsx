import { useQuery } from '@tanstack/react-query';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import api from '../lib/api.js';

export default function PlayersPage() {
  const { data } = useQuery({
    queryKey: ['players-page'],
    queryFn: async () => {
      const [players, teams] = await Promise.all([api.get('/players'), api.get('/teams')]);
      return { players: players.data.data, teams: teams.data.data };
    },
    retry: false
  });

  const teamNameById = (data?.teams || []).reduce((accumulator, team) => {
    accumulator[team.id] = team.name;
    return accumulator;
  }, {});

  return (
    <div>
      <SectionHeader title="Player Management" subtitle="Manage batting, bowling, and fielding profiles for every registered player." action={<div className="hpl-chip">{data?.players?.length || 0} registered players</div>} />

      <Card>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th className="py-3">Player</th>
                <th>Team</th>
                <th>Jersey</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(data?.players || []).map((player) => (
                <tr key={player.id} className="border-t border-white/10">
                  <td className="py-4 font-medium text-white">{player.fullName}</td>
                  <td className="text-slate-300">{teamNameById[player.teamId] || 'Unassigned'}</td>
                  <td className="text-slate-300">{player.jerseyNumber}</td>
                  <td className="text-slate-300">{player.role?.replaceAll('_', ' ')}</td>
                  <td className="text-slate-300">{player.isActive ? 'Active' : 'Inactive'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
