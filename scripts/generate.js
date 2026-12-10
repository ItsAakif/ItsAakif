// CLI entry (SPEC §8.6 / T11). Full switches: --offline, --only, --out,
// --data, --preview. Online path: fetch -> compute -> write snapshot -> render.
// Any fetch failure falls back to the previous snapshot, marks meta.partial,
// warns, and continues. Exit 1 only when there is neither network data nor a
// snapshot. No timestamps are ever written inside an SVG.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import * as config from "./config.js";
import { loadFont } from "./lib/font.js";
import { readProfile, writeProfile } from "./lib/cache.js";
import { colorFor } from "./lib/languages.js";
import { flattenCalendar, streaks } from "./lib/compute.js";

// Render jobs, in README order. `socials` and `projects` each emit multiple
// standalone SVGs; the rest emit a single file each.
const JOB_ORDER = [
  "header",
  "socials",
  "hero",
  "about",
  "stats",
  "projects-header",
  "projects",
  "activity",
];
const SINGLE_JOBS = new Set([
  "header",
  "hero",
  "about",
  "stats",
  "projects-header",
  "activity",
]);

function parseArgs(argv) {
  const out = {
    offline: false,
    preview: false,
    only: null,
    data: config.DATA_PATH,
    outDir: config.ASSETS_DIR,
  };
  const parseOnly = (value) =>
    String(value || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--offline") out.offline = true;
    else if (arg === "--preview") out.preview = true;
    else if (arg.startsWith("--only=")) out.only = parseOnly(arg.slice("--only=".length));
    else if (arg === "--only") out.only = parseOnly(argv[++i]);
    else if (arg.startsWith("--data=")) out.data = arg.slice("--data=".length);
    else if (arg === "--data") out.data = argv[++i];
    else if (arg.startsWith("--out=")) out.outDir = arg.slice("--out=".length);
    else if (arg === "--out") out.outDir = argv[++i];
  }
  return out;
}

function skeletonProfile() {
  return {
    generatedAt: new Date().toISOString(),
    user: {
      login: config.LOGIN,
      name: "Aakif Mudel",
      location: "India",
      avatarUrl: "",
      bio: "",
      createdAt: null,
      followers: 0,
      publicRepos: 0,
    },
    stats: {
      commitsLastYear: 0,
      pullRequestsLastYear: 0,
      starsTotal: 0,
      allTimeContributions: 0,
      thisYearContributions: 0,
      currentStreak: 0,
      longestStreak: 0,
    },
    calendar: { totalContributions: 0, weeks: [] },
    projects: config.CURATED.map((c) => ({
      key: c.key,
      name: c.name,
      url: c.url,
      description: c.description,
      language: c.language,
      languageColor: colorFor(c.language),
      stars: 0,
      latestCommit: null,
      featured: c.featured,
    })),
    languages: [],
    weather: { code: 1, temperature: null, icon: "cloud-sun" },
    meta: { source: "github", partial: false, warnings: [] },
  };
}

/** Recompute streak stats from the loaded calendar (drops padded future days). */
function applyStreaks(data) {
  const todayIso = new Date().toISOString().slice(0, 10);
  if (data.calendar && Array.isArray(data.calendar.weeks)) {
    const st = streaks(flattenCalendar(data.calendar.weeks), todayIso);
    if (!data.stats) data.stats = {};
    data.stats.currentStreak = st.currentStreak;
    data.stats.longestStreak = st.longestStreak;
  }
}

