/**
 * Posts de la grilla de Instagram, para el visor a pantalla completa (4:5, 1080 × 1350).
 * Cada post busca primero su original en /public/posts/hi/<id>.jpg (1080 × 1350, export del Figma)
 * y, si no está, usa la mejor versión disponible en /public/posts/<id>.jpg.
 */
export type Post = { id: string; title: string; iso?: boolean; v?: 1 | 2 | 3 | 4 | 5 };

/** Verticales temáticas (slide 06): código de color y número, igual que en el esquema del slide 07. */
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
  "regeneracion-disertante": { id: "regeneracion-disertante", title: "Disertante · Dr. Alberto Salgado", v: 4 },
  "multineo-contacto": { id: "multineo-contacto", title: "MultiNeO™ · Contacto hueso-implante", v: 2 },
  xenobone: { id: "xenobone", title: "xenobone™ · Injerto óseo de origen bovino", v: 3 },
  cerca: { id: "cerca", title: "Cerca de quienes cuidan sonrisas", v: 1 },
  marcas: { id: "marcas", title: "Las marcas que representamos", v: 1 },
  encontra: { id: "encontra", title: "Encontrá la información de una línea", v: 5 },
  online: { id: "online", title: "Ya está online", v: 5 },
  cirugia: { id: "cirugia", title: "Cirugía guiada", v: 2 },
  "cirugia-2": { id: "cirugia-2", title: "Cirugía guiada · Qué resuelve", v: 2 },
  "cirugia-3": { id: "cirugia-3", title: "Cirugía guiada · Cómo funciona", v: 2 },
  "cirugia-4": { id: "cirugia-4", title: "Cirugía guiada · El kit", v: 2 },
  "cirugia-5": { id: "cirugia-5", title: "Cirugía guiada · Cierre", v: 2 },
  nobel: { id: "nobel", title: "NobelActive · TiUltra RP plataforma regular", v: 2 },
  meisinger: { id: "meisinger", title: "Meisinger · Fresa de carburo cilíndrica", v: 2 },
  isologo: { id: "isologo", title: "Isologo Syncrotech Dental", iso: true, v: 1 },
  // Carrusel del slide 13 (6 láminas): sin vertical asignada
  "carrusel-1": { id: "carrusel-1", title: "Portada · Injerto óseo xenobone™" },
  "carrusel-2": { id: "carrusel-2", title: "Uso combinado" },
  "carrusel-3": { id: "carrusel-3", title: "ROG y RTG" },
  "carrusel-4": { id: "carrusel-4", title: "Indicaciones clínicas" },
  "carrusel-5": { id: "carrusel-5", title: "Preguntas frecuentes" },
  "carrusel-6": { id: "carrusel-6", title: "Cierre y llamado al sitio" },
};

type Cell = { x: number; y: number; w: number; h: number };
/** `twins`: celdas del esquema de colores que representan al mismo post (índice k) — al pasar por una se ilumina su par.
 *  `hint`: texto que invita a interactuar, en coordenadas del slide (1920 × 1080). */
export type Hint = { x: number; y: number; w: number; text: string; touch: string; align?: "L" | "R"; arrow?: "R" | "D" };
export type PostGrid = { order: string[]; cells: Cell[]; twins?: Cell[]; hint?: Hint };

const R7 = [51.4, 296.7, 542, 787.4];
const C7 = [1281.3, 1478.9, 1676.5];
// Slide 08 · Grilla completa
const G07: PostGrid = {
  order: ["multineo-detalle", "regeneracion", "multineo-contacto", "xenobone", "cerca", "marcas", "encontra", "online", "cirugia", "isologo"],
  cells: R7.flatMap((y, r) => C7.map((x) => ({ x, y, w: 193.5, h: 241.2 }))).slice(0, 10),
  hint: { x: 1498, y: 868, w: 360, text: "Hacé clic en un post para verlo completo", touch: "Tocá un post para verlo completo" },
};

// Slide 07 · Grilla de Instagram (iPhone): la 4.ª fila queda tapada por la barra de navegación del teléfono
const R6 = [437, 612, 787];
const C6 = [1306, 1447, 1588];
const G06: PostGrid = {
  order: ["nobel", "cerca", "encontra", "xenobone", "meisinger", "regeneracion", "online", "marcas", "cirugia", "isologo"],
  cells: R6.flatMap((y, r) => C6.map((x) => ({ x, y, w: 138, h: r === 2 ? 128 : 172 }))),
  // El esquema de colores de la izquierda replica la grilla: cada celda abre el mismo post.
  twins: [450, 645, 840].flatMap((y) => [50, 208, 366].map((x) => ({ x, y, w: 150, h: 187 }))),
  hint: { x: 572, y: 520, w: 520, text: "Hacé clic en un post o en su color para verlo completo", touch: "Tocá un post o su color para verlo completo", arrow: "R" },
};

// Slide 14 · Una familia en contexto: las seis láminas del carrusel
const X14 = [50, 356.6, 663.2, 969.8, 1276.4, 1583];
const G14: PostGrid = {
  order: ["carrusel-1", "carrusel-2", "carrusel-3", "carrusel-4", "carrusel-5", "carrusel-6"],
  cells: X14.map((x) => ({ x, y: 370, w: 286.7, h: 358.4 })),
  hint: { x: 1870, y: 300, w: 560, text: "Hacé clic en una lámina para recorrer el carrusel", touch: "Tocá una lámina para recorrer el carrusel", align: "R", arrow: "D" },
};

// Slide 13 · Cursos y eventos: carrusel de dos placas (ficha del curso + disertante)
const G13: PostGrid = {
  order: ["regeneracion", "regeneracion-disertante"],
  cells: [765, 1329].map((x) => ({ x, y: 357, w: 540, h: 673 })),
  hint: { x: 50, y: 905, w: 600, text: "Hacé clic en una placa para recorrer el carrusel", touch: "Tocá una placa para recorrer el carrusel" },
};

// Slide 15 · Cirugía guiada: las cinco láminas del carrusel
const G15: PostGrid = {
  order: ["cirugia", "cirugia-2", "cirugia-3", "cirugia-4", "cirugia-5"],
  cells: [0, 1, 2, 3, 4].map((i) => ({ x: 50 + i * 383.25, y: 370, w: 287, h: 359 })),
  hint: { x: 1870, y: 300, w: 560, text: "Hacé clic en una lámina para recorrer el carrusel", touch: "Tocá una lámina para recorrer el carrusel", align: "R", arrow: "D" },
};

export const postGrids: Record<string, PostGrid> = { "08-grilla-completa": G07, "07-vista-general": G06, "13-educacion": G13, "14-carrusel": G14, "15-cirugia": G15 };
