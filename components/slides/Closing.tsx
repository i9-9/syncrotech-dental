"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Cierre (Frame 447): fondo blanco, "WOHL" en negro a todo el ancho,
 * Helvetica Neue −3%, apoyado en la mitad inferior del lienzo.
 */
export default function Closing() {
  return (
    <div className="relative h-full w-full bg-paper text-black">
      <div className="absolute inset-x-[2.3%] top-[47.5%] overflow-hidden">
        <motion.h2
          className="block whitespace-nowrap font-sans font-normal leading-[0.8] tracking-[-0.03em] text-[min(33.1vw,58.9vh)]"
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 1.3, ease: EASE, delay: 0.15 }}
        >
          WOHL
        </motion.h2>
      </div>
    </div>
  );
}
