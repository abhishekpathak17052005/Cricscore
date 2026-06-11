import { useQuery } from '@tanstack/react-query';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import api from '../lib/api.js';
import { formatDate } from '../lib/utils.js';

const statusClasses = {
  UPCOMING: 'border-sky-400/30 bg-sky-500/10 text-sky-200',
  LIVE: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
  COMPLETED: 'border-white/10 bg-white/5 text-slate-200'
};

export default function MatchesPage() {
  const { data: matches = [] } = useQuery({
    queryKey: ['matches-page'],
    queryFn: async () => (await api.get('/matches')).data.data,
    retry: false
  });

  return (
    <div>
      <SectionHeader title="Match Management" subtitle="Schedule fixtures, update status, and open live scoring sessions." action={<div className="hpl-chip">{matches.length} fixtures</div>} />

      <Card>
        <CardContent className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th className="py-3">Fixture</th>
                <th>Venue</th>
                <th>Schedule</th>
                <th>Status</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((match) => (
                <tr key={match.id} className="border-t border-white/10">
                  <td className="py-4 font-medium text-white">{match.teamA?.name || 'Team A'} vs {match.teamB?.name || 'Team B'}</td>
                  <td className="text-slate-300">{match.venue}</td>
                  <td className="text-slate-300">{formatDate(match.scheduledAt)}</td>
                  <td><span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${statusClasses[match.status] || statusClasses.UPCOMING}`}>{match.status}</span></td>
                  <td className="text-slate-300">{match.resultSummary || match.resultText || 'Pending'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
