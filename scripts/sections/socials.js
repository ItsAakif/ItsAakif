// SOCIALS row (replaces the four shields.io badges). One standalone chip SVG
// per link, each 200x48, so every chip can be wrapped in its own clickable
// <a> in the README. Icons are drawn locally as SVG paths (no remote glyphs).

import { textPrimary, blue, red, MONO_STACK } from "../lib/palette.js";
import { esc } from "../lib/svg.js";

const W = 200;
const H = 48;
const BG = "#21262d";
const BORDER = "#30363d";

/** Portfolio: a little pixel browser/monitor window. */
function iconPortfolio(color, bg) {
  return (
    `<path d="M2 4h20v13h-20z" fill="${color}"/>` +
    `<path d="M4 6h16v9h-16z" fill="${bg}"/>` +
    `<path d="M10 17h4v3h-4z" fill="${color}"/>` +
    `<path d="M7 20h10v2h-10z" fill="${color}"/>`
  );
}

/** LinkedIn: the "in" mark built from block paths. */
function iconLinkedIn(color) {
  return (
    `<g fill="${color}">` +
    `<path d="M3 3h4v3h-4z"/>` +
    `<path d="M3 8h4v13h-4z"/>` +
    `<path d="M9 8h2v13h-2z"/>` +
    `<path d="M9 8h7v2h-7z"/>` +
    `<path d="M14 8h2v13h-2z"/>` +
    `</g>`
  );
}

/** Email: an envelope outline. */
function iconEmail(color) {
  return (
    `<path d="M2 5h20v14h-20z" fill="none" stroke="${color}" stroke-width="2"/>` +
    `<path d="M2 5l10 7.5l10-7.5" fill="none" stroke="${color}" stroke-width="2"/>`
  );
}

/** Dev.to: a terminal window with a prompt caret. */
function iconDevTo(color) {
  return (
    `<path d="M3 2.5h18v19h-18z" fill="none" stroke="${color}" stroke-width="2"/>` +
    `<path d="M7 8l4 4l-4 4" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="square"/>` +
    `<path d="M13 16h5" fill="none" stroke="${color}" stroke-width="2"/>`
  );
}

function chipSvg({ label, color, icon, bg = BG }) {
  const labelSize = 15;
  const iconW = 24;
  const iconH = 24;
  const gap = 10;
  const labelW = label.length * labelSize * 0.6;
  const startX = (W - (iconW + gap + labelW)) / 2;
  const iconY = (H - iconH) / 2;
  const textX = startX + iconW + gap;
  const baseline = H / 2 + labelSize * 0.35;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">`,
    `<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="8" fill="${BG}" stroke="${BORDER}" stroke-width="1.5"/>`,
    `<g transform="translate(${Math.round(startX * 100) / 100} ${Math.round(iconY * 100) / 100})">${icon(color, bg)}</g>`,
    `<text x="${Math.round(textX * 100) / 100}" y="${Math.round(baseline * 100) / 100}" font-family="${MONO_STACK}" font-size="${labelSize}" fill="${textPrimary}">${esc(label)}</text>`,
    `</svg>`,
  ].join("\n");
}

const SOCIALS = [
  { file: "socials/portfolio.svg", label: "Portfolio", color: blue, icon: iconPortfolio },
  { file: "socials/linkedin.svg", label: "LinkedIn", color: blue, icon: iconLinkedIn },
  { file: "socials/email.svg", label: "Email", color: red, icon: iconEmail },
  { file: "socials/devto.svg", label: "Dev.to", color: textPrimary, icon: iconDevTo },
];

export function renderAll(data, ctx = {}) {
  return SOCIALS.map((s) => ({
    file: s.file,
    svg: chipSvg({ label: s.label, color: s.color, icon: s.icon }),
  }));
}

export default { renderAll };