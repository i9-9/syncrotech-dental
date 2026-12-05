"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { POSTS } from "@/lib/posts";

const mono = "font-mono text-[10px] uppercase tracking-[0.2em]";
const hi = (id: string) => `/posts/hi/${id}.jpg`;
const lo = (id: string) => `/posts/${id}.jpg`;

function PostImage({ id, iso, title }: { id: string; iso?: boolean; title: string }) {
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
      src={fallback ? lo(id) : hi(id)}
      onError={() => setFallback(true)}
      alt={title}
      draggable={false}
      className="h-full w-full select-none object-cover"
    />
  );
}

/** Visor a pantalla completa de los posts, en proporción 4:5 (1080 × 1350). */
export default function PostViewer({ order, start, onClose }: { order: string[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [dir, setDir] = useState(1);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);
  const n = order.length;

  const go = useCallback(
    (d: number) => {
      setDir(d);
      setI((v) => (v + d + n) % n);
    },
    [n],
  );

  useEffect(() => {
    document.body.dataset.videoOpen = "1";
    closeBtn.current?.focus();
    return () => {
      delete document.body.dataset.videoOpen;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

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
  const boxSize = { height: "min(calc(100dvh - 150px), calc((100vw - 32px) * 5 / 4))", aspectRatio: "4 / 5" };
  const arrow =
    "absolute top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/25";

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Posts de la grilla"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5"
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
      <div className="relative" style={boxSize}>
        <div className="relative h-full w-full overflow-hidden bg-white" style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.12)" }}>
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
              <PostImage id={post.id} iso={post.iso} title={post.title} />
            </motion.div>
          </AnimatePresence>
        </div>
        <button type="button" aria-label="Post anterior" className={`${arrow} -left-16 max-[900px]:left-2`} onClick={() => go(-1)}>
          <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 1L2 8l6 7" /></svg>
        </button>
        <button type="button" aria-label="Post siguiente" className={`${arrow} -right-16 max-[900px]:right-2`} onClick={() => go(1)}>
          <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 1l6 7-6 7" /></svg>
        </button>
      </div>

      <div className={`flex items-center justify-between gap-5 text-white ${mono}`} style={{ width: "min(calc((100dvh - 150px) * 0.8), calc(100vw - 32px))" }}>
        <span className="tabular-nums opacity-70">
          {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <span className="min-w-0 flex-1 truncate normal-case tracking-normal opacity-90" style={{ fontSize: 14, letterSpacing: 0 }}>
          {post.title}
        </span>
        <button ref={closeBtn} type="button" onClick={onClose} className="cursor-pointer opacity-80 transition-opacity hover:opacity-100">
          Cerrar
        </button>
      </div>
    </motion.div>,
    document.body,
  );
}
