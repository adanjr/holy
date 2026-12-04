import React from "react"
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion"
import { ThemeConfig } from "../types"
import { animatedChartNumber, chartPrecision, formatChartNumber } from "./chartNumbers"

type Data = { labels?: string[]; values?: number[]; unit?: string; series?: Array<{ label?: string; name?: string; values?: number[] }> }
type Props = { title?: string; data: Data; meta?: { source?: string }; theme: ThemeConfig }
export type ChartVariant = "ranking" | "stacked" | "comparison" | "area"

export const ChartVariantView: React.FC<Props & { variant: ChartVariant }> = ({ title, data, meta, theme, variant }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const labels = data.labels || [], values = (data.values || []).map(Number)
  const series = (data.series || []).map((item, i) => ({ label: item.label || item.name || `Series ${i + 1}`, values: (item.values || []).map(Number) }))
  const precision = chartPrecision([...values, ...series.flatMap((item) => item.values)])
  const colors = theme.palette?.length ? theme.palette : [theme.primaryColor, theme.secondaryColor || "#22c55e", "#f59e0b", "#ec4899", "#38bdf8"]
  const intro = spring({ frame, fps, config: { damping: 22, stiffness: 90 } })
  const card: React.CSSProperties = { marginTop: 30, padding: "24px 30px", borderRadius: 28, background: `${theme.textColor}08`, border: `1px solid ${theme.textColor}12` }
  const progressFor = (i: number) => spring({ frame: frame - 8 - i * 5, fps, config: { damping: 20, stiffness: 92 } })

  const simpleBars = () => {
    const rows = labels.map((label, i) => ({ label, value: values[i] || 0 }))
    if (variant === "ranking") rows.sort((a, b) => b.value - a.value)
    const max = Math.max(1, ...rows.map((row) => row.value))
    return <div style={{ ...card, display: "grid", gap: 15 }}>
      {rows.slice(0, 8).map((row, i) => {
        const progress = progressFor(i)
        return <div key={row.label} style={{ display: "grid", gridTemplateColumns: variant === "ranking" ? "48px 180px 1fr 110px" : "180px 1fr 110px", alignItems: "center", gap: 16, opacity: progress }}>
          {variant === "ranking" && <div style={{ fontSize: 22, fontWeight: 850, color: i < 3 ? colors[i] : theme.textSecondary }}>#{i + 1}</div>}
          <div style={{ fontSize: 19, fontWeight: 700 }}>{row.label}</div>
          <div style={{ height: 30, borderRadius: 99, background: `${theme.textColor}0d`, overflow: "hidden" }}><div style={{ height: "100%", width: `${row.value / max * 100 * progress}%`, borderRadius: 99, background: colors[i % colors.length] }} /></div>
          <div style={{ textAlign: "right", fontSize: 21, fontWeight: 850 }}>{formatChartNumber(animatedChartNumber(row.value, progress, precision), precision)}</div>
        </div>
      })}
    </div>
  }

  const stacked = () => {
    const sets = series.length ? series : [{ label: data.unit || "Value", values }]
    const totals = labels.map((_, i) => sets.reduce((sum, set) => sum + (set.values[i] || 0), 0))
    const max = Math.max(1, ...totals)
    return <div style={card}>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 22 }}>{sets.map((set, i) => <span key={set.label} style={{ fontWeight: 700 }}><b style={{ color: colors[i % colors.length] }}>●</b> {set.label}</span>)}</div>
      <div style={{ height: 370, display: "flex", alignItems: "flex-end", gap: 30 }}>
        {labels.map((label, i) => { const progress = progressFor(i); return <div key={label} style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontSize: 19, fontWeight: 850, marginBottom: 8 }}>{formatChartNumber(animatedChartNumber(totals[i], progress, precision), precision)}</div>
          <div style={{ height: totals[i] / max * 275 * progress, display: "flex", flexDirection: "column-reverse", borderRadius: 14, overflow: "hidden" }}>{sets.map((set, j) => <div key={set.label} style={{ height: `${totals[i] ? (set.values[i] || 0) / totals[i] * 100 : 0}%`, background: colors[j % colors.length] }} />)}</div>
          <div style={{ marginTop: 12, fontSize: 17, fontWeight: 700, color: theme.textSecondary }}>{label}</div>
        </div> })}
      </div>
    </div>
  }

  const area = () => {
    const max = Math.max(1, ...values), min = Math.min(0, ...values), range = Math.max(1, max - min)
    const width = 1030, height = 345, step = values.length > 1 ? width / (values.length - 1) : 0
    const points = values.map((value, i) => ({ x: i * step, y: height - (value - min) / range * height }))
    const line = points.map((point, i) => `${i ? "L" : "M"} ${point.x} ${point.y}`).join(" ")
    const shape = points.length ? `${line} L ${points[points.length - 1].x} ${height} L 0 ${height} Z` : ""
    const progress = progressFor(0)
    return <div style={card}><svg viewBox={`0 0 ${width} 425`} style={{ width: "100%", overflow: "visible" }}>
      <defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={theme.primaryColor} stopOpacity=".45" /><stop offset="1" stopColor={theme.primaryColor} stopOpacity=".03" /></linearGradient></defs>
      {[0,1,2,3,4].map((i) => <line key={i} x2={width} y1={i * height / 4} y2={i * height / 4} stroke={theme.gridColor} opacity=".22" strokeDasharray="5 8" />)}
      <path d={shape} fill="url(#areaFill)" opacity={progress} /><path d={line} fill="none" stroke={theme.primaryColor} strokeWidth="7" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - progress} />
      {points.map((point, i) => <g key={labels[i]} opacity={progress}><circle cx={point.x} cy={point.y} r="7" fill={theme.backgroundColor} stroke={theme.primaryColor} strokeWidth="5" /><text x={point.x} y={point.y - 20} textAnchor="middle" fontSize="18" fontWeight="800" fill={theme.textColor}>{formatChartNumber(values[i], precision)}</text><text x={point.x} y="400" textAnchor="middle" fontSize="17" fill={theme.textSecondary}>{labels[i]}</text></g>)}
    </svg></div>
  }

  const eyebrow = variant === "ranking" ? "Ranking" : variant === "stacked" ? "Composition" : variant === "comparison" ? "Comparison" : "Trend report"
  return <AbsoluteFill style={{ overflow: "hidden", padding: "56px 76px 42px", backgroundColor: theme.backgroundColor, color: theme.textColor, fontFamily: theme.fontFamily }}>
    <div style={{ opacity: intro, transform: `translateY(${interpolate(intro, [0, 1], [22, 0])}px)` }}><div style={{ color: theme.primaryColor, fontSize: 17, fontWeight: 800, letterSpacing: 2.8, textTransform: "uppercase", marginBottom: 12 }}>{eyebrow}</div><div style={{ fontSize: 50, fontWeight: 780, letterSpacing: -1.8 }}>{title || "Data at a glance"}</div></div>
    {variant === "area" ? area() : variant === "stacked" ? stacked() : simpleBars()}
    {data.unit && <div style={{ position: "absolute", right: 76, top: 62, color: theme.primaryColor, fontWeight: 750 }}>{data.unit}</div>}
    {meta?.source && <div style={{ position: "absolute", right: 76, bottom: 20, color: theme.textSecondary, fontSize: 15 }}>Source: {meta.source}</div>}
  </AbsoluteFill>
}