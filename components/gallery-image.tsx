'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface GalleryImageProps {
  images: string[]
  index: number
  alt: string
  sizes: string
  /** Descarga también la foto anterior y la siguiente. */
  preload: boolean
  className?: string
}

export function GalleryImage({ images, index, alt, sizes, preload, className }: GalleryImageProps) {
  const [loaded, setLoaded] = useState<Record<string, boolean>>({})
  const count = images.length
  const neighbors = preload ? [(index + 1) % count, (index - 1 + count) % count] : []

  return (
    <>
      {!loaded[images[index]] && <div className="absolute inset-0 animate-pulse bg-foreground/10" aria-hidden="true" />}
      {images.map((src, i) => {
        const isCurrent = i === index
        if (!isCurrent && !neighbors.includes(i)) return null
        return (
          // Cada foto necesita su propia key: si se reutiliza el <img>, el navegador
          // sigue mostrando la foto anterior hasta que termina de cargar la nueva.
          <Image
            key={`${i}-${src}`}
            src={src}
            alt={isCurrent ? alt : ''}
            aria-hidden={!isCurrent}
            fill
            sizes={sizes}
            loading={preload ? 'eager' : 'lazy'}
            onLoad={() => setLoaded((prev) => ({ ...prev, [src]: true }))}
            onError={() => setLoaded((prev) => ({ ...prev, [src]: true }))}
            className={cn('object-cover', className, !isCurrent && 'opacity-0')}
          />
        )
      })}
    </>
  )
}
