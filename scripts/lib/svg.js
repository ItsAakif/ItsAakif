// SVG primitives (SPEC §8.5). Pure string builders — no I/O.

import {
  green,
  borderStrong,
  textMuted,
  MONO_STACK,
} from "./palette.js";
import { textToPath, measure } from "./font.js";

/** XML-escape text for use in markup. */
export function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function round(n) {
  return Math.round(n * 100) / 100;
}

/** Rounded dark-card background rect. */
export function card(w, h, { fill, stroke, rx = 12, x = 0, y = 0 } = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
}

/** FNV-1a 32-bit hash. */
function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Build a compound <path d="..."> of unit squares from an ASCII mask.
 * Each row is a string; any non-space character is "on".
 * Small overlap avoids anti-alias seams between adjacent squares.
 */
function maskPath(rows, u, color) {
  const overlap = 0.4;
  let d = "";
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] !== "#") continue;
      const px = round(c * u);
      const py = round(r * u);
      const s = round(u + overlap);
      d += `M${px} ${py}h${s}v${s}h${-s}Z`;
    }
  }
  return `<path d="${d}" fill="${color}"/>`;
}

/** Pixel ">" chevron (3x5 mask). */
function chevron(x, topY, size, color) {
  const u = size / 5;
  const mask = ["#..", ".#.", "..#", ".#.", "#.."];
  const path = maskPath(mask, u, color);
  return `<g transform="translate(${round(x)} ${round(topY)})">${path}</g>`;
}

/** Thin wrapper over font.textToPath. */
export function pixelText(font, text, opts = {}) {
  return textToPath(font, text, opts);
}

/**
 * Section header: pixel ">" + pixel wordmark + optional muted right text +
 * optional dashed rule.
 * @param {object} font
 * @param {{text:string,x:number,y:number,ruleWidth?:number,size?:number,fill?:string,rightText?:string,rightFill?:string,rightSize?:number}} opts
 */
export function sectionHeader(font, opts) {
  const {
    text,
    x,
    y,
    ruleWidth = 0,
    size = 22,
    fill = green,
    rightText = "",
    rightFill = textMuted,
    rightSize = 13,
  } = opts;
  const id = String(text).toLowerCase().replace(/[^a-z0-9]/g, "");
  const chevSize = round(size * 0.82);
  const centerY = y - size * 0.4375;
  const chev = chevron(x, centerY - chevSize / 2, chevSize, fill);
  const textX = x + chevSize + 10;
  const label = pixelText(font, text, { x: textX, y, size, fill, anchor: "start" });
  const textWidth = measure(font, text, size);
  const gapX = round(textX + textWidth + 16);
  let right = "";
  let ruleStart = gapX;
  if (rightText) {
    right = `<text x="${gapX}" y="${y}" font-family="${MONO_STACK}" font-size="${rightSize}" fill="${rightFill}">${esc(rightText)}</text>`;
    const rightWidth = String(rightText).length * rightSize * 0.6;
    ruleStart = round(gapX + rightWidth + 16);
  }
  let rule = "";
  if (ruleWidth > 0) {
    const x2 = round(gapX + ruleWidth);
    rule = `<line x1="${ruleStart}" y1="${round(centerY)}" x2="${x2}" y2="${round(centerY)}" stroke="${borderStrong}" stroke-width="1" stroke-dasharray="6 6"/>`;
  }
  return `<g id="${id}header">${chev}${label}${right}${rule}</g>`;
}

/**
 * Deterministic 5x5 left-right mirrored identicon tile.
 * Columns 0,1,2 from hash bits; col3 mirrors col1, col4 mirrors col0.
 * @param {object} font (unused; keeps the §8.5 signature)
 * @param {{seed:string,size:number,color?:string,colors?:string[],x?:number,y?:number}} opts
 */
export function identicon(font, opts) {
  const { seed, size, color = green, colors, x = 0, y = 0 } = opts;
  const hash = fnv1a(String(seed));
  const cell = size / 5;
  const rx = round(Math.max(6, size * 0.12));
  const bg = `<rect x="0" y="0" width="${round(size)}" height="${round(size)}" rx="${rx}" fill="${color}" fill-opacity="0.16"/>`;
  let lit = "";
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const uc = c < 3 ? c : 4 - c;
      const bit = (hash >> (r * 3 + uc)) & 1;
      if (!bit) continue;
      const fill = colors && colors.length ? colors[(r * 5 + c) % colors.length] : color;
      lit += `<rect x="${round(c * cell)}" y="${round(r * cell)}" width="${round(cell)}" height="${round(cell)}" fill="${fill}"/>`;
    }
  }
  return `<g transform="translate(${round(x)} ${round(y)})">${bg}${lit}</g>`;
}

// Canonical 5-point pixel star: a triangular top point, two side arms and two
// splayed legs (7x7 units). Deliberately not a thin-spiked "sparkle".
const STAR_MASK = ["...#...", "..###..", ".#####.", "#######", ".#####.", "..#.#..", ".#...#."];

/** Drawn 5-point pixel star centred at (x,y). */
export function star(x, y, size, color) {
  const u = size / 7;
  const topLeftX = x - size / 2;
  const topLeftY = y - size / 2;
  const path = maskPath(STAR_MASK, u, color);
  return `<g transform="translate(${round(topLeftX)} ${round(topLeftY)})">${path}</g>`;
}

/** Language chip: coloured square + mono label. */
export function chip(x, y, { language, color }) {
  const square = `<rect x="${round(x)}" y="${round(y)}" width="12" height="12" rx="2" fill="${color}"/>`;
  const label = `<text x="${round(x + 18)}" y="${round(y + 11)}" font-family="${MONO_STACK}" font-size="13" fill="${textMuted}">${esc(language)}</text>`;
  return `<g>${square}${label}</g>`;
}

export default {
  esc,
  card,
  sectionHeader,
  pixelText,
  identicon,
  star,
  chip,
};
