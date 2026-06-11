import { Card, CardContent } from './ui/card.jsx';

export default function MetricCard({ label, value, helper }) {
  return (
    <Card>
      <CardContent>
        <div className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</div>
        <div className="mt-3 text-3xl font-semibold text-white">{value}</div>
        {helper ? <div className="mt-2 text-sm text-slate-300">{helper}</div> : null}
      </CardContent>
    </Card>
  );
}
