/**
 * Contenido nativo de cada slide (1920 × 1080), extraído del Figma
 * "PRESENTACION RRSS": posiciones, tamaños, tipografías y colores reales.
 * Las piezas gráficas (posts, fotos, mockup, logotipos) son recortes de los PNG
 * exportados (lib/crops.ts); todo lo demás es HTML con la tipografía real.
 */
import { crops } from "@/lib/crops";
import { FOLIO_TOTAL } from "@/lib/slides";

export type Font = "R" | "M" | "F"; // Lunchtype22 Regular / Medium · Founders Grotesk

export type TextEl = {
  k: "t";
  x: number;
  y: number;
  w: number;
  wrap: boolean; // false = ancho automático (una línea), true = ancho fijo
  s: number; // tamaño en px
  f: Font;
  c: string;
  o: number;
  ls: number; // letter-spacing en %
  lh: number; // line-height en % (0 = automático)
  al: "L" | "C";
  segs: [string, string?][]; // [texto, color opcional]
  folio?: boolean;
};
export type RectEl = { k: "r"; x: number; y: number; w: number; h: number; c: string; o: number; r: number };
export type ImgEl = { k: "i"; src: string; x: number; y: number; w: number; h: number; folio?: boolean };
export type VecEl = { k: "v"; src: string; x: number; y: number; w: number; h: number };
export type El = TextEl | RectEl | ImgEl | VecEl;

/** `seq` devuelve el turno de entrada de un elemento dentro de una enumeración
 *  (columna, fila, celda…) o null si entra con el resto. Cada turno se anima completo
 *  antes del siguiente, para que la animación guíe la lectura. */
export type SlideDef = { bg: string; els: El[]; seq?: (e: El) => number | null };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const cols3 = (e: El) => (e.y >= 900 ? 3.2 : e.y >= 440 ? clamp(Math.floor((e.x + 20) / 613), 0, 2) : null);

const DK = "#474747";
const LT = "#f7f7f7";
const OR = "#ff7a43";

type TOpt = { f?: Font; c?: string; o?: number; ls?: number; lh?: number; al?: "L" | "C"; wrap?: boolean; folio?: boolean };

/** Texto. `text` puede ser un string o segmentos [texto, color]. */
const t = (x: number, y: number, w: number, s: number, text: string | [string, string?][], p: TOpt = {}): TextEl => ({
  k: "t",
  x,
  y,
  w,
  wrap: p.wrap ?? false,
  s,
  f: p.f ?? "R",
  c: p.c ?? DK,
  o: p.o ?? 1,
  ls: p.ls ?? -2,
  lh: p.lh ?? 0,
  al: p.al ?? "L",
  segs: typeof text === "string" ? [[text]] : text,
  folio: p.folio,
});
const r = (x: number, y: number, w: number, h: number, c: string, o = 1, rad = 0): RectEl => ({ k: "r", x, y, w, h, c, o, r: rad });

const eyebrow = (label: string, c: string, sq = OR): El[] => [
  r(50, 56, 16, 16, sq, 1, 4),
  t(82, 50, 0, 28, label, { f: "M", c }),
];
const title = (x: number, y: number, w: number, text: string, c = DK, h = 0.82): TextEl =>
  t(x, y, w, 168, text, { f: "M", c, lh: h * 100, wrap: true });
const folio = (n: number, x: number, c: string): TextEl =>
  t(x, 52, 0, 24, `${String(n).padStart(2, "0")} / ${FOLIO_TOTAL}`, { c, folio: true });

/** Recortes del slide como imágenes. */
const imgs = (key: string, from = 0, to?: number): ImgEl[] =>
  crops[key].slice(from, to).map(([src, x, y, w, h]) => ({ k: "i", src: `/slides/crops/${src}`, x, y, w, h }));

