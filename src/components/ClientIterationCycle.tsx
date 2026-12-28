import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Pause, Play } from 'lucide-react';

export interface IterationStage {
  titulo: string;
  descripcion: string;
}

interface ClientIterationCycleProps {
  stages: IterationStage[];
}

interface StageVisualMeta {
  shortLabel: string;
  tag: string;
  milestones: [string, string, string];
}

const STAGE_META: StageVisualMeta[] = [
  {
    shortLabel: 'Entendemos',
    tag: 'Ciclo iterativo',
    milestones: ['Operación actual', 'Objetivo real', 'Mapa de flujos'],
  },
  {
    shortLabel: 'Priorizamos',
    tag: 'Ciclo iterativo',
    milestones: ['Impacto clave', 'Alcance del ciclo', 'Hitos claros'],
  },
  {
    shortLabel: 'Construimos',
    tag: 'Ciclo iterativo',
    milestones: ['Interfaz real', 'Datos y roles', 'Avance visible'],
  },
  {
    shortLabel: 'Iteramos',
    tag: 'Ciclo iterativo',
    milestones: ['Pruebas en uso', 'Feedback equipo', 'Ajuste fino'],
  },
  {
    shortLabel: 'En marcha',
    tag: 'Cierre del ciclo',
    milestones: ['Producción', 'Capacitación', 'Soporte Chile'],
  },
];

const STAGE_DURATION_MS = 5200;
const DRAW_DURATION_MS = 1450;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

interface StageSceneProps {
  stageIndex: number;
  draw: number; // 0..1 eased progress for stroke draw-in & staggered fills
  mini?: boolean;
}

