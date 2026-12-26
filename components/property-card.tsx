'use client'

import { useState } from 'react'
import type { Property } from '@/types/property'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Bed, Bath, Maximize, ChevronLeft, ChevronRight, Heart } from 'lucide-react'
import { GalleryImage } from '@/components/gallery-image'
import { supabase } from '@/lib/supabaseClient'

interface PropertyCardProps {
  property: Property
  onViewMore: () => void
}

export function PropertyCard({ property, onViewMore }: PropertyCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  // Las fotos vecinas se descargan solo cuando alguien se acerca a la galería.
  const [preloadImages, setPreloadImages] = useState(false)

  const incrementInterest = async (propertyId: string) => {
    try {
      const { error } = await supabase.rpc('increment_property_interest', {
        p_property_id: propertyId
      })
      
      if (error) {
        console.error('Error incrementing interest:', error)
      }
    } catch (error) {
      console.error('Error calling increment_property_interest:', error)
    }
  }

  const handleViewMore = () => {
    // Increment interest level
    incrementInterest(property.id)
    // Call original onViewMore function
    onViewMore()
  }

  // Safe images array: properties may store images in a separate table
  const images: string[] = Array.isArray(property.images) && property.images.length > 0 ? property.images as string[] : []
  const imagesCount: number = images.length

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev + 1) % imagesCount)
  }

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev - 1 + imagesCount) % imagesCount)
  }

  const formatPrice = (price?: number) => {
  if (price == null) return 'Consultar'

  return new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

  const typeLabelMap: Record<string, string> = {
    apartamento: 'Apartamento',
    casa: 'Casa',
    local: 'Local',
    terreno: 'Terreno',
    'casa rentera': 'Casa Rentera',
    casarentera: 'Casa Rentera',
  }
  const typeLabel = property.property_type ? typeLabelMap[property.property_type.toLowerCase()] || property.property_type : 'Propiedad'

  return (
    <Card 
      className="group flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-md"
    >
      <div
        className="relative aspect-[4/3] overflow-hidden bg-muted"
        onPointerEnter={() => setPreloadImages(true)}
        onFocus={() => setPreloadImages(true)}
      >
        {/* type pill */}
        <span className="absolute top-3 left-3 z-10 rounded-full bg-primary/90 px-2.5 py-1 text-xs font-semibold text-primary-foreground">
          {typeLabel}
        </span>
        {imagesCount > 0 ? (
          <GalleryImage
            images={images}
            index={currentImageIndex}
            alt={property.title ?? 'Propiedad'}
            sizes="(min-width: 1280px) 310px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            preload={preloadImages}
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <div className="text-4xl mb-2">🏠</div>
              <p className="text-sm">No hay imágenes</p>
            </div>
          </div>
        )}
        {imagesCount > 1 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
            <Button
              size="icon"
              variant="secondary"
              className="pointer-events-auto h-9 w-9 rounded-full opacity-90"
              onClick={prevImage}
              aria-label="Imagen anterior"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="pointer-events-auto h-9 w-9 rounded-full opacity-90"
              onClick={nextImage}
              aria-label="Imagen siguiente"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}
        {imagesCount > 1 && (
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
            {images.map((_, index) => (
              <div
                key={index}
                className={`h-1.5 w-1.5 rounded-full transition-all ${
                  index === currentImageIndex ? 'bg-white w-4' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col p-5">
        <div className="mb-3">
          <p className="mb-1 font-serif text-xl font-medium leading-snug text-foreground">{property.title}</p>
          <p className="mb-1.5 font-serif text-2xl font-semibold tabular-nums text-foreground">
            {formatPrice(property.price)}
          </p>
          <p className="text-[13px] leading-snug text-muted-foreground">{`${property.address} - ${property.city}`}</p>
        </div>

        <div className="mb-3 flex flex-wrap gap-x-3.5 gap-y-2 text-[13px] text-muted-foreground">
          <div className="flex items-center gap-1">
            <Maximize className="h-4 w-4" />
            <div>
              <span className="font-medium">{property.sqm_total}m²</span>
              <span className="text-xs block">Total</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Maximize className="h-4 w-4 opacity-70" />
            <div>
              <span className="font-medium">{property.sqm_built}m²</span>
              <span className="text-xs block">Construido</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Bed className="h-4 w-4" />
            <span>{property.bedrooms}</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="h-4 w-4" />
            <span>{property.bathrooms}</span>
          </div>
        </div>

        <p className="mb-4 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground whitespace-pre-line">
          {property.description}
        </p>

        <div className="mt-auto flex gap-2">
          <Button onClick={handleViewMore} className="flex-1">
            {'Ver más'}
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            asChild
          >
            <a href={`https://wa.me/593999467091?text=${encodeURIComponent(`Hola, me interesa la propiedad: ${property.title ?? `${property.address} - ${property.city}`}`)}`} target="_blank" rel="noopener noreferrer">
              {'WhatsApp'}
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
