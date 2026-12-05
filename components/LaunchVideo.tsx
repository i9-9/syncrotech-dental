"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";

/**
 * Post de lanzamiento en video (versión web).
 * Es la animación institucional 1080 × 1350 de los frames "KEEP SMILING" del Figma:
 * apertura en blanco → isotipo S → isotipo S+D → "Keep smiling" → logotipo + bajada.
 * 10 s en loop; el cierre vuelve al blanco del inicio, así que el loop no se nota.
 * Se dibuja con el mismo lienzo del Figma (1080 × 1350) y se escala al contenedor.
 */

const W = 1080;
const H = 1350;
const DURATION = 10;
const OR = "#ff7a43";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** Rampa 0→1 entre a y b, con ease-out cúbico. */
const ramp = (t: number, a: number, b: number) => {
  const p = clamp01((t - a) / (b - a));
  return 1 - Math.pow(1 - p, 3);
};

function Scene({ t }: { t: number }) {
  const out1 = 1 - ramp(t, 4.4, 4.9); // salen los isotipos
  const reveal = ramp(t, 1.0, 2.2);
  const sd = ramp(t, 3.0, 3.5);
  const keepOut = 1 - ramp(t, 7.0, 7.4);
  const logo = ramp(t, 7.6, 8.2) * (1 - ramp(t, 9.5, 10));

  return (
    <div style={{ position: "absolute", inset: 0, background: "#fefefe", overflow: "hidden" }}>
      {/* Isotipo S → S+D: mismo recuadro (669.6 × 412.9) centrado en el lienzo */}
      <div style={{ position: "absolute", left: 205.2, top: 468.6, width: 669.6, height: 412.9, opacity: out1 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/svg/isotipo-s.svg"
          alt=""
          draggable={false}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: sd >= 1 ? 0 : 1, clipPath: reveal >= 1 ? "none" : `inset(-3px ${(1 - reveal) * 100}% -3px -3px)` }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/svg/isotipo-sd.svg" alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: sd }} />
      </div>

      {/* Keep smiling */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 0,
          opacity: keepOut,
          fontFamily: '"Lunchtype22", "Helvetica Neue", Arial, sans-serif',
          fontWeight: 500,
          fontSize: 180,
          letterSpacing: "-0.02em",
          color: OR,
          whiteSpace: "pre",
        }}
      >
        {Array.from("Keep smiling").map((c, i) => {
          if (c === " ") return <span key={i} style={{ width: 46 }} />;
          // Letra por letra: foco suave, sin desplazamiento.
          const e = ramp(t, 5.0 + i * 0.06, 5.7 + i * 0.06);
          return (
            <span key={i} style={{ opacity: e, filter: e >= 1 ? "none" : `blur(${(1 - e) * 8}px)`, display: "inline-block" }}>
              {c}
            </span>
          );
        })}
      </div>

      {/* Logotipo + bajada */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/svg/cierre-logotipo.svg" alt="" draggable={false} style={{ position: "absolute", inset: 0, width: W, height: H, opacity: logo }} />
    </div>
  );
}

export default function LaunchVideo({ onClose, origin }: { onClose: () => void; origin?: { x: number; y: number } | null }) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [scale, setScale] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const clock = useRef({ t: 0, last: 0 });
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // El video se abre desde el botón que lo invocó.
  useLayoutEffect(() => {
    const el = box.current;
    if (!mounted || !el || !origin || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    el.animate(
      [
        { transform: `translate(${origin.x - (r.left + r.width / 2)}px, ${origin.y - (r.top + r.height / 2)}px) scale(0.2)`, opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // Mientras el modal está abierto, el deck no debe navegar (teclado, rueda, click).
  useEffect(() => {
    document.body.dataset.videoOpen = "1";
    return () => {
      delete document.body.dataset.videoOpen;
    };
  }, []);

  // Con "reducir movimiento" no arranca solo.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  // Reloj
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    clock.current.last = performance.now();
    const tick = (now: number) => {
      const dt = (now - clock.current.last) / 1000;
      clock.current.last = now;
      clock.current.t = (clock.current.t + dt) % DURATION;
      setT(clock.current.t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Escala del lienzo 1080 × 1350 al recuadro
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mounted]);

  const seek = useCallback((p: number) => {
    clock.current.t = clamp01(p) * DURATION;
    setT(clock.current.t);
  }, []);

  useEffect(() => {
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === " " && (e.target as HTMLElement)?.tagName !== "BUTTON") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!mounted) return null;

  const mono = "text-[15px] tracking-[0.01em]";

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Post de lanzamiento en video"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 px-6"
      style={{ background: "rgba(16,16,16,0.92)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onWheel={(e) => e.stopPropagation()}
    >
      <div
        ref={box}
        className="relative overflow-hidden"
        style={{ height: "min(76dvh, calc((100vw - 48px) * 5 / 4))", aspectRatio: "4 / 5", boxShadow: "0 0 0 1px rgba(255,255,255,0.12)" }}
      >
        {scale > 0 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <Scene t={t} />
          </div>
        )}
      </div>

      {/* Controles */}
      <div className={`flex items-center gap-5 text-white ${mono}`} style={{ width: "min(calc(76dvh * 0.8), 100%)" }}>
        <button type="button" onClick={() => setPlaying((p) => !p)} className="cursor-pointer opacity-80 transition-opacity hover:opacity-100" aria-label={playing ? "Pausar" : "Reproducir"}>
          {playing ? "Pausa" : "Play"}
        </button>
        <div
          className="relative h-5 flex-1 cursor-pointer"
          role="slider"
          aria-label="Posición del video"
          aria-valuemin={0}
          aria-valuemax={DURATION}
          aria-valuenow={Math.round(t * 10) / 10}
          tabIndex={0}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            seek((e.clientX - r.left) / r.width);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") seek(t / DURATION + 0.05);
            if (e.key === "ArrowLeft") seek(t / DURATION - 0.05);
          }}
        >
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/25" />
          <div className="absolute left-0 top-1/2 h-px bg-white" style={{ width: `${(t / DURATION) * 100}%` }} />
        </div>
        <span className="tabular-nums opacity-70">
          {t.toFixed(1).padStart(4, "0")} / {DURATION}.0
        </span>
        <button ref={closeBtn} type="button" onClick={onClose} className="cursor-pointer opacity-80 transition-opacity hover:opacity-100">
          Cerrar
        </button>
      </div>
    </motion.div>,
    document.body,
  );
}
