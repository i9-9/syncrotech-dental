/**
 * Posts de la grilla de Instagram, para el visor a pantalla completa (4:5, 1080 × 1350).
 * Cada post busca primero su original en /public/posts/hi/<id>.jpg (1080 × 1350, export del Figma)
 * y, si no está, usa la mejor versión disponible en /public/posts/<id>.jpg.
 */
export type Post = { id: string; title: string; iso?: boolean; v: 1 | 2 | 3 | 4 | 5 };

/** Verticales temáticas (slide 05): código de color y número, igual que en el esquema del slide 06. */
export const VERTICALS: Record<number, { n: string; name: string; color: string }> = {
  1: { n: "01", name: "Syncrotech Dental", color: "#d4b6d1" },
  2: { n: "02", name: "Marcas y soluciones", color: "#ffb08f" },
  3: { n: "03", name: "Conocimiento profesional", color: "#92b3d4" },
  4: { n: "04", name: "Formación y novedades", color: "#b8d88c" },
  5: { n: "05", name: "Web y recursos", color: "#dcdcdc" },
};

export const POSTS: Record<string, Post> = {
  "multineo-detalle": { id: "multineo-detalle", title: "MultiNeO™ · Un producto en detalle", v: 2 },
  regeneracion: { id: "regeneracion", title: "Regeneración ósea y de seno maxilar", v: 4 },
  "multineo-contacto": { id: "multineo-contacto", title: "MultiNeO™ · Contacto hueso-implante", v: 2 },
  xenobone: { id: "xenobone", title: "xenobone™ · Injerto óseo de origen bovino", v: 3 },
  cerca: { id: "cerca", title: "Cerca de quienes cuidan sonrisas", v: 1 },
  marcas: { id: "marcas", title: "Las marcas que representamos", v: 1 },
  encontra: { id: "encontra", title: "Encontrá la información de una línea", v: 5 },
  online: { id: "online", title: "Ya está online", v: 5 },
  cirugia: { id: "cirugia", title: "Cirugía guiada", v: 2 },
  nobel: { id: "nobel", title: "NobelActive · TiUltra RP plataforma regular", v: 2 },
  meisinger: { id: "meisinger", title: "Meisinger · Fresa de carburo cilíndrica", v: 2 },
  isologo: { id: "isologo", title: "Isologo Syncrotech Dental", iso: true, v: 1 },
};

type Cell = { x: number; y: number; w: number; h: number };
export type PostGrid = { order: string[]; cells: Cell[] };

const R7 = [51.4, 296.7, 542, 787.4];
const C7 = [1281.3, 1478.9, 1676.5];
// Slide 07 · Grilla completa
const G07: PostGrid = {
  order: ["multineo-detalle", "regeneracion", "multineo-contacto", "xenobone", "cerca", "marcas", "encontra", "online", "cirugia", "isologo"],
  cells: R7.flatMap((y, r) => C7.map((x) => ({ x, y, w: 193.5, h: 241.2 }))).slice(0, 10),
};

// Slide 06 · Grilla de Instagram (iPhone): la 4.ª fila queda tapada por la barra de navegación del teléfono
const R6 = [437, 612, 787];
const C6 = [1306, 1447, 1588];
const G06: PostGrid = {
  order: ["nobel", "cerca", "encontra", "xenobone", "meisinger", "regeneracion", "online", "marcas", "cirugia", "isologo"],
  cells: R6.flatMap((y, r) => C6.map((x) => ({ x, y, w: 138, h: r === 2 ? 128 : 172 }))),
};

export const postGrids: Record<string, PostGrid> = { "08-grilla-completa": G07, "07-vista-general": G06 };
