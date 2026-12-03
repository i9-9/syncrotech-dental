/**
 * Orden y contenido del deck. Es la única fuente de verdad.
 *
 * Cada pieza gráfica apunta a /public/slides/<key>.png (formato 1080×1350).
 * `layer` es el nombre exacto de la capa en Figma (archivo SYNCROTECH, página
 * "RRSS 2"): lo usa `npm run slides` para renombrar los PNG exportados.
 */

export type PostSlide = {
  kind: "post";
  key: string;
  title: string;
  layer: string;
  figmaId: string;
};

export type CarouselSlide = {
  kind: "carousel";
  key: string;
  title: string;
  frames: { key: string; layer: string; figmaId: string }[];
};

export type CoverSlide = { kind: "cover"; key: string; title: string };
export type ClosingSlide = { kind: "closing"; key: string; title: string };

export type Slide = CoverSlide | PostSlide | CarouselSlide | ClosingSlide;

export const slides: Slide[] = [
  { kind: "cover", key: "cover", title: "Syncrotech Dental · RRSS" },

  {
    kind: "post",
    key: "post-00",
    title: "Post 00",
    layer: "POST0",
    figmaId: "1381:9435",
  },
  {
    kind: "post",
    key: "post-01",
    title: "Un producto en detalle",
    layer: "Post · 10 · Un producto en detalle (ref2)",
    figmaId: "1288:5512",
  },
  {
    kind: "post",
    key: "post-02",
    title: "Una novedad para el profesional local",
    layer: "09 · Una novedad para el profesional local test · B blueprint",
    figmaId: "1288:5513",
  },
  {
    kind: "post",
    key: "post-03",
    title: "BIC · diagrama",
    layer: "Post · BIC diagrama",
    figmaId: "1288:5514",
  },
  {
    kind: "post",
    key: "post-04",
    title: "xenobone™ · diagrama",
    layer: "Post · xenobone™ diagrama",
    figmaId: "1288:5515",
  },
  {
    kind: "post",
    key: "post-05",
    title: "Cerca de quienes cuidan sonrisas",
    layer: "Post · Cerca de quienes cuidan sonrisas (grilla tech)",
    figmaId: "1288:5516",
  },
  {
    kind: "post",
    key: "post-06",
    title: "Las marcas que representamos",
    layer: "02 · Las marcas que representamos test · B (índice)",
    figmaId: "1288:5517",
  },
  {
    kind: "post",
    key: "post-07",
    title: "Encontrá la información de una línea",
    layer: "04 · Encontrá la información de una línea test · fotográfico",
    figmaId: "1288:5518",
  },
  {
    kind: "post",
    key: "post-08",
    title: "Ya está online",
    layer: "Post · Ya está online (blueprint)",
    figmaId: "1288:5519",
  },
  {
    kind: "post",
    key: "post-09",
    title: "Cirugía guiada",
    layer: "Post · Cirugía guiada (imagen a sangre) test · prototipo 05",
    figmaId: "1288:5520",
  },
  {
    kind: "post",
    key: "post-10",
    title: "Post 10",
    layer: "Frame 445",
    figmaId: "1257:7210",
  },

  {
    kind: "carousel",
    key: "carousel-07",
    title: "Una familia de productos en contexto",
    frames: [
      { key: "carousel-07-1", layer: "07 · slide 1/6 (portada)", figmaId: "1288:5521" },
      { key: "carousel-07-2", layer: "07 · slide 2/6", figmaId: "1288:5522" },
      { key: "carousel-07-3", layer: "07 · slide 3/6", figmaId: "1288:5523" },
      { key: "carousel-07-4", layer: "07 · slide 4/6", figmaId: "1288:5524" },
      { key: "carousel-07-5", layer: "07 · slide 5/6", figmaId: "1288:5525" },
      { key: "carousel-07-6", layer: "07 · slide 6/6", figmaId: "1288:5526" },
    ],
  },

  { kind: "closing", key: "closing", title: "WOHL" },
];

export const imageSrc = (key: string) => `/slides/${key}.png`;

export const pad = (n: number) => String(n).padStart(2, "0");
