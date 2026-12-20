'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { PropertyCard } from '@/components/property-card'
import { PropertyFilters } from '@/components/property-filters'
import { PropertyModal } from '@/components/property-modal'
import type { Property } from '@/types/property'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

export function PropertiesSection({ properties, loadError = false }: { properties?: Property[]; loadError?: boolean }) {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    bedrooms: 'all',
    propertyType: 'all',
    province: 'all',
    canton: 'all',
    sortBy: 'default'
  })

  const initial = useMemo(() => {
    const result = properties && properties.length > 0 ? properties : []
    return result
  }, [properties])
  const [currentPage, setCurrentPage] = useState(1)
  const propertiesPerPage = 8
  const gridRef = useRef<HTMLDivElement>(null)
  const scrollOnPageChange = useRef(false)

  // Al cambiar de página, la nueva puede tener menos tarjetas y la sección se encoge:
  // llevamos la vista al inicio de la lista para que no quede mirando el final.
  const goToPage = (page: number) => {
    const next = Math.min(Math.max(page, 1), totalPages)
    if (next === currentPage) return
    scrollOnPageChange.current = true
    setCurrentPage(next)
  }

  // El scroll va después del render: si se hace antes, el cambio de altura lo cancela.
  useEffect(() => {
    if (!scrollOnPageChange.current) return
    scrollOnPageChange.current = false
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    gridRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }, [currentPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [filters])

  const filteredProperties = useMemo(() => {
    let result = [...initial]

    // Filter by price
    if (filters.minPrice) {
      result = result.filter(p => p.price >= Number(filters.minPrice))
    }
    if (filters.maxPrice) {
      result = result.filter(p => p.price <= Number(filters.maxPrice))
    }

    // Filter by bedrooms
    if (filters.bedrooms !== 'all') {
      result = result.filter(p => p.bedrooms === Number(filters.bedrooms))
    }

    // Filter by property type
    if (filters.propertyType !== 'all') {
      // El tipo puede venir guardado como 'Casa', 'casaRentera' o 'casa rentera'.
      const normalizeType = (t?: string | null) => (t ?? '').toLowerCase().replace(/\s+/g, '')
      const wanted = normalizeType(filters.propertyType)
      result = result.filter(p => normalizeType(p.property_type) === wanted)
    }

    // Filter by province/canton
    if (filters.province !== 'all') {
      result = result.filter(p => p.province === filters.province)
    }
    if (filters.canton !== 'all') {
      result = result.filter(p => p.city === filters.canton)
    }

    // Sort
    if (filters.sortBy === 'price-asc' || filters.sortBy === 'default') {
      result.sort((a, b) => a.price - b.price)
    } else if (filters.sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price)
    }

    return result
  }, [initial, filters])

  const indexOfLastProperty = currentPage * propertiesPerPage
  const indexOfFirstProperty = indexOfLastProperty - propertiesPerPage
  const currentProperties = filteredProperties.slice(indexOfFirstProperty, indexOfLastProperty)
  const totalPages = Math.ceil(filteredProperties.length / propertiesPerPage)

  return (
    <>
      <section id="properties" className="bg-background py-20 px-4">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-12 text-center font-serif text-4xl font-semibold md:text-5xl">
            {'Propiedades Disponibles'}
          </h2>

          <PropertyFilters 
            onFiltersChange={setFilters}
          />

          {currentProperties.length === 0 && (
            <p className="mt-16 text-center text-muted-foreground">
              {loadError
                ? 'No pudimos cargar las propiedades en este momento. Intenta de nuevo más tarde o escríbenos por WhatsApp.'
                : initial.length === 0
                ? 'Pronto publicaremos nuevas propiedades. Escríbenos por WhatsApp para conocer lo disponible.'
                : 'No hay propiedades con estos filtros. Prueba ampliando el rango de precio o la ubicación.'}
            </p>
          )}

          <div ref={gridRef} className="mt-10 grid scroll-mt-8 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {currentProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onViewMore={() => setSelectedProperty(property)}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#properties"
                      aria-label="Página anterior"
                      aria-disabled={currentPage === 1}
                      tabIndex={currentPage === 1 ? -1 : undefined}
                      onClick={(e) => { e.preventDefault(); goToPage(currentPage - 1) }}
                      className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    >
                      Anterior
                    </PaginationPrevious>
                  </PaginationItem>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#properties"
                        aria-label={`Página ${page}`}
                        onClick={(e) => { e.preventDefault(); goToPage(page) }}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext
                      href="#properties"
                      aria-label="Página siguiente"
                      aria-disabled={currentPage === totalPages}
                      tabIndex={currentPage === totalPages ? -1 : undefined}
                      onClick={(e) => { e.preventDefault(); goToPage(currentPage + 1) }}
                      className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    >
                      Siguiente
                    </PaginationNext>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      </section>

      <PropertyModal
        property={selectedProperty}
        open={!!selectedProperty}
        onOpenChange={(open) => !open && setSelectedProperty(null)}
      />
    </>
  )
}
