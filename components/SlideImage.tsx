"use client";

import { useState } from "react";
import { imageSrc } from "@/lib/slides";

type Props = {
  slideKey: string;
  alt: string;
  className?: string;
  priority?: boolean;
};

/**
 * Pieza gráfica 4:5. Si el PNG todavía no está en /public/slides, muestra un
 * marcador discreto con el nombre de archivo esperado (así el deck funciona
 * antes de exportar todo desde Figma).
 */
export default function SlideImage({ slideKey, alt, className = "", priority }: Props) {
  const [missing, setMissing] = useState(false);

  if (missing) {
    return (
      <div
        className={`flex aspect-[4/5] flex-col items-center justify-center gap-2 border border-dashed border-mist/25 bg-mist/[0.03] p-6 text-center ${className}`}
        role="img"
        aria-label={`${alt} (imagen pendiente)`}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-mist/50">
          Pendiente de exportar
        </span>
        <span className="font-mono text-xs text-mist/80">public/slides/{slideKey}.png</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageSrc(slideKey)}
      alt={alt}
      draggable={false}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setMissing(true)}
      className={`aspect-[4/5] select-none object-cover ${className}`}
    />
  );
}
