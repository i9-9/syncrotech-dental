"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { pad, slides } from "@/lib/slides";
import Cover from "@/components/slides/Cover";
import Post from "@/components/slides/Post";
import Carousel from "@/components/slides/Carousel";
import Closing from "@/components/slides/Closing";
import Overview from "@/components/Overview";

const EASE = [0.22, 1, 0.36, 1] as const;
const TOTAL = slides.length;

export default function Deck() {
  const [index, setIndex] = useState(0);
  const [carIdx, setCarIdx] = useState(0);
  const [overview, setOverview] = useState(false);

  // Refs para que los listeners globales lean siempre el estado actual.
  const state = useRef({ index, carIdx, overview });
  state.current = { index, carIdx, overview };

  const go = useCallback((i: number, car = 0) => {
    setIndex(Math.max(0, Math.min(TOTAL - 1, i)));
    setCarIdx(car);
  }, []);

  const next = useCallback(() => {
    const { index: i, carIdx: c } = state.current;
    const s = slides[i];
    if (s.kind === "carousel" && c < s.frames.length - 1) return setCarIdx(c + 1);
    if (i < TOTAL - 1) go(i + 1, 0);
  }, [go]);

  const prev = useCallback(() => {
    const { index: i, carIdx: c } = state.current;
    const s = slides[i];
    if (s.kind === "carousel" && c > 0) return setCarIdx(c - 1);
    if (i > 0) {
      const p = slides[i - 1];
      go(i - 1, p.kind === "carousel" ? p.frames.length - 1 : 0);
    }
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
      const k = e.key;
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
      if (state.current.overview || locked) return;
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(d) < 28) return;
      locked = true;
      d > 0 ? next() : prev();
      window.setTimeout(() => (locked = false), 900);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [next, prev]);

  // Swipe horizontal en piezas sueltas (el carrusel maneja el suyo).
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t || slides[index].kind === "carousel") return;
    const dx = e.changedTouches[0].clientX - t.x;
    const dy = e.changedTouches[0].clientY - t.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;
    dx < 0 ? next() : prev();
  };

  const slide = slides[index];
  const stageBg = slide.kind === "closing" ? "#FFFFFF" : "#101010";

  return (
    <motion.main
      className="relative h-[100dvh] w-screen overflow-hidden"
      animate={{ backgroundColor: stageBg }}
      transition={{ duration: 0.7, ease: EASE }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <AnimatePresence mode="wait">
        <motion.section
          key={`${index}`}
          className="absolute inset-0"
          initial={false}
          exit={{ opacity: 0, filter: "blur(4px)", transition: { duration: 0.32, ease: "easeIn" } }}
          aria-roledescription="diapositiva"
          aria-label={`${index + 1} de ${TOTAL}: ${slide.title}`}
        >
          {slide.kind === "cover" && <Cover />}
          {slide.kind === "post" && <Post slide={slide} />}
          {slide.kind === "carousel" && (
            <Carousel
              slide={slide}
              index={carIdx}
              onIndex={setCarIdx}
            />
          )}
          {slide.kind === "closing" && <Closing />}
        </motion.section>
      </AnimatePresence>

      {/* HUD: mix-blend-difference para leerse sobre fondo oscuro y claro */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between px-6 pb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-white mix-blend-difference sm:px-8">
        <span className="tabular-nums opacity-70">
          {pad(index + 1)} / {pad(TOTAL)}
        </span>
        <div className="pointer-events-auto flex items-center gap-5 opacity-70">
          <button type="button" onClick={prev} aria-label="Anterior" className="transition-opacity hover:opacity-100">
            ←
          </button>
          <button type="button" onClick={() => setOverview(true)} className="transition-opacity hover:opacity-100">
            Ver todo
          </button>
          <button type="button" onClick={next} aria-label="Siguiente" className="transition-opacity hover:opacity-100">
            →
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
