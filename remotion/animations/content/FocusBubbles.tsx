import React from "react"
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion"
import { AnimationConfig, ThemeConfig } from "../types"

type FocusBubblesProps = {
  data: {
    backgroundSrc: string
    bubbles: Array<{ src: string; label?: string }>
    position?: string
  }
  theme: ThemeConfig
  animation: AnimationConfig
}

const positionStyle = (position: string) => {
  const [vertical, horizontal] = position.split("-")
  return {
    alignItems:
      vertical === "top"
        ? "flex-start"
        : vertical === "center"
          ? "center"
          : "flex-end",
    justifyContent: horizontal === "left" ? "flex-start" : "flex-end",
  } as const
}

export const FocusBubbles: React.FC<FocusBubblesProps> = ({ data, theme }) => {
  const frame = useCurrentFrame()
  const { fps, width, height } = useVideoConfig()
  const portrait = height > width
  const bubbles = (data.bubbles || []).slice(0, 4)
  const position = data.position || "bottom-right"
  const entrance = spring({ frame, fps, config: { damping: 18, stiffness: 105 } })
  const backgroundScale = interpolate(frame, [0, fps * 6], [1.04, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  })
  const diameter = portrait
    ? Math.min(width * (bubbles.length > 2 ? 0.25 : 0.3), 270)
    : Math.min(height * (bubbles.length > 2 ? 0.28 : 0.34), 250)
  const left = position.endsWith("left")

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#05070b" }}>
      <Img
        src={data.backgroundSrc}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${backgroundScale})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: left
            ? "linear-gradient(90deg, rgba(0,0,0,.48), transparent 55%)"
            : "linear-gradient(270deg, rgba(0,0,0,.48), transparent 55%)",
        }}
      />
      <AbsoluteFill
        style={{
          display: "flex",
          padding: portrait ? "7% 6%" : "5% 4%",
          ...positionStyle(position),
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              portrait && bubbles.length > 2
                ? `repeat(2, ${diameter}px)`
                : `repeat(${bubbles.length}, ${diameter}px)`,
            gap: portrait ? 18 : 22,
          }}
        >
          {bubbles.map((bubble, index) => {
            const itemEntrance = spring({
              frame: frame - index * 5,
              fps,
              config: { damping: 16, stiffness: 125 },
            })
            return (
              <div
                key={`${bubble.src}-${index}`}
                style={{
                  position: "relative",
                  width: diameter,
                  height: diameter,
                  borderRadius: "50%",
                  padding: Math.max(5, diameter * 0.025),
                  background: `linear-gradient(145deg, #fff, ${theme.primaryColor || "#7c3aed"})`,
                  boxShadow: `0 ${diameter * 0.08}px ${diameter * 0.22}px rgba(0,0,0,.45)`,
                  opacity: itemEntrance,
                  transform: `scale(${interpolate(itemEntrance, [0, 1], [0.45, 1])}) translateY(${interpolate(entrance, [0, 1], [24, 0])}px)`,
                }}
              >
                <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: "50%", backgroundColor: "#111" }}>
                  <Img src={bubble.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              </div>
            )
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
