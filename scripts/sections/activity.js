// ACTIVITY section (SPEC §6.5 / T10). `> ACTIVITY` header + dashed rule,
// 53-week x 7-day contribution heatmap plus three streak stats on the right.

import {
  cardAlt,
  borderStrong,
  textPrimary,
  textMuted,
  HEATMAP_LEVELS,
  MONO_STACK,
} from "../lib/palette.js";
import { esc, card, sectionHeader, pixelText } from "../lib/svg.js";
import { measure } from "../lib/font.js";
import { levelFor } from "../lib/compute.js";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatCreated(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function render(data, ctx = {}) {
  const [w, h] = ctx.config?.DIMS?.activity || [1000, 210];
  const font = ctx.font;
  const weeks = (data.calendar && data.calendar.weeks) || [];
  const stats = data.stats || {};
  const created = formatCreated(data.user && data.user.createdAt);

  const parts = [card(w, h, { fill: cardAlt, stroke: borderStrong, rx: 12 })];

  const chevSize = Math.round(22 * 0.82);
  const titleEnd = 30 + chevSize + 10 + measure(font, "ACTIVITY", 22);
  const headerCenterY = Math.round((44 - 22 * 0.4375) * 100) / 100;
  parts.push(
    sectionHeader(font, {
      text: "ACTIVITY",
      x: 30,
      y: 44,
      ruleWidth: 0,
    }),
  );
  parts.push(
    `<line x1="${Math.round((titleEnd + 16) * 100) / 100}" y1="${headerCenterY}" x2="746" y2="${headerCenterY}" stroke="${borderStrong}" stroke-width="1" stroke-dasharray="6 6"/>`,
  );
  if (created) {
    parts.push(
      `<text x="762" y="44" font-family="${MONO_STACK}" font-size="13" fill="${textMuted}">${esc(`${created} - present`)}</text>`,
    );
  }

  // Heatmap: 53 weeks x 7 days, 11u cells, 2u gap.
  const cell = 11;
  const gap = 2;
  const ox = 40;
  const oy = 74;
  let cells = "";
  const weekCount = Math.min(weeks.length, 53);
  for (let wi = 0; wi < weekCount; wi++) {
    const days = weeks[wi].days || [];
    for (let di = 0; di < 7; di++) {
      const day = days[di];
      const level = day ? levelFor(day.count) : 0;
      const x = ox + wi * (cell + gap);
      const y = oy + di * (cell + gap);
      cells += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${HEATMAP_LEVELS[level]}"/>`;
    }
  }
  parts.push(`<g id="heatmap">${cells}</g>`);

  // Right block: three label/number rows.
  const rightX = 762;
  const rows = [
    { label: "CURRENT STREAK", value: stats.currentStreak ?? 0 },
    { label: "LONGEST STREAK", value: stats.longestStreak ?? 0 },
    { label: "THIS YEAR", value: stats.thisYearContributions ?? 0 },
  ];
  rows.forEach((row, i) => {
    const labelY = 64 + i * 52;
    const numY = 94 + i * 52;
    parts.push(
      `<text x="${rightX}" y="${labelY}" font-family="${MONO_STACK}" font-size="12" fill="${textMuted}">${esc(row.label)}</text>`,
    );
    parts.push(
      pixelText(font, String(row.value), {
        x: rightX,
        y: numY,
        size: 18,
        fill: textPrimary,
      }),
    );
  });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Contribution heatmap and streak stats">`,
    ...parts,
    `</svg>`,
  ].join("\n");
}

export default { render };