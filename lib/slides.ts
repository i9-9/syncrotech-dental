/**
 * Orden y contenido del deck. Es la única fuente de verdad.
 *
 * Son los frames de la página "PRESENTACION RRSS" del Figma (archivo
 * SYNCROTECH), 1920 × 1080. Cada uno se exporta como /public/slides/<key>.png.
 * `layer` es el nombre de la capa en la página "Export · Presentación"
 * (coincide con `key`); `num` es el número que lleva el slide en su propio folio.
 * El 06 · Sistema visual está fuera de la fila de la presentación y no se incluye.
 */

export type Slide = {
  key: string;
  num: number; // número original del slide (el folio dice "NN / 16")
  title: string;
  layer: string;
  figmaId: string; // frame original en "PRESENTACION RRSS"
  bg: string; // color de fondo del frame (se usa también para el fondo de la pantalla)
};

export const FOLIO_TOTAL = 16;

export const slides: Slide[] = [
  { key: "01-portada", num: 1, title: "Portada", layer: "01-portada", figmaId: "1273:900", bg: "#101010" },
  { key: "02-idea", num: 2, title: "La idea que nos mueve", layer: "02-idea", figmaId: "1290:10331", bg: "#fefefe" },
  { key: "03-lanzamiento", num: 3, title: "Qué queremos lograr en el lanzamiento", layer: "03-lanzamiento", figmaId: "1290:10312", bg: "#fefefe" },
  { key: "04-tono", num: 4, title: "Profesional, claro y cercano", layer: "04-tono", figmaId: "1290:10342", bg: "#fefefe" },
  { key: "05-verticales", num: 5, title: "Verticales temáticas", layer: "05-verticales", figmaId: "1290:10361", bg: "#fefefe" },
  { key: "07-vista-general", num: 7, title: "Grilla de Instagram", layer: "07-vista-general", figmaId: "1272:3063", bg: "#fefefe" },
  { key: "08-grilla-completa", num: 8, title: "Grilla completa", layer: "08-grilla-completa", figmaId: "1337:7524", bg: "#fefefe" },
  { key: "09-producto", num: 9, title: "Ficha de producto", layer: "09-producto", figmaId: "1272:5090", bg: "#f7f7f7" },
  { key: "10-variantes", num: 10, title: "Sistema de color", layer: "10-variantes", figmaId: "1319:7395", bg: "#fefefe" },
  { key: "11-lineas", num: 11, title: "Una mirada de cerca", layer: "11-lineas", figmaId: "1272:6484", bg: "#f7f7f7" },
  { key: "12-institucional", num: 12, title: "Un mismo tono", layer: "12-institucional", figmaId: "1272:6846", bg: "#f7f7f7" },
  { key: "13-educacion", num: 13, title: "Cursos y eventos", layer: "13-educacion", figmaId: "1272:7031", bg: "#f7f7f7" },
  { key: "14-carrusel", num: 14, title: "Una familia en contexto", layer: "14-carrusel", figmaId: "1272:7143", bg: "#fefefe" },
  { key: "16-cierre", num: 16, title: "Cierre", layer: "16-cierre", figmaId: "1273:905", bg: "#ffffff" },
];

export const imageSrc = (key: string) => `/slides/${key}.png`;

export const pad = (n: number) => String(n).padStart(2, "0");
