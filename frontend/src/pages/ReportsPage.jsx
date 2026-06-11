import { useQuery } from '@tanstack/react-query';
import SectionHeader from '../components/SectionHeader.jsx';
import { Card, CardContent } from '../components/ui/card.jsx';
import { Button } from '../components/ui/button.jsx';
import api from '../lib/api.js';

const downloadBlob = async (url, fileName) => {
  const response = await api.get(url, { responseType: 'blob' });
  const objectUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.click();
  window.URL.revokeObjectURL(objectUrl);
};

export default function ReportsPage() {
  const { data } = useQuery({
    queryKey: ['reports-page'],
    queryFn: async () => {
      const tournaments = await api.get('/tournaments');
      const tournament = tournaments.data.data[0] || null;
      const matches = await api.get('/matches');
      return { tournament, matches: matches.data.data };
    },
    retry: false
  });

  const completedMatch = (data?.matches || []).find((match) => match.status === 'COMPLETED') || (data?.matches || [])[0] || null;

  return (
    <div>
      <SectionHeader title="PDF Reports" subtitle="Export scorecards, tournament reports, points tables, and player statistics as PDFs." />
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardContent className="space-y-3">
            <div className="hpl-card-title">Match Scorecard</div>
            <Button disabled={!completedMatch} onClick={() => completedMatch ? downloadBlob(`/reports/matches/${completedMatch.id}/scorecard`, `scorecard-${completedMatch.id}.pdf`) : null}>Download latest scorecard</Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3">
            <div className="hpl-card-title">Tournament Reports</div>
            <Button disabled={!data?.tournament} onClick={() => data?.tournament ? downloadBlob(`/reports/tournaments/${data.tournament.id}`, `tournament-${data.tournament.id}.pdf`) : null}>Download tournament summary</Button>
            <Button disabled={!data?.tournament} variant="outline" onClick={() => data?.tournament ? downloadBlob(`/reports/tournaments/${data.tournament.id}/points`, `points-${data.tournament.id}.pdf`) : null}>Download points table</Button>
            <Button disabled={!data?.tournament} variant="ghost" onClick={() => data?.tournament ? downloadBlob(`/reports/tournaments/${data.tournament.id}/statistics`, `statistics-${data.tournament.id}.pdf`) : null}>Download player statistics</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
