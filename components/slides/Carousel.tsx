"use client";

import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import SlideImage from "@/components/SlideImage";
import type { CarouselSlide } from "@/lib/slides";

const EASE = [0.22, 1, 0.36, 1] as const;
const STEP = 106; // % del ancho de la pieza: 100 de pieza + 6 de aire

/**
 * Carrusel de Instagram navegable. Las piezas vecinas asoman atenuadas, como en
 * la app. El índice vive en <Deck/> para que ← → recorran el carrusel antes de
 * pasar a la siguiente diapositiva.
 */
export default function Carousel({
  slide,
  index,
  onIndex,
}: {
  slide: CarouselSlide;
  index: number;
  onIndex: (i: number) => void;
}) {
  const reduce = useReducedMotion();
  const last = slide.frames.length - 1;

  const onPanEnd = (_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) < 60 && Math.abs(info.velocity.x) < 400) return;
    if (info.offset.x < 0 && index < last) onIndex(index + 1);
    if (info.offset.x > 0 && index > 0) onIndex(index - 1);
  };

  return (
    <motion.div
      className="relative flex h-full w-full items-center justify-center"
      initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.95, ease: EASE }}
    >
      <div className="pointer-events-none absolute left-8 top-1/2 hidden w-56 -translate-y-1/2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-mist/55 xl:block">
        <p className="normal-case tracking-normal text-mist/90">{slide.title}</p>
        <p className="mt-3">
          Carrusel · {index + 1} / {slide.frames.length}
        </p>
      </div>

      <div className="relative" style={{ height: "min(78dvh, 104vw)", aspectRatio: "4 / 5" }}>
        <motion.div className="absolute inset-0 touch-pan-y" onPanEnd={onPanEnd}>
          {slide.frames.map((f, i) => {
            const d = i - index;
            const near = Math.abs(d) <= 1;
            return (
              <motion.button
                key={f.key}
                type="button"
                aria-label={`Ir a la pieza ${i + 1}`}
                tabIndex={d === 0 ? -1 : 0}
                onClick={() => onIndex(i)}
                className="absolute inset-0 cursor-pointer overflow-hidden ring-1 ring-white/10 focus-visible:ring-mist/60"
                initial={false}
                animate={{
                  x: `${d * STEP}%`,
                  opacity: d === 0 ? 1 : near ? 0.35 : 0,
                  scale: d === 0 ? 1 : 0.94,
                }}
                transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE }}
                style={{ pointerEvents: near ? "auto" : "none" }}
              >
                <SlideImage slideKey={f.key} alt={`${slide.title} — ${i + 1}`} className="h-full w-full" />
              </motion.button>
            );
          })}
        </motion.div>

        {/* Indicador de puntos */}
        <div className="absolute -bottom-7 left-1/2 flex -translate-x-1/2 gap-1.5" aria-hidden>
          {slide.frames.map((f, i) => (
            <span
              key={f.key}
              className={`h-1 rounded-full transition-all duration-500 ease-soft ${
                i === index ? "w-5 bg-mist" : "w-1 bg-mist/30"
              }`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
