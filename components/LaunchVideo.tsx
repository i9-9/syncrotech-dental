"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Post de lanzamiento en video (versión web).
 * Es el frame "Video lanzamiento · Motion v4 marca" del Figma (página "Export · Presentación FEEDBACK"),
 * 1080 × 1350, 10,2 s en loop. Tiempos, valores y curvas salen tal cual de las keyframes del Figma:
 * marquesina del logotipo → barrido de máscara del isotipo S+D (este tramo es el de la versión anterior de la web,
 * a pedido) → suben fondo lila y naranja, el isotipo pasa a blanco →
 * "Made for smiles" carácter por carácter → logotipo + URL → fundido al blanco del inicio (el loop no se nota).
 * Se dibuja con el mismo lienzo del Figma y se escala al contenedor.
 * Va incrustado en el slide "Grilla completa": arranca solo, en loop; un click pausa o reanuda.
 */

const W = 1080;
const H = 1350;
const DURATION = 10.2;
const OR = "#ff7a43";

type Bezier = [number, number, number, number];
type Ease = Bezier | "linear";

/** cubic-bezier(x1, y1, x2, y2) como en CSS: resuelve x → t por Newton y devuelve y. */
function bezier([x1, y1, x2, y2]: Bezier) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 8; i++) {
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= (sx(u) - x) / d;
    }
    u = Math.max(0, Math.min(1, u));
    return ((ay * u + by) * u + cy) * u;
  };
}

/** Tramo de a → b entre los segundos t0 y t1 (antes vale a, después b). */
function seg(t: number, t0: number, t1: number, a: number, b: number, ease: Ease) {
  if (t <= t0) return a;
  if (t >= t1) return b;
  const p = (t - t0) / (t1 - t0);
  return a + (b - a) * (ease === "linear" ? p : bezier(ease)(p));
}

/** Mezcla dos colores #rrggbb. */
function mix(c1: string, c2: string, p: number) {
  const n = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  const ch = (i: number) => Math.round(n(c1, i) + (n(c2, i) - n(c1, i)) * p);
  return `rgb(${ch(0)}, ${ch(1)}, ${ch(2)})`;
}

// Curvas del Figma
const IN_OUT: Bezier = [0.65, 0, 0.35, 1];
const SLIDE: Bezier = [0.76, 0, 0.24, 1];
const OUT_EXPO: Bezier = [0.16, 1, 0.3, 1];
const OUT_CUBIC: Bezier = [0.33, 1, 0.68, 1];
const SINE: Bezier = [0.5, 0, 0.5, 1];

const CLAIM = "Made for smiles";
const URL_TEXT = "SYNCROTECHDENTAL.COM.AR";

/** Texto animado por carácter (agrupación "carácter sin espacios", de izquierda a derecha, como en Figma). */
function Chars({ text, t, start, step, dur, style }: { text: string; t: number; start: number; step: number; dur: number; style: (p: number) => CSSProperties }) {
  let k = 0;
  return (
    <>
      {Array.from(text).map((c, i) => {
        if (c === " ") return <span key={i}> </span>;
        const t0 = start + k++ * step;
        const p = seg(t, t0, t0 + dur, 0, 1, OUT_EXPO);
        return (
          <span key={i} style={{ display: "inline-block", ...style(p) }}>
            {c}
          </span>
        );
      })}
    </>
  );
}

/** SVG del Figma usado como máscara, para poder animar su color de relleno. */
const masked = (src: string, color: string): CSSProperties => ({
  position: "absolute",
  inset: 0,
  backgroundColor: color,
  WebkitMaskImage: `url(${src})`,
  maskImage: `url(${src})`,
  WebkitMaskSize: "100% 100%",
  maskSize: "100% 100%",
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
});