// ───────────────────────── 01 · Portada ─────────────────────────
const FG = { f: "F" as Font, c: "#e5e5e5", ls: -3 };
const s01: SlideDef = {
  bg: "#101010",
  els: [
    t(50, 39, 0, 29.762, "27 NOV 2026", FG),
    t(822, 39, 0, 29.762, "SYNCROTECH DENTAL", FG),
    t(1772, 40, 0, 29.762, "RRSS-01", FG),
    t(50, 1000, 0, 29.762, "BUENOS AIRES", FG),
    t(1722, 1001, 0, 29.762, "ARGENTINA", FG),
  ],
};

// ───────────────────────── 02 · Idea ─────────────────────────
const s02: SlideDef = {
  bg: "#fefefe",
  els: [
    ...eyebrow("02 — Intro", DK, DK),
    title(37, 133, 1792, "La idea que nos mueve"),
    t(37, 484, 1517.2, 77.221, "Cuando el odontólogo cuenta con lo mejor para trabajar, quien más gana es su paciente.", {
      f: "M",
      lh: 94,
      wrap: true,
    }),
    r(50, 914, 900, 2, DK),
    r(1123.3, 914, 746.7, 2, DK),
    t(50, 944, 934, 36, "Brindamos soluciones de calidad en cada paso del flujo de trabajo clínico, para contribuir al bienestar de sus pacientes.", {
      lh: 135,
      wrap: true,
    }),
    t(1123.3, 944, 746.7, 36, [["Esta idea le da sentido a "], ["Made for smiles", OR], [" y orienta el tono comunicacional en redes sociales."]], {
      f: "M",
      lh: 135,
      wrap: true,
    }),
    folio(2, 1798, DK),
  ],
};

// ───────────────────────── 03 · Tagline ─────────────────────────
const TAG = { lh: 109, ls: -2 };
const s03t: SlideDef = {
  bg: "#fefefe",
  els: [
    ...eyebrow("03 — Intro", DK, DK),
    title(37, 133, 1792, "Tagline"),
    t(40, 660, 0, 125.108, "Made for smiles", TAG),
    t(40, 796.37, 0, 125.108, "Precision for every smile", TAG),
    t(40, 932.74, 0, 125.108, "Inside every smile", TAG),
    folio(3, 1798, DK),
  ],
};

// ───────────────────────── 04 · Lanzamiento ─────────────────────────
const COLS = [50, 663.3, 1276.7];
const col3 = (
  items: { n: string; h: string; b: string; bw: number; bx?: number; by: number; ny: number; hy: number }[],
): El[] =>
  items.flatMap((it, i) => [
    t(COLS[i], it.ny, 0, 32, it.n, { f: "M", o: 0.202, lh: 115 }),
    t(COLS[i], it.hy, 593.3, 72, it.h, { f: "M", lh: 115, wrap: true }),
    t(it.bx ?? COLS[i], it.by, it.bw, 34, it.b, { lh: 130, wrap: true }),
  ]);

const s03: SlideDef = {
  bg: "#fefefe",
  els: [
    ...eyebrow("04 — Objetivos comunicacionales", DK),
    title(50, 133, 1792, "Qué queremos lograr en el lanzamiento"),
    r(50, 464, 593.3, 2, DK),
    r(663.3, 464, 593.3, 2, DK),
    r(1276.7, 464, 593.3, 2, DK),
    ...col3([
      { n: "01", h: "Presentación", b: "Dar a conocer a Syncrotech Dental y mostrar cómo acompaña al profesional.", bw: 593.3, ny: 496, hy: 564, by: 674 },
      { n: "02", h: "Portfolio", b: "Dar visibilidad a las marcas representadas a través de las soluciones que aportan a la práctica odontológica.", bw: 593.3, ny: 496, hy: 564, by: 674 },
      { n: "03", h: "Web", b: "Presentar la nueva web como el lugar donde conocer el portafolio, explorar cada línea y consultar sus recursos.", bw: 593.3, ny: 496, hy: 564, by: 674 },
    ]),
    r(50, 906, 1820, 2, DK),
    t(50, 954, 1820, 38, "El lanzamiento se dirige al conjunto de profesionales del sector. Cada pieza técnica se enfoca en una aplicación o en una pregunta concreta de la práctica.", {
      lh: 115,
      wrap: true,
    }),
    folio(4, 1798, DK),
  ],
  seq: cols3,
};

