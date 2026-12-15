'use client'

import Image from 'next/image'
import { useState } from 'react'

export const MISSING_PICTURE = '/villager-missing.svg'

type VillagerPictureProps = {
  src: string
  alt: string
  size: number
  className?: string
}

/**
 * A villager picture. About a dozen picture URLs in the data are broken (404); those
 * fall back to a neutral silhouette and keep their alt text.
 */
export default function VillagerPicture({ src, alt, size, className = '' }: VillagerPictureProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const broken = !src || failedSrc === src

  return (
    <Image
      src={broken ? MISSING_PICTURE : src}
      alt={alt}
      width={size}
      height={size}
      unoptimized
      draggable={false}
      onError={() => setFailedSrc(src)}
      className={`aspect-square object-contain ${className}`}
    />
  )
}
