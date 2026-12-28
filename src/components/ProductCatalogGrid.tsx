import { useMemo, useRef, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import type { CategoryItem, ProductItem } from '@/lib/content';

interface ProductCatalogGridProps {
  products: ProductItem[];
  categories: CategoryItem[];
  showSearch?: boolean;
}

export default function ProductCatalogGrid({
  products,
  categories,
  showSearch = true,
}: ProductCatalogGridProps) {
  const playing = useRef<HTMLVideoElement | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [query, setQuery] = useState<string>('');

  const activeCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.categoriaSlug, (counts.get(p.categoriaSlug) || 0) + 1);
    }
    return categories
      .filter((c) => (counts.get(c.slug) || 0) > 0)
      .map((c) => ({ ...c, count: counts.get(c.slug) || 0 }));
  }, [products, categories]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'todos' || p.categoriaSlug === selectedCategory;
      if (!matchesCat) return false;
      if (!normalized) return true;
      return (
        p.nombre.toLowerCase().includes(normalized) ||
        p.resumenCorto.toLowerCase().includes(normalized) ||
        p.categoriaNombre.toLowerCase().includes(normalized) ||
        p.publicoObjetivo.toLowerCase().includes(normalized)
      );
    });
  }, [products, selectedCategory, query]);

  const showCategoryBar = activeCategories.length > 1;

  return (
    <div className="space-y-6">
      {(showCategoryBar || (showSearch && products.length > 2)) && (
        <div className="flex flex-col gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-center sm:justify-between">
          {showCategoryBar && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoría">
              <button
                type="button"
                onClick={() => setSelectedCategory('todos')}
                aria-pressed={selectedCategory === 'todos'}
                className={`ec-btn tabular-nums rounded-xl px-3.5 py-1.5 text-sm font-medium ${
                  selectedCategory === 'todos'
                    ? 'ec-btn-white'
                    : 'ec-btn-glass text-ink-muted hover:text-ink'
                }`}
              >
                Todos ({products.length})
              </button>
              {activeCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  aria-pressed={selectedCategory === cat.slug}
                  className={`ec-btn tabular-nums rounded-xl px-3.5 py-1.5 text-sm font-medium ${
                    selectedCategory === cat.slug
                      ? 'ec-btn-corona'
                      : 'ec-btn-glass text-ink-muted hover:text-ink'
                  }`}
                >
                  {cat.nombre} ({cat.count})
                </button>
              ))}
            </div>
          )}

          {showSearch && products.length > 2 && (
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar producto..."
                aria-label="Buscar producto"
                className="ec-input w-full rounded-xl py-2 pl-9 pr-3 text-sm"
              />
            </div>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="ec-state-enter ec-glass-panel rounded-2xl p-8 text-left">
          <p className="font-display text-base font-semibold text-ink">
            No encontramos productos con ese filtro
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Prueba quitando el término de búsqueda o vuelve a ver todas las categorías.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('todos');
              setQuery('');
            }}
            className="ec-btn ec-btn-glass mt-4 rounded-xl px-4 py-2 text-sm font-medium"
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div key={`${selectedCategory}-${query}`} className="ec-state-enter grid gap-6 min-[1120px]:grid-cols-2">
          {filtered.map((product) => {
            const isAvailable = product.estado === 'disponible';
            return (
              <article
                key={product.slug}
                className={`ec-glass-panel overflow-hidden rounded-2xl transition-colors duration-150 hover:border-corona/35 ${
                  product.videoCatalogo
                    ? 'grid sm:grid-cols-[min(42%,18rem)_1fr] sm:items-center'
                    : 'flex flex-col justify-between'
                }`}
              >
                {product.videoCatalogo ? (
                  <video
                    className="mx-auto mt-4 aspect-[9/16] w-[calc(100%-2rem)] max-w-[min(19rem,40svh)] rounded-xl bg-black focus-visible:outline-2 focus-visible:outline-corona-bright sm:my-4 sm:ml-4 sm:w-full sm:max-w-none"
                    aria-label={`Presentación de ${product.nombre}`}
                    src={product.videoCatalogo}
                    poster={product.posterVideo || undefined}
                    preload="none"
                    controls
                    playsInline
                    onPlay={({ currentTarget }) => {
                      if (playing.current !== currentTarget) playing.current?.pause();
                      playing.current = currentTarget;
                    }}
                  />
                ) : product.imagenPortada && (
                    <div className="ec-media-frame ec-glass-strip border-b border-hairline p-4">
                      {isAvailable && product.urlExterna ? (
                        <a
                          href={product.urlExterna}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${product.textoBotonExterno} — ${product.nombre}`}
                          className="block overflow-hidden rounded-xl"
                        >
                          <img
                            src={product.imagenPortada}
                            alt={product.imagenAlt}
                            className="aspect-[16/10] w-full rounded-xl border border-hairline object-cover object-top transition-transform duration-300 hover:scale-[1.015]"
                            loading="lazy"
                          />
                        </a>
                      ) : (
                        <img
                          src={product.imagenPortada}
                          alt={product.imagenAlt}
                          className="aspect-[16/10] w-full rounded-xl border border-hairline object-cover object-top"
                          loading="lazy"
                        />
                      )}
                    </div>
                )}

                <div className={product.videoCatalogo ? 'sm:pl-4' : ''}>
                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {isAvailable ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-corona/35 bg-corona/15 px-2.5 py-0.5 text-xs font-medium text-corona-bright">
                          <span className="ec-status-dot h-1.5 w-1.5 rounded-full bg-corona-bright" aria-hidden="true" />
                          Disponible
                        </span>
                      ) : (
                        <span className="ec-glass-chip rounded-full px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                          {product.etiquetaEstadoFuturo}
                        </span>
                      )}
                      <span className="text-xs font-medium text-ink-subtle">
                        {product.categoriaNombre}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold text-ink">
                      {isAvailable && product.urlExterna ? (
                        <a
                          href={product.urlExterna}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 hover:text-corona-bright transition-colors"
                        >
                          <span>{product.nombre}</span>
                          <ExternalLink className="h-4 w-4 text-corona-bright/80" aria-hidden="true" />
                        </a>
                      ) : (
                        <a
                          href={`/productos/${product.slug}`}
                          className="hover:text-corona-bright transition-colors"
                        >
                          {product.nombre}
                        </a>
                      )}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {product.resumenCorto}
                    </p>

                    {product.beneficiosClave && product.beneficiosClave.length > 0 && (
                      <ul className="mt-3.5 space-y-1.5 text-xs leading-relaxed text-ink-muted">
                        {product.beneficiosClave.slice(0, 2).map((benefit) => (
                          <li key={benefit} className="flex items-start gap-2">
                            <span
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-corona-bright"
                              aria-hidden="true"
                            />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {product.publicoObjetivo && (
                      <p className="mt-4 text-xs text-ink-subtle">
                        Ideal para: <span className="text-ink-muted">{product.publicoObjetivo}</span>
                      </p>
                    )}
                  </div>

                  <div
                    className={`flex flex-wrap items-center gap-3 px-5 pb-5 ${
                      product.videoCatalogo ? '' : 'ec-glass-strip border-t border-hairline pt-4'
                    }`}
                  >
                    {isAvailable && product.urlExterna ? (
                      <a
                        href={product.urlExterna}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ec-btn ec-btn-corona inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium"
                      >
                        <span>{product.textoBotonExterno}</span>
                        <ExternalLink className="ec-external-arrow h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}

                    <a
                      href={`/productos/${product.slug}`}
                      className="ec-btn ec-btn-glass inline-flex items-center rounded-xl px-4 py-2 text-sm font-medium"
                    >
                      Ver detalles
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