// ───────────────────────── 05 · Tono ─────────────────────────
const s04: SlideDef = {
  bg: "#fefefe",
  els: [
    ...eyebrow("05 — Tono de voz", DK),
    title(50, 133, 1306, "Profesional, claro y cercano"),
    r(50, 467, 593.3, 2, DK),
    r(663.3, 467, 593.3, 2, DK),
    r(1276.7, 467, 593.3, 2, DK),
    t(50, 499, 0, 32, "01", { f: "M", o: 0.202, lh: 115 }),
    t(663.3, 499, 0, 32, "02", { f: "M", o: 0.202, lh: 115 }),
    t(1276.7, 499, 0, 32, "03", { f: "M", o: 0.202, lh: 115 }),
    t(50, 560.4, 593.3, 72, "Técnico", { f: "M", lh: 115, wrap: true }),
    t(663.3, 560.4, 593.3, 72, "Educativo", { f: "M", lh: 115, wrap: true }),
    t(1276.7, 560.4, 593.3, 72, "Comprensivo", { f: "M", lh: 115, wrap: true }),
    t(50, 671, 555, 34, "Usamos términos precisos y respaldamos la información técnica con materiales de referencia.", { lh: 130, wrap: true }),
    t(663, 670, 505, 34, "Cada pieza desarrolla una idea y explica por qué puede interesarle al profesional.", { lh: 130, wrap: true }),
    t(1277, 670, 565, 34, "Hablamos desde situaciones reconocibles de su trabajo y le hacemos fácil encontrar más información o ponerse en contacto.", {
      lh: 130,
      wrap: true,
    }),
    r(50, 966.9, 1820, 2, DK),
    t(50, 990.9, 1792, 34, [["La cercanía de "], ["Made for smiles", OR], [" se expresa en cómo explicamos, orientamos y acompañamos."]], { lh: 135, wrap: true }),
    folio(5, 1797, DK),
  ],
  seq: cols3,
};

// ───────────────────────── 06 · Verticales ─────────────────────────
const rows05: [string, string, string, number, number, number][] = [
  ["01", "Syncrotech Dental", "Quiénes somos, qué marcas representamos y cómo acompañamos al profesional en Argentina.", 374, 362, 354],
  ["02", "Marcas y soluciones", "Tecnologías, familias de productos y aplicaciones que muestran qué aporta cada marca a la práctica odontológica.", 500, 470, 480],
  ["03", "Conocimiento profesional", "Conceptos técnicos, recursos y documentación de las marcas explicados en un formato claro y consultable.", 626, 614, 606],
  ["04", "Formación y novedades", "Cursos, eventos y lanzamientos con información relevante y confirmada para el público local.", 752, 740, 732],
  ["05", "Web y recursos", "La nueva web, recorridos por marcas y líneas, y acceso a fichas y materiales para profundizar.", 878, 866, 858],
];
const s05: SlideDef = {
  bg: "#fefefe",
  els: [
    ...eyebrow("06 — Redes Sociales", DK),
    title(50, 133, 1792, "Verticales temáticas"),
    ...[330, 456, 582, 708, 834, 960].map((y) => r(50, y, 1820, 2, DK)),
    ...rows05.flatMap(([n, name, desc, ny, hy, dy]) => [
      t(50, ny, 0, 32, n, { f: "M", o: 0.45, lh: 120 }),
      t(203.3, hy, 746.7, 52, name, { f: "M", lh: 120, wrap: true }),
      t(970, dy, 900, 30, desc, { lh: 130, wrap: true }),
    ]),
    r(203.3, 542, 14, 14, OR, 1, 3),
    t(231.3, 538, 716.7, 24, "Mayor presencia en los prototipos", { f: "M", lh: 130, wrap: true }),
    folio(6, 1798, DK),
  ],
  seq: (e) => (e.y >= 320 && e.y < 1000 ? clamp(Math.floor((e.y - 310) / 126), 0, 4) : null),
};

