"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import PostViewer from "@/components/PostViewer";
import { postGrids, POSTS, type PostGrid } from "@/lib/posts";
import { slides } from "@/lib/slides";
import LaunchVideo from "@/components/LaunchVideo";
import { VIDEO_BOX, slideDefs, type El, type TextEl } from "@/lib/deck";
import dyTable from "@/lib/dy.json";

const EASE = [0.22, 1, 0.36, 1] as const;

const rgba = (hex: string, o: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h, 16);
  return o >= 1 ? hex : `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${o})`;
};

const FONT = {
  // `shift`: Figma asienta el texto con las métricas "typo" de la fuente (asc .75 / desc .25)
  // y el navegador con las "hhea"; este desplazamiento (en em) las iguala.
  R: { family: '"Lunchtype22", "Helvetica Neue", Arial, sans-serif', weight: 400, lh: 1, shift: -0.0962 },
  M: { family: '"Lunchtype22", "Helvetica Neue", Arial, sans-serif', weight: 500, lh: 1, shift: -0.1084 },
  F: { family: '"Founders Grotesk", "Helvetica Neue", Arial, sans-serif', weight: 400, lh: 1.176, shift: 0 },
} as const;

/** Ritmo global: menor = entra más rápido. */
const PACE = 0.55;

/** Retraso de entrada según la posición: se lee de arriba hacia abajo. */
const delayOf = (e: El) => {
  if ((e.k === "t" || e.k === "i") && e.folio) return 1.1;
  if (e.k === "i" || e.k === "v") return 0.55 + (e.y / 1080) * 0.25 + (e.x / 1920) * 0.55;
  return 0.12 + (e.y / 1080) * 0.7 + (e.x / 1920) * 0.12;
};

type Kind = "title" | "text" | "line" | "dot" | "panel" | "img" | "vec";
// Filete exterior de 1 px para que las piezas claras no se fundan con el fondo
const HAIRLINE = "0 0 0 1px rgba(71,71,71,0.1)";

const kindOf = (e: El): Kind => {
  if (e.k === "t") return e.s >= 100 ? "title" : "text";
  if (e.k === "i") return "img";
  if (e.k === "v") return "vec";
  if (e.h <= 2 && e.w >= 100) return "line";
  if (e.w * e.h > 150000) return "panel";
  return "dot";
};

const variants: Record<Kind, Variants> = {
  // Título: se descubre de abajo hacia arriba, como una máscara.
  title: {
    hidden: { opacity: 0, y: 36, clipPath: "inset(100% -2% 0% -2%)" },
    show: (d: number) => ({
      opacity: 1,
      y: 0,
      clipPath: "inset(-12% -2% -22% -2%)",
      transition: { duration: 0.68, ease: EASE, delay: d },
    }),
  },
  text: {
    hidden: { opacity: 0 },
    show: (d: number) => ({ opacity: 1, transition: { duration: 0.55, ease: EASE, delay: d } }),
  },
  line: {
    hidden: { scaleX: 0 },
    show: (d: number) => ({ scaleX: 1, transition: { duration: 0.78, ease: EASE, delay: d } }),
  },
  dot: {
    hidden: { opacity: 0, scale: 0.55 },
    show: (d: number) => ({ opacity: 1, scale: 1, transition: { duration: 0.45, ease: EASE, delay: d } }),
  },
  panel: {
    hidden: { opacity: 0, clipPath: "inset(0% 0% 0% 100%)" },
    show: (d: number) => ({ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.72, ease: EASE, delay: d * 0.6 } }),
  },
  // Vector: se descubre de izquierda a derecha
  vec: {
    hidden: { opacity: 0, clipPath: "inset(0% 100% 0% 0%)" },
    show: (d: number) => ({ opacity: 1, clipPath: "inset(-3px -3px -3px -3px)", transition: { duration: 0.72, ease: EASE, delay: d } }),
  },
  img: {
    hidden: { opacity: 0, clipPath: "inset(100% 0% 0% 0%)" },
    show: (d: number) => ({ opacity: 1, clipPath: "inset(-3px -3px -3px -3px)", transition: { duration: 0.68, ease: EASE, delay: d } }),
  },
};

