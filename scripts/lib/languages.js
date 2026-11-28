// github-linguist subset: language name -> colour hex (SPEC §5.3).
// Unknown languages fall back to #8b949e.

export const LANGUAGE_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Rust: "#dea584",
  "C#": "#178600",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Dart: "#00B4AB",
  Kotlin: "#A97BFF",
  Shell: "#89e051",
  Go: "#00ADD8",
  Java: "#b07219",
  C: "#555555",
  "C++": "#f34b7d",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Scala: "#c22d40",
  Lua: "#000080",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Jupyter: "#DA5B0B",
  "Jupyter Notebook": "#DA5B0B",
  Dockerfile: "#384d54",
  Makefile: "#427819",
  PowerShell: "#012456",
  Nix: "#7e7eff",
  Elixir: "#6e4a7e",
  Haskell: "#5e5086",
  R: "#198CE7",
  "Objective-C": "#438eff",
  Assembly: "#6E4C13",
  Clojure: "#db5855",
};

export const FALLBACK_COLOR = "#8b949e";

export function colorFor(language) {
  if (!language) return FALLBACK_COLOR;
  return LANGUAGE_COLORS[language] || FALLBACK_COLOR;
}

export default { LANGUAGE_COLORS, FALLBACK_COLOR, colorFor };
