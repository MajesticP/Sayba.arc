import type { CSSProperties, ForwardRefExoticComponent, ReactNode, RefAttributes } from "react"

export interface CardSwapItem { title?: string; image?: string; icon?: ReactNode; alt?: string; href?: string; cta?: string }
export interface CardSwapHandle { next: () => void; prev: () => void }

export interface CardSwapProps {
  items?: CardSwapItem[]
  children?: ReactNode
  width?: number
  height?: number
  cardDistance?: number
  verticalDistance?: number
  depth?: number
  skewAmount?: number
  visibleCards?: number
  delay?: number
  autoplay?: boolean
  pauseOnHover?: boolean
  draggable?: boolean
  speed?: number
  bounce?: number
  parallax?: number
  hoverSpread?: number
  dim?: number
  cardRadius?: number
  intro?: boolean
  theme?: "dark" | "light"
  onCardClick?: (index: number) => void
  onChange?: (index: number) => void
  className?: string
  style?: CSSProperties
}

export const Card: React.FC<{ children?: ReactNode; className?: string; style?: CSSProperties }>
declare const CardSwap: ForwardRefExoticComponent<CardSwapProps & RefAttributes<CardSwapHandle>>
export default CardSwap
