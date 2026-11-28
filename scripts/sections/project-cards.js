// PROJECT CARDS (replaces the single projects.svg grid). One standalone
// 490x124 card per project so each can be wrapped in its own clickable <a>.
// The six featured projects get a green border, a green-tinted background and
// a lit accent rail; the rest keep the standard dark card.

import {
  textPrimary,
  textMuted,
  green,
  MONO_STACK,
} from "../lib/palette.js";
import { esc, pixelText, identicon, star, chip } from "../lib/svg.js";
import { colorFor } from "../lib/languages.js";
import { CURATED as CONFIG_CURATED } from "../config.js";

const W = 490;
const H = 124;
// Intrinsic render size for previewers that ignore the README's width="49%".
// 400x101.22 keeps the 490x124 (3.9516) aspect ratio; two cards + a space fit
// GitHub's 813px profile README column. The viewBox stays 490x124 so every
// internal coordinate and the text layout are unchanged.
const NAT_W = 400;
const NAT_H = 101.22;
const MONO_ADV = 0.6;

const NORMAL_FILL = "#161b22";
const NORMAL_STROKE = "#30363d";
const FEATURED_FILL = "#0f2417";
const FEATURED_STROKE = "#3fb950";

/**
 * Word-boundary wrap a mono string to `maxLines` lines within `maxWidth` px.
 * Only if the text still overflows is the final line hard-trimmed with "...".
 */
function wrapMono(text, size, maxWidth, maxLines = 2) {
  const maxChars = Math.max(1, Math.floor(maxWidth / (size * MONO_ADV)));
  const words = String(text ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += ` ${w}`;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  if (last.length > maxChars - 1) last = last.slice(0, maxChars - 1);
  kept[maxLines - 1] = `${last.trimEnd()}...`;
  return kept;
}

export function renderCard(p, curated, ctx = {}) {
  const font = ctx.font;
  const featured = Boolean(curated ? curated.featured : p.featured);
  const fill = featured ? FEATURED_FILL : NORMAL_FILL;
  const stroke = featured ? FEATURED_STROKE : NORMAL_STROKE;

  const language = p.language || curated?.language || "Other";
  const languageColor = p.languageColor || colorFor(language);
  const seed = p.key || curated?.key || "repo";
  const name = p.name || curated?.name || seed;
  const description =
    curated?.description || p.description || "A project in progress.";

  const parts = [];
  parts.push(
    `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${fill}" stroke="${stroke}"/>`,
  );
  if (featured) {
    parts.push(
      `<rect x="4" y="14" width="4" height="${H - 28}" rx="2" fill="${green}"/>`,
    );
  }

  const tileSize = 64;
  const tileX = featured ? 20 : 16;
  const tileY = (H - tileSize) / 2;
  parts.push(
    identicon(font, { seed, size: tileSize, color: languageColor, x: tileX, y: tileY }),
  );

  const textX = tileX + tileSize + 14;
  const textW = W - 16 - textX;

  const nameSize = Math.min(
    16,
    Math.max(9, Math.floor(textW / Math.max(1, name.length))),
  );
  parts.push(
    pixelText(font, name, { x: textX, y: 44, size: nameSize, fill: textPrimary }),
  );

  const descLines = wrapMono(description, 12, textW, 2);
  descLines.forEach((line, li) => {
    parts.push(
      `<text x="${textX}" y="${68 + li * 16}" font-family="${MONO_STACK}" font-size="12" fill="${textMuted}">${esc(line)}</text>`,
    );
  });

  const stars = p.stars ?? 0;
  parts.push(star(textX + 7, 101, 14, textMuted));
  parts.push(
    `<text x="${textX + 20}" y="106" font-family="${MONO_STACK}" font-size="13" fill="${textMuted}">${esc(stars)}</text>`,
  );

  const chipText = language;
  const chipW = 18 + chipText.length * 13 * MONO_ADV;
  parts.push(
    chip(W - 16 - chipW, 95, { language: chipText, color: languageColor }),
  );

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${NAT_W}" height="${NAT_H}" role="img" aria-label="${esc(name)} project card">`,
    ...parts,
    `</svg>`,
  ].join("\n");
}

export function renderAll(data, ctx = {}) {
  const curatedList = ctx.config?.CURATED || CONFIG_CURATED;
  const byKey = new Map((data.projects || []).map((p) => [p.key, p]));
  return curatedList.map((c) => {
    const live = byKey.get(c.key) || {};
    const merged = {
      ...live,
      key: c.key,
      name: live.name || c.name,
      language: live.language || c.language,
      languageColor: live.languageColor || colorFor(live.language || c.language),
      stars: live.stars ?? 0,
      featured: c.featured,
    };
    return { file: `projects/${c.key}.svg`, svg: renderCard(merged, c, ctx) };
  });
}

export default { renderCard, renderAll };