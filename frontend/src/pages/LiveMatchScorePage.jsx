import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { LiveMatchProvider, useLiveMatch } from '../context/LiveMatchContext.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent, CardHeader } from '../components/ui/card.jsx';
import { Button } from '../components/ui/button.jsx';

function StartMatchForm() {
  const { teams, players, match, startMatch } = useLiveMatch();
  const [form, setForm] = useState({
    battingTeamId: match?.teamAId || '',
    bowlingTeamId: match?.teamBId || '',
    strikerId: '',
    nonStrikerId: '',
    bowlerId: ''
  });

  const battingPlayers = players.filter((player) => player.teamId === form.battingTeamId);
  const bowlingPlayers = players.filter((player) => player.teamId === form.bowlingTeamId);

  const submit = async (event) => {
    event.preventDefault();
    await startMatch(form);
  };

  return (
    <Card>
      <CardHeader>
        <div className="text-lg font-semibold text-white">Start Match</div>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-slate-300">Batting Team
            <select className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" value={form.battingTeamId} onChange={(event) => setForm((prev) => ({ ...prev, battingTeamId: event.target.value }))}>
              <option value="">Select</option>
              {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
          </label>
          <label className="text-sm text-slate-300">Bowling Team
            <select className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" value={form.bowlingTeamId} onChange={(event) => setForm((prev) => ({ ...prev, bowlingTeamId: event.target.value }))}>
              <option value="">Select</option>
              {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
          </label>
          <label className="text-sm text-slate-300">Opening Batsman (Striker)
            <select className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" value={form.strikerId} onChange={(event) => setForm((prev) => ({ ...prev, strikerId: event.target.value }))}>
              <option value="">Select</option>
              {battingPlayers.map((player) => <option key={player.id} value={player.id}>{player.fullName}</option>)}
            </select>
          </label>
          <label className="text-sm text-slate-300">Opening Batsman (Non-Striker)
            <select className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" value={form.nonStrikerId} onChange={(event) => setForm((prev) => ({ ...prev, nonStrikerId: event.target.value }))}>
              <option value="">Select</option>
              {battingPlayers.map((player) => <option key={player.id} value={player.id}>{player.fullName}</option>)}
            </select>
          </label>
          <label className="text-sm text-slate-300 md:col-span-2">Opening Bowler
            <select className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" value={form.bowlerId} onChange={(event) => setForm((prev) => ({ ...prev, bowlerId: event.target.value }))}>
              <option value="">Select</option>
              {bowlingPlayers.map((player) => <option key={player.id} value={player.id}>{player.fullName}</option>)}
            </select>
          </label>
          <div className="md:col-span-2">
            <Button className="w-full">Start Match</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function LiveScoringPanel() {
  const { liveState, players, recordBall, undoLastBall, nextBowler } = useLiveMatch();
  const [dismissalType, setDismissalType] = useState('BOWLED');
  const [fielderId, setFielderId] = useState('');
  const [newBatsmanId, setNewBatsmanId] = useState('');

  const battingPlayers = players.filter((player) => player.teamId === liveState?.striker?.teamId || player.teamId === liveState?.nonStriker?.teamId);
  const bowlingPlayers = players.filter((player) => player.teamId === liveState?.bowler?.teamId);

  const recordRun = (runs) => recordBall({ runs });
  const recordExtra = (extraType) => recordBall({ runs: 1, extraType });

  const recordWicket = async () => {
    await recordBall({
      runs: 0,
      wicket: true,
      dismissalType,
      fielderId: fielderId || null,
      newBatsmanId: newBatsmanId || null
    });
    setFielderId('');
    setNewBatsmanId('');
  };

  const recentBalls = liveState?.recentBalls || [];

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="text-lg font-semibold text-white">{liveState?.matchName || 'Live Match'}</div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-5">
              <div><div className="text-xs uppercase tracking-[0.2em] text-slate-400">Score</div><div className="mt-1 text-2xl font-bold text-white">{liveState?.score || '0/0'}</div></div>
              <div><div className="text-xs uppercase tracking-[0.2em] text-slate-400">Overs</div><div className="mt-1 text-2xl font-bold text-white">{liveState?.overs || '0.0'}</div></div>
              <div><div className="text-xs uppercase tracking-[0.2em] text-slate-400">CRR</div><div className="mt-1 text-2xl font-bold text-white">{liveState?.crr || '0.00'}</div></div>
              <div><div className="text-xs uppercase tracking-[0.2em] text-slate-400">Target</div><div className="mt-1 text-2xl font-bold text-white">{liveState?.target ?? '-'}</div></div>
              <div><div className="text-xs uppercase tracking-[0.2em] text-slate-400">RRR</div><div className="mt-1 text-2xl font-bold text-white">{liveState?.rrr ?? '-'}</div></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><div className="text-lg font-semibold text-white">Ball Entry Panel</div></CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3, 4, 5, 6].map((run) => (
                <Button key={run} onClick={() => recordRun(run)}>{run}</Button>
              ))}
              <Button variant="outline" onClick={() => recordExtra('WIDE')}>Wide</Button>
              <Button variant="outline" onClick={() => recordExtra('NO_BALL')}>No Ball</Button>
              <Button variant="outline" onClick={() => recordExtra('BYE')}>Bye</Button>
              <Button variant="outline" onClick={() => recordExtra('LEG_BYE')}>Leg Bye</Button>
              <Button variant="outline" onClick={recordWicket}>Wicket</Button>
              <Button variant="ghost" onClick={undoLastBall}>Undo</Button>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <label className="text-sm text-slate-300">Dismissal
                <select className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" value={dismissalType} onChange={(event) => setDismissalType(event.target.value)}>
                  <option value="BOWLED">Bowled</option>
                  <option value="LBW">LBW</option>
                  <option value="CAUGHT">Caught</option>
                  <option value="RUN_OUT">Run Out</option>
                  <option value="STUMPED">Stumped</option>
                </select>
              </label>
              <label className="text-sm text-slate-300">Fielder
                <select className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" value={fielderId} onChange={(event) => setFielderId(event.target.value)}>
                  <option value="">Optional</option>
                  {bowlingPlayers.map((player) => <option key={player.id} value={player.id}>{player.fullName}</option>)}
                </select>
              </label>
              <label className="text-sm text-slate-300">New Batsman
                <select className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white" value={newBatsmanId} onChange={(event) => setNewBatsmanId(event.target.value)}>
                  <option value="">Select</option>
                  {battingPlayers.map((player) => <option key={player.id} value={player.id}>{player.fullName}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-4">
              <label className="text-sm text-slate-300">Next Bowler</label>
              <div className="mt-2 flex gap-2">
                <select id="nextBowler" className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white">
                  <option value="">Select</option>
                  {bowlingPlayers.map((player) => <option key={player.id} value={player.id}>{player.fullName}</option>)}
                </select>
                <Button variant="outline" onClick={() => {
                  const selected = document.getElementById('nextBowler')?.value;
                  if (selected) nextBowler(selected);
                }}>Set</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader><div className="text-lg font-semibold text-white">Current Players</div></CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-200">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Striker</div>
              <div className="mt-1 font-semibold text-white">{liveState?.striker?.fullName || '-'}</div>
              <div>{liveState?.striker?.runs ?? 0} ({liveState?.striker?.balls ?? 0}) • 4s {liveState?.striker?.fours ?? 0} • 6s {liveState?.striker?.sixes ?? 0} • SR {liveState?.striker?.strikeRate ?? 0}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Non-Striker</div>
              <div className="mt-1 font-semibold text-white">{liveState?.nonStriker?.fullName || '-'}</div>
              <div>{liveState?.nonStriker?.runs ?? 0} ({liveState?.nonStriker?.balls ?? 0}) • 4s {liveState?.nonStriker?.fours ?? 0} • 6s {liveState?.nonStriker?.sixes ?? 0} • SR {liveState?.nonStriker?.strikeRate ?? 0}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Current Bowler</div>
              <div className="mt-1 font-semibold text-white">{liveState?.bowler?.fullName || '-'}</div>
              <div>{liveState?.bowler?.overs || '0.0'} - {liveState?.bowler?.runs ?? 0} - {liveState?.bowler?.wickets ?? 0} • Eco {liveState?.bowler?.economy ?? 0}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><div className="text-lg font-semibold text-white">Recent Balls</div></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {recentBalls.length ? recentBalls.map((ball, index) => (
                <span key={`${ball}-${index}`} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white">{ball}</span>
              )) : <span className="text-sm text-slate-300">No deliveries yet</span>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ScorecardPanel() {
  const { scorecard } = useLiveMatch();

  if (!scorecard) return null;

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="text-lg font-semibold text-white">Auto Scorecard</div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-400">Batting</div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-slate-400">
                <tr><th className="py-2">Player</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr>
              </thead>
              <tbody>
                {scorecard.batting.map((row) => <tr key={row.id} className="border-t border-white/10"><td className="py-2 text-white">{row.player.fullName}</td><td>{row.runs}</td><td>{row.balls}</td><td>{row.fours}</td><td>{row.sixes}</td><td>{row.strikeRate}</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-400">Bowling</div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-slate-400">
                <tr><th className="py-2">Player</th><th>Overs</th><th>R</th><th>W</th><th>Eco</th></tr>
              </thead>
              <tbody>
                {scorecard.bowling.map((row) => <tr key={row.id} className="border-t border-white/10"><td className="py-2 text-white">{row.player.fullName}</td><td>{row.overs}</td><td>{row.runs}</td><td>{row.wickets}</td><td>{row.economy}</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LiveMatchScoreContent() {
  const { match, liveState, loading } = useLiveMatch();

  if (loading) {
    return <div className="p-6 text-slate-200">Loading live scoring engine...</div>;
  }

  return (
    <div>
      <SectionHeader
        title="Live Scoring Engine"
        subtitle="Professional ball-by-ball scoring flow with complete persistence and undo support."
        action={<div className="hpl-chip">{match?.teamA?.name || 'Team A'} vs {match?.teamB?.name || 'Team B'}</div>}
      />

      {!liveState ? <StartMatchForm /> : <LiveScoringPanel />}
      {liveState ? <ScorecardPanel /> : null}
    </div>
  );
}

export default function LiveMatchScorePage() {
  const { matchId } = useParams();

  return (
    <LiveMatchProvider matchId={matchId}>
      <LiveMatchScoreContent />
    </LiveMatchProvider>
  );
}
