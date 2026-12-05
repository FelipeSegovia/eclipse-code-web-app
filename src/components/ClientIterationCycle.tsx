import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { RefreshCw, ArrowRight, Check, RotateCcw } from 'lucide-react';

export interface IterationStage {
  titulo: string;
  descripcion: string;
}

interface ClientIterationCycleProps {
  stages: IterationStage[];
}

interface LoopNodeGeometry {
  cx: number;
  cy: number;
  arcPath: string;
  arrowPoints: string;
}

// 4-node clockwise loop around center (190, 170), radius 102:
// 01 Left -> 02 Top -> 03 Right -> 04 Bottom (forks back to 01 OR exits down to 05)
const LOOP_NODES: LoopNodeGeometry[] = [
  {
    cx: 88,
    cy: 170,
    // 01 Left -> 02 Top
    arcPath: 'M 92 142 A 102 102 0 0 1 162 72',
    arrowPoints: '166,71 155,70 158,79',
  },
  {
    cx: 190,
    cy: 68,
    // 02 Top -> 03 Right
    arcPath: 'M 218 72 A 102 102 0 0 1 288 142',
    arrowPoints: '289,146 281,138 290,135',
  },
  {
    cx: 292,
    cy: 170,
    // 03 Right -> 04 Bottom
    arcPath: 'M 288 198 A 102 102 0 0 1 218 268',
    arrowPoints: '214,269 225,270 222,261',
  },
  {
    cx: 190,
    cy: 272,
    // 04 Bottom -> 01 Left (return loop)
    arcPath: 'M 162 268 A 102 102 0 0 1 92 198',
    arrowPoints: '91,194 99,202 90,205',
  },
];

const EXIT_PATH = 'M 190 297 L 190 356';
const EXIT_ARROW = '190,362 184,352 196,352';

