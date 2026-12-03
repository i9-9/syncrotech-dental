"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Portada (Frame 446 · 1920 × 1080), idéntica al Figma.
 *
 * Mismo sistema de coordenadas que el archivo (SVG con viewBox 1920×1080):
 *  - fondo #101010, textos #E5E5E5
 *  - Helvetica Neue LT Pro 55 Roman, 29.76 px, tracking −3 %
 *  - grilla: 12 columnas · 12 filas · gutter 20 · margen 50
 *  - franja superior: "2026" a la izquierda (x = 50), "SYNCROTECH DENTAL RRSS"
 *    centrado (x = 960) y "BUENOS AIRES" a la derecha (x = 1870), todos con
 *    la línea de base en y = 71.
 * No lleva ningún otro elemento: la portada del diseño son esos tres textos.
 */
const W = 1920;
const H = 1080;
const SIZE = 29.761903762817383;
const BASELINE = 71;

const ITEMS = [
  { text: "2026", x: 50, anchor: "start" },
  { text: "SYNCROTECH DENTAL RRSS", x: 960, anchor: "middle" },
  { text: "BUENOS AIRES", x: 1870, anchor: "end" },
] as const;

export default function Cover() {
  return (
    <div className="relative h-full w-full bg-ink">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="2026 · Syncrotech Dental RRSS · Buenos Aires"
      >
        <defs>
          <clipPath id="cover-mask">
            <rect x="0" y="36" width={W} height="44" />
          </clipPath>
        </defs>
        <g clipPath="url(#cover-mask)">
          {ITEMS.map((it, i) => (
            <motion.g
              key={it.text}
              initial={{ y: 40 }}
              animate={{ y: 0 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.25 + i * 0.12 }}
            >
              <text
                x={it.x}
                y={BASELINE}
                textAnchor={it.anchor}
                fill="#E5E5E5"
                fontSize={SIZE}
                style={{
                  fontFamily: "var(--font-wohl)",
                  letterSpacing: "-0.03em",
                  fontKerning: "normal",
                }}
              >
                {it.text}
              </text>
            </motion.g>
          ))}
        </g>
      </svg>
    </div>
  );
}
