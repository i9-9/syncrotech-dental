"use client";

import { motion, type Variants } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

// Cada línea sube desde una máscara: movimiento corto, sin rebote.
const line: Variants = {
  hidden: { y: "105%" },
  show: (i: number) => ({
    y: "0%",
    transition: { duration: 1.1, ease: EASE, delay: 0.25 + i * 0.12 },
  }),
};

function Line({ children, i, className = "" }: { children: string; i: number; className?: string }) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span className="block" variants={line} custom={i} initial="hidden" animate="show">
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Portada (Frame 446): fondo #101010, tres textos en la franja superior
 * (2026 · SYNCROTECH DENTAL RRSS · BUENOS AIRES), Helvetica Neue −3%.
 * Posiciones tomadas del Figma sobre un lienzo de 1920×1080.
 */
export default function Cover() {
  return (
    <div className="relative h-full w-full bg-ink text-mist">
      <div className="absolute inset-x-0 top-[4.3%] text-[clamp(13px,1.55vw,30px)] leading-none tracking-[-0.03em]">
        <div className="absolute left-[2.6%]">
          <Line i={0}>2026</Line>
        </div>
        <div className="absolute left-[39.7%]">
          <Line i={1}>SYNCROTECH DENTAL RRSS</Line>
        </div>
        <div className="absolute left-[86.6%]">
          <Line i={2}>BUENOS AIRES</Line>
        </div>
      </div>

      {/* Línea fina que se dibuja al entrar */}
      <motion.div
        className="absolute inset-x-[2.6%] top-[11%] h-px origin-left bg-mist/20"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.4, ease: EASE, delay: 0.5 }}
      />

      <motion.div
        className="absolute bottom-[4.3%] left-[2.6%] font-mono text-[10px] uppercase tracking-[0.2em] text-mist/45"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
      >
        Usá ← → para navegar · G para ver todo
      </motion.div>
    </div>
  );
}