/** Fetch + compute a fresh snapshot, merging onto `prev` when present. */
async function buildOnline(prev) {
  const gh = await import("./lib/github.js");
  const { fetchWeather } = await import("./lib/weather.js");
  const compute = await import("./lib/compute.js");

  const base = prev ? JSON.parse(JSON.stringify(prev)) : skeletonProfile();
  if (!base.meta) base.meta = { source: "github", partial: false, warnings: [] };
  const warnings = [];
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || null;
  const now = new Date();
  let successes = 0;

  const fail = (label, err) => {
    warnings.push(label);
    const name = err && err.name ? err.name : "Error";
    const msg = err && err.message ? err.message : String(err);
    console.warn(`warn: ${label} failed (${name}: ${msg}); keeping previous value`);
  };

  // 1) user profile
  try {
    base.user = { ...base.user, ...(await gh.fetchUser(token)) };
    successes += 1;
  } catch (err) {
    fail("user", err);
  }

  // 2) last 12 months of contributions + contribution calendar
  const from = new Date(now);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  try {
    const year = await gh.fetchYearContributions(token, from.toISOString(), now.toISOString());
    base.calendar = { totalContributions: year.total, weeks: year.weeks };
    base.stats.commitsLastYear = year.commitContributions ?? base.stats.commitsLastYear;
    base.stats.pullRequestsLastYear = year.pullRequestContributions ?? base.stats.pullRequestsLastYear;
    base.stats.thisYearContributions = year.total ?? base.stats.thisYearContributions;
    const st = compute.streaks(compute.flattenCalendar(year.weeks));
    base.stats.currentStreak = st.currentStreak;
    base.stats.longestStreak = st.longestStreak;
    successes += 1;
  } catch (err) {
    fail("contributions", err);
  }

  // 3) all-time contributions (per-year sum)
  try {
    const createdYear = base.user.createdAt
      ? new Date(base.user.createdAt).getUTCFullYear()
      : now.getUTCFullYear() - 5;
    const all = await gh.fetchAllTimeContributions(token, createdYear);
    base.stats.allTimeContributions = all.total;
    successes += 1;
  } catch (err) {
    fail("allTime", err);
  }

  // 4) repo stars
  let repos = null;
  try {
    repos = await gh.fetchStarTotals(token, config.LOGIN);
    base.stats.starsTotal = compute.starTotal(repos);
    successes += 1;
  } catch (err) {
    fail("repos", err);
  }

  // 5) aggregated languages
  if (repos) {
    try {
      const map = await gh.fetchLanguages(token, config.LOGIN, repos);
      base.languages = compute.aggregateLanguages(map);
      successes += 1;
    } catch (err) {
      fail("languages", err);
    }
  }

  // 6) weather
  try {
    base.weather = await fetchWeather(config.WEATHER);
    successes += 1;
  } catch (err) {
    fail("weather", err);
  }

  // 7) curated projects (merge live repo data onto curated fallback copy)
  if (!Array.isArray(base.projects)) base.projects = [];
  for (const curated of config.CURATED) {
    let project = base.projects.find((p) => p.key === curated.key);
    if (!project) {
      project = {
        key: curated.key,
        name: curated.name,
        url: curated.url,
        description: curated.description,
        language: curated.language,
        languageColor: colorFor(curated.language),
        stars: 0,
        latestCommit: null,
        featured: curated.featured,
      };
      base.projects.push(project);
    }

    const repo = repos
      ? repos.find((r) => String(r.name).toLowerCase() === curated.repo.toLowerCase())
      : null;
    if (repo) {
      project.name = curated.name;
      project.url = repo.url || curated.url;
      project.language = repo.language || curated.language;
      project.languageColor = colorFor(project.language);
      project.stars = repo.stars ?? project.stars ?? 0;
    } else if (repos) {
      warnings.push(`missingRepo:${curated.key}`);
    }
    // The hand-written curated description is authoritative for the grid; live
    // GitHub copy only fills a gap when the curated string is empty.
    project.description = curated.description || repo?.description || project.description;
    project.featured = curated.featured;

    try {
      const latest = await gh.fetchLatestCommit(token, config.LOGIN, curated.repo);
      if (latest) project.latestCommit = latest;
    } catch (err) {
      if (!(err && err.name === "NotFoundError")) warnings.push(`commit:${curated.key}`);
    }
  }

  base.generatedAt = now.toISOString();
  base.meta.source = "github";
  base.meta.partial = warnings.length > 0;
  base.meta.warnings = warnings;

  if (successes === 0 && !prev) {
    throw new Error("no network data available");
  }
  return base;
}

async function loadData(args) {
  let prev = null;
  try {
    prev = await readProfile(args.data);
  } catch {
    prev = null;
  }

  if (args.offline) {
    if (!prev) throw new Error(`offline mode but no snapshot at "${args.data}"`);
    return prev;
  }

  let next;
  try {
    next = await buildOnline(prev);
  } catch (err) {
    if (prev) {
      console.warn(`warn: online build failed (${err.message}); using snapshot "${args.data}"`);
      return {
        ...prev,
        meta: {
          ...(prev.meta || {}),
          partial: true,
          warnings: [...((prev.meta && prev.meta.warnings) || []), "network"],
        },
      };
    }
    throw err;
  }
  applyStreaks(next);
  await writeProfile(args.data, next);
  return next;
}

/** Render one job into an array of { file, svg } entries (paths relative to out). */
async function renderJob(name, data, ctx) {
  if (name === "socials") {
    const { renderAll } = await import("./sections/socials.js");
    return renderAll(data, ctx);
  }
  if (name === "projects") {
    const { renderAll } = await import("./sections/project-cards.js");
    return renderAll(data, ctx);
  }
  if (SINGLE_JOBS.has(name)) {
    const mod = await import(`./sections/${name}.js`);
    return [{ file: `${name}.svg`, svg: mod.render(data, ctx) }];
  }
  return null;
}

async function renderSections(args, data) {
  const font = await loadFont(config.FONT_PATH);
  const ctx = { font, config };
  const outDir = String(args.outDir).replace(/\\/g, "/");
  await mkdir(outDir, { recursive: true });

  const names = args.only && args.only.length ? args.only : JOB_ORDER;
  let wrote = 0;

  for (const name of names) {
    if (!JOB_ORDER.includes(name)) {
      console.warn(`warn: unknown section "${name}"`);
      continue;
    }
    let entries;
    try {
      entries = await renderJob(name, data, ctx);
    } catch (err) {
      if (err.code === "ERR_MODULE_NOT_FOUND") {
        console.warn(`warn: section "${name}" is not implemented yet; skipping`);
        continue;
      }
      throw err;
    }
    if (!entries) continue;

    for (const { file, svg } of entries) {
      const full = `${outDir}/${file}`;
      await mkdir(dirname(full), { recursive: true });
      await writeFile(full, svg, "utf8");
      console.log(`wrote ${full}`);
      wrote += 1;
    }
  }

  if (wrote === 0) console.warn("warn: no sections were written");
  return wrote;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const data = await loadData(args);
  // Recompute streaks from the loaded calendar so offline and online renders
  // agree. The padded final week contains future zero days; the ISO date lets
  // compute drop them (and grants today's not-yet-landed zero a grace day).
  applyStreaks(data);
  await renderSections(args, data);
  if (args.preview) {
    const { writePreview } = await import("./preview.js");
    await writePreview(args.outDir);
  }
}

main().catch((err) => {
  console.error(`error: ${err && err.message ? err.message : err}`);
  process.exit(1);
});