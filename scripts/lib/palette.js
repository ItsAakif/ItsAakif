// Design tokens — palette (SPEC §5.1). GitHub dark, dark cards only (Decision D1).

export const canvas = "#0d1117"; // card bg
export const cardAlt = "#161b22"; // card bg (alt rows/tiles)
export const border = "#21262d"; // card border
export const borderStrong = "#30363d"; // dividers / bezel
export const textPrimary = "#e6edf3";
export const textMuted = "#8b949e";
export const textDim = "#6e7681";
export const green = "#3fb950"; // accent / headers / star
export const greenBright = "#4ade80"; // header glow (optional)
export const blue = "#58a6ff"; // links / info
export const yellow = "#d29922";
export const amber = "#e3b341";
export const red = "#f85149";
export const purple = "#bc8cff";
export const pink = "#f778ba";
export const monoBg = "#010409"; // monitor screen / code bg

// Heatmap levels (empty -> 4). Level 0 is a border-grey, deliberately distinct
// from the card fill (#161b22) so empty cells still read as a visible grid.
export const HEATMAP_LEVELS = ["#21262d", "#0e4429", "#006d32", "#26a641", "#39d353"];

// Commit-line colours, assigned per curated repo key by index (SPEC §5.1).
export const COMMIT_COLORS = [
  "#3fb950", // green
  "#58a6ff", // blue
  "#d29922", // yellow
  "#bc8cff", // purple
  "#f778ba", // pink
  "#f85149", // red
  "#56d4dd", // cyan
];

// Room-specific subset (SPEC §5.1). Used by future sections (hero).
export const room = {
  wall: "#1b2436",
  wallStripe: "#182030",
  floor: "#5c3a1e",
  floorPlank: "#6b4423",
  floorLine: "#462c15",
  windowSky: "#56aef5",
  windowCloud: "#eef4fb",
  windowSun: "#f5d76e",
  sill: "#8b5a2b",
  deskTop: "#8b5a2b",
  deskLeg: "#6b4423",
  monitorBezel: "#3a4150",
  monitorScreen: "#0b0f16",
  lampShade: "#e6c34a",
  lampArm: "#8b93a1",
  plantLeaf: "#2ea043",
  plantLeafDark: "#1f7a33",
  pot: "#b5651d",
  catBody: "#e08a3c",
  catDark: "#c47a30",
  clockFace: "#f0f6fc",
  clockHand: "#30363d",
  plaqueBg: "#0e1117",
  plaqueBorder: "#3a4457",
  plaqueText: "#f0e6cf",
};

// CSS font stacks permitted inside <img> SVG (resolve locally; no @font-face).
export const MONO_STACK = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
export const SANS_STACK =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";

export default {
  canvas,
  cardAlt,
  border,
  borderStrong,
  textPrimary,
  textMuted,
  textDim,
  green,
  greenBright,
  blue,
  yellow,
  amber,
  red,
  purple,
  pink,
  monoBg,
  HEATMAP_LEVELS,
  COMMIT_COLORS,
  room,
  MONO_STACK,
  SANS_STACK,
};
