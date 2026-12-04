# Syncrotech Dental · Presentación RRSS

Deck web de la presentación **PRESENTACION RRSS** (Figma · archivo SYNCROTECH), 14 slides a 1920 × 1080.
Producción: https://syncrotech-dental.vercel.app/

## Cómo está hecho

- **Texto, líneas, cuadros de color, folios y logotipos simples** → HTML/SVG nativo con la tipografía real
  (Lunchtype22 Regular/Medium, Founders Grotesk en portada y cierre). Las medidas, tamaños, interlineados y
  letter-spacing salen del Figma (`lib/deck.ts`).
- **Piezas gráficas** (posts, fotos, mockup del iPhone, tiles de la grilla) → recortes de los PNG exportados
  (`public/slides/crops`, generados con `python3 scripts/make-crops.py`).
- **Vectores**: `public/svg/` (isotipos S y S+D, exportados del Figma).
- El slide se compone en un lienzo de 1920 × 1080 y se escala para entrar en pantalla (16:9, sin recortar).
- `lib/dy.json`: ajuste vertical de 1 px por texto que iguala el asentamiento de Figma con el del navegador.

## Navegación

← → / espacio / rueda / swipe · `G` vista general · `F` pantalla completa · `#N` link a un slide.

## Animación

Entradas sutiles: títulos con máscara de abajo hacia arriba, líneas que se dibujan, textos con fundido y
desplazamiento mínimo, piezas reveladas con un zoom leve. Se escalonan de arriba hacia abajo. Respeta
`prefers-reduced-motion`.

## Desarrollo

```bash
npm install
npm run dev
```

Los PNG de `public/slides/*.png` (1920 × 1080) se usan para la vista general y como referencia de verificación.
