"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Post de lanzamiento en video (versión web).
 * Es la animación institucional 1080 × 1350 de los frames "KEEP SMILING" del Figma:
 * apertura en blanco → isotipo S → isotipo S+D → "Keep smiling" → logotipo + bajada.
 * 10 s en loop; el cierre vuelve al blanco del inicio, así que el loop no se nota.
 * Se dibuja con el mismo lienzo del Figma (1080 × 1350) y se escala al contenedor.
 * Va incrustado en el slide "Grilla completa": arranca solo, en loop; un click pausa o reanuda.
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

/** Fotograma final (logotipo + bajada): es el que se ve con "reducir movimiento" y en el PDF. */
const REST_T = 8.8;

export default function LaunchVideo() {
  const [t, setT] = useState(REST_T);
  const [playing, setPlaying] = useState(false);
  const [scale, setScale] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const clock = useRef({ t: REST_T, last: 0 });

  // Con "reducir movimiento" no arranca solo.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clock.current.t = 0;
    setT(0);
    setPlaying(true);
  }, []);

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

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toggle = useCallback(() => setPlaying((p) => !p), []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Pausar el video de lanzamiento" : "Reproducir el video de lanzamiento"}
      className="group relative block h-full w-full cursor-pointer overflow-hidden"
      style={{ boxShadow: "0 0 0 1px rgba(71,71,71,.12)" }}
    >
      <div ref={box} className="absolute inset-0">
        {scale > 0 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <Scene t={t} />
          </div>
        )}
      </div>
      {/* Barra de progreso, fina, al pie del video */}
      <span className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: "rgba(71,71,71,.14)" }}>
        <span className="block h-full" style={{ width: `${(t / DURATION) * 100}%`, background: OR }} />
      </span>
    </button>
  );
}
