"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import NativeSlide from "@/components/NativeSlide";
import type { Slide } from "@/lib/slides";

const W = 1920;
const H = 1080;

/**
 * Un slide a pantalla completa. El slide se compone en su lienzo de
 * 1920 × 1080 (el mismo del Figma) y se escala para entrar en la pantalla sin
 * recortar ni deformar. Espera a que carguen las tipografías antes de animar.
 */
export default function Stage({ slide }: { slide: Slide; first?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let alive = true;
    const loads = ['400 20px "Lunchtype22"', '500 20px "Lunchtype22"', '400 20px "Founders Grotesk"'].map((f) =>
      document.fonts.load(f).catch(() => []),
    );
    const timeout = new Promise((r) => setTimeout(r, 2500));
    Promise.race([Promise.all(loads), timeout]).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div ref={box} className="relative aspect-video w-[min(100vw,calc((100dvh-var(--hud-h))*16/9))] overflow-hidden" data-slide={slide.key}>
        {ready && scale > 0 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <NativeSlide slideKey={slide.key} />
          </div>
        )}
      </div>
    </div>
  );
}