function Scene({ t }: { t: number }) {
  const content = seg(t, 9.75, 10.2, 1, 0, IN_OUT);
  const marquee = seg(t, 0, 3.3, 0, -5444.571, "linear");
  const lila = seg(t, 4.7, 5.45, H, 0, SLIDE);
  const naranja = seg(t, 5.15, 5.9, H, 0, SLIDE);
  const isoY = seg(t, 6.0, 6.7, 110, 0, IN_OUT);
  const toWhite = seg(t, 5.5, 5.8, 0, 1, SINE);
  // El isotipo no usa la entrada del Figma (S deslizándose, D cayendo): conserva el barrido de máscara
  // de izquierda a derecha de la versión anterior de la web (1,2 s), con S y D juntas. Arranca cuando la
  // marquesina terminó de salir (3,3 s), para que no se superponga con el logotipo.
  const sweep = seg(t, 3.3, 4.5, 0, 1, OUT_CUBIC);
  const claimY = seg(t, 6.0, 6.7, 110, 0, IN_OUT);
  const claimOp = seg(t, 6.29, 6.3, 0, 1, "linear");
  const logoOp = seg(t, 7.4, 7.9, 0, 1, OUT_EXPO);
  const logoY = seg(t, 7.4, 8.1, 30, 0, OUT_EXPO);
  const urlOp = seg(t, 7.64, 7.65, 0, 1, "linear");

  return (
    <div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: content }}>
        <div style={{ position: "absolute", inset: 0, background: "#d4b6d1", transform: `translateY(${lila}px)` }} />
        <div style={{ position: "absolute", inset: 0, background: OR, transform: `translateY(${naranja}px)` }} />

        {/* Isotipo S+D */}
        <div style={{ position: "absolute", left: 367.77, top: 419.73, width: 406.348, height: 250.53, transform: `translateY(${isoY}px)` }}>
          <div style={{ position: "absolute", inset: 0, clipPath: sweep >= 1 ? "none" : `inset(-3px ${(1 - sweep) * 100}% -3px -3px)` }}>
            <div style={{ position: "absolute", top: 0, right: "0.12%", bottom: "68.32%", left: "84.52%" }}>
              <div style={masked("/svg/v4/d.svg", mix(OR, "#ffffff", toWhite))} />
            </div>
            <div style={{ position: "absolute", top: "12.04%", right: "15.23%", bottom: "0.2%", left: 0 }}>
              <div style={masked("/svg/v4/s.svg", mix("#474747", "#ffffff", toWhite))} />
            </div>
          </div>
        </div>

        {/* Claim: carácter por carácter, desde abajo 36 px, con foco */}
        <p
          style={{
            position: "absolute",
            left: 126.5,
            top: 770.27,
            margin: 0,
            fontFamily: '"Lunchtype22", "Helvetica Neue", Arial, sans-serif',
            fontWeight: 500,
            fontSize: 128,
            lineHeight: "normal",
            letterSpacing: -3.84,
            color: "#fff",
            whiteSpace: "pre",
            opacity: claimOp,
            transform: `translateY(${claimY}px)`,
          }}
        >
          <Chars
            text={CLAIM}
            t={t}
            start={6.3}
            step={0.06422}
            dur={0.22936}
            style={(p) => ({ opacity: p, transform: `translateY(${(1 - p) * 36}px)`, filter: p >= 1 ? "none" : `blur(${(1 - p) * 6}px)` })}
          />
        </p>

        {/* Logotipo + URL */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/svg/v4/logotipo-cierre.svg"
          alt=""
          draggable={false}
          style={{ position: "absolute", left: 340, top: 1160, width: 400, height: 34.826, opacity: logoOp, transform: `translateY(${logoY}px)` }}
        />
        <p
          style={{
            position: "absolute",
            left: 378.5,
            top: 1230,
            margin: 0,
            fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
            fontSize: 22,
            lineHeight: "normal",
            letterSpacing: 0.88,
            color: "#fff",
            whiteSpace: "pre",
            opacity: urlOp,
          }}
        >
          <Chars text={URL_TEXT} t={t} start={7.65} step={0.017391} dur={0.017391} style={(p) => ({ opacity: p })} />
        </p>

        {/* Marquesina del logotipo (apertura) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/svg/v4/logotipo-marquesina.svg"
          alt=""
          draggable={false}
          style={{ position: "absolute", left: 1080, top: 485, width: 4364.571, height: 380, maxWidth: "none", transform: `translateX(${marquee}px)` }}
        />
      </div>
    </div>
  );
}

/** Fotograma final (isotipo + claim + logotipo): es el que se ve con "reducir movimiento" y en el PDF. */
const REST_T = 9.0;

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
