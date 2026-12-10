// Derived statistics (SPEC §8.3). Pure functions — no I/O.

import { colorFor } from "./languages.js";

/**
 * days: [{ date, count }] oldest-first -> { currentStreak, longestStreak }.
 * When `todayIso` (yyyy-mm-dd) is supplied, future padded days are dropped and
 * an all-zero today is granted grace (its contributions may not have landed).
 */
export function streaks(days, todayIso) {
  let list = [...days].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  if (todayIso) list = list.filter((d) => !(d.date > todayIso));
  let longest = 0;
  let run = 0;
  for (const d of list) {
    if ((d.count || 0) > 0) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }
  // Current streak: trailing run of active days.
  let current = 0;
  let i = list.length - 1;
  if (todayIso && i >= 0 && list[i].date === todayIso && (list[i].count || 0) === 0) {
    i -= 1;
  }
  for (; i >= 0; i--) {
    if ((list[i].count || 0) > 0) current += 1;
    else break;
  }
  return { currentStreak: current, longestStreak: longest };
}

/** Sum of stargazers across repos (accepts REST-shaped or normalized repos). */
export function starTotal(repos) {
  return (repos || []).reduce(
    (sum, r) => sum + (r?.stargazers_count ?? r?.stars ?? 0),
    0,
  );
}

/** { language: bytes } -> [{ name, color, bytes }] sorted desc */
export function aggregateLanguages(map) {
  return Object.entries(map || {})
    .map(([name, bytes]) => ({ name, color: colorFor(name), bytes }))
    .sort((a, b) => b.bytes - a.bytes);
}

/** count -> heatmap level 0..4 */
export function levelFor(count) {
  if (!count || count <= 0) return 0;
  if (count < 3) return 1;
  if (count < 6) return 2;
  if (count < 10) return 3;
  return 4;
}

/** days -> [level, ...] (0..4) */
export function heatmapLevels(days) {
  return (days || []).map((d) => levelFor(typeof d === "number" ? d : d?.count));
}

/** Flatten weeks[].days[] -> days[] */
export function flattenCalendar(weeks) {
  return (weeks || []).flatMap((w) => w.days || []);
}

export default { streaks, starTotal, aggregateLanguages, heatmapLevels, levelFor, flattenCalendar };
