"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FOLIO_TOTAL, pad, slides } from "@/lib/slides";
import Stage from "@/components/Stage";
import Overview from "@/components/Overview";

const EASE = [0.22, 1, 0.36, 1] as const;
const TOTAL = slides.length;
// Secciones de la presentación (índices de diapositiva, ambos incluidos)
const SECTIONS = [
  { label: "Idea", from: 1, to: 3 },
  { label: "Grilla", from: 4, to: 6 },
  { label: "Piezas", from: 7, to: 12 },
  { label: "Cierre", from: 13, to: 13 },
];

export default function Deck() {
  const [index, setIndex] = useState(0);
  const [overview, setOverview] = useState(false);
  const [rotateHint, setRotateHint] = useState(true);

  // Refs para que los listeners globales lean siempre el estado actual.
  const state = useRef({ index, overview });
  state.current = { index, overview };

  const go = useCallback((i: number) => {
    setIndex(Math.max(0, Math.min(TOTAL - 1, i)));
  }, []);

  const next = useCallback(() => {
    if (state.current.index < TOTAL - 1) go(state.current.index + 1);
  }, [go]);

  const prev = useCallback(() => {
    if (state.current.index > 0) go(state.current.index - 1);
  }, [go]);

  // Hash ↔ diapositiva (#3 = tercera). Permite compartir un link a una pieza.
  useEffect(() => {
    const m = /^#(\d+)\/(\d+)/.exec(window.location.hash);
    if (m) {
      const s = slides[parseInt(m[1], 10) - 1];
      if (s) (window as unknown as { __deepPost?: unknown }).__deepPost = { key: s.key, k: parseInt(m[2], 10) - 1 };
    }
    const fromHash = () => {
      const n = parseInt(window.location.hash.slice(1), 10);
      if (n >= 1 && n <= TOTAL && n - 1 !== state.current.index) go(n - 1);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [go]);
  useEffect(() => {
    window.history.replaceState(null, "", `#${index + 1}`);
  }, [index]);

  // Teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.body.dataset.videoOpen) return; // el video abierto tiene sus propios controles
      const k = e.key;
      // Enter / espacio sobre un botón lo activan; no avanzan el slide.
      if ((k === "Enter" || k === " ") && (e.target as HTMLElement)?.closest?.("button, [role=slider]")) return;
      if (k === "g" || k === "G") return setOverview((o) => !o);
      if (k === "Escape") return setOverview(false);
      if ((k === "v" || k === "V") && !state.current.overview) return void window.dispatchEvent(new Event("deck:open-posts"));
      if (k === "f" || k === "F") {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen?.();
        return;
      }
      if (state.current.overview) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) {
        e.preventDefault();
        next();
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) {
        e.preventDefault();
        prev();
      } else if (k === "Home") go(0);
      else if (k === "End") go(TOTAL - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, go]);

  // Rueda / trackpad: un gesto = un paso (con bloqueo para no saltear piezas).
  useEffect(() => {
    let locked = false;
    const onWheel = (e: WheelEvent) => {
      if (state.current.overview || locked || document.body.dataset.videoOpen) return;
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(d) < 28) return;
      locked = true;
      d > 0 ? next() : prev();
      window.setTimeout(() => (locked = false), 900);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [next, prev]);

  // Swipe horizontal.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    if (document.body.dataset.videoOpen) return;
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    const dx = e.changedTouches[0].clientX - t.x;
    const dy = e.changedTouches[0].clientY - t.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;
    dx < 0 ? next() : prev();
  };

  // Zonas de click implícitas: el 30 % izquierdo retrocede, el resto avanza.
  const zoneOf = (x: number) => (x < window.innerWidth * 0.3 ? "prev" : "next");
  const [zone, setZone] = useState<"prev" | "next">("next");
  const onMove = (e: React.MouseEvent) => {
    const z = zoneOf(e.clientX);
    if (z !== zone) setZone(z);
  };
  const onClick = (e: React.MouseEvent) => {
    if (state.current.overview || e.button !== 0 || document.body.dataset.videoOpen) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    zoneOf(e.clientX) === "prev" ? prev() : next();
  };

  const slide = slides[index];
  const stageBg = slide.bg;
  const dark = stageBg === "#101010";
  const hasGrid = ["07-vista-general", "08-grilla-completa", "14-carrusel"].includes(slide.key);
  const gridLabel = slide.key === "14-carrusel" ? "Ver carrusel" : "Ver posts";

  return (
    <motion.main
      className="relative h-[100dvh] w-screen overflow-hidden [--hud-h:56px]"
      animate={{ backgroundColor: stageBg }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      onClick={onClick}
      onMouseMove={onMove}
      style={{ cursor: zone === "prev" ? "w-resize" : "e-resize" }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <AnimatePresence mode="wait">
        <motion.section
          key={`${index}`}
          className="absolute inset-x-0 top-0 bottom-[var(--hud-h)]"
          style={{ backgroundColor: stageBg }}
          initial={false}
          exit={{ opacity: 0, filter: "blur(4px)", transition: { duration: 0.32, ease: "easeIn" } }}
          aria-roledescription="diapositiva"
          aria-label={`${index + 1} de ${TOTAL}: ${slide.title}`}
        >
          <Stage slide={slide} />
        </motion.section>
      </AnimatePresence>

      {/* Celular en vertical: los slides son horizontales, conviene girar el teléfono */}
      {rotateHint && (
        <div
          className="pointer-events-auto absolute left-1/2 top-4 z-30 hidden -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-3 pr-1.5 text-[13px] [@media(orientation:portrait)_and_(max-width:700px)]:flex"
          style={{ background: dark ? "rgba(255,255,255,.14)" : "rgba(71,71,71,.1)", color: dark ? "#fff" : "#474747" }}
          role="status"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
            <rect x="4.5" y="1.5" width="7" height="11" rx="1.4" transform="rotate(90 8 8)" /><path d="M13.5 3.5v2.2h-2.2" />
          </svg>
          <span className="tb">Girá el teléfono para ver los slides más grandes</span>
          <button type="button" onClick={() => setRotateHint(false)} aria-label="Cerrar aviso" className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full opacity-70 hover:opacity-100">
            <svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M1 1l8 8M9 1L1 9" /></svg>
          </button>
        </div>
      )}

      {/* HUD: barra negra de WOHL debajo del slide, alineada a los márgenes del lienzo */}
      <div
        className="deck-hud pointer-events-none absolute inset-x-0 bottom-0 z-30 flex h-[var(--hud-h)] items-center justify-center text-[13px] tracking-[-0.003em]"
        style={{ color: "#ffffff", background: "#101010" }}
      >
        <div className="grid w-[min(100vw,calc((100dvh-var(--hud-h))*16/9))] grid-cols-[1fr_auto_1fr] items-center gap-6 px-[2.6%] max-[900px]:grid-cols-[auto_1fr_auto] max-[900px]:gap-4 max-[900px]:px-4">
          <span className="col-start-1 flex min-w-0 items-center gap-3.5 whitespace-nowrap">
            <span className="text-[22px] leading-none tracking-[-0.01em]" style={{ fontFamily: '"Founders Grotesk", "Helvetica Neue", Arial, sans-serif' }} aria-label="WOHL">
              <span className="tb">WOHL</span>
            </span>
            <span className="h-3.5 w-px max-[1100px]:hidden" style={{ background: "rgba(255,255,255,.28)" }} aria-hidden />
            <span className="min-w-0 truncate max-[1100px]:hidden" style={{ opacity: 0.62 }}>
              <span className="tb">Syncrotech Dental · Redes sociales</span>
            </span>
          </span>
          <nav aria-label="Secciones" className="pointer-events-auto col-start-2 flex w-[min(380px,30vw)] gap-1.5 max-[900px]:w-full">
            {SECTIONS.map((sec) => {
              const count = sec.to - sec.from + 1;
              const done = Math.max(0, Math.min(1, (index - sec.from + 1) / count));
              const active = index >= sec.from && index <= sec.to;
              return (
                <button
                  key={sec.label}
                  type="button"
                  onClick={() => go(sec.from)}
                  aria-label={`Ir a ${sec.label}`}
                  aria-current={active}
                  className="group flex min-w-0 cursor-pointer flex-col gap-1.5 py-1 text-left"
                  style={{ flex: count, minWidth: 64 }}
                >
                  <span className="relative block h-[2px] w-full overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,.18)" }}>
                    <span className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-500" style={{ width: `${done * 100}%`, background: "#ff7a43" }} />
                  </span>
                  <span className="tb transition-opacity group-hover:opacity-100" style={{ opacity: active ? 1 : 0.55 }}>
                    {sec.label}
                  </span>
                </button>
              );
            })}
          </nav>
          <div className="col-start-3 flex items-center gap-2 justify-self-end">
            <span className="mr-3 flex items-center gap-3.5 whitespace-nowrap max-[1600px]:hidden" style={{ opacity: 0.62 }}>
              <span className="flex items-center gap-1"><Key>←</Key><Key>→</Key><span className="tb ml-1">Navegar</span></span>
              <span className="flex items-center gap-1"><Key>G</Key><span className="tb ml-1">Vista general</span></span>
              {hasGrid && <span className="flex items-center gap-1"><Key>V</Key><span className="tb ml-1">{gridLabel}</span></span>}
            </span>
            {hasGrid && (
              <button type="button" onClick={() => window.dispatchEvent(new Event("deck:open-posts"))} className="hud-pill hud-pill-solid pointer-events-auto">
                <span className="tb">{gridLabel}</span>
              </button>
            )}
            <button type="button" onClick={() => setOverview(true)} className="hud-pill pointer-events-auto">
              <span className="tb">Ver todo</span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {overview && (
          <Overview
            current={index}
            onClose={() => setOverview(false)}
            onPick={(i) => {
              go(i);
              setOverview(false);
            }}
          />
        )}
      </AnimatePresence>
    </motion.main>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] px-1 text-[11px] leading-none" style={{ background: "color-mix(in srgb, currentColor 10%, transparent)", fontFamily: "inherit" }}>
      <span className="tb">{children}</span>
    </kbd>
  );
}
