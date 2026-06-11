export default function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <div className="hpl-card-title">Hrushikesh Premier League</div>
        <h2 className="mt-2 text-2xl font-semibold text-white md:text-3xl">{title}</h2>
        {subtitle ? <p className="mt-2 max-w-3xl text-sm text-slate-300 md:text-base">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}
