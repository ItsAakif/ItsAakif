// Pixel font pipeline: TTF -> SVG <path> outlines (SPEC §8.4, D3).
// Press Start 2P (SIL OFL 1.1) is used at generation time only; the SVG output
// never references the font (no @font-face, no remote refs).

import { readFileSync } from "node:fs";
import opentype from "opentype.js";

// font -> Map("<size>|<letterSpacing>|<text>" -> path data at origin)
const pathCache = new WeakMap();

function round(n) {
  return Math.round(n * 100) / 100;
}

/**
 * Parse a TTF into an opentype font object.
 * @param {string} ttfPath
 */
export async function loadFont(ttfPath) {
  const buf = readFileSync(ttfPath);
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return opentype.parse(arrayBuffer);
}

/**
 * Horizontal advance width of `text` at `size` px.
 * @returns {number}
 */
export function measure(font, text, size, letterSpacing = 0) {
  const scale = size / font.unitsPerEm;
  const chars = Array.from(text);
  let width = 0;
  for (const ch of chars) width += font.charToGlyph(ch).advanceWidth * scale;
  if (chars.length > 1) width += letterSpacing * (chars.length - 1);
  return width;
}

function stringPathD(font, text, size, letterSpacing) {
  let map = pathCache.get(font);
  if (!map) {
    map = new Map();
    pathCache.set(font, map);
  }
  const key = `${size}|${letterSpacing}|${text}`;
  if (map.has(key)) return map.get(key);

  const scale = size / font.unitsPerEm;
  let cx = 0;
  let d = "";
  for (const ch of Array.from(text)) {
    const glyph = font.charToGlyph(ch);
    const glyphD = glyph.getPath(cx, 0, size).toPathData(2);
    if (glyphD) d += glyphD + " ";
    cx += glyph.advanceWidth * scale + letterSpacing;
  }
  d = d.trim();
  map.set(key, d);
  return d;
}

/**
 * Convert a text run into a single filled <path> element (baseline at y).
 * @param {object} font opentype font
 * @param {string} text
 * @param {{x?:number,y?:number,size?:number,fill?:string,anchor?:'start'|'middle'|'end',letterSpacing?:number}} opts
 * @returns {string} "<path .../>"
 */
export function textToPath(font, text, opts = {}) {
  const { x = 0, y = 0, size = 22, fill = "#fff", anchor = "start", letterSpacing = 0 } = opts;
  const d = stringPathD(font, text, size, letterSpacing);
  const width = measure(font, text, size, letterSpacing);
  let xStart = x;
  if (anchor === "middle" || anchor === "center") xStart = x - width / 2;
  else if (anchor === "end") xStart = x - width;
  if (!d) return `<path d="" fill="${fill}"/>`;
  return `<path d="${d}" fill="${fill}" transform="translate(${round(xStart)} ${round(y)})"/>`;
}

export default { loadFont, measure, textToPath };