type Split = "char" | "word" | null;

/** Parte el texto en unidades (caracteres o palabras) con un retraso escalonado.
 *  Son <span> en línea con `position: relative`: no rompen el kerning ni el layout. */
function units(text: string, mode: Exclude<Split, null>, counter: { i: number }, step: number, d0: number, light: boolean) {
  const parts = mode === "char" ? Array.from(text) : text.split(/(\s+)/);
  return parts.map((u, k) => {
    if (u === "" || /^\s+$/.test(u)) return u;
    const d = d0 + counter.i++ * step;
    return (
      <span key={k} className={light ? "ch ch-o" : "ch"} style={{ ["--d" as string]: `${d.toFixed(3)}s` }}>
        {u}
      </span>
    );
  });
}

function TextBlock({ e, split, d0 }: { e: TextEl; split: Split; d0: number }) {
  const f = FONT[e.f];
  const total = e.segs.reduce((n, [t]) => n + (split === "char" ? t.replace(/\s/g, "").length : t.split(/\s+/).filter(Boolean).length), 0);
  const short = split === "char" && total <= 24 && e.s < 100; // frases cortas: se leen letra a letra
  const step = split ? (short ? 0.035 : Math.min(e.s >= 100 ? 0.01 : 0.006, 0.45 / Math.max(total, 1))) : 0;
  const counter = { i: 0 };
  return (
    <div
      style={{
        width: e.wrap ? e.w : undefined,
        fontFamily: f.family,
        fontWeight: f.weight,
        fontSize: e.s,
        lineHeight: e.lh ? e.lh / 100 : f.lh,
        letterSpacing: `${e.ls / 100}em`,
        textAlign: e.al === "C" ? "center" : "left",
        whiteSpace: e.wrap ? "pre-wrap" : "pre",
        color: rgba(e.c, e.o),
        fontKerning: "normal",
      }}
    >
      {e.segs.map(([txt, col], i) => {
        const inner = split ? units(txt, split, counter, step, d0, e.s < 40 && !short) : txt;
        return col ? (
          <span key={i} style={{ color: rgba(col, e.o) }}>
            {inner}
          </span>
        ) : (
          <span key={i}>{inner}</span>
        );
      })}
    </div>
  );
}

function Element({ e, still, i, slideKey, d }: { e: El; still: boolean; i: number; slideKey: string; d: number }) {
  const kind = kindOf(e);
  const common = {
    variants: variants[kind],
    custom: d,
    initial: still ? "show" : "hidden",
    animate: "show",
  } as const;

  if (e.k === "t") {
    // El ancho de una línea centrada es el del bloque; si no, automático.
    const style: React.CSSProperties & Record<string, unknown> = { position: "absolute", left: e.x, top: e.y + FONT[e.f].shift * e.s + ((dyTable as Record<string, Record<string, number>>)[slideKey]?.[i] ?? 0) };
    if (e.al === "C") {
      style.width = e.w;
      // Figma no cuenta el espaciado final al centrar; el navegador sí.
      style.left = e.x + ((e.ls / 100) * e.s) / 2;
    }
    // Títulos y frases grandes: carácter por carácter. Textos corridos: palabra por palabra.
    const split: Split = still || e.folio ? null : "char";
    if (split) {
      return (
        <div data-i={i} style={style as never}>
          <TextBlock e={e} split={split} d0={d} />
        </div>
      );
    }
    return (
      <motion.div {...common} data-i={i} style={style as never}>
        <TextBlock e={e} split={null} d0={0} />
      </motion.div>
    );
  }
  if (e.k === "r") {
    return (
      <motion.div
        {...common}
        style={{
          position: "absolute",
          left: e.x,
          top: e.y,
          width: e.w,
          height: e.h,
          background: rgba(e.c, e.o),
          borderRadius: e.r || undefined,
          boxShadow: e.c.toLowerCase() === "#fefefe" && e.w >= 200 && e.h >= 200 ? HAIRLINE : undefined,
          transformOrigin: kind === "line" ? "0 50%" : "50% 50%",
        }}
      />
    );
  }
  if (e.k === "v") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <motion.img {...common} src={e.src} alt="" draggable={false} style={{ position: "absolute", left: e.x, top: e.y, width: e.w, height: e.h }} />
    );
  }
  return (
    <motion.div {...common} style={{ position: "absolute", left: e.x, top: e.y, width: e.w, height: e.h, overflow: "hidden", boxShadow: /^(07|12|16)-/.test(slideKey) ? undefined : HAIRLINE }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <motion.img
        src={e.src}
        alt=""
        draggable={false}
        width={e.w}
        height={e.h}
        initial={still ? false : { scale: 1.07 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.98, ease: EASE, delay: d }}
        style={{ display: "block", width: "100%", height: "100%" }}
      />
    </motion.div>
  );
}