// ───────────────────────── 07 · Vista general ─────────────────────────
const CELL: [number, number, string, string, string, number, number, number][] = [
  // x, y, color, num, label, labelY, labelH(lines), n/a
  [50, 450, "#ffb08f", "02", "NobelActive", 607, 1, 0],
  [208, 450, "#d4b6d1", "01", "Cerca de quienes cuidan sonrisas", 591, 2, 0],
  [366, 450, "#dcdcdc", "05", "Encontrá la información de una línea", 575, 3, 0],
  [50, 645, "#92b3d4", "03", "xenobone™", 802, 1, 0],
  [208, 645, "#ffb08f", "02", "Meisinger", 802, 1, 0],
  [366, 645, "#b8d88c", "04", "Regeneración ósea de seno maxilar", 770, 3, 0],
  [50, 840, "#dcdcdc", "05", "Ya está online", 997, 1, 0],
  [208, 840, "#d4b6d1", "01", "Las marcas que representamos", 981, 2, 0],
  [366, 840, "#ffb08f", "02", "Cirugía guiada", 997, 1, 0],
];
const LEG: [number, string, string, string, number][] = [
  [642, "#d4b6d1", "01", "Syncrotech Dental", 2],
  [723, "#ffb08f", "02", "Marcas y soluciones", 3],
  [804, "#92b3d4", "03", "Conocimiento profesional", 1],
  [885, "#b8d88c", "04", "Formación y novedades", 1],
  [966, "#dcdcdc", "05", "Web y recursos", 2],
];
const legTexts: [string, string, number, number][] = [
  ["2 posts", "", 1009, 0],
  ["3 posts", "", 1008, 0],
  ["1 post", "", 1019, 0],
  ["1 post", "", 1019, 0],
  ["2 posts", "", 1009, 0],
];
const s07: SlideDef = {
  bg: "#fefefe",
  els: [
    r(1112, 0, 808, 1080, "#dddddd"),
    ...eyebrow("07 — Redes Sociales / Verticales temáticas", DK),
    title(50, 102, 1206.7, "Grilla de Instagram", DK),
    ...CELL.flatMap(([x, y, c, n, label, ly]) => [
      r(x, y, 150, 187, c),
      t(x + 14, y + 12, 0, 44, n, { f: "M", ls: 0 }),
      t(x + 14, ly, 122, 16, label, { ls: 0, wrap: true, lh: 100 }),
    ]),
    // leyenda
    r(572, 621, 500, 1, DK, 0.25),
    ...[702, 783, 864, 945, 1026].map((y) => r(572, y, 500, 1, DK, 0.25)),
    ...LEG.flatMap(([y, c, n, name], i) => [
      r(572, y, 40, 40, c),
      t(i === 3 ? 581.5 : i === 0 ? 583 : 582, y + 11, 0, 18, n, { f: "M", ls: 0 }),
      t(630, y + 6, [361, 360, 371, 371, 361][i], 28, name, { c: DK, ls: 0, lh: 100, wrap: true }),
      t(legTexts[i][2] - 14, y + 8, 0, 24, legTexts[i][0], { c: DK, o: 0.8, ls: 0 }),
    ]),
    ...imgs("07-vista-general"),
    folio(7, 1798, DK),
  ],
  seq: (e) => {
    if (e.x < 560 && e.y >= 440) return (clamp(Math.floor((e.y - 450) / 195), 0, 2) * 3 + clamp(Math.floor((e.x - 50) / 158), 0, 2)) * 0.25;
    if (e.x >= 560 && e.x < 1100 && e.y >= 615) return 2 + clamp(Math.floor((e.y - 615) / 81), 0, 4) * 0.8;
    return null;
  },
};

