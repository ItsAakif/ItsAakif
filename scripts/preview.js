// Preview harness (SPEC §8.7): writes preview.html that mirrors the README on
// a GitHub-dark page — GitHub's 813px column, the header art, the social chip
// row, hero embed + caption + link row, about/stats, the projects header and
// the 10 clickable 2-up project rows, activity, and the footer.

import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { ASSETS_DIR, CURATED } from "./config.js";

const TAGLINE = "I love building and learning about things that confuse me.";

const SOCIALS = [
  { label: "Portfolio", href: "https://aakifmudel.xyz/", file: "socials/portfolio.svg" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/aakifmudel",
    file: "socials/linkedin.svg",
  },
  { label: "Email", href: "mailto:aakifmudel@gmail.com", file: "socials/email.svg" },
  { label: "Dev.to", href: "https://dev.to/itsaakif", file: "socials/devto.svg" },
];

const HERO_ALT =
  "Animated pixel room: a window with the live India weather, a chalkboard of current obsessions, a monitor scrolling recent commits, and a shelf of language books";
const CAPTION =
  "The window shows the weather in India right now. The monitor scrolls my latest commits; " +
  "the shelf holds a book for each language I write.";

function projectPairs() {
  const rows = [];
  for (let i = 0; i < CURATED.length; i += 2) rows.push(CURATED.slice(i, i + 2));
  return rows;
}

export async function buildHtml(dir = ASSETS_DIR) {
  const base = String(dir).replace(/\\/g, "/");
  const img = (file, alt, attrs = 'width="100%"') =>
    `<img src="${base}/${file}" ${attrs} alt="${alt}">`;

  const blocks = [];

  blocks.push(
    `  <p class="embed">${img("header.svg", "Aakif Mudel — I love building and learning about things that confuse me.")}</p>`,
  );

  const socials = SOCIALS.map(
    (s) => `<a href="${s.href}">${img(s.file, s.label, 'width="24%"')}</a>`,
  ).join(" ");
  blocks.push(`  <p class="socials">${socials}</p>`);

  blocks.push(`  <p class="embed">${img("hero.svg", HERO_ALT)}</p>`);
  blocks.push(`  <p class="caption">${CAPTION}</p>`);
  blocks.push(
    `  <p class="links"><a href="https://github.com/ItsAakif">GitHub</a> · <a href="https://aakifmudel.xyz/">Website</a></p>`,
  );

  blocks.push(`  <p class="embed">${img("about.svg", "About Aakif Mudel")}</p>`);
  blocks.push(
    `  <p class="embed">${img("stats.svg", "Contribution, commit, star and streak stats")}</p>`,
  );
  blocks.push(`  <p class="embed">${img("projects-header.svg", "Projects")}</p>`);

  for (const pair of projectPairs()) {
    const cards = pair
      .map((p) => `<a href="${p.url}">${img(`projects/${p.key}.svg`, p.name, 'width="49%"')}</a>`)
      .join(" ");
    blocks.push(`  <p class="row">${cards}</p>`);
  }

  blocks.push(
    `  <p class="embed">${img("activity.svg", "Contribution heatmap and streak stats")}</p>`,
  );
  blocks.push(`  <hr>`);
  blocks.push(
    `  <p>Most of these are MIT licensed. Issues and pull requests are welcome.</p>`,
  );
  blocks.push(
    `  <p class="footer"><sub>pixel studio · generated from my GitHub data</sub></p>`,
  );

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pixel Studio — preview</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { background:#0d1117; color:#e6edf3; margin:0;
         font-family:-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
         font-size:16px; line-height:1.5; }
  .wrap { max-width:877px; margin:0 auto; padding:32px; }
  p { margin:0 0 16px; }
  p.embed { margin:16px 0; }
  p.embed img { width:100%; display:block; }
  p.socials { text-align:center; margin:8px 0 16px; }
  p.socials a { margin:0; }
  p.socials img { vertical-align:middle; }
  p.row { text-align:center; margin:0 0 12px; }
  p.row img { vertical-align:middle; max-width:49%; }
  p.caption { color:#c9d1d9; }
  a { color:#58a6ff; text-decoration:none; }
  a:hover { text-decoration:underline; }
  hr { border:0; border-top:1px solid #21262d; margin:24px 0 16px; }
  .footer { text-align:center; color:#8b949e; margin:16px 0; }
</style>
</head>
<body>
<div class="wrap">
${blocks.join("\n")}
</div>
</body>
</html>
`;
}

export async function writePreview(dir = ASSETS_DIR, outFile = "preview.html") {
  const html = await buildHtml(dir);
  await writeFile(outFile, html, "utf8");
  console.log(`wrote ${outFile}`);
  return outFile;
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  writePreview().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

export default { buildHtml, writePreview };