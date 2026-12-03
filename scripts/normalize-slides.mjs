#!/usr/bin/env node
/**
 * Renombra los PNG exportados desde Figma al nombre que espera el deck.
 *
 *   1. En Figma, seleccioná las piezas (posts y las 6 slides del carrusel)
 *      → Export → PNG @1x → Export.
 *   2. Copiá los PNG a /public/slides (con el nombre que les dé Figma).
 *   3. npm run slides
 *
 * Empareja cada archivo con su pieza por el nombre de la capa (ignorando
 * mayúsculas, acentos, espacios y símbolos), así que funciona aunque Figma
 * cambie "/" o "·" al exportar.
 */
import { readdirSync, renameSync, existsSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "public", "slides");

// Lee las piezas de lib/slides.ts sin necesitar compilar TypeScript.
import { readFileSync } from "node:fs";
const src = readFileSync(join(root, "lib", "slides.ts"), "utf8");
const pieces = [];
const re = /key:\s*"([^"]+)",[^}]*?layer:\s*"([^"]+)"/gs;
for (const m of src.matchAll(re)) pieces.push({ key: m[1], layer: m[2] });

const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

if (!existsSync(dir)) {
  console.error("No existe public/slides");
  process.exit(1);
}

const files = readdirSync(dir).filter((f) => extname(f).toLowerCase() === ".png");
const byNorm = new Map(pieces.map((p) => [norm(p.layer), p.key]));
const done = new Set();
let renamed = 0;

for (const f of files) {
  const base = f.slice(0, -4);
  if (pieces.some((p) => p.key === base)) {
    done.add(base);
    continue;
  }
  const key = byNorm.get(norm(base));
  if (!key) {
    console.log(`?  Sin pieza para: ${f}`);
    continue;
  }
  renameSync(join(dir, f), join(dir, `${key}.png`));
  done.add(key);
  renamed++;
  console.log(`✓  ${f}  →  ${key}.png`);
}

const missing = pieces.filter((p) => !done.has(p.key));
console.log(`\nRenombrados: ${renamed} · Listos: ${done.size}/${pieces.length}`);
if (missing.length) {
  console.log("Faltan:");
  for (const p of missing) console.log(`  - ${p.key}  (capa: ${p.layer})`);
}
