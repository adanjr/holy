export const decimalPlaces = (value: number) => {
  if (!Number.isFinite(value)) return 0
  const text = String(value).toLowerCase()
  if (text.includes("e-")) return Math.min(6, Number(text.split("e-")[1]) || 0)
  return Math.min(6, (text.split(".")[1] || "").length)
}
export const chartPrecision = (values: number[]) => Math.max(0, ...values.filter(Number.isFinite).map(decimalPlaces))
export const formatChartNumber = (value: number, precision: number) => value.toLocaleString("en-US", { minimumFractionDigits: precision, maximumFractionDigits: precision })
export const animatedChartNumber = (value: number, progress: number, precision: number) => {
  const factor = 10 ** precision
  return Math.round(value * progress * factor) / factor
}