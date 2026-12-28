import type { APIRoute } from 'astro';
import { getAllProducts, getHomeContent, getLiveProducts } from '@/lib/content';

interface SitemapEntry {
  path: string;
  changefreq: 'weekly' | 'monthly';
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() || 'https://eclipsecode.cl').replace(/\/$/, '');
  const home = await getHomeContent();
  const products = home.mostrarProximosLanzamientos
    ? await getAllProducts()
    : await getLiveProducts();
  const lastmod = new Date().toISOString().split('T')[0];

  const staticEntries: SitemapEntry[] = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/productos', changefreq: 'weekly', priority: '0.9' },
    { path: '/contacto', changefreq: 'monthly', priority: '0.8' },
    { path: '/nosotros', changefreq: 'monthly', priority: '0.7' },
  ];

  const productEntries: SitemapEntry[] = products.map((product) => ({
    path: `/productos/${product.slug}`,
    changefreq: product.estado === 'disponible' ? 'weekly' : 'monthly',
    priority: product.estado === 'disponible' ? '0.9' : '0.6',
  }));

  const allEntries = [...staticEntries, ...productEntries];

  const urlsXml = allEntries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(`${baseUrl}${entry.path}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
