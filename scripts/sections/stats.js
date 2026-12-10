// STATS strip (SPEC §6.3 / T8, Decision D5). One dark card, four equal
// columns: large pixel numbers above small mono uppercase labels.

import { cardAlt, borderStrong, textPrimary, textMuted, MONO_STACK } from "../lib/palette.js";
import { esc, card, pixelText } from "../lib/svg.js";

export function render(data, ctx = {}) {
  const [w, h] = ctx.config?.DIMS?.stats || [1000, 130];
  const font = ctx.font;
  const stats = data.stats || {};

  const columns = [
    { value: stats.allTimeContributions ?? 0, label: "CONTRIBUTIONS" },
    { value: stats.commitsLastYear ?? 0, label: "COMMITS (1Y)" },
    { value: stats.starsTotal ?? 0, label: "STARS" },
    { value: stats.longestStreak ?? 0, label: "BEST STREAK" },
  ];
  const centers = [155, 390, 625, 860];
  const numY = 68;
  const labelY = 100;

  const parts = [card(w, h, { fill: cardAlt, stroke: borderStrong, rx: 12 })];
  columns.forEach((col, i) => {
    const cx = centers[i] ?? 155 + i * 235;
    parts.push(
      pixelText(font, String(col.value), {
        x: cx,
        y: numY,
        size: 46,
        fill: textPrimary,
        anchor: "middle",
      }),
    );
    parts.push(
      `<text x="${cx}" y="${labelY}" text-anchor="middle" font-family="${MONO_STACK}" font-size="14" fill="${textMuted}">${esc(col.label)}</text>`,
    );
  });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Contribution, commit, star and streak stats">`,
    ...parts,
    `</svg>`,
  ].join("\n");
}

export default { render };