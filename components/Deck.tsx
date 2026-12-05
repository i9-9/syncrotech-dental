"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FOLIO_TOTAL, pad, slides } from "@/lib/slides";
import Stage from "@/components/Stage";
import Overview from "@/components/Overview";

const EASE = [0.22, 1, 0.36, 1] as const;
const TOTAL = slides.length;

export default function Deck() {
  const [index, setIndex] = useState(0);
  const [overview, setOverview] = useState(false);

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

  return (
    <motion.main
      className="relative h-[100dvh] w-screen overflow-hidden [--hud-h:44px]"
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

      {/* HUD: franja propia debajo del slide, alineada a los márgenes del lienzo */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex h-[var(--hud-h)] items-center justify-center font-mono text-[10px] uppercase tracking-[0.2em] text-white mix-blend-difference">
        <div className="flex w-[min(100vw,calc((100dvh-var(--hud-h))*16/9))] items-center justify-between px-[2.6%]">
          <span className="tabular-nums opacity-70">
            {pad(slide.num)} / {pad(FOLIO_TOTAL)}
          </span>
          <button type="button" onClick={() => setOverview(true)} className="pointer-events-auto cursor-pointer opacity-70 transition-opacity hover:opacity-100">
            Ver todo
          </button>
        </div>
      </div>

      {/* Progreso: una línea de 1px */}
      <motion.div
        aria-hidden
        className="absolute inset-x-0 bottom-0 z-30 h-px origin-left bg-white mix-blend-difference"
        animate={{ scaleX: (index + 1) / TOTAL }}
        transition={{ duration: 0.8, ease: EASE }}
        style={{ opacity: 0.55 }}
      />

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
