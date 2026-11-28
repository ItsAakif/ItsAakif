// Snapshot cache: read/write data/profile.json (SPEC §8, T4).

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

/** @returns {Promise<object>} parsed profile snapshot */
export async function readProfile(path) {
  const text = await readFile(path, "utf8");
  return JSON.parse(text);
}

/** Pretty JSON (2-space) + trailing newline. */
export async function writeProfile(path, obj) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(obj, null, 2)}\n`, "utf8");
}

export default { readProfile, writeProfile };
