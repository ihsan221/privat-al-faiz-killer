export function ChartTooltip({ title, rows }: { title: string; rows: [string, string | number][] }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
      <p className="font-semibold">{title}</p>
      {rows.map(([k, v]) => (
        <p key={k} className="flex justify-between gap-4 text-slate-600">
          {k} <span className="font-semibold text-slate-900">{v}</span>
        </p>
      ))}
    </div>
  )
}

export const axisStyle = { fontSize: 13, fill: '#475569' }
