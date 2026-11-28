// Curated configuration (SPEC §8.1). Static copy — not derived from live data.

export const LOGIN = "ItsAakif";
export const TIMEZONE = "Asia/Kolkata";
export const WEATHER = { latitude: 20.59, longitude: 78.96, place: "India" };

// ABOUT status: live bio is used when present; otherwise this static sentence
// (SPEC §6.2 "ABOUT status rule"). Snapshot bio is empty.
export const STATUS = "Just a normal tech freak.";

// Optional build switch: when true, sections emit no animation <style> blocks.
// (Tested by hero.js; defaults to false so the README keeps its motion.)
export const reducedMotionStatic = false;

// Section dimensions [width, height] (SPEC §4.1).
export const DIMS = {
  hero: [1000, 460],
  about: [1000, 150],
  stats: [1000, 130],
  projects: [1000, 700],
  activity: [1000, 210],
};

// Curated grid — order fixed. Copy/description/language taken verbatim from
// README.backup.md ("Selected work" + "More projects"). `featured` marks the
// six highlighted cards. Language values are the offline fallback; live GitHub
// data in data/profile.json is preferred when present.
export const CURATED = [
  {
    key: "clearance",
    repo: "clearance",
    name: "Clearance",
    url: "https://github.com/ItsAakif/clearance",
    description:
      "Job search and resume workspace with a 350k-posting ATS catalogue and evidence-gated resumes.",
    language: "TypeScript",
    featured: true,
    commitTitle: "clearance",
  },
  {
    key: "trashthetest",
    repo: "TrashTheTest",
    name: "TrashTheTest",
    url: "https://github.com/ItsAakif/TrashTheTest",
    description:
      "Upload a textbook, get cited notes, flashcards, practice questions and an AI tutor.",
    language: "Python",
    featured: true,
    commitTitle: "TrashTheTest",
  },
  {
    key: "enamel",
    repo: "Enamel",
    name: "Enamel",
    url: "https://github.com/ItsAakif/Enamel",
    description:
      "Multi-tenant dental platform: scheduling, charting, billing, portal and AI assistant.",
    language: "Python",
    featured: true,
    commitTitle: "Enamel",
  },
  {
    key: "freehaven",
    repo: "freehaven",
    name: "Freehaven",
    url: "https://github.com/ItsAakif/freehaven",
    description:
      "A local-first reading app that turns any PDF into a narrated, cited guide.",
    language: "TypeScript",
    featured: true,
    commitTitle: "freehaven",
  },
  {
    key: "bitewise",
    repo: "Bitewise",
    name: "Bitewise",
    url: "https://github.com/ItsAakif/Bitewise",
    description:
      "An offline nutrition diary built around Indian home cooking, with 174 foods and no account.",
    language: "JavaScript",
    featured: true,
    commitTitle: "Bitewise",
  },
  {
    key: "vault",
    repo: "vault",
    name: "vault",
    url: "https://github.com/ItsAakif/vault",
    description:
      "A command centre for notes, projects, jobs and calendar, stored in your Google Drive.",
    language: "TypeScript",
    featured: true,
    commitTitle: "vault",
  },
  {
    key: "stopthecap",
    repo: "StopTheCap",
    name: "StopTheCap",
    url: "https://github.com/ItsAakif/StopTheCap",
    description:
      "AI-text detection research with audited datasets, leakage gates and a DistilBERT model.",
    language: "Python",
    featured: false,
    commitTitle: "StopTheCap",
  },
  {
    key: "redfence",
    repo: "redfence",
    name: "RedFence",
    url: "https://github.com/ItsAakif/redfence",
    description:
      "A benchmark and test harness for security-boundary failures in RAG and tool-using agents.",
    language: "Python",
    featured: false,
    commitTitle: "redfence",
  },
  {
    key: "lgg-audit",
    repo: "lgg-audit",
    name: "LGG Audit",
    url: "https://github.com/ItsAakif/lgg-audit",
    description:
      "Glioma segmentation on LGG MRI with a leakage audit and a calibrated U-Net.",
    language: "Python",
    featured: false,
    commitTitle: "lgg-audit",
  },
  {
    key: "pipeline",
    repo: "pipeline",
    name: "Pipeline",
    url: "https://github.com/ItsAakif/pipeline",
    description: "Visualises every stage of the C compilation pipeline, then runs your code.",
    language: "Rust",
    featured: false,
    commitTitle: "pipeline",
  },
  {
    key: "screens",
    repo: "Screens",
    name: "Screens",
    url: "https://github.com/ItsAakif/Screens",
    description: "A native Windows 11 wallpaper manager.",
    language: "C#",
    featured: false,
    commitTitle: "Screens",
  },
  {
    key: "toris",
    repo: "Toris",
    name: "ToRIS",
    url: "https://github.com/ItsAakif/Toris",
    description: "An LLM inference runtime that adapts decoding mid-generation.",
    language: "Rust",
    featured: false,
    commitTitle: "Toris",
  },
  {
    key: "tasktide",
    repo: "Tasktide",
    name: "Tasktide",
    url: "https://github.com/ItsAakif/Tasktide",
    description: "A Windows task manager that saves your work before ending a process.",
    language: "Rust",
    featured: false,
    commitTitle: "Tasktide",
  },
  {
    key: "sahayak",
    repo: "Sahayak",
    name: "Sahayak",
    url: "https://github.com/ItsAakif/Sahayak",
    description: "An AI teaching assistant for rural classrooms.",
    language: "JavaScript",
    featured: false,
    commitTitle: "Sahayak",
  },
  {
    key: "krezy",
    repo: "KrezyDetection",
    name: "Krezy",
    url: "https://github.com/ItsAakif/KrezyDetection",
    description: "Cross-platform emotion detection you can pip install.",
    language: "Python",
    featured: false,
    commitTitle: "KrezyDetection",
  },
  {
    key: "assets",
    repo: "Assets",
    name: "Assets",
    url: "https://github.com/ItsAakif/Assets",
    description: "A personal finance dashboard.",
    language: "JavaScript",
    featured: false,
    commitTitle: "Assets",
  },
  {
    key: "regulense",
    repo: "Regulense",
    name: "Regulense",
    url: "https://github.com/ItsAakif/Regulense",
    description: "Compliance document verification with OCR and scoring.",
    language: "Python",
    featured: false,
    commitTitle: "Regulense",
  },
  {
    key: "geovision",
    repo: "geovision",
    name: "GeoVision",
    url: "https://github.com/ItsAakif/geovision",
    description: "Geospatial feature detection from satellite imagery.",
    language: "Python",
    featured: false,
    commitTitle: "geovision",
  },
  {
    key: "zyra",
    repo: "Zyra",
    name: "Zyra",
    url: "https://github.com/ItsAakif/Zyra",
    description: "A global payments prototype on Algorand.",
    language: "JavaScript",
    featured: false,
    commitTitle: "Zyra",
  },
];

// Paths.
export const FONT_PATH = "assets/fonts/PressStart2P-Regular.ttf";
export const DATA_PATH = "data/profile.json";
export const ASSETS_DIR = "assets";

// Fallback avatar (used only if the live profile has none).
export const FALLBACK_AVATAR = "https://avatars.githubusercontent.com/u/80841211";