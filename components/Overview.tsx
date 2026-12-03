"use client";

import { motion } from "framer-motion";
import SlideImage from "@/components/SlideImage";
import { pad, slides } from "@/lib/slides";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Vista general (tecla G): grilla de todas las diapositivas. */
export default function Overview({
  current,
  onPick,
  onClose,
}: {
  current: number;
  onPick: (i: number) => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-40 overflow-y-auto bg-ink/95 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      role="dialog"
      aria-modal="true"
      aria-label="Vista general"
    >
      <div className="mx-auto max-w-[1500px] px-6 pb-16 pt-20 sm:px-10">
        <div className="mb-8 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-mist/60">
          <span>Vista general · {slides.length} diapositivas</span>
          <button type="button" onClick={onClose} className="transition-colors hover:text-mist">
            Cerrar · Esc
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {slides.map((s, i) => (
            <motion.button
              key={s.key}
              type="button"
              onClick={() => onPick(i)}
              className="group text-left"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: Math.min(i * 0.025, 0.4) }}
            >
              <div
                className={`relative aspect-video overflow-hidden ring-1 transition-all duration-500 ease-soft group-hover:-translate-y-1 ${
                  i === current ? "ring-mist" : "ring-white/10 group-hover:ring-white/40"
                }`}
              >
                <SlideImage slideKey={s.key} alt={s.title} className="h-full w-full" />
              </div>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mist/50">
                {pad(s.num)}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-mist/80">{s.title}</p>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