/** Iconito de "ampliar" (esquinas hacia afuera). */
function ExpandIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M8.5 1.5h4v4M5.5 12.5h-4v-4M12.5 1.5 8 6M1.5 12.5 6 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Zonas clicables de los posts + pistas visuales de que se puede interactuar:
 *  - al entrar al slide, un barrido que ilumina las piezas una por una (una sola vez);
 *  - hover/foco: borde naranja e ícono de ampliar (en pantallas táctiles el ícono queda siempre visible);
 *  - celdas "gemelas" (esquema de colores) que iluminan y abren el mismo post;
 *  - un texto corto que explica qué hacer. */
function GridHotspots({ grid, reduce, onOpen }: { grid: PostGrid; reduce: boolean; onOpen: (k: number, el: HTMLElement) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const [cue, setCue] = useState<number | null>(null);
  useEffect(() => {
    if (reduce) return;
    const n = grid.cells.length;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let k = 0; k <= n; k++) timers.push(setTimeout(() => setCue(k < n ? k : null), 2100 + k * 110));
    return () => timers.forEach(clearTimeout);
  }, [grid, reduce]);
  const hit = (c: { x: number; y: number; w: number; h: number }, k: number, twin: boolean) => (
    <button
      key={(twin ? "t" : "c") + k}
      type="button"
      aria-label={`Ver a pantalla completa: ${POSTS[grid.order[k]].title}`}
      onClick={(e) => onOpen(k, e.currentTarget)}
      onMouseEnter={() => setHover(k)}
      onMouseLeave={() => setHover(null)}
      onFocus={() => setHover(k)}
      onBlur={() => setHover(null)}
      className={`post-hit${twin ? " post-twin" : ""}${hover === k ? " is-on" : ""}${cue === k ? " is-cue" : ""}`}
      style={{ position: "absolute", left: c.x, top: c.y, width: c.w, height: c.h }}
    >
      {!twin && (
        <span className="post-hit-icon">
          <ExpandIcon />
        </span>
      )}
    </button>
  );
  const h = grid.hint;
  return (
    <>
      {grid.cells.map((c, k) => hit(c, k, false))}
      {grid.twins?.map((c, k) => (k < grid.cells.length ? hit(c, k, true) : null))}
      {h && (
        <motion.div
          className="grid-hint"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: reduce ? 0 : 1.9 }}
          style={{ position: "absolute", top: h.y, width: h.w, ...(h.align === "R" ? { left: h.x - h.w, justifyContent: "flex-end" } : { left: h.x }) }}
        >
          <span className="grid-hint-dot" aria-hidden="true" />
          {[h.text, h.touch].map((txt, i) => (
            <span key={i} className={`grid-hint-text ${i ? "grid-hint-touch" : "grid-hint-mouse"}`}>
              {txt}
              {h.arrow && <span aria-hidden="true" className="grid-hint-arrow">{h.arrow === "R" ? "\u00a0→" : "\u00a0↓"}</span>}
            </span>
          ))}
        </motion.div>
      )}
    </>
  );
}

