// HERO section (SPEC §6.1 / T7). An original animated pixel room.
// Pure renderer: no I/O, deterministic for a given `data`. All motion is
// CSS-only and gated behind `prefers-reduced-motion: no-preference`. Every
// animated element has a valid static rest state.

import {
  room,
  borderStrong,
  textMuted,
  MONO_STACK,
  COMMIT_COLORS,
} from "../lib/palette.js";
import { esc, pixelText } from "../lib/svg.js";
import { measure } from "../lib/font.js";

const W = 1000;
const H = 460;
const FLOOR_Y = 320;

const MONO_ADV = 0.6;

const CHALK = "#dbe7d5";
const BOARD_FACE = "#22382a";
const BOARD_FRAME = "#7a5a34";

/** Plain rect helper. */
function r(x, y, w, h, fill, extra = "") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;
}

/** Truncate a monospace string to roughly fit `maxWidth` px, ending in "...". */
function truncateMono(text, size, maxWidth) {
  const maxChars = Math.floor(maxWidth / (size * MONO_ADV));
  const s = String(text ?? "");
  if (s.length <= maxChars) return s;
  return `${s.slice(0, Math.max(0, maxChars - 3))}...`;
}

function wall() {
  let out = r(0, 0, W, FLOOR_Y, room.wall);
  for (let x = 0; x < W; x += 40) out += r(x, 0, 16, FLOOR_Y, room.wallStripe);
  return out;
}

function floor() {
  let out = r(0, FLOOR_Y, W, H - FLOOR_Y, room.floor);
  let i = 0;
  for (let y = FLOOR_Y + 22; y < H; y += 24) {
    out += r(0, y, W, 2, room.floorLine);
    const seamX = 150 + ((i * 230) % 720);
    out += r(seamX, y + 3, 2, 19, room.floorLine);
    i += 1;
  }
  return out;
}

function cloud(x, y) {
  return (
    r(x - 8, y + 18, 12, 8, room.windowCloud) +
    r(x, y + 12, 64, 12, room.windowCloud) +
    r(x + 12, y + 2, 34, 12, room.windowCloud) +
    r(x + 60, y + 16, 12, 10, room.windowCloud)
  );
}

function sun(x, y) {
  return (
    r(x + 8, y, 24, 8, room.windowSun) +
    r(x, y + 8, 40, 24, room.windowSun) +
    r(x + 8, y + 32, 24, 8, room.windowSun)
  );
}

function windowArt() {
  const fx = 45;
  const fy = 52;
  const fw = 230;
  const fh = 188;
  const frame = "#2a2018";
  const sx = fx + 12;
  const sy = fy + 12;
  const sw = fw - 24;
  const sh = fh - 24;

  let out = r(fx, fy, fw, fh, frame);
  out += r(sx, sy, sw, sh, room.windowSky);
  // 4-pane mullions
  out += r(sx + sw / 2 - 5, sy, 10, sh, frame);
  out += r(sx, sy + sh / 2 - 5, sw, 10, frame);
  // weather art
  out += `<g id="weatherShimmer">${cloud(sx + 20, sy + 18)}</g>`;
  out += `<g id="sunGlow">${sun(sx + sw - 62, sy + 12)}</g>`;
  // sill
  out += r(fx - 10, fy + fh, fw + 20, 14, room.sill);
  out += r(fx - 10, fy + fh + 11, fw + 20, 5, room.deskLeg);
  return out;
}

