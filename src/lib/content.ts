import { createReader } from '@keystatic/core/reader';
import Markdoc from '@markdoc/markdoc';
import keystaticConfig from '../../keystatic.config';

const reader = createReader(process.cwd(), keystaticConfig);

export interface CategoryItem {
  slug: string;
  nombre: string;
  descripcion: string;
  orden: number;
}

export interface ProductItem {
  slug: string;
  nombre: string;
  resumenCorto: string;
  categoriaSlug: string;
  categoriaNombre: string;
  estado: 'disponible' | 'proximamente' | 'oculto';
  destacado: boolean;
  orden: number;
  urlExterna: string | null;
  textoBotonExterno: string;
  etiquetaEstadoFuturo: string;
  publicoObjetivo: string;
  videoCatalogo: string | null;
  posterVideo: string | null;
  imagenPortada: string | null;
  imagenAlt: string;
  galeria: Array<{ imagen: string | null; titulo: string }>;
  caracteristicas: Array<{ titulo: string; descripcion: string }>;
  beneficiosClave: string[];
  descripcionHtml: string;
}

export async function getCategories(): Promise<CategoryItem[]> {
  const entries = await reader.collections.categorias.all();
  return entries
    .map((entry) => ({
      slug: entry.slug,
      nombre: entry.entry.nombre,
      descripcion: entry.entry.descripcion || '',
      orden: entry.entry.orden ?? 10,
    }))
    .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, 'es'));
}

export async function getAllProducts(): Promise<ProductItem[]> {
  const [entries, categories] = await Promise.all([
    reader.collections.productos.all(),
    getCategories(),
  ]);

  const categoryMap = new Map(categories.map((c) => [c.slug, c.nombre]));

  const products = await Promise.all(
    entries.map(async (entry) => {
      const data = entry.entry;
      const content = await data.descripcionCompleta();
      const transformed = Markdoc.transform(
        content.node as unknown as Parameters<typeof Markdoc.transform>[0]
      );
      const html = Markdoc.renderers.html(transformed);

      return {
        slug: entry.slug,
        nombre: data.nombre,
        resumenCorto: data.resumenCorto,
        categoriaSlug: data.categoria,
        categoriaNombre: categoryMap.get(data.categoria) || data.categoria,
        estado: data.estado,
        destacado: Boolean(data.destacado),
        orden: data.orden ?? 10,
        urlExterna: data.urlExterna || null,
        textoBotonExterno: data.textoBotonExterno || 'Ir a la plataforma',
        etiquetaEstadoFuturo: data.etiquetaEstadoFuturo || 'En desarrollo',
        publicoObjetivo: data.publicoObjetivo || '',
        videoCatalogo: data.videoCatalogo || null,
        posterVideo: data.posterVideo || null,
        imagenPortada: data.imagenPortada || null,
        imagenAlt: data.imagenAlt || `Vista previa de ${data.nombre}`,
        galeria: (data.galeria || []).map((g) => ({
          imagen: g.imagen || null,
          titulo: g.titulo || '',
        })),
        caracteristicas: (data.caracteristicas || []).map((c) => ({
          titulo: c.titulo,
          descripcion: c.descripcion,
        })),
        beneficiosClave: [...(data.beneficiosClave || [])],
        descripcionHtml: html,
      } satisfies ProductItem;
    })
  );

  return products
    .filter((p) => p.estado !== 'oculto')
    .sort((a, b) => {
      if (a.estado !== b.estado) {
        return a.estado === 'disponible' ? -1 : 1;
      }
      if (a.destacado !== b.destacado) {
        return a.destacado ? -1 : 1;
      }
      return a.orden - b.orden || a.nombre.localeCompare(b.nombre, 'es');
    });
}

export async function getLiveProducts(): Promise<ProductItem[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.estado === 'disponible');
}

export async function getUpcomingProducts(): Promise<ProductItem[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.estado === 'proximamente');
}

export async function getProductBySlug(slug: string): Promise<ProductItem | null> {
  const all = await getAllProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getHomeContent() {
  const data = await reader.singletons.inicio.read();
  if (!data) {
    throw new Error('No se encontró el archivo src/content/singletons/inicio.yaml');
  }
  return data;
}

export async function getAboutContent() {
  const data = await reader.singletons.nosotros.read();
  if (!data) {
    throw new Error('No se encontró el archivo src/content/singletons/nosotros.yaml');
  }
  return data;
}

export async function getSiteConfig() {
  const data = await reader.singletons.configuracion.read();
  if (!data) {
    throw new Error('No se encontró el archivo src/content/singletons/configuracion.yaml');
  }
  return data;
}

export function buildWhatsappUrl(phone: string, message: string): string {
  const cleanPhone = phone.replace(/[^\d]/g, '');
  if (!cleanPhone) return '#';
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
