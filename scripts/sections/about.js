// ABOUT card (SPEC §6.2). Dark card: pixel "> ABOUT" header, bold name,
// mono status + meta row, deterministic identicon tile seeded from the login.

import {
  cardAlt,
  borderStrong,
  textPrimary,
  textMuted,
  green,
  blue,
  purple,
  amber,
  MONO_STACK,
  SANS_STACK,
} from "../lib/palette.js";
import { esc, card, sectionHeader, star, identicon } from "../lib/svg.js";
import { STATUS as CONFIG_STATUS } from "../config.js";

const MONO_ADV = 0.6; // approximate monospace advance (em)

function monoWidth(text, size) {
  return String(text).length * size * MONO_ADV;
}

export function render(data, ctx = {}) {
  const [w, h] = ctx.config?.DIMS?.about || [1000, 150];
  const user = data.user || {};
  const stats = data.stats || {};
  const font = ctx.font;
  const status = ctx.config?.STATUS || CONFIG_STATUS;

  const name = user.name || "Aakif Mudel";
  const location = user.location || "India";
  const followers = user.followers ?? 0;
  const publicRepos = user.publicRepos ?? 0;
  const stars = stats.starsTotal ?? 0;

  const metaSize = 14;
  const metaY = 138;
  // Meta reads `India · 16 followers · 67 repositories · ★ 33 stars`, exactly
  // one space between each token: the trailing space in `prefix` sits before
  // the star, and one monospace space sits between the star and the count.
  const prefix = `${location} · ${followers} followers · ${publicRepos} repositories · `;
  const suffix = `${stars} stars`;
  const prefixW = monoWidth(prefix, metaSize);
  const starSize = 14;
  const spaceW = metaSize * MONO_ADV;
  const starCx = 40 + prefixW + starSize / 2;
  const starCy = metaY - metaSize * 0.35;
  const suffixX = 40 + prefixW + starSize + spaceW;

  const tileSize = 84;
  const tileX = w - 40 - tileSize;
  const tileY = (h - tileSize) / 2;

  const tile = identicon(font, {
    seed: user.login || "ItsAakif",
    size: tileSize,
    x: tileX,
    y: tileY,
    colors: [green, blue, purple, amber],
  });

  const style = `<style>.mono{font-family:${MONO_STACK};}.nm{font-family:${SANS_STACK};font-weight:700;}</style>`;

  const header = sectionHeader(font, { text: "ABOUT", x: 40, y: 44 });
  const nameEl = `<text class="nm" x="40" y="88" font-size="30" fill="${textPrimary}">${esc(name)}</text>`;
  const statusEl = `<text class="mono" x="40" y="116" font-size="15" fill="${textMuted}">${esc(status)}</text>`;
  const metaPrefix = `<text class="mono" x="40" y="${metaY}" font-size="${metaSize}" fill="${textMuted}">${esc(prefix)}</text>`;
  const metaStar = star(starCx, starCy, starSize, textMuted);
  const metaSuffix = `<text class="mono" x="${Math.round(suffixX)}" y="${metaY}" font-size="${metaSize}" fill="${textMuted}">${esc(suffix)}</text>`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="About ${esc(name)}">`,
    style,
    card(w, h, { fill: cardAlt, stroke: borderStrong, rx: 12 }),
    header,
    nameEl,
    statusEl,
    metaPrefix,
    metaStar,
    metaSuffix,
    tile,
    `</svg>`,
  ].join("\n");
}

export default { render };
