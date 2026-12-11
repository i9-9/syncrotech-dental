/**
 * Orden y contenido del deck.
 *
 * Tiene que estar en sync con la página "Export · Presentación FEEDBACK" del Figma
 * (archivo SYNCROTECH): un frame de 1920 × 1080 por slide, en este mismo orden.
 * `key` = `layer` = nombre del frame en Figma ("NN-nombre", NN = número del slide);
 * `num` es el número del cintillo y del folio ("NN / FOLIO_TOTAL"); `figmaId` es el frame.
 */

export type Slide = {
  key: string;
  num: number; // número del slide (cintillo "NN — …" y folio "NN / FOLIO_TOTAL")
  title: string;
  layer: string;
  figmaId: string; // frame en "Export · Presentación FEEDBACK"
  bg: string; // color de fondo del frame (se usa también para el fondo de la pantalla)
};

export const FOLIO_TOTAL = 17;

export const slides: Slide[] = [
  { key: "01-portada", num: 1, title: "Portada", layer: "01-portada", figmaId: "1453:5979", bg: "#101010" },
  { key: "02-idea", num: 2, title: "La idea que nos mueve", layer: "02-idea", figmaId: "1453:5985", bg: "#fefefe" },
  { key: "03-tagline", num: 3, title: "Tagline", layer: "03-tagline", figmaId: "1453:12522", bg: "#fefefe" },
  { key: "04-lanzamiento", num: 4, title: "Qué queremos lograr en el lanzamiento", layer: "04-lanzamiento", figmaId: "1453:5996", bg: "#fefefe" },
  { key: "05-tono", num: 5, title: "Profesional, claro y cercano", layer: "05-tono", figmaId: "1453:6016", bg: "#fefefe" },
  { key: "06-verticales", num: 6, title: "Verticales temáticas", layer: "06-verticales", figmaId: "1453:6036", bg: "#fefefe" },
  { key: "07-vista-general", num: 7, title: "Grilla de Instagram", layer: "07-vista-general", figmaId: "1453:6065", bg: "#fefefe" },
  { key: "08-grilla-completa", num: 8, title: "Grilla completa", layer: "08-grilla-completa", figmaId: "1453:6226", bg: "#e9e9e9" },
  { key: "09-producto", num: 9, title: "Ficha de producto", layer: "09-producto", figmaId: "1453:6309", bg: "#e9e9e9" },
  { key: "10-variantes", num: 10, title: "Sistema de color", layer: "10-variantes", figmaId: "1453:6371", bg: "#fefefe" },
  { key: "11-lineas", num: 11, title: "Una mirada de cerca", layer: "11-lineas", figmaId: "1453:6386", bg: "#f7f7f7" },
  { key: "12-institucional", num: 12, title: "Un mismo tono", layer: "12-institucional", figmaId: "1453:6398", bg: "#e9e9e9" },
  { key: "13-educacion", num: 13, title: "Cursos y eventos", layer: "13-educacion", figmaId: "1453:6416", bg: "#e9e9e9" },
  { key: "14-carrusel", num: 14, title: "Una familia en contexto", layer: "14-carrusel", figmaId: "1453:6426", bg: "#fefefe" },
  { key: "15-cirugia", num: 15, title: "Cirugía guiada", layer: "15-cirugia", figmaId: "1479:8647", bg: "#fefefe" },
  { key: "16-destacados", num: 16, title: "Destacados", layer: "16-destacados", figmaId: "1479:8972", bg: "#fefefe" },
  { key: "17-cierre", num: 17, title: "Cierre", layer: "17-cierre", figmaId: "1453:6541", bg: "#ffffff" },
];

export const imageSrc = (key: string) => `/slides/${key}.png`;

export const pad = (n: number) => String(n).padStart(2, "0");
