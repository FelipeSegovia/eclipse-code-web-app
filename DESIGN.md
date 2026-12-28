# DESIGN.md — EclipseCode Glassmorphism System ("Obsidian Eclipse & Solar Corona")

## Visual World & Aesthetic Direction
Inspired by deep-space optical instrumentation witnessing a total solar eclipse: an obsidian-midnight void (`#04080E`) illuminated by a monumental steel-lunar orbital eclipse behind the hero, paired with translucent frosted glass panels accented by burnished solar corona gold (`#E2A23B` / `#F4C56A`) and hairline lunar-ice specular rims (`rgba(226, 236, 250, 0.22)`). Light mode adapts into "Daylight Eclipse & Burnished Corona" (`#F2F4F8` silver-alabaster canvas with deep burnished amber `#B06B0D` / `#955707` for ≥4.5:1 WCAG AA contrast).

## Color Palette

| Role | Token | Dark Value | Light Value | Notes |
|---|---|---|---|---|
| Void Canvas | `--color-void` | `#04080E` | `#F2F4F8` | Primary page background |
| Abyss Surface | `--color-abyss` | `#08101A` | `#E7ECF3` | Elevated atmospheric bands & dark glass backing |
| Deep Slate | `--color-slate-deep` | `#0D1724` | `#FFFFFF` | Solid fallback / input wells / recessed surfaces |
| Primary Ink | `--color-ink` | `#F3F6FA` | `#0A1320` | Headings and primary copy (≥17:1 on canvas) |
| Secondary Ink | `--color-ink-muted` | `#9BA9BC` | `#3D4E63` | Body paragraphs and descriptions (≥8:1 on canvas) |
| Subtle Ink | `--color-ink-subtle` | `#7D8FA6` | `#54677E` | Metadata, captions, placeholders (≥5.4:1 on canvas) |
| Solar Corona | `--color-corona` | `#E2A23B` | `#B06B0D` | Burnished solar corona borders, icons, glows |
| Corona Highlight | `--color-corona-bright` | `#F4C56A` | `#955707` | Active links, focus rings, illuminated indicators (≥5.2:1) |
| Deep Corona | `--color-corona-deep` | `#945B0E` | `#7D4806` | Filled CTA pills & active step nodes (≥5.5:1 with `#FFFDF8`) |
| Corona Tint | `--color-corona-tint` | `rgba(226, 162, 59, 0.14)` | `rgba(176, 107, 13, 0.12)` | Subtle active pills and tinted badges |
| Lunar Steel Halo | `--color-steel` | `#7FA7D4` | `#4B79AD` | Cool atmospheric counterpoint on hero eclipse & gradients |
| Lunar Ice Rim | `--color-ice` | `#E4F0FC` | `#1A3A5E` | Specular rim highlights |
| Glass Hairline | `--color-hairline` | `rgba(216, 232, 250, 0.12)` | `rgba(15, 34, 58, 0.12)` | Structural glass dividers and borders |

## Typography
- **Display:** `Sora` (500, 600, 700) — crisp geometric precision for headlines, brand wordmark, and key numerals; sentence case (`letter-spacing: -0.025em`), hero H1 rendered with a horizontal metallic silver-ivory gradient (`#B6CBE3` -> `#F7F3EA` -> `#FFFFFF` -> `#F7F3EA` -> `#B6CBE3`).
- **Body / UI:** `Hanken Grotesk` (400, 500, 600) — high-legibility neo-grotesque for paragraphs, tables, forms, and navigation; `tabular-nums` enabled for counters and step indicators.

## Brand Mark & Glass Material Grammar
1. **Eclipsed Code Mark (`BrandLogo.astro` & `public/favicon.svg`)**: Dark obsidian glass tile framing crisp lunar-ice code chevrons (`< >`) around a luminous golden solar disc eclipsed by an offset obsidian umbra circle.
2. **Floating Glass Navbar (`ec-glass-nav`)**: Centered max-width rounded-2xl pill floating at top with `backdrop-filter: blur(22px) saturate(140%)`, subtle warm specular highlight, glowing corona active dot, and dark/light theme switcher (`ec-theme`).
3. **Hero Eclipse Stage (`ec-eclipse-stage`)**: Layered concentric atmospheric radial glows (cool lunar zenith + warm solar horizon) + dark obsidian lens core + dual counter-orbiting coronal light sweeps (`ec-eclipse-corona`, `ec-eclipse-glint`) centered behind the headline.
4. **Hero Dual-Track Commercial Panel (`ec-glass-panel`)**: Centered architectural 50/50 split divided by hairlines presenting proprietary Chilean SaaS platforms in operation alongside EclipseCode's bespoke software engineering capabilities.
5. **Contextual WhatsApp Acquisition Layer (`ec-btn-whatsapp`, `ec-whatsapp-fab`)**: High-contrast deep forest-emerald CTAs (`#0D5C38` -> `#127547`, ≥5.5:1 WCAG AA contrast with `#F6FEF9` ink and mint specular rim) paired with a persistent floating WhatsApp dock button whose pre-filled message adapts automatically to the active route or product (`+56 9 5767 5345`).
6. **Internal Pages & Commercial FAQ (Balanced Glass)**: Clean, legible frosted glass surfaces (`ec-glass-panel`, `ec-glass-cta`), accessible native `<details>` FAQ disclosures (`ec-faq-item`), burnished corona pills (`ec-btn-corona`), and high-contrast form fields (`ec-input`) for `/productos`, `/productos/[slug]`, `/nosotros`, and `/contacto`.

## Accessibility & Motion
- Contrast verified ≥4.5:1 on all body copy, muted labels, burnished corona CTAs, links, and form inputs across both dark and light themes.
- Visible corona focus rings (`outline: 2px solid var(--color-corona-bright)`), themed selection, custom scrollbars, offscreen animation pausing (`data-eclipse-paused`, `data-cycle-paused`), and `prefers-reduced-motion: reduce` support throughout.
