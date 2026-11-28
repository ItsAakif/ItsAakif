// HEADER section (replaces the old Markdown name/tagline block).
// Transparent 1000x150 canvas: large pixel name, mono tagline and a small
// green pixel accent. Pure renderer — deterministic, no I/O.

import { canvas, textPrimary, textMuted, green, MONO_STACK } from "../lib/palette.js";
import { esc, pixelText } from "../lib/svg.js";
import { measure } from "../lib/font.js";

const W = 1000;
const H = 150;
const TAGLINE = "I love building and learning about things that confuse me.";

/** A centred row of `count` pixel squares with `gap` spacing. */
function pixelRule(cx, y, count, size, gap, fill) {
  const total = count * size + (count - 1) * gap;
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = cx - total / 2 + i * (size + gap);
    out += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${fill}"/>`;
  }
  return out;
}

export function render(data, ctx = {}) {
  const font = ctx.font;
  const name = (data.user && data.user.name) || "Aakif Mudel";
  const cx = W / 2;

  const nameSize = 56;
  const nameY = 82;
  const nameW = measure(font, name, nameSize);

  // Two small green squares flanking the name.
  const accentY = nameY - 26;
  const accentGap = 24;
  const accentSize = 9;

  const parts = [];
  parts.push(
    pixelRule(cx, 8, 5, 6, 7, green),
  );
  parts.push(
    `<rect x="${Math.round(cx - nameW / 2 - accentGap - accentSize)}" y="${accentY}" width="${accentSize}" height="${accentSize}" fill="${green}"/>`,
  );
  parts.push(
    `<rect x="${Math.round(cx + nameW / 2 + accentGap)}" y="${accentY}" width="${accentSize}" height="${accentSize}" fill="${green}"/>`,
  );
  // Light/dark safe: the dark outline sits behind the light glyphs. No media
  // query because an SVG inside <img> cannot see the host page theme.
  const halo = [
    [-3, 0],
    [3, 0],
    [0, -3],
    [0, 3],
    [-2, -2],
    [2, -2],
    [-2, 2],
    [2, 2],
  ];
  for (const [dx, dy] of halo) {
    parts.push(
      pixelText(font, name, {
        x: cx + dx,
        y: nameY + dy,
        size: nameSize,
        fill: canvas,
        anchor: "middle",
      }),
    );
  }
  parts.push(
    pixelText(font, name, {
      x: cx,
      y: nameY,
      size: nameSize,
      fill: textPrimary,
      anchor: "middle",
    }),
  );
  parts.push(
    `<text x="${cx}" y="118" text-anchor="middle" font-family="${MONO_STACK}" font-size="17" fill="${textMuted}">${esc(TAGLINE)}</text>`,
  );
  parts.push(pixelRule(cx, 132, 9, 5, 6, green));

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(name)}">`,
    ...parts,
    `</svg>`,
  ].join("\n");
}

export default { render };