// Green chalkboard on the wall: wooden frame, chalk tray, and the current
// obsession copy in a chalk-coloured monospace stack.
function chalkboard(font) {
  const bx = 296;
  const by = 34;
  const bw = 448;
  const bh = 132;
  const frame = 12;
  const faceX = bx + frame;
  const faceY = by + frame;
  const faceW = bw - frame * 2;
  const faceH = bh - frame * 2;

  let out = `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="4" fill="${BOARD_FRAME}"/>`;
  out += r(faceX, faceY, faceW, faceH, BOARD_FACE);
  out += `<rect x="${faceX}" y="${faceY}" width="${faceW}" height="${faceH}" fill="none" stroke="#1a2a20" stroke-width="2"/>`;
  // chalk tray under the frame
  out += r(bx, by + bh, bw, 10, "#6b4c2a");
  out += r(bx, by + bh, bw, 2, "#8a6a40");
  out += `<rect x="${bx + 44}" y="${by + bh + 2}" width="34" height="5" rx="2" fill="${CHALK}"/>`;
  out += `<rect x="${bx + bw - 98}" y="${by + bh + 1}" width="52" height="8" rx="2" fill="#4a3a2a"/>`;
  out += `<rect x="${bx + bw - 98}" y="${by + bh + 1}" width="52" height="3" rx="1.5" fill="#6b5240"/>`;

  const tx = bx + 28;
  const title = "CURRENT OBSESSION";
  const titleSize = 18;
  const titleY = 72;
  const titleW = measure(font, title, titleSize);
  const titleX = faceX + faceW / 2;
  const titleLeft = Math.round((titleX - titleW / 2) * 100) / 100;
  out += pixelText(font, title, {
    x: titleX,
    y: titleY,
    size: titleSize,
    fill: CHALK,
    anchor: "middle",
  });
  out += `<rect x="${titleLeft}" y="79" width="${Math.round(titleW * 100) / 100}" height="2" fill="${CHALK}" opacity="0.65"/>`;

  const lines = [
    { text: "learning and building local-first AI systems", size: 13, y: 102, tick: true },
    { text: "recreating results from the latest research papers", size: 13, y: 124, tick: true },
    { text: "staying up to date with new breakthroughs", size: 13, y: 146, tick: true },
  ];
  for (const line of lines) {
    if (line.tick) {
      out += `<path d="M312 ${line.y - 7}l5 3l-5 3" fill="none" stroke="${CHALK}" stroke-width="1.6"/>`;
    }
    out += `<text x="${tx}" y="${line.y}" font-family="${MONO_STACK}" font-size="${line.size}" fill="${CHALK}">${esc(line.text)}</text>`;
  }
  return out;
}

function clock() {
  const cx = 930;
  const cy = 72;
  const rad = 30;
  let out = `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${room.clockFace}" stroke="${room.clockHand}" stroke-width="2"/>`;
  out += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 17}" stroke="${room.clockHand}" stroke-width="4" stroke-linecap="square"/>`;
  out += `<line x1="${cx}" y1="${cy}" x2="${cx + 13}" y2="${cy + 4}" stroke="${room.clockHand}" stroke-width="3" stroke-linecap="square"/>`;
  out += `<g id="clockSecond"><rect x="${cx - 1.2}" y="${cy - 24}" width="2.4" height="24" fill="${room.clockHand}"/></g>`;
  out += `<circle cx="${cx}" cy="${cy}" r="3" fill="${room.clockHand}"/>`;
  return out;
}

