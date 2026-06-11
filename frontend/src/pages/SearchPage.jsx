import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import { Input } from '../components/ui/input.jsx';
import api from '../lib/api.js';

export default function SearchPage() {
  const [term, setTerm] = useState('');
  const { data } = useQuery({
    queryKey: ['search-page', term],
    queryFn: async () => {
      if (term.trim().length < 2) return null;
      const tournaments = await api.get('/tournaments');
      const tournament = tournaments.data.data[0] || null;
      const response = await api.get('/search', { params: { q: term, tournamentId: tournament?.id } });
      return response.data.data;
    },
    enabled: term.trim().length >= 2,
    retry: false
  });

  const sections = useMemo(() => ({
    players: data?.players || [],
    teams: data?.teams || [],
    matches: data?.matches || []
  }), [data]);

  return (
    <div>
      <SectionHeader title="Search" subtitle="Find players, teams, matches, and scorecards quickly from one place." />
      <Card>
        <CardContent>
          <Input value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Search players, teams, matches, scorecards..." />
          <div className="mt-4 text-sm text-slate-300">Type at least two characters to search the active tournament.</div>
        </CardContent>
      </Card>
      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <Card><CardContent><div className="hpl-card-title">Players</div><div className="mt-4 space-y-3">{sections.players.slice(0, 5).map((player) => <div key={player.id} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-white">{player.fullName}</div>)}{sections.players.length === 0 ? <div className="text-sm text-slate-400">No player matches</div> : null}</div></CardContent></Card>
        <Card><CardContent><div className="hpl-card-title">Teams</div><div className="mt-4 space-y-3">{sections.teams.slice(0, 5).map((team) => <div key={team.id} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-white">{team.name}</div>)}{sections.teams.length === 0 ? <div className="text-sm text-slate-400">No team matches</div> : null}</div></CardContent></Card>
        <Card><CardContent><div className="hpl-card-title">Matches</div><div className="mt-4 space-y-3">{sections.matches.slice(0, 5).map((match) => <div key={match.id} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-white">{match.teamA?.name || 'Team A'} vs {match.teamB?.name || 'Team B'}</div>)}{sections.matches.length === 0 ? <div className="text-sm text-slate-400">No match matches</div> : null}</div></CardContent></Card>
      </div>
    </div>
  );
}
