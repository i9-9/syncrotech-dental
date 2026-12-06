"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { POSTS, VERTICALS } from "@/lib/posts";

const hi = (id: string) => `/posts/hi/${id}.jpg`;
const lo = (id: string) => `/posts/${id}.jpg`;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const HUD = 200; // alto reservado debajo del post: miniaturas + pie + atajos

function PostImage({ id, iso, title, thumb }: { id: string; iso?: boolean; title: string; thumb?: boolean }) {
  const [fallback, setFallback] = useState(false);
  if (iso)
    return (
      <div className="flex h-full w-full items-center justify-center bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/svg/isotipo-sd.svg" alt={title} style={{ width: "35%" }} draggable={false} />
      </div>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={thumb || fallback ? lo(id) : hi(id)}
      onError={() => setFallback(true)}
      alt={thumb ? "" : title}
      draggable={false}
      className="h-full w-full select-none object-cover"
    />
  );
}

/** Post dentro de un feed de Instagram, a tamaño de teléfono (390 px de ancho). */
function PhoneCard({ id, iso, title, avail }: { id: string; iso?: boolean; title: string; avail: number }) {
  const W = 390;
  const H = 52 + W * 1.25 + 46 + 66;
  const s = Math.min(1, avail / H);
  return (
    <div style={{ width: W * s, height: H * s }}>
      <div
        className="overflow-hidden rounded-[22px] bg-white text-[#262626]"
        style={{ width: W, height: H, transform: `scale(${s})`, transformOrigin: "0 0", boxShadow: "0 0 0 1px rgba(255,255,255,0.12)" }}
      >
        <div className="flex h-[52px] items-center gap-3 px-3">
          <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#eee]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/svg/isotipo-sd.svg" alt="" className="w-[60%]" draggable={false} />
          </div>
          <span className="text-[15px] font-semibold" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>syncrotechdental</span>
          <span className="ml-auto text-xl leading-none">···</span>
        </div>
        <div style={{ width: W, height: W * 1.25 }}>
          <PostImage id={id} iso={iso} title={title} />
        </div>
        <div className="flex h-[46px] items-center gap-4 px-3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 21s-7.5-4.6-9.3-9.1C1.4 8.4 3.4 5 6.8 5c2 0 3.8 1.2 5.2 3.1C13.4 6.2 15.200 5 17.200 5c3.400 0 5.400 3.400 4.100 6.900C19.500 16.400 12 21 12 21z" /></svg>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 12a9 9 0 1 1-3.400-7L21 3l-1 4.600A9 9 0 0 1 21 12z" /></svg>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 3L9.200 10.800M22 3l-7 18-5.800-10.200L22 3zM9.200 10.800L2 8.500 22 3" /></svg>
          <svg className="ml-auto" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3h12v18l-6-5-6 5z" /></svg>
        </div>
        <p className="px-3 text-[14px] leading-[1.35]" style={{ fontFamily: "Helvetica, Arial, sans-serif" }}>
          <b>syncrotechdental</b> {title}
        </p>
      </div>
    </div>
  );
}

const btn = "h-7 cursor-pointer rounded-full bg-white/10 px-3 text-[13px] opacity-90 transition-colors hover:bg-white/20";

