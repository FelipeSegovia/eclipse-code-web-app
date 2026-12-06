// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

const siteUrl = process.env.PUBLIC_SITE_URL || 'https://eclipsecode.cl';

/** @type {Array<{ hostname: string; protocol?: string }>} */
const allowedDomains = [
  { hostname: 'eclipse-code-web-app.vercel.app', protocol: 'https' },
  { hostname: 'eclipsecode.cl', protocol: 'https' },
  { hostname: 'www.eclipsecode.cl', protocol: 'https' },
  { hostname: 'localhost', protocol: 'http' },
  { hostname: '127.0.0.1', protocol: 'http' },
];

try {
  const parsed = new URL(siteUrl);
  const protocol = parsed.protocol.replace(':', '');
  if (
    !allowedDomains.some(
      (domain) => domain.hostname === parsed.hostname && domain.protocol === protocol,
    )
  ) {
    allowedDomains.unshift({ hostname: parsed.hostname, protocol });
  }
} catch {
  // Ignore invalid PUBLIC_SITE_URL
}

// https://astro.build/config
export default defineConfig({
  site: siteUrl,
  output: 'static',
  adapter: vercel(),
  security: {
    allowedDomains,
  },
  integrations: [
    react(),
    ...(process.env.SKIP_KEYSTATIC === 'true' ? [] : [keystatic()]),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