// ───────────────────────── 08 · Grilla completa ─────────────────────────
/** Recuadro del video de lanzamiento (4:5) sobre el lienzo de 1920 × 1080. */
export const VIDEO_BOX = { x: 50, y: 272, w: 608, h: 760 };
const TX = VIDEO_BOX.x + VIDEO_BOX.w + 50; // columna de texto junto al video
const s08: SlideDef = {
  bg: "#e9e9e9",
  els: [
    ...eyebrow("08 — Redes Sociales / Lanzamiento", DK),
    title(50, 102, 1206.7, "Grilla completa", DK),
    ...imgs("08-grilla-completa", 0, 10),
    t(TX, 884, 0, 34, "Post de lanzamiento en video", { f: "M", c: DK, ls: 0 }),
    r(TX, 964, 18, 18, OR),
    t(TX + 34, 960, 1257 - TX - 34, 24, "Este video puede cambiarse por la producción AI, dependiendo de la fecha de lanzamiento y del resultado.", {
      c: DK,
      o: 0.9,
      ls: 0,
      lh: 100,
      wrap: true,
    }),
    folio(8, 1157, DK),
  ],
  seq: (e) => {
    if (e.x >= 1270) return (clamp(Math.floor((e.y - 51) / 245), 0, 3) * 3 + clamp(Math.floor((e.x - 1281) / 197), 0, 2)) * 0.3;
    return 0.6;
  },
};

// ───────────────────────── 09 · Producto ─────────────────────────
const s09: SlideDef = {
  bg: "#e9e9e9",
  els: [
    ...eyebrow("09 — Redes Sociales / Desglose marca", DK),
    title(50, 133, 1520, "Ficha de producto", "#121212"),
    ...imgs("09-producto", 0, 2),
    r(1293, 300, 577, 721.3, "#fefefe"),
    ...imgs("09-producto", 2, 3),
    r(1293, 1004.7, 577, 16.6, "#b8d88c"),
    t(1327.2, 715.4, 384.1, 18.561, "Alpha-Bio · Soluciones regenerativas", { f: "M", c: OR, wrap: true }),
    t(1325.1, 896.2, 508.6, 55.563, "Injerto óseo xenobone™", { f: "M", lh: 84, wrap: true }),
    folio(9, 1798, DK),
  ],
  seq: (e) => (e.y >= 290 ? (e.x < 650 ? 0 : e.x < 1290 ? 1 : 2) : null),
};

// ───────────────────────── 10 · Variantes ─────────────────────────
const s10: SlideDef = {
  bg: "#fefefe",
  els: [
    ...eyebrow("10 — Redes Sociales / Codificación visual por marca", DK),
    title(50, 133, 1820, "Sistema de color", DK),
    t(50, 271, 1628, 28, "Una misma plantilla con el color y el logotipo de cada marca: no se pierde unidad visual", {
      f: "M",
      c: DK,
      lh: 120,
      wrap: true,
    }),
    ...imgs("10-variantes"),
    folio(10, 1800, DK),
  ],
  seq: (e) => (e.y >= 480 ? clamp(Math.floor((e.x - 20) / 460), 0, 3) : null),
};

// ───────────────────────── 11 · Líneas ─────────────────────────
const s11: SlideDef = {
  bg: LT,
  els: [
    ...eyebrow("11 — Redes Sociales / Información especializada", DK),
    title(50, 133, 1820, "Una mirada de cerca"),
    ...imgs("11-lineas"),
    t(1316, 937, 558, 28, "Publicaciones especializadas para odontólogos, con una mirada académica sobre los productos de las distintas marcas.", {
      f: "M",
      o: 0.65,
      lh: 120,
      wrap: true,
    }),
    folio(11, 1804, DK),
  ],
  seq: (e) => (e.k === "i" ? (e.x < 650 ? 0 : 1) : null),
};

// ───────────────────────── 12 · Institucional ─────────────────────────
const s12: SlideDef = {
  bg: "#e9e9e9",
  els: [
    ...eyebrow("12 — Redes Sociales / Institucional", DK),
    title(50, 133, 1381, "Un mismo tono"),
    ...imgs("12-institucional"),
    folio(12, 1802, DK),
  ],
};

// ───────────────────────── 13 · Educación ─────────────────────────
const s13: SlideDef = {
  bg: "#e9e9e9",
  els: [
    ...eyebrow("13 — Redes Sociales / Educación", DK),
    t(43, 141, 1269, 168, "Cursos \ny eventos", { f: "M", lh: 76, wrap: true }),
    ...imgs("13-educacion"),
    t(50, 983, 593.3, 28, "Carrusel de dos placas: la ficha del curso y la foto y bio del disertante.", {
      o: 0.65,
      lh: 100,
      wrap: true,
    }),
    folio(13, 1801, DK),
  ],
};