export default function NativeSlide({ slideKey }: { slideKey: string }) {
  const def = slideDefs[slideKey];
  const reduce = useReducedMotion();
  // Enumeraciones: cada grupo (columna, fila, celda) entra completo antes del siguiente.
  const delays = useMemo(() => {
    if (!def) return [] as number[];
    const isFolio = (e: El) => (e.k === "t" || e.k === "i") && !!e.folio;
    const slots = def.els.map((e) => (def.seq && !isFolio(e) ? def.seq(e) : null));
    const minY = new Map<number, number>();
    def.els.forEach((e, i) => {
      const sl = slots[i];
      if (sl !== null) minY.set(sl, Math.min(minY.get(sl) ?? Infinity, e.y));
    });
    return def.els.map((e, i) => {
      const sl = slots[i];
      if (sl === null) return delayOf(e) * PACE;
      return (0.9 + sl * 0.4 + ((e.y - (minY.get(sl) ?? e.y)) / 1080) * 0.5) * PACE;
    });
  }, [def]);
  const [post, setPost] = useState<{ k: number; rect: { x: number; y: number; w: number; h: number } | null } | null>(null);
  const grid = postGrids[slideKey];
  // El CTA "Ver posts" vive en la barra del deck (botón o tecla V).
  useEffect(() => {
    if (!grid) return;
    const open = () => {
      const el = document.querySelector<HTMLElement>(`[data-slide="${slideKey}"] .post-hit`);
      const r = el?.getBoundingClientRect();
      setPost({ k: 0, rect: r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null });
    };
    window.addEventListener("deck:open-posts", open);
    return () => window.removeEventListener("deck:open-posts", open);
  }, [grid, slideKey]);
  // Link directo a un post (#7/3): Deck deja el pedido en window y el slide correspondiente lo abre al montar.
  useEffect(() => {
    const dp = (window as unknown as { __deepPost?: { key: string; k: number } }).__deepPost;
    if (dp && dp.key === slideKey && grid && dp.k >= 0 && dp.k < grid.order.length) {
      (window as unknown as { __deepPost?: unknown }).__deepPost = undefined;
      setPost({ k: dp.k, rect: null });
    }
  }, [slideKey, grid]);
  const deckNo = slides.findIndex((s) => s.key === slideKey) + 1;
  const setHash = (k: number | null) =>
    window.history.replaceState(null, "", k === null ? `#${deckNo}` : `#${deckNo}/${k + 1}`);
  if (!def) return null;
  const hasVideo = slideKey === "08-grilla-completa";
  const rectOf = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  };
  const fadeIn = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: EASE, delay: reduce ? 0 : delay },
  });
  return (
    <div style={{ position: "absolute", inset: 0, background: def.bg, overflow: "hidden" }}>
      {def.els.map((e, i) => (
        <Element key={i} e={e} i={i} slideKey={slideKey} d={delays[i]} still={!!reduce} />
      ))}
      {grid && (
        <GridHotspots
          grid={grid}
          reduce={!!reduce}
          onOpen={(k, el) => setPost({ k, rect: rectOf(el) })}
        />
      )}
      {hasVideo && (
        <motion.div
          {...fadeIn(0.5)}
          style={{ position: "absolute", left: VIDEO_BOX.x, top: VIDEO_BOX.y, width: VIDEO_BOX.w, height: VIDEO_BOX.h }}
        >
          <LaunchVideo />
        </motion.div>
      )}
      <AnimatePresence>
        {grid && post !== null && <PostViewer order={grid.order} start={post.k} origin={post.rect} onClose={() => { setPost(null); setHash(null); }} onChange={setHash} />}
      </AnimatePresence>
    </div>
  );
}
