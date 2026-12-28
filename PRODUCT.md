# PRODUCT.md — EclipseCode

## Identity
- **Name:** EclipseCode
- **Domain & Audience:** Chilean software consultancy and product studio (`https://eclipsecode.cl`) delivering bespoke web platforms for institutions and businesses across Chile, alongside proprietary SaaS products in operation (50/50 dual-track commercial focus, backed by a free initial diagnostic or demo meeting).
- **Primary Audience:** SME owners, operations managers, school principals, admissions directors, and independent child-care/education professionals in Chile seeking reliable digital software.
- **Language:** Spanish (`es-CL`), direct, operational, zero hype.
- **Client Delivery Methodology:** Iterative, client-embedded delivery centered on the client's business goal (animated 4-moment loop: Entendemos tu negocio y objetivo → Priorizamos el siguiente avance contigo → Construimos con avances visibles → Probamos, ajustamos y volvemos a iterar, exiting cleanly into final launch stage 05: Producto en marcha y acompañamiento once the goal is achieved).

## Current Product Portfolio
1. **AgilizaTuMatrícula** (`disponible`, `edtech`): Dedicated SaaS web platform (`https://matriculas-web-app.vercel.app`) for Chilean special language schools (outside SAE) — mobile 9-step parent form via QR with source/commission traceability, Direction/UTP/Secretaría panel with TEL lifecycle tracking, and printable school-format PDF.
2. **Pequeños pasos** (`disponible`, `agendamiento`): Dedicated web scheduling and clinical record platform (`https://pequeñospasos.cl`) for special education teachers and allied child professionals — account-free public booking of 1-hour slots with email confirmation/cancellation, private panel with real-time alerts, weekly schedule & QR, and per-child clinical notes with PDF export.
3. **Próximas líneas en desarrollo** (`proximamente`):
   - **SaaS Operaciones** (`saas`)
   - **E-commerce Modular** (`ecommerce`)
   - **Apps Móviles** (`apps`)

## Architecture & Constraints
- **Stack:** Astro 5 + React 18 islands + Tailwind CSS v4 + Keystatic CMS (`/admin`).
- **Invariants:**
  - `/admin` (Keystatic) and all YAML/Markdoc content schemas in `src/content/` remain intact and editable without code changes.
  - All copy flows dynamically from `src/lib/content.ts` (`inicio.yaml`, `configuracion.yaml`, `nosotros.yaml`, `productos/*.mdoc`).
  - Both 1-product spotlight mode and 2+ filterable catalog grid mode must remain styled and functional.