// ───────────────────────── 14 · Carrusel ─────────────────────────
const X14 = [50, 356.6, 663.2, 969.8, 1276.4, 1583];
const C14: [string, string, string][] = [
  ["Portada", "«Injerto óseo de origen bovino» con foto del envase y el frasco de xenobone™.", ""],
  ["Uso combinado", "«Injerto y membrana para una regeneración segura y exitosa»: xenobone™ y T-Gen™ Collagen Membrane.", ""],
  ["ROG y RTG", "«ROG y RTG»: procedimientos de regeneración ósea y de tejidos guiada; «Un flujo completo».", ""],
  ["Indicaciones clínicas", "«Indicaciones clínicas»: preservación del alveolo, aumento de reborde, elevación de seno y defectos periimplantarios.", ""],
  ["Preguntas frecuentes", "«¿Cuándo se usa una membrana de colágeno?», con T-Gen™ Collagen Membrane.", ""],
  ["Cierre y llamado al sitio", "«Hueso y tejido, regenerados con previsibilidad» y llamado a conocer la línea en syncrotechdental.com.ar.", ""],
];
const s14: SlideDef = {
  bg: "#fefefe",
  els: [
    ...eyebrow("14 — Instagram / Carrusel", DK),
    title(50, 133, 1670, "Una familia en contexto", DK),
    t(50, 271, 1100, 32, "Seis slides con grilla: de la portada xenobone™ al llamado al sitio.", { c: DK, lh: 100, wrap: true }),
    ...imgs("14-carrusel"),
    ...C14.flatMap(([name, desc], i) => [
      t(X14[i], 742, 286.7, 36, `0${i + 1}`, { f: "M", c: DK, lh: 120, wrap: true }),
      t(X14[i], 794, 286.7, 26, name, { c: DK, lh: 120, wrap: true }),
      t(X14[i], 836, 287, 25, desc, { c: DK, o: 0.78, lh: 120, wrap: true }),
    ]),
    folio(14, 1801, DK),
  ],
  seq: (e) => (e.y >= 370 && e.y < 1000 ? clamp(Math.floor((e.x - 40) / 306.6), 0, 5) : null),
};

// ───────────────────────── 15 · Cirugía guiada ─────────────────────────
const X15 = [0, 1, 2, 3, 4].map((i) => 50 + i * 383.25);
const C15: [string, string][] = [
  ["Portada", "Foto a sangre: un procedimiento, no un producto aislado."],
  ["Qué resuelve", "Precisión y previsibilidad: planificar antes de operar."],
  ["Cómo funciona", "De la tomografía a la colocación guiada, en cuatro pasos."],
  ["El kit", "Fresas y topes guiados, compatibles con distintos softwares."],
  ["Cierre", "Llamado a conocer el kit en syncrotechdental.com.ar."],
];
/** Nota al pie con punto naranja (mismo sistema que la nota del slide 08). */
const note = (y: number, text: string): El[] => [r(50, y + 4, 18, 18, OR), t(84, y, 1700, 24, text, { lh: 100, ls: 0 })];
const s15: SlideDef = {
  bg: "#fefefe",
  els: [
    ...eyebrow("15 — Instagram / Soluciones clínicas", DK),
    title(50, 133, 1670, "Cirugía guiada", DK),
    t(50, 271, 1100, 32, "Una solución clínica dentro de Marcas y soluciones: la portada con foto a sangre abre un carrusel que explica el procedimiento.", {
      c: DK,
      lh: 100,
      wrap: true,
    }),
    ...imgs("15-cirugia"),
    ...C15.flatMap(([name, desc], i) => [
      t(X15[i], 742, 286.7, 36, `0${i + 1}`, { f: "M", c: DK, lh: 120, wrap: true }),
      t(X15[i], 794, 286.7, 26, name, { c: DK, lh: 120, wrap: true }),
      t(X15[i], 836, 287, 25, desc, { c: DK, o: 0.78, lh: 120, wrap: true }),
    ]),
    ...note(1000, "Ficha de producto: un producto. Solución clínica: un procedimiento. Misma vertical, otro formato."),
    folio(15, 1801, DK),
  ],
  seq: (e) => (e.y >= 370 && e.y < 990 ? clamp(Math.floor((e.x - 40) / 383.25), 0, 4) : null),
};