function StageScene({ stageIndex, draw, mini = false }: StageSceneProps) {
  const strokeDash = (speed = 1.15, delay = 0): CSSProperties => {
    if (mini) return {};
    const local = clamp01((draw - delay) * speed);
    return {
      strokeDasharray: 1,
      strokeDashoffset: 1 - local,
    };
  };

  const fillFade = (start = 0.32, span = 0.35): CSSProperties => {
    if (mini) return {};
    return {
      opacity: clamp01((draw - start) / span),
    };
  };

  // Stage 0: Discovery — Business goal reticle + 3 operational nodes
  if (stageIndex === 0) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" fill="none" aria-hidden="true">
        {/* Subtle grid frame */}
        <rect
          x="26"
          y="26"
          width="348"
          height="248"
          rx="14"
          stroke="var(--color-hairline)"
          strokeWidth="1.2"
          pathLength={1}
          style={strokeDash(1.3, 0)}
        />
        {/* Connecting vectors from outer nodes to central goal */}
        <path
          d="M 102 96 L 164 134 M 298 96 L 236 134 M 200 226 L 200 188"
          stroke="var(--color-steel)"
          strokeWidth="1.75"
          strokeLinecap="round"
          pathLength={1}
          style={strokeDash(1.25, 0.12)}
        />
        {/* Outer operational nodes */}
        <g style={fillFade(0.25, 0.35)}>
          <rect x="48" y="64" width="108" height="44" rx="10" fill="var(--color-slate-deep)" stroke="var(--color-steel)" strokeOpacity="0.55" strokeWidth="1.3" />
          <circle cx="64" cy="86" r="4" fill="var(--color-steel)" />
          <line x1="76" y1="82" x2="138" y2="82" stroke="var(--color-ink)" strokeOpacity="0.82" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="76" y1="92" x2="118" y2="92" stroke="var(--color-ink-subtle)" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />

          <rect x="244" y="64" width="108" height="44" rx="10" fill="var(--color-slate-deep)" stroke="var(--color-steel)" strokeOpacity="0.55" strokeWidth="1.3" />
          <circle cx="260" cy="86" r="4" fill="var(--color-steel)" />
          <line x1="272" y1="82" x2="334" y2="82" stroke="var(--color-ink)" strokeOpacity="0.82" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="272" y1="92" x2="314" y2="92" stroke="var(--color-ink-subtle)" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />

          <rect x="140" y="218" width="120" height="40" rx="10" fill="var(--color-slate-deep)" stroke="var(--color-corona)" strokeOpacity="0.55" strokeWidth="1.3" />
          <circle cx="158" cy="238" r="4" fill="var(--color-corona-bright)" />
          <line x1="170" y1="234" x2="242" y2="234" stroke="var(--color-ink)" strokeOpacity="0.82" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="170" y1="244" x2="220" y2="244" stroke="var(--color-ink-subtle)" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
        </g>
        {/* Central business goal reticle */}
        <circle
          cx="200"
          cy="154"
          r="42"
          fill="var(--color-corona)"
          fillOpacity="0.10"
          style={fillFade(0.35, 0.35)}
        />
        <circle
          cx="200"
          cy="154"
          r="34"
          stroke="var(--color-corona-bright)"
          strokeWidth="2.2"
          pathLength={1}
          style={strokeDash(1.1, 0.08)}
        />
        <circle
          cx="200"
          cy="154"
          r="13"
          stroke="var(--color-ink)"
          strokeWidth="1.8"
          pathLength={1}
          style={strokeDash(1.2, 0.25)}
        />
        <circle cx="200" cy="154" r="4.5" fill="var(--color-corona-bright)" style={fillFade(0.45, 0.3)} />
      </svg>
    );
  }

  // Stage 1: Prioritize — Cycle roadmap & highlighted active deliverable
  if (stageIndex === 1) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" fill="none" aria-hidden="true">
        <rect
          x="32"
          y="36"
          width="336"
          height="228"
          rx="14"
          stroke="var(--color-hairline)"
          strokeWidth="1.3"
          pathLength={1}
          style={strokeDash(1.3, 0)}
        />
        {/* Header bar */}
        <line x1="52" y1="68" x2="348" y2="68" stroke="var(--color-hairline)" strokeWidth="1.2" pathLength={1} style={strokeDash(1.3, 0.05)} />
        <g style={fillFade(0.2, 0.3)}>
          <rect x="52" y="50" width="84" height="8" rx="4" fill="var(--color-ink)" fillOpacity="0.72" />
          <rect x="284" y="48" width="64" height="12" rx="6" fill="var(--color-corona)" fillOpacity="0.24" stroke="var(--color-corona-bright)" strokeOpacity="0.6" strokeWidth="1" />
        </g>

        {/* Row 1 — Prioritized active sprint (gold highlight) */}
        <rect
          x="52"
          y="86"
          width="296"
          height="52"
          rx="11"
          fill="var(--color-corona)"
          fillOpacity="0.14"
          style={fillFade(0.28, 0.32)}
        />
        <rect
          x="52"
          y="86"
          width="296"
          height="52"
          rx="11"
          stroke="var(--color-corona-bright)"
          strokeWidth="2"
          pathLength={1}
          style={strokeDash(1.15, 0.1)}
        />
        <g style={fillFade(0.38, 0.32)}>
          <circle cx="74" cy="112" r="10" fill="var(--color-corona-deep)" stroke="var(--color-corona-bright)" strokeWidth="1.4" />
          <path d="M 69.5 112 L 73 115.5 L 79 108.5" stroke="#FFF9EE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="96" y="102" width="136" height="8" rx="4" fill="var(--color-ink)" fillOpacity="0.9" />
          <rect x="96" y="116" width="92" height="6" rx="3" fill="var(--color-ink-muted)" fillOpacity="0.65" />
          <rect x="278" y="102" width="54" height="20" rx="10" fill="var(--color-corona-bright)" fillOpacity="0.9" />
        </g>

        {/* Row 2 & 3 — Next queued cycles */}
        <rect
          x="52"
          y="150"
          width="296"
          height="44"
          rx="10"
          stroke="var(--color-steel)"
          strokeOpacity="0.5"
          strokeWidth="1.3"
          pathLength={1}
          style={strokeDash(1.2, 0.22)}
        />
        <g style={fillFade(0.45, 0.32)}>
          <circle cx="74" cy="172" r="7" stroke="var(--color-steel)" strokeWidth="1.4" />
          <rect x="96" y="164" width="122" height="7" rx="3.5" fill="var(--color-ink-muted)" fillOpacity="0.7" />
          <rect x="96" y="177" width="76" height="5" rx="2.5" fill="var(--color-ink-subtle)" fillOpacity="0.55" />
        </g>

        <rect
          x="52"
          y="204"
          width="296"
          height="44"
          rx="10"
          stroke="var(--color-hairline)"
          strokeWidth="1.2"
          pathLength={1}
          style={strokeDash(1.2, 0.3)}
        />
        <g style={fillFade(0.54, 0.3)}>
          <circle cx="74" cy="226" r="7" stroke="var(--color-ink-subtle)" strokeWidth="1.3" />
          <rect x="96" y="218" width="106" height="7" rx="3.5" fill="var(--color-ink-subtle)" fillOpacity="0.65" />
          <rect x="96" y="231" width="64" height="5" rx="2.5" fill="var(--color-ink-subtle)" fillOpacity="0.45" />
        </g>
      </svg>
    );
  }

  // Stage 2: Build — Live web app wireframe drawing stroke-by-stroke
  if (stageIndex === 2) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" fill="none" aria-hidden="true">
        {/* Browser window shell */}
        <rect
          x="30"
          y="34"
          width="340"
          height="232"
          rx="14"
          stroke="var(--color-steel)"
          strokeOpacity="0.72"
          strokeWidth="1.8"
          pathLength={1}
          style={strokeDash(1.2, 0)}
        />
        <line x1="30" y1="68" x2="370" y2="68" stroke="var(--color-hairline)" strokeWidth="1.3" pathLength={1} style={strokeDash(1.3, 0.08)} />
        <g style={fillFade(0.18, 0.28)}>
          <circle cx="50" cy="51" r="3.8" fill="var(--color-corona-bright)" fillOpacity="0.85" />
          <circle cx="64" cy="51" r="3.8" fill="var(--color-steel)" fillOpacity="0.6" />
          <circle cx="78" cy="51" r="3.8" fill="var(--color-ink-subtle)" fillOpacity="0.45" />
          <rect x="116" y="45" width="168" height="12" rx="6" fill="var(--color-slate-deep)" stroke="var(--color-hairline)" strokeWidth="1" />
        </g>

        {/* Sidebar */}
        <line x1="112" y1="68" x2="112" y2="266" stroke="var(--color-hairline)" strokeWidth="1.2" pathLength={1} style={strokeDash(1.25, 0.14)} />
        <g style={fillFade(0.32, 0.3)}>
          <rect x="46" y="88" width="50" height="8" rx="4" fill="var(--color-corona-bright)" fillOpacity="0.85" />
          <rect x="46" y="108" width="44" height="6" rx="3" fill="var(--color-ink-muted)" fillOpacity="0.55" />
          <rect x="46" y="124" width="48" height="6" rx="3" fill="var(--color-ink-muted)" fillOpacity="0.45" />
          <rect x="46" y="140" width="38" height="6" rx="3" fill="var(--color-ink-muted)" fillOpacity="0.35" />
        </g>

        {/* Main dashboard cards */}
        <rect
          x="130"
          y="86"
          width="104"
          height="62"
          rx="10"
          fill="var(--color-corona)"
          fillOpacity="0.12"
          style={fillFade(0.36, 0.3)}
        />
        <rect
          x="130"
          y="86"
          width="104"
          height="62"
          rx="10"
          stroke="var(--color-corona-bright)"
          strokeWidth="1.8"
          pathLength={1}
          style={strokeDash(1.15, 0.16)}
        />
        <rect
          x="246"
          y="86"
          width="106"
          height="62"
          rx="10"
          stroke="var(--color-steel)"
          strokeOpacity="0.6"
          strokeWidth="1.4"
          pathLength={1}
          style={strokeDash(1.15, 0.22)}
        />

        {/* Data table / live flow rows */}
        <rect
          x="130"
          y="162"
          width="222"
          height="86"
          rx="10"
          stroke="var(--color-hairline)"
          strokeWidth="1.3"
          pathLength={1}
          style={strokeDash(1.15, 0.26)}
        />
        <g style={fillFade(0.48, 0.32)}>
          <rect x="144" y="102" width="42" height="7" rx="3.5" fill="var(--color-corona-bright)" />
          <rect x="144" y="118" width="72" height="14" rx="4" fill="var(--color-ink)" fillOpacity="0.85" />
          <rect x="260" y="102" width="52" height="7" rx="3.5" fill="var(--color-steel)" />
          <rect x="260" y="118" width="76" height="14" rx="4" fill="var(--color-ink-muted)" fillOpacity="0.55" />

          <line x1="144" y1="184" x2="338" y2="184" stroke="var(--color-ink)" strokeOpacity="0.72" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="144" y1="204" x2="312" y2="204" stroke="var(--color-ink-muted)" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="144" y1="224" x2="294" y2="224" stroke="var(--color-ink-subtle)" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  // Stage 3: Test & Iterate — Calibration loop + validation checks
  if (stageIndex === 3) {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" fill="none" aria-hidden="true">
        {/* Outer circular iteration arc */}
        <path
          d="M 200 44 A 106 106 0 1 1 103 192"
          stroke="var(--color-corona-bright)"
          strokeWidth="2.2"
          strokeLinecap="round"
          pathLength={1}
          style={strokeDash(1.1, 0.05)}
        />
        <path
          d="M 96 178 L 103 194 L 118 186"
          stroke="var(--color-corona-bright)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          style={strokeDash(1.4, 0.35)}
        />
        <path
          d="M 103 108 A 106 106 0 0 1 182 46"
          stroke="var(--color-steel)"
          strokeOpacity="0.65"
          strokeWidth="1.6"
          strokeDasharray="4 6"
          style={fillFade(0.35, 0.3)}
        />

        {/* Central review card */}
        <rect
          x="128"
          y="90"
          width="144"
          height="120"
          rx="14"
          fill="var(--color-slate-deep)"
          fillOpacity="0.92"
          style={fillFade(0.22, 0.3)}
        />
        <rect
          x="128"
          y="90"
          width="144"
          height="120"
          rx="14"
          stroke="var(--color-steel)"
          strokeOpacity="0.65"
          strokeWidth="1.6"
          pathLength={1}
          style={strokeDash(1.2, 0.12)}
        />

        {/* 3 validated checklist rows */}
        <g style={fillFade(0.38, 0.32)}>
          <circle cx="152" cy="122" r="9" fill="var(--color-corona)" fillOpacity="0.22" stroke="var(--color-corona-bright)" strokeWidth="1.4" />
          <path d="M 148 122 L 151 125 L 156.5 119" stroke="var(--color-corona-bright)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="170" y1="122" x2="250" y2="122" stroke="var(--color-ink)" strokeOpacity="0.88" strokeWidth="2.5" strokeLinecap="round" />

          <circle cx="152" cy="150" r="9" fill="var(--color-corona)" fillOpacity="0.22" stroke="var(--color-corona-bright)" strokeWidth="1.4" />
          <path d="M 148 150 L 151 153 L 156.5 147" stroke="var(--color-corona-bright)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="170" y1="150" x2="238" y2="150" stroke="var(--color-ink)" strokeOpacity="0.82" strokeWidth="2.5" strokeLinecap="round" />

          <circle cx="152" cy="178" r="9" fill="var(--color-steel)" fillOpacity="0.18" stroke="var(--color-steel)" strokeWidth="1.4" />
          <path d="M 148 178 L 151 181 L 156.5 175" stroke="var(--color-steel)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="170" y1="178" x2="228" y2="178" stroke="var(--color-ink-muted)" strokeOpacity="0.72" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  // Stage 4: Production Launch — Solar Corona framed deployment seal
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" fill="none" aria-hidden="true">
      {/* Golden deployment frame */}
      <rect
        x="42"
        y="40"
        width="316"
        height="220"
        rx="18"
        fill="var(--color-corona)"
        fillOpacity="0.06"
        style={fillFade(0.25, 0.35)}
      />
      <rect
        x="42"
        y="40"
        width="316"
        height="220"
        rx="18"
        stroke="var(--color-corona-bright)"
        strokeWidth="2.2"
        pathLength={1}
        style={strokeDash(1.08, 0.04)}
      />

      {/* Corner optical markers */}
      <g style={fillFade(0.42, 0.3)}>
        <circle cx="62" cy="60" r="3" fill="var(--color-corona-bright)" />
        <circle cx="338" cy="60" r="3" fill="var(--color-corona-bright)" />
        <circle cx="62" cy="240" r="3" fill="var(--color-steel)" />
        <circle cx="338" cy="240" r="3" fill="var(--color-steel)" />
      </g>

      {/* Orbital eclipse + launch check */}
      <circle
        cx="200"
        cy="132"
        r="46"
        stroke="var(--color-corona-bright)"
        strokeWidth="2.4"
        pathLength={1}
        style={strokeDash(1.15, 0.14)}
      />
      <circle
        cx="200"
        cy="132"
        r="34"
        fill="var(--color-corona-deep)"
        fillOpacity="0.9"
        style={fillFade(0.32, 0.3)}
      />
      <path
        d="M 184 133 L 195 144 L 218 119"
        stroke="#FFFDF8"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        style={strokeDash(1.3, 0.32)}
      />

      {/* Production status bar */}
      <g style={fillFade(0.5, 0.32)}>
        <rect x="116" y="198" width="168" height="32" rx="16" fill="var(--color-slate-deep)" stroke="var(--color-corona)" strokeOpacity="0.55" strokeWidth="1.2" />
        <circle cx="138" cy="214" r="4.5" fill="#4ADE80" />
        <text
          x="208"
          y="218"
          textAnchor="middle"
          fill="var(--color-ink)"
          fontSize="12"
          fontWeight="600"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Listo en producción
        </text>
      </g>
    </svg>
  );
}

