import { HeroSection } from '@/components/hero-section'
import { PropertiesSection } from '@/components/properties-section'
import { ContactSection } from '@/components/contact-section'
import { Footer } from '@/components/footer'
import { supabase } from '@/lib/supabaseClient'
import type { Property } from '@/types/property'

export const dynamic = 'force-dynamic'
export const revalidate = 0

async function fetchProperties(): Promise<{ properties: Property[]; error: boolean }> {
  try {
    const { data, error } = await supabase
      .from('properties')
      // Columnas explícitas: con * llegarían al navegador datos internos como property_owner.
      .select(`
        id, title, price, address, city, province, property_type,
        sqm_total, sqm_built, bedrooms, bathrooms, antiquity_years,
        description, features, map_url,
        property_images(property_id, image_url),
        property_videos(property_id, video_url)
      `)
      .or('status.is.null,status.neq.vendida')
      .order('created_at', { ascending: false })

    if (error) throw error

    const properties = (data ?? []).map((p) => ({
      ...p,
      images: (p.property_images ?? []).map((i: any) => i.image_url),
      videos: (p.property_videos ?? []).map((v: any) => v.video_url),
    }))
    return { properties, error: false }
  } catch (e) {
    console.error('Error fetching properties:', e)
    return { properties: [], error: true }
  }
}

export default async function Page() {
  const { properties, error } = await fetchProperties()

  return (
    <main className="min-h-screen">
      <HeroSection />
      <PropertiesSection properties={properties} loadError={error} />
      <ContactSection />
      <Footer />
    </main>
  )
}