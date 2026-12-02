import type { ComponentType, CSSProperties, ReactNode } from "react"

export interface GridMotionProps {
  items?: Array<string | ReactNode | { src: string; alt?: string }>
  rows?: number
  aspectRatio?: number
  gap?: number
  radius?: number
  angle?: number
  tilt?: number
  speed?: number
  direction?: "alternate" | "left" | "right"
  parallax?: number
  spotlight?: number
  className?: string
  style?: CSSProperties
}

declare const GridMotion: ComponentType<GridMotionProps>
export default GridMotion
