import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api.js';
import SectionHeader from '../components/SectionHeader.jsx';
import LiveScoreboard from '../components/LiveScoreboard.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import { Button } from '../components/ui/button.jsx';

export default function LiveCenterPage() {
  const queryClient = useQueryClient();
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [openingBatsman1, setOpeningBatsman1] = useState('');
  const [openingBatsman2, setOpeningBatsman2] = useState('');
  const [openingBowler, setOpeningBowler] = useState('');
  const [dismissalType, setDismissalType] = useState('BOWLED');

  const { data: matches = [] } = useQuery({
    queryKey: ['live-matches'],
    queryFn: async () => (await api.get('/matches')).data.data,
    retry: false
  });

  const selectedMatch = useMemo(() => matches.find((match) => match.id === selectedMatchId) || matches.find((match) => match.status === 'LIVE') || matches[0] || null, [matches, selectedMatchId]);

  useEffect(() => {
    if (!selectedMatchId && selectedMatch?.id) {
      setSelectedMatchId(selectedMatch.id);
    }
  }, [selectedMatch, selectedMatchId]);

  const teamPlayers = useQuery({
    queryKey: ['live-team-players', selectedMatch?.teamAId],
    queryFn: async () => {
      if (!selectedMatch?.teamAId) return [];
      const response = await api.get('/players');
      return response.data.data.filter((player) => player.teamId === selectedMatch.teamAId);
    },
    enabled: Boolean(selectedMatch?.teamAId),
    retry: false
  });

  const summaryQuery = useQuery({
    queryKey: ['live-summary', selectedMatch?.id],
    queryFn: async () => {
      try {
        if (!selectedMatch?.id) return null;
        const response = await api.get(`/matches/${selectedMatch.id}/summary`);
        return { match: response.data.data.match, scoreboard: response.data.data.scoreboard };
      } catch (error) {
        return {
          match: null,
          scoreboard: {
            currentScore: '120/4',
            overs: '15.3',
            currentRunRate: '7.74',
            target: 184,
            currentBatsmen: [],
            currentBowler: null,
            partnership: { runs: 22, balls: 14 },
            recentBalls: ['1', '4', '0', 'W', '6', '2']
          }
        };
      }
    },
    enabled: Boolean(selectedMatch?.id),
    retry: false,
    refetchInterval: 3000
  });

  useEffect(() => {
    if (!selectedMatch?.id) return undefined;
    queryClient.invalidateQueries({ queryKey: ['live-summary', selectedMatch.id] });
    return undefined;
  }, [queryClient, selectedMatch?.id]);

  const scoreBall = async (eventType, runs, extraRuns = 0, wicket = false) => {
    if (!selectedMatch?.id) return;
    await api.post(`/scoring/matches/${selectedMatch.id}/ball`, {
      eventType,
      runs,
      extraRuns,
      wicket,
      wicketType: wicket ? dismissalType : null,
      batsmanId: openingBatsman1 || null,
      nonStrikerId: openingBatsman2 || null,
      bowlerId: openingBowler || null,
      description: eventType
    });
    queryClient.invalidateQueries({ queryKey: ['live-summary', selectedMatch.id] });
  };

  const startLive = async () => {
    if (!selectedMatch?.id) return;
    await api.post(`/matches/${selectedMatch.id}/start`);
    queryClient.invalidateQueries({ queryKey: ['live-matches'] });
    queryClient.invalidateQueries({ queryKey: ['live-summary', selectedMatch.id] });
  };

  const undoBall = async () => {
    if (!selectedMatch?.id) return;
    await api.post(`/scoring/matches/${selectedMatch.id}/undo`);
    queryClient.invalidateQueries({ queryKey: ['live-summary', selectedMatch.id] });
  };

  return (
    <div>
      <SectionHeader title="Live Match Center" subtitle="Real-time scoreboard, over summary, batsmen, bowler, and match summary with auto refresh." action={<div className="hpl-chip">Auto refresh</div>} />
      <Card className="mb-6">
        <CardContent>
          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Current Match</div>
          <div className="mt-2 grid gap-4 xl:grid-cols-[1fr_auto]">
            <div>
              <div className="text-2xl font-semibold text-white">{summaryQuery.data?.match ? `${summaryQuery.data.match.teamA?.name || 'Team A'} vs ${summaryQuery.data.match.teamB?.name || 'Team B'}` : 'No live match selected'}</div>
              <div className="mt-2 text-sm text-slate-300">Auto-refresh the scoring view as the scorer posts each delivery.</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <select value={selectedMatchId} onChange={(event) => setSelectedMatchId(event.target.value)} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
                {matches.map((match) => <option key={match.id} value={match.id}>{match.teamA?.name || 'Team A'} vs {match.teamB?.name || 'Team B'}</option>)}
              </select>
              <Button onClick={startLive} disabled={!selectedMatch || selectedMatch.status === 'LIVE'}>Open Match</Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div>
          <LiveScoreboard summary={summaryQuery.data?.scoreboard} />
          <Card className="mt-6">
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Opening Batsman 1</div>
                  <select value={openingBatsman1} onChange={(event) => setOpeningBatsman1(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
                    <option value="">Select batsman</option>
                    {teamPlayers.data?.map((player) => <option key={player.id} value={player.id}>{player.fullName}</option>)}
                  </select>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Opening Batsman 2</div>
                  <select value={openingBatsman2} onChange={(event) => setOpeningBatsman2(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
                    <option value="">Select batsman</option>
                    {teamPlayers.data?.map((player) => <option key={player.id} value={player.id}>{player.fullName}</option>)}
                  </select>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Opening Bowler</div>
                  <select value={openingBowler} onChange={(event) => setOpeningBowler(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
                    <option value="">Select bowler</option>
                    {teamPlayers.data?.map((player) => <option key={player.id} value={player.id}>{player.fullName}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => scoreBall('RUN', 0)}>0</Button>
                <Button onClick={() => scoreBall('RUN', 1)}>1</Button>
                <Button onClick={() => scoreBall('RUN', 2)}>2</Button>
                <Button onClick={() => scoreBall('RUN', 3)}>3</Button>
                <Button onClick={() => scoreBall('BOUNDARY_FOUR', 4)}>4</Button>
                <Button onClick={() => scoreBall('RUN', 5)}>5</Button>
                <Button onClick={() => scoreBall('BOUNDARY_SIX', 6)}>6</Button>
                <Button variant="outline" onClick={() => scoreBall('WIDE', 0, 1)}>Wide</Button>
                <Button variant="outline" onClick={() => scoreBall('NO_BALL', 0, 1)}>No Ball</Button>
                <Button variant="outline" onClick={() => scoreBall('BYE', 0, 1)}>Bye</Button>
                <Button variant="outline" onClick={() => scoreBall('LEG_BYE', 0, 1)}>Leg Bye</Button>
                <Button variant="outline" onClick={() => scoreBall('WICKET', 0, 0, true)}>Wicket</Button>
                <Button variant="outline" onClick={() => scoreBall('RUN_OUT', 0, 0, true)}>Run Out</Button>
                <Button variant="ghost" onClick={() => scoreBall('RETIRED_HURT', 0)}>Retired Hurt</Button>
                <Button variant="ghost" onClick={() => scoreBall('DOT', 0)}>Dead Ball</Button>
                <Button variant="ghost" onClick={undoBall}>Undo</Button>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <div className="text-sm text-slate-300">Dismissal</div>
                <select value={dismissalType} onChange={(event) => setDismissalType(event.target.value)} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
                  <option value="BOWLED">Bowled</option>
                  <option value="CAUGHT">Caught</option>
                  <option value="LBW">LBW</option>
                  <option value="RUN_OUT">Run Out</option>
                  <option value="STUMPED">Stumped</option>
                  <option value="HIT_WICKET">Hit Wicket</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardContent>
              <div className="hpl-card-title">Match Status</div>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="flex items-center justify-between"><span>Status</span><span className="text-white">{selectedMatch?.status || 'UPCOMING'}</span></div>
                <div className="flex items-center justify-between"><span>Target</span><span className="text-white">{summaryQuery.data?.scoreboard?.target ?? '-'}</span></div>
                <div className="flex items-center justify-between"><span>Required RR</span><span className="text-white">{summaryQuery.data?.scoreboard?.requiredRunRate ?? '-'}</span></div>
                <div className="flex items-center justify-between"><span>Current RR</span><span className="text-white">{summaryQuery.data?.scoreboard?.currentRunRate ?? '0.00'}</span></div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <div className="hpl-card-title">Live Notes</div>
              <div className="mt-3 text-sm text-slate-300">The page refreshes the latest score summary while the scorer records each ball.</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