export default function ClientIterationCycle({ stages }: ClientIterationCycleProps) {
  const visibleStages = stages.slice(0, 5);
  const stageCount = visibleStages.length;

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [stageProgress, setStageProgress] = useState<number>(0);
  const [drawProgress, setDrawProgress] = useState<number>(1);
  const [isUserPaused, setIsUserPaused] = useState<boolean>(false);
  const [inView, setInView] = useState<boolean>(false);
  const [tabVisible, setTabVisible] = useState<boolean>(true);
  const [prefersReduced, setPrefersReduced] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasPlayedOnceRef = useRef<boolean>(false);
  const stageIndexRef = useRef<number>(0);
  const stageElapsedRef = useRef<number>(0);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      setPrefersReduced(mq.matches);
      if (mq.matches) {
        setDrawProgress(1);
      }
    };
    syncMotion();
    mq.addEventListener?.('change', syncMotion);

    const onVisibility = () => {
      const visible = !document.hidden;
      setTabVisible(visible);
      if (!visible) lastFrameRef.current = null;
    };
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);

    let observer: IntersectionObserver | null = null;
    if (containerRef.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const isIntersecting = Boolean(entries[0]?.isIntersecting);
          setInView(isIntersecting);
          if (isIntersecting && !hasPlayedOnceRef.current) {
            hasPlayedOnceRef.current = true;
            stageElapsedRef.current = 0;
            if (!mq.matches) {
              setDrawProgress(0);
            }
          }
          if (!isIntersecting) {
            lastFrameRef.current = null;
          }
        },
        { threshold: 0.22 }
      );
      observer.observe(containerRef.current);
    } else {
      setInView(true);
    }

    return () => {
      mq.removeEventListener?.('change', syncMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, []);

  const isPlaying = !prefersReduced && !isUserPaused && inView && tabVisible && stageCount > 1;

  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = Math.min(100, now - lastFrameRef.current);
      lastFrameRef.current = now;

      let nextElapsed = stageElapsedRef.current + delta;
      if (nextElapsed >= STAGE_DURATION_MS) {
        nextElapsed = nextElapsed % STAGE_DURATION_MS;
        const nextStage = (stageIndexRef.current + 1) % stageCount;
        stageIndexRef.current = nextStage;
        setActiveIndex(nextStage);
      }

      stageElapsedRef.current = nextElapsed;
      setStageProgress(clamp01(nextElapsed / STAGE_DURATION_MS));
      setDrawProgress(easeOutCubic(nextElapsed / DRAW_DURATION_MS));

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [isPlaying, stageCount]);

  if (stageCount === 0) return null;

  const selectStage = (index: number) => {
    stageIndexRef.current = index;
    stageElapsedRef.current = 0;
    lastFrameRef.current = null;
    setActiveIndex(index);
    setStageProgress(0);
    setDrawProgress(prefersReduced ? 1 : isUserPaused ? 1 : 0);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      selectStage((index + 1) % stageCount);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      selectStage((index - 1 + stageCount) % stageCount);
    }
  };

  const activeStage = visibleStages[activeIndex] ?? visibleStages[0];
  const activeMeta = STAGE_META[activeIndex] ?? STAGE_META[0];
  const globalProgress = clamp01((activeIndex + stageProgress) / stageCount);

  // Build 15 milestones (3 evenly spaced per stage)
  const allMilestones = visibleStages.flatMap((_, sIdx) => {
    const meta = STAGE_META[sIdx] ?? STAGE_META[0];
    return meta.milestones.map((label, mIdx) => {
      const pct = ((sIdx + (mIdx + 0.5) / 3) / stageCount) * 100;
      return {
        id: `${sIdx}-${mIdx}`,
        label,
        pct,
        stageIndex: sIdx,
        passed: pct <= globalProgress * 100 + 0.35,
      };
    });
  });

  // 41 ruler ticks (major ticks at every stage boundary)
  const totalTicks = stageCount * 8 + 1;

  return (
    <div
      ref={containerRef}
      className="ec-glass-panel overflow-hidden rounded-2xl"
    >
      {/* Top Area: Live Drawing Monitor + Synchronized Copy */}
      <div className="grid items-center gap-6 p-5 sm:p-8 lg:grid-cols-[1.18fr_1fr] lg:gap-10">
        {/* Left: Optical Blueprint Canvas (4:3) */}
        <div className="ec-bench-canvas aspect-[4/3] w-full overflow-hidden rounded-2xl">
          {/* Top overlay badges */}
          <div className="pointer-events-none absolute inset-x-3.5 top-3.5 z-10 flex items-center justify-between gap-2">
            <span className="ec-glass-chip inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-medium text-ink">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isPlaying ? 'ec-status-dot bg-corona-bright' : 'bg-ink-subtle'
                }`}
                aria-hidden="true"
              />
              <span>{activeMeta.tag}</span>
            </span>

            <span className="ec-glass-chip tabular-nums rounded-full px-2.5 py-1 text-[11px] font-semibold text-corona-bright">
              ETAPA {String(activeIndex + 1).padStart(2, '0')}
            </span>
          </div>

          {/* Animated SVG scene */}
          <div className="h-full w-full pt-4">
            <StageScene stageIndex={activeIndex} draw={drawProgress} />
          </div>
        </div>

        {/* Right: Synchronized Stage Description */}
        <div className="flex flex-col justify-between">
          <div key={activeIndex} className="ec-bench-copy-enter">
            <div className="flex items-center justify-between gap-3">
              <p className="tabular-nums text-xs font-semibold text-corona-bright">
                {String(activeIndex + 1).padStart(2, '0')} · Fase {activeIndex + 1} de {stageCount}
              </p>

              {!prefersReduced && (
                <button
                  type="button"
                  onClick={() => {
                    setIsUserPaused((prev) => {
                      const nextPaused = !prev;
                      if (nextPaused) setDrawProgress(1);
                      return nextPaused;
                    });
                  }}
                  aria-label={isUserPaused ? 'Reanudar animación de etapas' : 'Pausar animación de etapas'}
                  className="ec-btn ec-glass-chip inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-ink-muted hover:border-corona/45 hover:text-ink"
                >
                  {isUserPaused ? (
                    <>
                      <Play className="h-3 w-3 text-corona-bright" aria-hidden="true" />
                      <span>Reanudar</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3 w-3 text-corona-bright" aria-hidden="true" />
                      <span>Pausar</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <h3 className="mt-3 font-display text-2xl font-bold leading-tight text-ink sm:text-[1.7rem]">
              {activeStage.titulo}
            </h3>

            <p className="mt-3.5 max-w-[54ch] text-sm leading-relaxed text-ink-muted sm:text-base">
              {activeStage.descripcion}
            </p>

            {/* 3 key focus milestones for the active stage */}
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Claves de esta etapa">
              {activeMeta.milestones.map((item) => (
                <li
                  key={item}
                  className="ec-glass-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-ink"
                >
                  <span className="h-1.5 w-1.5 rotate-45 bg-corona-bright" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Area: Synchronized NLE-Style Timeline */}
      <div className="ec-glass-strip border-t border-hairline px-4 py-5 sm:px-7 sm:py-6">
        <div
          className="ec-timeline-tracks"
          style={
            {
              '--ec-playhead-p': String(globalProgress),
            } as CSSProperties
          }
        >
          {/* Ruler */}
          <div
            className="mb-2.5 hidden items-end md:ml-[74px] md:flex md:h-5"
            aria-hidden="true"
          >
            <div className="relative flex h-full w-full items-end justify-between border-b border-hairline/70 pb-1">
              {Array.from({ length: totalTicks }).map((_, tickIdx) => {
                const isMajor = tickIdx % 8 === 0;
                const stageNum = Math.floor(tickIdx / 8) + 1;
                return (
                  <div key={tickIdx} className="relative flex flex-col items-center">
                    {isMajor && stageNum <= stageCount && (
                      <span className="tabular-nums absolute -top-4 left-0 text-[10px] font-semibold text-ink-subtle">
                        {String(stageNum).padStart(2, '0')}
                      </span>
                    )}
                    <span
                      className={`block w-px ${
                        isMajor ? 'h-2.5 bg-corona/65' : 'h-1.5 bg-hairline'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Continuous Solar Corona Playhead */}
          <div className="ec-timeline-playhead" aria-hidden="true" />

          {/* Track 1: Stage Clips */}
          <div className="grid items-center gap-2 md:grid-cols-[66px_1fr]">
            <span className="hidden text-[10px] font-semibold tracking-wider text-ink-subtle uppercase md:block">
              Etapas
            </span>

            <div
              className="grid grid-cols-5 gap-1.5 sm:gap-2"
              role="tablist"
              aria-label="Línea de tiempo de etapas de trabajo"
            >
              {visibleStages.map((stage, idx) => {
                const meta = STAGE_META[idx] ?? STAGE_META[0];
                const isSelected = idx === activeIndex;
                const clipProgress =
                  idx < activeIndex ? 1 : idx === activeIndex ? stageProgress : 0;

                return (
                  <button
                    key={stage.titulo}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => selectStage(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    data-active={isSelected ? 'true' : 'false'}
                    style={
                      {
                        '--ec-clip-progress': String(clipProgress),
                      } as CSSProperties
                    }
                    className="ec-timeline-clip group flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-corona-bright sm:flex-row sm:items-center sm:justify-start sm:gap-2.5 sm:p-2.5 sm:text-left"
                  >
                    <div className="hidden aspect-[4/3] w-12 shrink-0 overflow-hidden rounded-lg border border-hairline bg-void/80 lg:block">
                      <StageScene stageIndex={idx} draw={1} mini={true} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span
                        className={`tabular-nums block text-xs font-bold sm:text-[11px] ${
                          isSelected ? 'text-corona-bright' : 'text-ink-subtle'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`hidden truncate text-xs font-semibold sm:block ${
                          isSelected ? 'text-ink' : 'text-ink-muted group-hover:text-ink'
                        }`}
                      >
                        {meta.shortLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Track 2: Milestones (Diamonds illuminated as playhead passes) */}
          <div className="mt-2.5 grid items-center gap-2 md:grid-cols-[66px_1fr]">
            <span className="hidden text-[10px] font-semibold tracking-wider text-ink-subtle uppercase md:block">
              Hitos
            </span>

            <div className="ec-milestones-track relative h-9 rounded-xl" aria-hidden="true">
              {allMilestones.map((milestone) => (
                <div
                  key={milestone.id}
                  style={{ left: `${milestone.pct}%` }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                  title={milestone.label}
                >
                  <span
                    className="ec-milestone-diamond block"
                    data-passed={milestone.passed ? 'true' : 'false'}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Screen-reader live summary when switching stages */}
      <span className="sr-only" aria-live="polite">
        Etapa {activeIndex + 1}: {activeStage.titulo}. {activeStage.descripcion}
      </span>
    </div>
  );
}
