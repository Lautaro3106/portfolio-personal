# Portfolio de Lautaro Pautasso

Portfolio de desarrollo de software Full Stack. Presenta tres casos de estudio, un visor de capturas, Stack tecnológico, una terminal interactiva y el CV descargable.

## Tecnologías

React, TypeScript y Vite. Tailwind CSS y hojas de estilo propias para la composición y el movimiento. Lucide, Font Awesome Free y SVG locales para los iconos. Unbounded y Space Grotesk se sirven localmente con licencias SIL OFL 1.1. Las capturas se sirven como WebP responsivas y se conserva la imagen de máxima resolución para el visor.

## Instalación

Usá Node.js 24.x. Este proyecto se verificó con Node.js 24.22.3 y npm 11.19.1.

```sh
npm ci
npm run dev
```

En PowerShell podés usar `npm.cmd` si la política de scripts bloquea `npm.ps1`.

| Comando | Función |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga. |
| `npm run typecheck` | Verificación de tipos sin generar archivos. |
| `npm run lint` | Análisis estático con ESLint. |
| `npm run build` | Verificación de tipos y generación del sitio en `dist/`. |
| `npm run preview` | Servidor local del build de producción. Requiere ejecutar el build primero. |

## Arquitectura

- `src/config/` centraliza perfil, contactos, proyectos, capturas, marca y opciones de animación.
- `src/components/` contiene navegación, secciones, galería, fichas, visor y terminal. La terminal se carga al abrirla.
- `src/effects/` concentra los efectos de puntero y scroll. La galería se recorre en vertical en dispositivos táctiles, pantallas compactas y con movimiento reducido.
- `build/portfolio-pages.ts` genera el HTML inicial de la portada y las tres fichas desde la misma configuración. React monta la interfaz y conserva los enlaces nativos.
- `public/` contiene únicamente recursos servidos por el sitio, incluido el CV y los avisos de licencia. Las evidencias de pruebas y el material histórico se conservan localmente fuera del repositorio.

## Producción

En Vercel el preset es **Vite**, la raíz corresponde a este proyecto, la instalación usa `npm ci`, el build usa `npm run build` y la salida es `dist`. Configurá Node.js **24.x** en el proyecto. Las cabeceras y las URLs limpias se declaran en `vercel.json`.

El build de producción usa `https://lautaropautasso.vercel.app` como origen. Para cambiar el dominio, definí `PORTFOLIO_SITE_URL` en **Production** con el nuevo origen HTTPS, sin ruta ni parámetros. El build genera canonical y `og:url` por ruta, añade imágenes sociales a la portada y a las fichas y enlaza el sitemap desde `robots.txt`. Los metadatos específicos se generan también sin dominio. Revisá los permisos de los recursos antes de compartir o conectar el repositorio. [Licencias y atribuciones](LICENCIAS.md)
