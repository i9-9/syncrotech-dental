"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import SlideImage from "@/components/SlideImage";
import type { PostSlide } from "@/lib/slides";

const EASE = [0.22, 1, 0.36, 1] as const;

const piece: Variants = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.95, ease: EASE },
  },
};

const meta: Variants = {
  hidden: { opacity: 0, x: -8 },
  show: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: EASE, delay: 0.3 + i * 0.07 },
  }),
};

/**
 * Pieza individual. Entrada: fade + desplazamiento corto + blur que se disuelve.
 * Reposo: inclinación mínima (≤ 1.4°) que sigue al puntero, solo en desktop.
 */
export default function Post({ slide }: { slide: PostSlide }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 90, damping: 22, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 90, damping: 22, mass: 0.6 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-1.4, 1.4]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [1.4, -1.4]);
  const sheenX = useTransform(sx, [-0.5, 0.5], ["20%", "80%"]);
  const sheenY = useTransform(sy, [-0.5, 0.5], ["20%", "80%"]);
  const sheen = useTransform([sheenX, sheenY], ([x, y]) =>
    `radial-gradient(60% 60% at ${x} ${y}, rgba(255,255,255,0.07), transparent 70%)`
  );

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <motion.div
      className="relative flex h-full w-full items-center justify-center"
      initial="hidden"
      animate="show"
    >
      {/* Meta lateral (solo pantallas anchas) */}
      <div className="pointer-events-none absolute left-8 top-1/2 hidden w-56 -translate-y-1/2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-mist/55 xl:block">
        <motion.p variants={meta} custom={0} className="normal-case tracking-normal text-mist/90">
          {slide.title}
        </motion.p>
        <motion.p variants={meta} custom={1} className="mt-3">
          Post · 1080 × 1350
        </motion.p>
      </div>

      <div style={{ perspective: 1400 }}>
        <motion.div
          ref={ref}
          variants={piece}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative overflow-hidden shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/10"
        >
          <SlideImage
            slideKey={slide.key}
            alt={slide.title}
            priority
            className="h-[min(84dvh,112vw)]"
          />
          {!reduce && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 mix-blend-soft-light"
              style={{ background: sheen }}
            />
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
