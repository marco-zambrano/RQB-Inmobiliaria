# RQB 593: sitio de la inmobiliaria

![Portada de RQB-593 con fotos de propiedades recortadas en forma de casas](docs/portada.webp)

Sitio público de RQB 593, que compra y vende casas, terrenos y departamentos en Manabí, Ecuador. Muestra el catálogo que el agente publica desde el [panel de administración](https://github.com/marco-zambrano/RQB-Inmobiliaria-Admin).

**En línea:** [rqb-593.com](https://rqb-593.com)

## Qué hace

- Catálogo con filtros por tipo, precio, habitaciones, provincia y cantón, y con paginación.
- Ficha de cada propiedad con galería, videos, medidas, características y mapa.
- Contacto por WhatsApp con el nombre de la propiedad ya escrito.
- Lee el catálogo en el servidor en cada visita y no muestra lo vendido: lo que se guarda en el panel aparece sin volver a desplegar.
- Datos estructurados de schema.org, `sitemap.xml` y `robots.txt` para los buscadores.

## Stack

| Capa | Tecnología |
| --- | --- |
| Framework | Next.js 16 (App Router) y React 19 |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS 3 y componentes Radix UI |
| Datos | Supabase: PostgreSQL y Storage |

## Ejecutar en local

Requiere [Bun](https://bun.sh), Node.js 20.9 o superior y un proyecto de Supabase con las tablas `properties`, `property_images` y `property_videos`.

```bash
cp .env.example .env.local   # completa las dos variables de Supabase
bun install
bun run dev                  # http://localhost:3001
```

Para producción:

```bash
bun run build
bun run start                # http://localhost:3000
```

### Variables de entorno

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública (`anon`) |
| `NEXT_PUBLIC_HERO_IMAGE_URL` | Opcional: imagen de la portada |
| `NEXT_PUBLIC_LOGO_URL` | Opcional: logo |
| `GOOGLE_SITE_VERIFICATION` | Opcional: verificación de Google Search Console |

Las variables `NEXT_PUBLIC_` llegan al navegador. La clave `anon` es pública por diseño, así que los permisos dependen de Row Level Security y de las columnas que ese rol pueda leer en Supabase.

## Estructura

```
app/              página, estilos, sitemap y /api/keep-alive
components/       secciones, tarjetas, filtros y ficha de la propiedad
components/ui/    componentes base sobre Radix UI
hooks/            hooks de interfaz
lib/              cliente de Supabase, provincias y cantones, utilidades
types/            tipos de las propiedades
```

`/api/keep-alive` hace una consulta mínima para que el proyecto de Supabase no se pause por inactividad.
