# EclipseCode — Sitio Web Corporativo y Catálogo Autoadministrable

Sitio web oficial de **EclipseCode** construido con **Astro 5**, **TypeScript**, **Tailwind CSS v4** y **Keystatic CMS**, preparado para desplegarse gratis (\$0/mes) en **Vercel**.

## Características principales

- **Catálogo adaptativo:** con 1 producto publicado (`Sistema de Matrículas Escolares`), la portada y `/productos` presentan un formato protagonista de alto impacto. En cuanto publiques 2 o más productos en estado *Disponible* desde el panel administrativo, se activan automáticamente la grilla multiproduto y los filtros por categoría.
- **100% autoadministrable sin base de datos:** gestiona productos, categorías, imágenes, textos de portada, página Nosotros y configuración de contacto desde `/admin` (redirige a `/keystatic`).
- **Costo operativo \$0/mes:** páginas públicas prerrenderizadas como HTML estático en Vercel Edge CDN + cambios persistidos en tu repositorio GitHub vía Keystatic.

---

## Desarrollo local

```bash
pnpm install
pnpm dev
```

- **Sitio público:** `http://localhost:4321`
- **Panel autoadministrable (Keystatic):** `http://localhost:4321/admin` (o `/keystatic`)

En desarrollo local, Keystatic opera automáticamente en modo `local` escribiendo directo en `src/content/` y `public/images/productos/`.

### Verificación y build

```bash
pnpm run check
pnpm run build
```

---

## Cómo agregar futuros productos (SaaS, E-commerce, Apps, etc.)

1. Ingresa a `/admin` (en local o en producción una vez conectado a GitHub).
2. Ve a **Catálogo → Productos → Crear**.
3. Completa nombre, resumen, categoría (puedes crear nuevas en **Categorías**), URL externa, imagen de portada, capacidades y descripción detallada.
4. Elige el estado:
   - **Disponible:** aparece como producto activo con enlace a su plataforma externa. Al existir 2 o más productos disponibles, el sitio activa automáticamente la grilla y filtros por categoría.
   - **Próximamente:** aparece en el índice de próximas líneas en desarrollo.
   - **Oculto:** borrador privado, no visible en el sitio público.
5. Guarda los cambios. En producción, Keystatic creará un commit en GitHub y Vercel actualizará el sitio automáticamente en ~1 minuto.

---

## Despliegue gratuito (\$0/mes) en Vercel

1. Sube este proyecto a un repositorio privado o público en **GitHub**.
2. Importa el repositorio en **Vercel** (detecta Astro automáticamente).
3. Configura las siguientes variables de entorno en **Vercel → Project Settings → Environment Variables** para activar la edición en vivo desde `https://tu-dominio.com/admin`:
   - `PUBLIC_SITE_URL`: tu dominio final (ej. `https://eclipsecode.cl`)
   - `PUBLIC_KEYSTATIC_GITHUB_REPO`: `tu-usuario/eclipsecode-site`
   - `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`
   - `KEYSTATIC_GITHUB_CLIENT_ID`
   - `KEYSTATIC_GITHUB_CLIENT_SECRET`
   - `KEYSTATIC_SECRET`
   *(Tip: Keystatic ofrece un asistente automático en `/keystatic` cuando `PUBLIC_KEYSTATIC_GITHUB_REPO` está configurado para crear la GitHub App en 1 minuto).*

---

## Configurar el formulario de contacto (\$0/mes)

Desde `/admin` → **Ajustes → Configuración del sitio**:
- **Opción A (Web3Forms — gratis):** crea una clave gratuita en [web3forms.com](https://web3forms.com/), elige `Web3Forms` como proveedor y pega tu *Access Key*.
- **Opción B (Formspree — gratis):** crea un formulario en [formspree.io](https://formspree.io/), elige `Formspree` y pega la URL del endpoint.
- **Sin configuración externa:** si dejas el campo vacío, el formulario arma automáticamente el mensaje del visitante y abre WhatsApp o su cliente de correo con un clic.
