"use client";

import { motion } from "framer-motion";
import SlideImage from "@/components/SlideImage";
import type { Slide } from "@/lib/slides";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Un slide a pantalla completa: se ajusta al lienzo 16:9 sin recortar ni
 * deformar y entra con un fundido corto, un desenfoque leve y una escala mínima.
 */
export default function Stage({ slide, first }: { slide: Slide; first: boolean }) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <motion.div
        className="relative aspect-video w-[min(100vw,calc(100dvh*16/9))]"
        initial={{ opacity: 0, scale: 1.012, filter: "blur(6px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: first ? 1.1 : 0.8, ease: EASE }}
      >
        <SlideImage slideKey={slide.key} alt={slide.title} priority className="h-full w-full" />
      </motion.div>
    </div>
  );
}