// ───────────────────────── 16 · Destacados ─────────────────────────
// Una portada por marca (color del sistema de color + logo en blanco), más Cursos y Web.
const D16: [string, string, string][] = [
  ["Alpha-Bio", "02 · Marcas y soluciones", "Implantes y regeneración."],
  ["Nobel Biocare", "02 · Marcas y soluciones", "Implantes y prótesis."],
  ["Meisinger", "02 · Marcas y soluciones", "Instrumental rotatorio."],
  ["Abutment Tru", "02 · Marcas y soluciones", "Pilares protésicos."],
  ["Cursos", "04 · Formación y novedades", "Cursos, eventos y lanzamientos."],
  ["Web", "05 · Web y recursos", "El sitio y sus recursos."],
];
const X16 = D16.map((_, i) => 50 + Math.round(i * 308));
const s16d: SlideDef = {
  bg: "#fefefe",
  els: [
    ...eyebrow("16 — Instagram / Destacados", DK),
    title(50, 133, 1670, "Destacados", DK),
    t(50, 271, 1100, 32, "Una portada por marca, con su color del sistema de color y el logo en blanco. Cursos y Web completan la fila.", {
      c: DK,
      lh: 100,
      wrap: true,
    }),
    // anillo de 2 px alrededor de cada destacado, como en el perfil de Instagram
    ...X16.flatMap((x) => [r(x + 9, 420, 262, 262, DK, 0.3, 131), r(x + 11, 422, 258, 258, "#fefefe", 1, 129)]),
    ...imgs("16-destacados"),
    ...D16.flatMap(([name, vert, desc], i) => [
      t(X16[i], 706, 280, 30, name, { f: "M", al: "C", wrap: true, ls: 0 }),
      t(X16[i], 754, 280, 20, vert, { o: 0.65, al: "C", wrap: true, ls: 0 }),
      t(X16[i], 786, 280, 22, desc, { o: 0.9, al: "C", wrap: true, ls: 0, lh: 120 }),
    ]),
    ...note(1000, "Instagram recorta el círculo central de cada portada (1080 × 1920): el logo o el ícono quedan siempre dentro."),
    folio(16, 1801, DK),
  ],
  seq: (e) => (e.y >= 410 && e.y < 990 ? clamp(Math.floor((e.x - 40) / 308), 0, 5) : null),
};

// ───────────────────────── 17 · Cierre ─────────────────────────
const FK = { f: "F" as Font, c: "#101010", ls: -3 };
const s16: SlideDef = {
  bg: "#ffffff",
  els: [
    t(50, 40, 0, 29.762, "COSTA RICA 5867", FK),
    t(860, 40, 0, 29.762, "PALERMO, CABA", FK),
    t(1724, 40, 0, 29.762, "ARGENTINA", FK),
    t(44, 593.1, 1841, 457.78, "WOHL.CO", { f: "F", c: "#000000", ls: -3, al: "C" }),
  ],
};

export const slideDefs: Record<string, SlideDef> = {
  "01-portada": s01,
  "02-idea": s02,
  "03-tagline": s03t,
  "04-lanzamiento": s03,
  "05-tono": s04,
  "06-verticales": s05,
  "07-vista-general": s07,
  "08-grilla-completa": s08,
  "09-producto": s09,
  "10-variantes": s10,
  "11-lineas": s11,
  "12-institucional": s12,
  "13-educacion": s13,
  "14-carrusel": s14,
  "15-cirugia": s15,
  "16-destacados": s16d,
  "17-cierre": s16,
};
