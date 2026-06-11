import { Card, CardContent } from './ui/card.jsx';

export default function LiveScoreboard({ summary }) {
  const recentBalls = Array.isArray(summary?.recentBalls) ? summary.recentBalls : [];
  const currentBatsmen = Array.isArray(summary?.currentBatsmen) ? summary.currentBatsmen : [];

  return (
    <Card>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Current Score</div>
            <div className="mt-2 text-3xl font-semibold text-white">{summary?.currentScore || '0/0'}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Overs</div>
            <div className="mt-2 text-3xl font-semibold text-white">{summary?.overs || '0.0'}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Run Rate</div>
            <div className="mt-2 text-3xl font-semibold text-white">{summary?.currentRunRate || '0.00'}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Target</div>
            <div className="mt-2 text-3xl font-semibold text-white">{summary?.target ?? '-'}</div>
          </div>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Current Batsmen</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {currentBatsmen.length > 0 ? currentBatsmen.map((player) => (
                <span key={player.id || player.name} className="rounded-full border border-hpl-gold/30 bg-hpl-gold/10 px-3 py-1 text-sm text-hpl-gold">
                  {player.name || player.fullName || player.label || 'Batsman'}
                </span>
              )) : <span className="text-sm text-slate-300">Awaiting batting pair</span>}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Current Bowler</div>
            <div className="mt-3 text-lg font-semibold text-white">
              {summary?.currentBowler?.name || summary?.currentBowler?.fullName || 'TBA'}
            </div>
            <div className="mt-2 text-sm text-slate-300">
              Partnership {summary?.partnership?.runs ?? 0} runs from {summary?.partnership?.balls ?? 0} balls
            </div>
          </div>
        </div>
        <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Recent Balls</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {recentBalls.length > 0 ? recentBalls.map((ball, index) => (
              <span key={`${String(ball)}-${index}`} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white">
                {typeof ball === 'string' ? ball : ball.description || ball.eventType || ball.runs || '•'}
              </span>
            )) : <span className="text-sm text-slate-300">No legal balls yet</span>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