export default function ClientIterationCycle({ stages }: ClientIterationCycleProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [inView, setInView] = useState<boolean>(true);
  const [tabVisible, setTabVisible] = useState<boolean>(true);
  const [prefersReduced, setPrefersReduced] = useState<boolean>(false);
  const [manualTick, setManualTick] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const visibleStages = stages.slice(0, 5);
  const loopCount = Math.min(4, visibleStages.length);
  const hasExitStage = visibleStages.length >= 5;
  const exitIndex = hasExitStage ? 4 : -1;
  const isExitActive = hasExitStage && activeIndex === exitIndex;
  const isForkActive = hasExitStage && activeIndex === 3;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setPrefersReduced(mq.matches);
    syncMotion();
    mq.addEventListener?.('change', syncMotion);

    const onVisibility = () => setTabVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);

    let observer: IntersectionObserver | null = null;
    if (containerRef.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          setInView(Boolean(entries[0]?.isIntersecting));
        },
        { threshold: 0.01 }
      );
      observer.observe(containerRef.current);
    }

    return () => {
      mq.removeEventListener?.('change', syncMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, []);

  const animationsPaused = prefersReduced || !inView || !tabVisible;
  const autoAdvanceActive = !animationsPaused && visibleStages.length > 1;

  useEffect(() => {
    if (!autoAdvanceActive) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % visibleStages.length);
    }, 4400);
    return () => window.clearInterval(timer);
  }, [autoAdvanceActive, visibleStages.length, manualTick]);

  if (visibleStages.length === 0) return null;

  const activeStage = visibleStages[activeIndex] ?? visibleStages[0];
  const nextIndex = (activeIndex + 1) % visibleStages.length;

  const selectManually = (index: number) => {
    setActiveIndex(index);
    setManualTick((t) => t + 1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      selectManually((index + 1) % visibleStages.length);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      selectManually((index - 1 + visibleStages.length) % visibleStages.length);
    }
  };

  return (
    <div
      ref={containerRef}
      data-cycle-paused={animationsPaused ? 'true' : 'false'}
      className="ec-glass-panel overflow-hidden rounded-2xl"
    >
      <div className="grid items-stretch lg:grid-cols-12">
        {/* Left: Animated Iterative Loop + Exit Destination Diagram */}
        <div className="ec-glass-strip relative flex flex-col items-center justify-between border-b border-hairline p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="flex w-full items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                isExitActive
                  ? 'border-corona/55 bg-corona/22 text-corona-bright shadow-[0_0_18px_-6px_rgba(226,162,59,0.75)]'
                  : 'border-corona/35 bg-corona/15 text-corona-bright'
              }`}
            >
              {isExitActive ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isExitActive ? 'Ciclo completado' : 'Ciclo iterativo'}
            </span>

            <span className="tabular-nums text-xs font-medium text-ink-subtle">
              Paso {activeIndex + 1} de {visibleStages.length}
            </span>
          </div>

          <div className="my-3 w-full max-w-[348px]">
            <svg
              viewBox="0 0 380 442"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Diagrama animado del ciclo iterativo alrededor del objetivo de tu negocio con salida final a producción"
            >
              <defs>
                <radialGradient id="ecCycleHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--color-corona)" stopOpacity={isExitActive ? '0.28' : '0.20'} />
                  <stop offset="58%" stopColor="var(--color-steel)" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="var(--color-corona)" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft radial aura around the iterative loop */}
              <circle cx="190" cy="170" r="148" fill="url(#ecCycleHalo)" />

              {/* Slowly rotating dashed orbital guide */}
              <circle
                cx="190"
                cy="170"
                r="102"
                fill="none"
                stroke="var(--color-hairline)"
                strokeWidth="1.25"
                strokeDasharray="4 6"
                className="ec-cycle-orbit-track"
              />

              {/* Curved directional connectors between 01 -> 02 -> 03 -> 04 -> 01 */}
              {LOOP_NODES.slice(0, loopCount).map((node, idx) => {
                const isActiveArc = !isExitActive && idx === activeIndex;
                const isCompletedRing = isExitActive;
                return (
                  <g key={`arc-${idx}`}>
                    <path
                      d={node.arcPath}
                      fill="none"
                      stroke={
                        isActiveArc || isCompletedRing
                          ? 'var(--color-corona-bright)'
                          : 'var(--color-steel)'
                      }
                      strokeOpacity={isActiveArc ? 0.92 : isCompletedRing ? 0.62 : 0.30}
                      strokeWidth={isActiveArc ? 2.4 : 1.5}
                      strokeLinecap="round"
                      className="transition-all duration-300"
                    />
                    {isActiveArc && (
                      <path
                        key={`arc-stream-${idx}`}
                        d={node.arcPath}
                        fill="none"
                        strokeWidth="3"
                        strokeLinecap="round"
                        className="ec-cycle-arc-stream"
                      />
                    )}
                    <polygon
                      points={node.arrowPoints}
                      fill={
                        isActiveArc || isCompletedRing
                          ? 'var(--color-corona-bright)'
                          : 'var(--color-steel)'
                      }
                      fillOpacity={isActiveArc ? 0.95 : isCompletedRing ? 0.72 : 0.45}
                      className="transition-all duration-300"
                    />
                  </g>
                );
              })}

              {/* Small label for the return loop (04 -> 01) */}
              <text
                x="112"
                y="264"
                textAnchor="end"
                fill={isForkActive ? 'var(--color-corona-bright)' : 'var(--color-ink-subtle)'}
                fontSize="10.5"
                fontWeight={isForkActive ? '600' : '500'}
              >
                Otra iteración
              </text>

              {/* Center Core: Client Business & Goal */}
              <circle
                cx="190"
                cy="170"
                r="54"
                fill="var(--color-slate-deep)"
                fillOpacity="0.94"
                stroke={isExitActive ? 'var(--color-corona-bright)' : 'var(--color-corona)'}
                strokeOpacity={isExitActive ? 0.75 : 0.42}
                strokeWidth={isExitActive ? 1.8 : 1.5}
                className="transition-all duration-300"
              />
              <circle
                cx="190"
                cy="170"
                r="45"
                fill="var(--color-corona)"
                fillOpacity={isExitActive ? '0.14' : '0.08'}
              />
              <text
                x="190"
                y="163"
                textAnchor="middle"
                fill="var(--color-ink)"
                fontSize="13.5"
                fontWeight="700"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Tu negocio
              </text>
              <text
                x="190"
                y="182"
                textAnchor="middle"
                fill="var(--color-corona-bright)"
                fontSize="11.5"
                fontWeight="600"
              >
                {isExitActive ? 'Meta lograda' : 'y objetivo'}
              </text>

              {/* Clickable Loop Stage Nodes (01 - 04) */}
              {LOOP_NODES.slice(0, loopCount).map((node, idx) => {
                const isSelected = idx === activeIndex;
                const isDone = isExitActive;
                return (
                  <g
                    key={`node-${idx}`}
                    onClick={() => selectManually(idx)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r="30"
                        fill="var(--color-corona)"
                        className="ec-cycle-node-halo"
                      />
                    )}
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={isSelected ? 22 : 19.5}
                      fill={
                        isSelected
                          ? 'var(--color-corona-deep)'
                          : isDone
                            ? 'var(--color-slate-deep)'
                            : 'var(--color-slate-deep)'
                      }
                      stroke={
                        isSelected || isDone ? 'var(--color-corona-bright)' : 'var(--color-steel)'
                      }
                      strokeOpacity={isSelected ? 1 : isDone ? 0.72 : 0.45}
                      strokeWidth={isSelected ? 2 : 1.3}
                      className="transition-all duration-200"
                    />
                    <text
                      x={node.cx}
                      y={node.cy + 4.5}
                      textAnchor="middle"
                      fill={
                        isSelected
                          ? '#FFF8EA'
                          : isDone
                            ? 'var(--color-corona-bright)'
                            : 'var(--color-ink)'
                      }
                      fontSize="12"
                      fontWeight="700"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </text>
                  </g>
                );
              })}

              {/* Top & Side Anchors */}
              <text
                x="190"
                y="32"
                textAnchor="middle"
                fill={activeIndex === 1 ? 'var(--color-corona-bright)' : 'var(--color-ink-muted)'}
                fontSize="11"
                fontWeight={activeIndex === 1 ? '600' : '500'}
              >
                Priorizamos contigo
              </text>

              {/* Exit Conduit from 04 straight down to 05 (Final Delivery) */}
              {hasExitStage && (
                <g>
                  <path
                    d={EXIT_PATH}
                    fill="none"
                    stroke={
                      isExitActive || isForkActive
                        ? 'var(--color-corona-bright)'
                        : 'var(--color-steel)'
                    }
                    strokeOpacity={isExitActive ? 0.95 : isForkActive ? 0.72 : 0.34}
                    strokeWidth={isExitActive ? 2.6 : isForkActive ? 2 : 1.5}
                    strokeLinecap="round"
                    strokeDasharray={isExitActive ? undefined : '4 5'}
                    className="transition-all duration-300"
                  />
                  {(isExitActive || isForkActive) && (
                    <path
                      key={`exit-stream-${activeIndex}`}
                      d={EXIT_PATH}
                      fill="none"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="ec-cycle-exit-stream"
                    />
                  )}
                  <polygon
                    points={EXIT_ARROW}
                    fill={
                      isExitActive || isForkActive
                        ? 'var(--color-corona-bright)'
                        : 'var(--color-steel)'
                    }
                    fillOpacity={isExitActive ? 1 : isForkActive ? 0.85 : 0.48}
                    className="transition-all duration-300"
                  />
                  <text
                    x="204"
                    y="331"
                    textAnchor="start"
                    fill={
                      isExitActive || isForkActive
                        ? 'var(--color-corona-bright)'
                        : 'var(--color-ink-subtle)'
                    }
                    fontSize="10.5"
                    fontWeight={isExitActive || isForkActive ? '600' : '500'}
                  >
                    Al cumplir la meta
                  </text>

                  {/* Final Exit Destination Capsule (05) */}
                  <g
                    onClick={() => selectManually(exitIndex)}
                    className="cursor-pointer"
                  >
                    <rect
                      x="54"
                      y="366"
                      width="272"
                      height="60"
                      rx="16"
                      fill={isExitActive ? 'var(--color-corona-deep)' : 'var(--color-slate-deep)'}
                      fillOpacity={isExitActive ? 0.88 : 0.84}
                      stroke={isExitActive ? 'var(--color-corona-bright)' : 'var(--color-steel)'}
                      strokeOpacity={isExitActive ? 0.95 : 0.34}
                      strokeWidth={isExitActive ? 1.8 : 1.2}
                      className="transition-all duration-300"
                    />
                    <circle
                      cx="88"
                      cy="396"
                      r="16.5"
                      fill={isExitActive ? 'var(--color-corona-bright)' : 'var(--color-corona)'}
                      fillOpacity={isExitActive ? 1 : 0.18}
                      stroke="var(--color-corona-bright)"
                      strokeOpacity={isExitActive ? 1 : 0.45}
                      strokeWidth="1.2"
                    />
                    {isExitActive ? (
                      <path
                        d="M 82 396.5 L 86.2 400.7 L 94.5 391.8"
                        fill="none"
                        stroke="#04080E"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ) : (
                      <text
                        x="88"
                        y="400.5"
                        textAnchor="middle"
                        fill="var(--color-corona-bright)"
                        fontSize="11.5"
                        fontWeight="700"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        05
                      </text>
                    )}
                    <text
                      x="116"
                      y="392"
                      fill={isExitActive ? '#FFF8EA' : 'var(--color-ink)'}
                      fontSize="13"
                      fontWeight="700"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Producto en marcha
                    </text>
                    <text
                      x="116"
                      y="410"
                      fill={isExitActive ? '#FDE8C4' : 'var(--color-ink-muted)'}
                      fontSize="11"
                    >
                      Cierre del ciclo · Producción y soporte
                    </text>
                  </g>
                </g>
              )}
            </svg>
          </div>

          <p className="text-center text-xs leading-relaxed text-ink-muted">
            Iteramos contigo las veces que haga falta y cerramos el ciclo cuando el producto cumple tu objetivo real.
          </p>
        </div>

        {/* Right: Synchronized Interactive Stage List (01-04 loop + 05 closing) */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div
            className="divide-y divide-hairline"
            role="tablist"
            aria-label="Etapas del ciclo iterativo y cierre del producto"
          >
            {visibleStages.map((stage, index) => {
              const isSelected = index === activeIndex;
              const isFinalStep = hasExitStage && index === exitIndex;
              return (
                <button
                  key={stage.titulo}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectManually(index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={`group flex w-full items-start gap-4 py-3.5 text-left transition-all first:pt-0 last:pb-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-corona-bright focus-visible:ring-offset-2 focus-visible:ring-offset-void ${
                    isSelected ? 'opacity-100' : 'opacity-72 hover:opacity-100'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border font-display text-xs font-semibold tabular-nums transition-colors ${
                      isSelected
                        ? isFinalStep
                          ? 'border-corona-bright bg-corona-bright text-void shadow-[0_0_20px_-4px_rgba(244,197,106,0.85)]'
                          : 'border-corona/50 bg-corona/18 text-corona-bright shadow-[0_0_18px_-6px_rgba(226,162,59,0.7)]'
                        : isFinalStep
                          ? 'border-corona/35 bg-corona/10 text-corona-bright'
                          : 'border-hairline bg-void/40 text-ink-subtle group-hover:border-corona/30 group-hover:text-ink'
                    }`}
                  >
                    {isFinalStep && isSelected ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      String(index + 1).padStart(2, '0')
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3
                        className={`font-display text-base font-semibold transition-colors sm:text-[1.0625rem] ${
                          isSelected ? 'text-ink' : 'text-ink-muted group-hover:text-ink'
                        }`}
                      >
                        {stage.titulo}
                      </h3>
                      {isFinalStep ? (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                            isSelected
                              ? 'border-corona-bright/60 bg-corona/22 text-corona-bright'
                              : 'border-corona/30 bg-corona/10 text-corona-bright/85'
                          }`}
                        >
                          Cierre del ciclo
                        </span>
                      ) : (
                        isSelected && (
                          <span className="hidden shrink-0 rounded-full border border-corona/35 bg-corona/14 px-2.5 py-0.5 text-[11px] font-medium text-corona-bright sm:inline-flex">
                            En iteración
                          </span>
                        )
                      )}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {stage.descripcion}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Loop & Exit Footer Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
            <p className="text-xs text-ink-subtle">
              {isExitActive ? (
                <span>
                  Meta cumplida: <span className="font-medium text-corona-bright">producto operando en producción</span>
                </span>
              ) : isForkActive ? (
                <span>
                  Al validar: <span className="font-medium text-ink">iteramos de nuevo o cerramos el ciclo</span>
                </span>
              ) : (
                <span>
                  Siguiente paso:{' '}
                  <span className="font-medium text-ink">{visibleStages[nextIndex].titulo}</span>
                </span>
              )}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {isForkActive && (
                <button
                  type="button"
                  onClick={() => selectManually(0)}
                  className="ec-glass-chip inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-ink-muted transition-colors hover:border-corona/40 hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Otra iteración (01)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => selectManually(nextIndex)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                  isForkActive
                    ? 'ec-btn ec-btn-corona'
                    : 'ec-glass-chip text-corona-bright hover:border-corona/45 hover:bg-corona/14'
                }`}
              >
                <span>
                  {isExitActive
                    ? 'Reiniciar recorrido'
                    : isForkActive
                      ? 'Cerrar ciclo en 05'
                      : `Continuar a ${String(nextIndex + 1).padStart(2, '0')}`}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Screen-reader live summary when switching steps */}
      <span className="sr-only" aria-live="polite">
        {activeStage.titulo}: {activeStage.descripcion}
      </span>
    </div>
  );
}
