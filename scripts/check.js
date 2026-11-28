// Static verifier (SPEC §11 / T6).
// Asserts every assets/**/*.svg: <svg> root + balanced <g>; no external/remote
// references and no <script>; and no *.py files anywhere.
// Prints OK and exits 0, else prints failures and exits non-zero.

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const ASSETS_DIR = "assets";
const FORBIDDEN = [
  'href="http',
  'xlink:href="http',
  "@font-face",
  "url(http",
  "<image",
  "<script",
];
const IGNORED_DIRS = new Set(["node_modules", ".git"]);
const failures = [];

async function collectSvgs(dir, out) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return; // no assets dir -> nothing to check
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await collectSvgs(path, out);
    else if (entry.isFile() && entry.name.endsWith(".svg")) out.push(path);
  }
}

async function checkSvgs() {
  const svgs = [];
  await collectSvgs(ASSETS_DIR, svgs);
  for (const file of svgs) {
    const name = file.replace(/\\/g, "/");
    const text = await readFile(file, "utf8");
    if (!text.trimStart().startsWith("<svg")) failures.push(`${name}: missing <svg root`);

    const openG = (text.match(/<g[\s>]/g) || []).length;
    const closeG = (text.match(/<\/g>/g) || []).length;
    if (openG !== closeG) failures.push(`${name}: unbalanced <g> (${openG} open, ${closeG} close)`);

    for (const pattern of FORBIDDEN) {
      if (text.includes(pattern)) failures.push(`${name}: forbidden reference "${pattern}"`);
    }
  }
}

async function collectPyFiles(dir, out) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      await collectPyFiles(join(dir, entry.name), out);
    } else if (entry.isFile() && entry.name.endsWith(".py")) {
      out.push(join(dir, entry.name));
    }
  }
}

async function main() {
  await checkSvgs();
  const pyFiles = [];
  await collectPyFiles(".", pyFiles);
  for (const file of pyFiles) failures.push(`python file present: ${file}`);

  if (failures.length) {
    console.error("FAIL");
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log("OK");
  process.exit(0);
}

main().catch((err) => {
  console.error("FAIL");
  console.error(err);
  process.exit(1);
});