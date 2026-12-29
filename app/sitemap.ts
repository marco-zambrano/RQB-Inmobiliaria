import { MetadataRoute } from 'next'

// El sitio es una sola página: las fichas se abren en un modal y no tienen URL propia.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://rqb-593.com',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
  ]
}
