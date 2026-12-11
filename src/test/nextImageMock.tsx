/* eslint-disable @next/next/no-img-element */
import type { ImgHTMLAttributes } from 'react'

/** Plain <img> stand-in for next/image, which needs the Next runtime. */
export default function MockImage({ src, alt, ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const { loading, className, width, height } = rest
  return <img src={String(src)} alt={alt} loading={loading} className={className} width={width} height={height} />
}
