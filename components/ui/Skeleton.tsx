
'use client'

import type { CSSProperties } from 'react'

type SkeletonVariant = 'text' | 'circle' | 'rect'

type SkeletonProps = {
  variant?: SkeletonVariant
  className?: string
  width?: string | number
  height?: string | number
  style?: CSSProperties
}

export default function Skeleton({
  variant = 'rect',
  className = '',
  width,
  height,
  style,
}: SkeletonProps) {
  const variantClasses: Record<SkeletonVariant, string> = {
    text: 'rounded-md',
    circle: 'rounded-full',
    rect: 'rounded-xl',
  }

  const dimensions: CSSProperties = {
    width: width ?? (variant === 'text' ? '100%' : undefined),
    height: height ?? (variant === 'text' ? '0.85rem' : undefined),
    ...style,
  }

  return (
    <div
      aria-hidden="true"
      className={[
        'animate-pulse bg-white/[0.06]',
        variantClasses[variant],
        className,
      ].filter(Boolean).join(' ')}
      style={dimensions}
    />
  )
}
      
