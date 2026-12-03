# Syncrotech Dental · RRSS — presentación web

Deck a pantalla completa con las piezas de redes sociales (archivo Figma **SYNCROTECH**, página **RRSS 2**). Next.js 14 (App Router) · Tailwind 3 · Framer Motion.

## Correr

```bash
npm install
npm run dev
```

## Cargar las piezas desde Figma

1. En Figma (archivo SYNCROTECH), abrí la página **"Export · Presentación"** y seleccioná los 14 frames (Cmd+A).
2. Panel derecho → **Export** → PNG, **1x** → *Export N layers*.
3. Copiá los PNG a `public/slides/` (se llaman `01-portada.png`, `02-idea.png`, …).
4. Corré `npm run slides`: renombra cada archivo al nombre que espera el deck e informa cuáles faltan.

Los slides son los frames de la página "PRESENTACION RRSS" (1920 × 1080; el 06 queda fuera, como en el Figma). Mientras falte un PNG, el deck muestra un marcador con el nombre del archivo esperado.

> `POST0` está vacío en Figma: cuando tenga contenido, exportalo igual que el resto.

## Controles

| Acción | Tecla / gesto |
| --- | --- |
| Siguiente / anterior | `→` `←` · `↓` `↑` · `Espacio` · rueda · swipe |
| Dentro del carrusel | `→` `←` recorren las 6 piezas antes de pasar a la siguiente diapositiva |
| Vista general | `G` (cerrar con `Esc`) |
| Pantalla completa | `F` |
| Inicio / fin | `Home` / `End` |

Cada diapositiva tiene link directo: `/#5` abre la quinta.

## Estructura

- `lib/slides.ts` — orden y contenido del deck (única fuente de verdad). Para reordenar, mover un bloque.
- `components/Deck.tsx` — navegación, transiciones entre diapositivas, HUD.
- `components/Stage.tsx` — slide a pantalla completa 16:9 con su entrada animada.
- `components/Overview.tsx` — vista general.
- `scripts/normalize-slides.mjs` — renombrado de los PNG exportados.

## Movimiento

Una sola curva (`cubic-bezier(0.22, 1, 0.36, 1)`, sin rebote) y movimientos cortos: entrada con fade + 18 px + blur que se disuelve, líneas de texto que suben desde una máscara, inclinación máxima de 1,4° que sigue al puntero (solo mouse). Respeta `prefers-reduced-motion`.

## Deploy en Vercel

1. Subí el repo a GitHub.
2. En Vercel: **Add New → Project →** importá el repo. Framework: Next.js (se detecta solo). No hace falta configurar nada más.
3. Los PNG de `public/slides/` tienen que estar commiteados.

La página incluye `noindex`; sacalo de `app/layout.tsx` (`robots`) si la presentación debe ser pública en buscadores.