/** Relative luminance of an sRGB hex colour (WCAG 2.x). */
function luminance(hex) {
  const raw = String(hex).replace("#", "");
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : raw;
  const channels = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const lin = channels.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

/** WCAG contrast ratio between two hex colours. */
function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Pick the candidate ink with the highest WCAG contrast against `bg`. */
function inkFor(bg) {
  const candidates = ["#0d1117", "#f0f6fc", "#000000"];
  let best = candidates[0];
  let bestRatio = contrast(bg, best);
  for (const ink of candidates.slice(1)) {
    const ratio = contrast(bg, ink);
    if (ratio > bestRatio) {
      best = ink;
      bestRatio = ratio;
    }
  }
  return best;
}

function shelf(languages) {
  const sx = 878;
  const sy = 170;
  const sw = 105;
  const sh = 8;
  const langs = (languages || []).slice(0, 6);
  const bookW = 13;
  const gap = 2;
  const total = langs.length * bookW + Math.max(0, langs.length - 1) * gap;
  let x = sx + (sw - total) / 2;
  let out = "";
  for (let i = 0; i < langs.length; i++) {
    const hgt = 46 + (i % 3) * 6;
    const color = langs[i].color || "#8b949e";
    const fullName = langs[i].name || "";
    // "Jupyter Notebook" cannot fit legibly on a 13px spine.
    const label = fullName === "Jupyter Notebook" ? "Jupyter" : fullName;
    out += r(x, sy - hgt, bookW, hgt, color);
    out += `<rect x="${x + 10}" y="${sy - hgt + 4}" width="2" height="${hgt - 8}" fill="#ffffff" fill-opacity="0.25"/>`;
    if (label) {
      const cx = x + bookW / 2;
      const size = Math.max(4.5, Math.min(6.5, (hgt - 10) / (label.length * 0.6)));
      out += `<text transform="translate(${cx} ${sy - 5}) rotate(-90)" text-anchor="start" dominant-baseline="middle" font-family="${MONO_STACK}" font-size="${size}" fill="${inkFor(color)}">${esc(label)}</text>`;
    }
    x += bookW + gap;
  }
  out += r(sx, sy, sw, sh, room.floorPlank);
  out += r(sx, sy + sh - 2, sw, 2, room.floorLine);
  const title = `Languages: ${langs.map((l) => l.name || "").join(", ")}`;
  return `<g id="books"><title>${esc(title)}</title>${out}</g>`;
}

function desk() {
  let out = r(545, 330, 445, 18, room.deskTop);
  out += r(545, 344, 445, 4, room.deskLeg);
  out += r(560, 348, 22, 98, room.deskLeg);
  out += r(953, 348, 22, 98, room.deskLeg);
  return out;
}

function monitor(data) {
  const bx = 598;
  const by = 182;
  const bw = 280;
  const bh = 148;
  const scrX = 608;
  const scrY = 192;
  const scrW = 260;
  const scrH = 126;

  let out = `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="5" fill="${room.monitorBezel}"/>`;
  out += `<rect x="${scrX}" y="${scrY}" width="${scrW}" height="${scrH}" fill="${room.monitorScreen}"/>`;

  const contentX = scrX + 12;
  const headerY = scrY + 22;
  const header = "$ git log --oneline";
  let content = `<text x="${contentX}" y="${headerY}" font-family="${MONO_STACK}" font-size="13" fill="${textMuted}">${esc(header)}</text>`;
  const caretX = contentX + Math.round(header.length * 13 * MONO_ADV) + 5;
  content += `<rect id="screenCaret" x="${caretX}" y="${headerY - 10}" width="7" height="12" fill="${textMuted}"/>`;

  // Six on-screen commit lines: the first five curated projects plus StopTheCap
  // (vault is skipped so the StopTheCap research project stays visible).
  const all = data.projects || [];
  const projects = (all[6] ? [...all.slice(0, 5), all[6]] : all.slice(0, 5)).slice(0, 6);
  let y = headerY + 18;
  for (let i = 0; i < projects.length; i++) {
    const p = projects[i];
    const prefix = `${p.name || p.key || "repo"}: `;
    const subject = (p.latestCommit && p.latestCommit.message) || "initial commit";
    const line = truncateMono(prefix + subject, 12, scrW - 24);
    const color = COMMIT_COLORS[i % COMMIT_COLORS.length];
    content += `<text x="${contentX}" y="${y}" font-family="${MONO_STACK}" font-size="12" fill="${color}">${esc(line)}</text>`;
    y += 15;
  }

  out += `<g clip-path="url(#screenClip)"><g id="screenContent">${content}</g></g>`;
  return out;
}

function lamp() {
  let out = `<polygon points="905,222 945,222 955,262 895,262" fill="${room.lampShade}"/>`;
  out += r(924, 262, 6, 62, room.lampArm);
  out += `<circle cx="927" cy="262" r="4" fill="${room.lampArm}"/>`;
  out += r(909, 324, 36, 6, room.lampArm);
  return out;
}

// A single pixel leaf as a short diagonal staircase of rects, mirrored by
// `dir` (+1 right, -1 left) and rooted at the stem x. Overlapping steps read as
// one solid, pointed leaf.
function leaf(cx, y, dir) {
  const steps = [
    { dx: 1, dy: -7, w: 14, h: 12, c: room.plantLeaf },
    { dx: 12, dy: -16, w: 12, h: 12, c: room.plantLeaf },
    { dx: 22, dy: -24, w: 9, h: 10, c: room.plantLeafDark },
    { dx: 30, dy: -30, w: 6, h: 7, c: room.plantLeafDark },
  ];
  let out = "";
  for (const s of steps) {
    const sx = dir > 0 ? cx + s.dx : cx - s.dx - s.w;
    out += r(sx, y + s.dy, s.w, s.h, s.c);
  }
  return out;
}

function plant() {
  const cx = 505;
  const stemTop = 224;
  // pot (terracotta)
  let out = "";
  out += `<polygon points="471,333 539,333 533,385 477,385" fill="${room.pot}"/>`;
  out += r(465, 325, 80, 10, room.pot);
  out += r(473, 381, 62, 5, "#8f4f16");
  // vertical stem with symmetric leaf clusters (animated group)
  let f = r(cx - 3, stemTop, 6, 109, room.plantLeafDark);
  for (const y of [317, 293, 269, 247]) {
    f += leaf(cx, y, 1);
    f += leaf(cx, y, -1);
  }
  f += r(cx - 5, stemTop - 6, 10, 12, room.plantLeaf);
  out += `<g id="plant">${f}</g>`;
  return out;
}

function cat() {
  let out = "";
  // tail behind body (animated)
  out += `<g id="catTail">${r(926, 403, 26, 9, room.catDark)}${r(944, 385, 9, 27, room.catDark)}</g>`;
  // body + haunch
  out += `<rect x="866" y="387" width="64" height="54" rx="10" fill="${room.catBody}"/>`;
  out += `<rect x="856" y="407" width="28" height="34" rx="8" fill="${room.catBody}"/>`;
  // head
  out += `<rect x="884" y="355" width="46" height="38" rx="8" fill="${room.catBody}"/>`;
  // ears as paths
  out += `<path d="M886 359L886 341L900 356Z" fill="${room.catBody}"/>`;
  out += `<path d="M928 359L928 341L914 356Z" fill="${room.catBody}"/>`;
  out += `<path d="M890 357L890 348L896 355Z" fill="${room.catDark}"/>`;
  out += `<path d="M924 357L924 348L918 355Z" fill="${room.catDark}"/>`;
  // face + stripes + feet
  out += r(894, 369, 5, 7, "#1a1208");
  out += r(914, 369, 5, 7, "#1a1208");
  out += r(905, 381, 6, 4, room.catDark);
  out += r(872, 395, 8, 18, room.catDark);
  out += r(890, 391, 8, 14, room.catDark);
  out += r(870, 435, 18, 8, room.catDark);
  out += r(902, 435, 18, 8, room.catDark);
  return out;
}

function styleBlock(staticMotion) {
  if (staticMotion) return "";
  return `<style>@media (prefers-reduced-motion: no-preference){
#screenContent{animation:screenScroll 16s ease-in-out infinite}
#screenCaret{animation:screenBlink 1.1s steps(1,end) infinite}
#plant{animation:plantSway 6s ease-in-out infinite;transform-box:view-box;transform-origin:505px 330px}
#catTail{animation:catFlick 3.4s ease-in-out infinite;transform-box:view-box;transform-origin:926px 407px}
#sunGlow{animation:sunPulse 5s ease-in-out infinite}
#clockSecond{animation:clockSpin 60s linear infinite;transform-box:view-box;transform-origin:930px 72px}
#weatherShimmer{animation:shimmer 4s ease-in-out infinite}
@keyframes screenScroll{0%,12%{transform:translateY(0)}50%,62%{transform:translateY(-18px)}100%{transform:translateY(0)}}
@keyframes screenBlink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes plantSway{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}
@keyframes catFlick{0%,100%{transform:rotate(-10deg)}40%{transform:rotate(12deg)}70%{transform:rotate(2deg)}}
@keyframes sunPulse{0%,100%{opacity:.85}50%{opacity:1}}
@keyframes clockSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes shimmer{0%,100%{opacity:1}50%{opacity:.65}}
}</style>`;
}

export function render(data, ctx = {}) {
  const [w, h] = ctx.config?.DIMS?.hero || [W, H];
  const font = ctx.font;
  const staticMotion =
    ctx.reducedMotionStatic === true || ctx.config?.reducedMotionStatic === true;

  const name = (data.user && data.user.name) || "Aakif Mudel";
  const languages = data.languages || [];

  const defs =
    `<defs>` +
    `<clipPath id="roomClip"><rect x="0" y="0" width="${w}" height="${h}" rx="16"/></clipPath>` +
    `<clipPath id="screenClip"><rect x="608" y="192" width="260" height="126" rx="2"/></clipPath>` +
    `</defs>`;

  const body = [
    wall(),
    floor(),
    windowArt(),
    chalkboard(font),
    clock(),
    shelf(languages),
    desk(),
    monitor(data),
    lamp(),
    plant(),
    cat(),
  ].join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Animated pixel room of ${esc(name)}">`,
    defs,
    styleBlock(staticMotion),
    `<g clip-path="url(#roomClip)">${body}</g>`,
    `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="16" fill="none" stroke="${borderStrong}" stroke-width="1"/>`,
    `</svg>`,
  ].join("\n");
}

export default { render };