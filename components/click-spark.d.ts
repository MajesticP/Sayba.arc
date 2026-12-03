import type { CSSProperties, ForwardRefExoticComponent, ReactNode, RefAttributes } from "react"

export interface ClickSparkHandle {
  spark: (x?: number, y?: number) => void
}

export interface ClickSparkProps {
  sparkColor?: string | string[]
  shape?: "line" | "streak" | "dot" | "star"
  sparkCount?: number
  sparkSize?: number
  sparkWidth?: number
  sparkRadius?: number
  duration?: number
  easing?: "ease-out" | "ease-in-out" | "ease-in" | "linear" | "spring"
  randomness?: number
  gravity?: number
  spread?: number
  direction?: number
  glow?: number
  ring?: boolean
  layer?: "front" | "back"
  extraScale?: number
  disabled?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

declare const ClickSpark: ForwardRefExoticComponent<ClickSparkProps & RefAttributes<ClickSparkHandle>>
export default ClickSpark