/** Visor de posts a pantalla completa, en proporción 4:5 (1080 × 1350). */
export default function PostViewer({
  order,
  start,
  origin,
  onClose,
  onChange,
}: {
  order: string[];
  start: number;
  origin: { x: number; y: number; w: number; h: number } | null;
  onClose: () => void;
  onChange?: (i: number) => void;
}) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(start);
  const [dir, setDir] = useState(1);
  const [phone, setPhone] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [zo, setZo] = useState({ x: 50, y: 50 });
  const [avail, setAvail] = useState(700);
  const [side, setSide] = useState(true);
  useEffect(() => onChange?.(i), [i, onChange]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const n = order.length;

  const go = useCallback(
    (d: number) => {
      setDir(d);
      setZoom(false);
      setI((v) => (v + d + n) % n);
    },
    [n],
  );
  const jump = (k: number) => {
    setDir(k > i ? 1 : -1);
    setZoom(false);
    setI(k);
  };

  useEffect(() => {
    document.body.dataset.videoOpen = "1";
    closeBtn.current?.focus();
    return () => {
      delete document.body.dataset.videoOpen;
    };
  }, []);

  useEffect(() => {
    const fit = () => {
      const sd = window.innerWidth >= 900;
      setSide(sd);
      setAvail(window.innerHeight - HUD - (sd ? 0 : 56));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // El post se expande desde su miniatura en la grilla.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || !origin || reduce) return;
    const r = el.getBoundingClientRect();
    const sx = origin.w / r.width;
    const sy = origin.h / r.height;
    el.animate(
      [
        { transform: `translate(${origin.x - r.left}px, ${origin.y - r.top}px) scale(${sx}, ${sy})` },
        { transform: "none" },
      ],
      { duration: 460, easing: EASE },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === "Escape") onClose();
      else if (k === "ArrowRight") go(1);
      else if (k === "ArrowLeft") go(-1);
      else if (k === "Home") jump(0);
      else if (k === "End") jump(n - 1);
      else if (k === "p" || k === "P") {
        setPhone((v) => !v);
        setZoom(false);
      } else if (k === "z" || k === "Z") setZoom((v) => !v && !phone);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go, onClose, n, phone]);

  // Precarga de los vecinos
  useEffect(() => {
    [1, -1].forEach((d) => {
      const p = POSTS[order[(i + d + n) % n]];
      if (p && !p.iso) {
        const im = new Image();
        im.src = hi(p.id);
        im.onerror = () => {
          im.onerror = null;
          im.src = lo(p.id);
        };
      }
    });
  }, [i, n, order]);

  const post = POSTS[order[i]];
  const vert = post.v ? VERTICALS[post.v] : null;
  // Con flechas laterales, el post cede 2 × 96px de ancho para que nada lo tape.
  const gutter = side ? 160 : 32;
  const boxSize = { height: `min(${avail}px, calc((100vw - ${gutter}px) * 5 / 4))`, aspectRatio: "4 / 5" };
  const arrow =
    "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/25";
  const footW = `min(max(${phone ? 390 : avail * 0.8}px, 640px), calc(100vw - 32px))`;

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Posts de la grilla"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3.5 pt-4"
      style={{ background: "rgba(16,16,16,0.94)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div ref={box} className="relative flex items-center justify-center" style={phone ? { height: avail } : boxSize}>
        {phone ? (
          <PhoneCard id={post.id} iso={post.iso} title={post.title} avail={avail} />
        ) : (
          <div
            className="relative h-full w-full overflow-hidden bg-white"
            style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.12)", cursor: zoom ? "zoom-out" : "zoom-in" }}
            onClick={() => setZoom((v) => !v)}
            onMouseMove={(e) => {
              if (!zoom) return;
              const r = e.currentTarget.getBoundingClientRect();
              setZo({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
          >
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div
                key={post.id}
                custom={dir}
                className="absolute inset-0"
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: 28 * d }),
                  center: { opacity: 1, x: 0 },
                  exit: (d: number) => ({ opacity: 0, x: -28 * d }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <div
                  className="h-full w-full"
                  style={{ transform: zoom ? "scale(2.2)" : "none", transformOrigin: `${zo.x}% ${zo.y}%`, transition: "transform .3s cubic-bezier(.22,1,.36,1)" }}
                >
                  <PostImage id={post.id} iso={post.iso} title={post.title} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
        <button type="button" aria-label="Post anterior" className={`${arrow} -left-[64px] ${side ? "" : "hidden"}`} onClick={() => go(-1)}>
          <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 1L2 8l6 7" /></svg>
        </button>
        <button type="button" aria-label="Post siguiente" className={`${arrow} -right-[64px] ${side ? "" : "hidden"}`} onClick={() => go(1)}>
          <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 1l6 7-6 7" /></svg>
        </button>
      </div>

      {/* Pantallas angostas: las flechas van debajo, nunca sobre el post */}
      {!side && (
        <div className="flex items-center gap-6">
          <button type="button" aria-label="Post anterior" onClick={() => go(-1)} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white">
            <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 1L2 8l6 7" /></svg>
          </button>
          <button type="button" aria-label="Post siguiente" onClick={() => go(1)} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white">
            <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 1l6 7-6 7" /></svg>
          </button>
        </div>
      )}

      {/* Miniaturas */}
      <motion.div
        className="flex items-center justify-center gap-1.5"
        style={{ width: footW }}
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        {order.map((id, k) => {
          const p = POSTS[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => jump(k)}
              aria-label={`Ir al post ${k + 1}: ${p.title}`}
              aria-current={k === i}
              className="relative aspect-[4/5] min-w-0 flex-1 cursor-pointer overflow-hidden bg-white transition-opacity"
              style={{ maxWidth: 44, opacity: k === i ? 1 : 0.45, boxShadow: k === i ? "0 0 0 2px #ff7a43" : "none" }}
            >
              <PostImage id={p.id} iso={p.iso} title={p.title} thumb />
            </button>
          );
        })}
      </motion.div>

      {/* Pie: contador, vertical, título y modos */}
      <div className="flex items-center gap-4 text-[13px] text-white" style={{ width: footW }}>
        <span className="tabular-nums opacity-70">
          {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          {vert && (
          <span
            className="flex h-[20px] shrink-0 items-center gap-1.5 rounded-full px-2 text-[12px] text-[#474747]"
            style={{ background: vert.color }}
            title={`Vertical ${vert.n} · ${vert.name}`}
          >
            <span className="tb">{vert.n}</span>
            <span className="max-[700px]:hidden"><span className="tb">{vert.name}</span></span>
          </span>
          )}
          <span className="truncate opacity-90" style={{ fontSize: 14 }}>
            {post.title}
          </span>
        </span>
        <button type="button" onClick={() => { setPhone((v) => !v); setZoom(false); }} aria-pressed={phone} className={`${btn} ${phone ? "!bg-white !text-[#474747]" : ""}`}>
          <span className="tb">Teléfono</span>
        </button>
        {!phone && (
          <button type="button" onClick={() => setZoom((v) => !v)} aria-pressed={zoom} className={`${btn} ${zoom ? "!bg-white !text-[#474747]" : ""}`}>
            <span className="tb">Zoom</span>
          </button>
        )}
        <button ref={closeBtn} type="button" onClick={onClose} className={btn}>
          <span className="tb">Cerrar</span>
        </button>
      </div>
      <p className="text-[12px] text-white/45 max-[700px]:hidden">← → Navegar · P Teléfono · Z Zoom · Esc Cerrar</p>
    </motion.div>,
    document.body,
  );
}
