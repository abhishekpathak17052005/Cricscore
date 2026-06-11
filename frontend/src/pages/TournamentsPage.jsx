import { useQuery } from '@tanstack/react-query';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import api from '../lib/api.js';
import { formatDate } from '../lib/utils.js';

export default function TournamentsPage() {
  const { data: tournaments = [] } = useQuery({
    queryKey: ['tournaments-page'],
    queryFn: async () => (await api.get('/tournaments')).data.data,
    retry: false
  });

  return (
    <div>
      <SectionHeader
        title="Tournament Management"
        subtitle="Create and maintain the HPL season, venue, branding, and schedules."
        action={<div className="hpl-chip">{tournaments.length} seasons loaded</div>}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        {tournaments.map((tournament) => (
          <Card key={tournament.id} className="overflow-hidden">
            <CardContent>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="hpl-card-title">{tournament.season}</div>
                  <h3 className="mt-2 text-2xl font-semibold text-white">{tournament.name}</h3>
                  <p className="mt-3 text-sm text-slate-300">{tournament.description || 'Elite six-team competition with live scoring and post-match analytics.'}</p>
                </div>
                <span className="rounded-full border border-hpl-gold/30 bg-hpl-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-hpl-gold">
                  {tournament.status}
                </span>
              </div>
              <div className="mt-6 grid gap-3 text-sm text-slate-300 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="text-xs uppercase tracking-[0.24em] text-slate-400">Venue</div><div className="mt-2 text-white">{tournament.venue}</div></div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="text-xs uppercase tracking-[0.24em] text-slate-400">Start Date</div><div className="mt-2 text-white">{formatDate(tournament.startDate)}</div></div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="text-xs uppercase tracking-[0.24em] text-slate-400">End Date</div><div className="mt-2 text-white">{formatDate(tournament.endDate)}</div></div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="text-xs uppercase tracking-[0.24em] text-slate-400">Logo</div><div className="mt-2 text-white">{tournament.logoUrl ? 'Configured' : 'Not set'}</div></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!tournaments.length ? (
        <Card className="mt-4"><CardContent>No tournaments found. Seed data or create a season to begin.</CardContent></Card>
      ) : null}
    </div>
  );
}
