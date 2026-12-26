'use client'

import { useEffect, useState } from 'react'
import type { Property } from '@/types/property'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bed, Bath, Maximize, MapPin, Calendar, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react'
import { GalleryImage } from '@/components/gallery-image'
import { ScrollArea } from '@/components/ui/scroll-area'

interface PropertyModalProps {
  property: Property | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PropertyModal({ property, open, onOpenChange }: PropertyModalProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0)

  // Volver a la primera imagen/video al abrir otra propiedad: el índice anterior puede no existir.
  useEffect(() => {
    setCurrentImageIndex(0)
    setCurrentVideoIndex(0)
  }, [property?.id])

  if (!property) return null

  // Safe images array (properties may have images stored separately)
  const images: string[] = Array.isArray(property.images) && property.images.length > 0 ? property.images as string[] : []
  const imagesCount: number = images.length

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % imagesCount)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + imagesCount) % imagesCount)
  }

  // Safe videos array (properties may have videos stored separately)
  const videos: string[] = Array.isArray(property.videos) && property.videos.length > 0 ? property.videos as string[] : []
  const videosCount: number = videos.length

  const nextVideo = () => {
    setCurrentVideoIndex((prev) => (prev + 1) % videosCount)
  }

  const prevVideo = () => {
    setCurrentVideoIndex((prev) => (prev - 1 + videosCount) % videosCount)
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

  const features: string[] = Array.isArray(property.features) ? property.features : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <ScrollArea className="max-h-[90vh]">
          <div className="relative">
            {/* Image Gallery */}
            <div className="relative aspect-video w-full overflow-hidden bg-muted">
              {imagesCount > 0 ? (
                <GalleryImage
                  images={images}
                  index={currentImageIndex}
                  alt={property.title ?? 'Propiedad'}
                  sizes="(min-width: 896px) 896px, 100vw"
                  preload
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🏠</div>
                    <p>No hay imágenes disponibles</p>
                  </div>
                </div>
              )}
              {imagesCount > 1 && (
                <>
                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute left-4 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full"
                    onClick={prevImage}
                    aria-label="Imagen anterior"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute right-4 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full"
                    onClick={nextImage}
                    aria-label="Imagen siguiente"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                    {images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        aria-label={`Ver imagen ${index + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          index === currentImageIndex ? 'bg-white w-8' : 'bg-white/50 w-2'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Content */}
            <div className="p-8">
              <DialogHeader className="mb-6">
                <DialogTitle className="font-serif text-3xl font-medium leading-tight">
                  {property.title}
                </DialogTitle>
              </DialogHeader>

              {/* Price and Location */}
              <div className="mb-6">
                <p className="mb-2 font-serif text-4xl font-semibold tabular-nums text-foreground">
                  {formatPrice(property.price)}
                </p>
                <p className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {`${property.address} - ${property.city}`}
                </p>
              </div>

              {/* Quick Stats */}
              <div className="mb-6 grid grid-cols-4 gap-4 rounded-lg border bg-muted/30 p-4">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Maximize className="h-5 w-5" />
                  </div>
                  <p className="mt-1 text-2xl font-bold">{property.sqm_total}m²</p>
                  <p className="text-xs text-muted-foreground">{'Área'}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Bed className="h-5 w-5" />
                  </div>
                  <p className="mt-1 text-2xl font-bold">{property.bedrooms ?? '-'}</p>
                  <p className="text-xs text-muted-foreground">{'Habitaciones'}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Bath className="h-5 w-5" />
                  </div>
                  <p className="mt-1 text-2xl font-bold">{property.bathrooms ?? '-'}</p>
                  <p className="text-xs text-muted-foreground">{'Baños'}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <p className="mt-1 text-2xl font-bold">{property.antiquity_years === 0 ? 'Nueva' : property.antiquity_years}</p>
                  <p className="text-xs text-muted-foreground">{'Antigüedad'}</p>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="mb-3 text-xl font-semibold">{'Descripción'}</h3>
                <p className="leading-relaxed text-muted-foreground whitespace-pre-line">
                  {property.description}
                </p>
              </div>

              {/* Features */}
              <div className="mb-6">
                <h3 className="mb-3 text-xl font-semibold">{'Características'}</h3>
                <div className="flex flex-wrap gap-2">
                  {features.length > 0 ? (
                    features.map((feature, index) => (
                      <Badge key={index} variant="secondary" className="px-3 py-1">
                        {feature}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">{'Sin características listadas.'}</p>
                  )}
                </div>
              </div>

              {/* Technical Info */}
              <div className="mb-6">
                <h3 className="mb-3 text-xl font-semibold">{'Información Técnica'}</h3>
                <div className="grid grid-cols-2 gap-4 rounded-lg border p-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{'Área Total'}</p>
                    <p className="font-semibold">{property.sqm_total}m²</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{'Área Construida'}</p>
                    <p className="font-semibold">{property.sqm_built}m²</p>
                  </div>
                </div>
              </div>

              {/* Videos */}
              {videosCount > 0 && (
                <div className="mb-6">
                  <h3 className="mb-3 text-xl font-semibold">{'Videos'}</h3>
                  <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                    <video
                      key={videos[currentVideoIndex]}
                      className="h-full w-full object-cover"
                      controls
                      preload="metadata"
                    >
                      <source src={videos[currentVideoIndex]} type="video/mp4" />
                      {'Tu navegador no soporta el elemento de video.'}
                    </video>
                    
                    {/* Video Navigation */}
                    {videosCount > 1 && (
                      <>
                        <button
                          onClick={prevVideo}
                          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition-opacity hover:bg-black/70"
                          aria-label="Video anterior"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          onClick={nextVideo}
                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition-opacity hover:bg-black/70"
                          aria-label="Siguiente video"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-xs text-white">
                          {currentVideoIndex + 1} / {videosCount}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Map */}
              <div className="mb-6">
                <h3 className="mb-3 text-xl font-semibold">{'Ubicación'}</h3>
                {property.map_url ? (
                  <div className="aspect-video w-full overflow-hidden rounded-lg border">
                    <iframe
                      width="100%"
                      height="100%"
                      title="Mapa"
                      style={{ border: 0 }}
                      src={property.map_url}
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="aspect-video w-full overflow-hidden rounded-lg border flex items-center justify-center text-sm text-muted-foreground">
                    {'Mapa no disponible.'}
                  </div>
                )}
              </div>

              {/* Contacto: bloque con contexto en vez de un botón suelto a todo el ancho */}
              <div className="flex flex-col gap-5 rounded-lg border bg-secondary/40 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold">{'¿Te interesa esta propiedad?'}</h3>
                  <p className="mt-1 text-sm text-muted-foreground text-balance">
                    {'Escríbenos por WhatsApp para recibir más información o coordinar una visita.'}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-3 sm:items-end">
                  <p className="font-serif text-2xl font-semibold tabular-nums sm:text-right">
                    {formatPrice(property.price)}
                  </p>
                  <Button size="lg" className="gap-2 px-6" asChild>
                    <a href={`https://wa.me/593999467091?text=${encodeURIComponent(`Hola, me interesa la propiedad: ${property.title ?? `${property.address} - ${property.city}`}`)}`} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      {'Contactar por WhatsApp'}
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
