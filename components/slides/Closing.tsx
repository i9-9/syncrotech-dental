"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Cierre (Frame 447 · 1920 × 1080).
 *
 * Se dibuja en SVG con el mismo sistema de coordenadas que Figma, así la
 * línea de base y los márgenes no dependen de las métricas de la tipografía:
 *  - grilla: 12 columnas · 12 filas · gutter 20 · margen 50
 *  - "WOHL": Helvetica Neue LT Pro 55 Roman, 636.25 px, tracking −3 %,
 *    apoyada en la base de la grilla (y = 1080 − 50 = 1030, baseline 1029)
 *    y de margen a margen (x = 50 → 1870).
 */
const W = 1920;
const H = 1080;
const FONT_SIZE = 636.2537841796875;
const TEXT_X = 45.31298828125; // caja de texto en Figma (el glifo W arranca en ~50)
const BASELINE = 1029;
const TARGET_WIDTH = 1830.3740234375; // ancho de la caja de texto en Figma

export default function Closing() {
  const textRef = useRef<SVGTextElement>(null);
  const [fit, setFit] = useState(1);

  // Con la tipografía real el ancho coincide con Figma y no se toca nada.
  // Si el equipo cae a una fuente de reemplazo (otro ancho), se ajusta en X
  // para que "WOHL" siga yendo de margen a margen.
  useEffect(() => {
    let alive = true;
    const measure = () => {
      const el = textRef.current;
      if (!el || !alive) return;
      const w = el.getBBox().width;
      if (!w) return;
      const k = TARGET_WIDTH / w;
      setFit(Math.abs(k - 1) > 0.012 ? k : 1);
    };
    measure();
    document.fonts?.ready.then(measure);
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="relative h-full w-full bg-paper text-black">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="WOHL"
      >
        <defs>
          <clipPath id="closing-mask">
            <rect x="0" y="520" width={W} height={H - 520} />
          </clipPath>
        </defs>
        <g clipPath="url(#closing-mask)">
          <motion.g
            initial={{ y: 560 }}
            animate={{ y: 0 }}
            transition={{ duration: 1.3, ease: EASE, delay: 0.15 }}
          >
            <text
              ref={textRef}
              transform={fit !== 1 ? `translate(${TEXT_X} 0) scale(${fit} 1) translate(${-TEXT_X} 0)` : undefined}
              x={TEXT_X}
              y={BASELINE}
              fill="#000"
              fontSize={FONT_SIZE}
              style={{
                fontFamily: "var(--font-wohl)",
                letterSpacing: "-0.03em",
                fontKerning: "normal",
              }}
            >
              WOHL
            </text>
          </motion.g>
        </g>
      </svg>
    </div>
  );
}
