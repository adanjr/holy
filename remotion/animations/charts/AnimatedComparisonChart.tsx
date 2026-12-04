import React from "react"
import { AnimationConfig, ThemeConfig } from "../types"
import { ChartVariantView } from "./ChartVariants"

type Props = { title?: string; data: { labels?: string[]; values?: number[]; unit?: string; series?: Array<{ label?: string; name?: string; values?: number[] }> }; meta?: { source?: string }; theme: ThemeConfig; animation?: AnimationConfig }
export const AnimatedComparisonChart: React.FC<Props> = (props) => <ChartVariantView {...props} variant="comparison" />
