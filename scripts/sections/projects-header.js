// PROJECTS HEADER (replaces the header strip that used to live inside the
// single projects.svg grid). Transparent 1000x64 canvas with the green
// `> PROJECTS` pixel header and a dashed rule to the right edge.

import { sectionHeader } from "../lib/svg.js";
import { measure } from "../lib/font.js";

const W = 1000;
const H = 64;

function headerRuleWidth(font, text, x, size, w, margin) {
  const chev = Math.round(size * 0.82 * 100) / 100;
  const textX = x + chev + 10;
  const textW = measure(font, text, size);
  const x1 = textX + textW + 16;
  return Math.max(0, w - margin - x1);
}

export function render(data, ctx = {}) {
  const font = ctx.font;
  const header = sectionHeader(font, {
    text: "PROJECTS",
    x: 30,
    y: 44,
    ruleWidth: headerRuleWidth(font, "PROJECTS", 30, 22, W, 30),
  });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Projects">`,
    header,
    `</svg>`,
  ].join("\n");
}

export default { render };