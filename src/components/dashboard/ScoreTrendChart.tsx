import { Area, AreaChart, CartesianGrid, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatShortDate } from '../../lib/format'
import { axisStyle, ChartTooltip } from './ChartTooltip'

export interface TrendSeries {
  name: string
  color: string
  threshold: number
  values: number[]
}

interface Props {
  points: { id: string; title: string; finishedAt: string }[]
  series: TrendSeries[]
  max: number
}

export function ScoreTrendChart({ points, series, max }: Props) {
  const single = series.length === 1
  const data = points.map((p, i) => ({
    ...p,
    date: formatShortDate(p.finishedAt),
    ...Object.fromEntries(series.flatMap((s) => [
      [s.name, s.values[i]],
      // Semua nilai diberi label selama titiknya masih renggang.
      [`${s.name}-label`, (single && points.length <= 6) || i === points.length - 1 ? s.values[i] : ''],
    ])),
  }))
  const dates = new Map(data.map((d) => [d.id, d.date]))

  return (
    <>
      <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-600">
        {series.map((s) => (
          <li key={s.name} className="flex items-center gap-2">
            <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: s.color }} />
            <span className="font-bold text-slate-900">{s.name}</span> batas {s.threshold}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <svg aria-hidden width="24" height="2"><line x2="24" y1="1" y2="1" stroke="#475569" strokeWidth="2" strokeDasharray="6 4" /></svg>
          Passing grade Kepmenpanrb 674/2026
        </li>
      </ul>
      <div className="mt-1 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 28, right: 40, bottom: 0, left: -14 }}>
            <CartesianGrid vertical={false} stroke="#e8ecf3" />
            <XAxis
              dataKey="id"
              tickFormatter={(id: string) => dates.get(id) ?? ''}
              tick={axisStyle}
              tickLine={false}
              tickMargin={8}
              height={34}
              axisLine={{ stroke: '#cbd5e1' }}
              // Tanggal yang berdekatan dilewati; yang terakhir selalu tampil.
              interval="preserveEnd"
              minTickGap={20}
              padding={{ left: 24, right: 24 }}
            />
            <YAxis domain={[0, max]} ticks={[0, 1, 2, 3, 4, 5].map((i) => (max / 5) * i)} tick={axisStyle} tickLine={false} axisLine={false} />
            <Tooltip
              cursor={{ stroke: '#94a3b8' }}
              content={({ active, label }) => {
                const i = points.findIndex((p) => p.id === label)
                return active && i >= 0 ? (
                  <ChartTooltip
                    title={`${points[i].title}, ${data[i].date}`}
                    rows={series.map((s) => [s.name, `${s.values[i]}, batas ${s.threshold}`])}
                  />
                ) : null
              }}
            />
            {series.map((s) => (
              <ReferenceLine
                key={s.name}
                y={s.threshold}
                stroke={single ? '#475569' : s.color}
                strokeWidth={1.5}
                strokeDasharray="6 4"
                label={single ? { value: s.threshold, position: 'right', fontSize: 14, fontWeight: 700, fill: '#334155' } : undefined}
              />
            ))}
            {series.map((s) => (
              <Area
                key={s.name}
                type="linear"
                dataKey={s.name}
                stroke={s.color}
                strokeWidth={2.5}
                fill="none"
                dot={{ r: 5.5, fill: s.color, fillOpacity: 1, stroke: '#fff', strokeWidth: 2 }}
                activeDot={{ r: 7, stroke: '#fff', strokeWidth: 2 }}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey={`${s.name}-label`}
                  position={single ? 'top' : 'right'}
                  offset={12}
                  fontSize={15}
                  fontWeight={800}
                  fill="#0f172a"
                  stroke="#fff"
                  strokeWidth={4}
                  paintOrder="stroke"
                />
              </Area>
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}
