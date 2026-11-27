#!/usr/bin/env node
/**
 * Generate a self-contained, calming procedural ambient drone/pad + subtle
 * transition harmonic swells matched to narration_meta.json using FFmpeg.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const key = argv[i];
    if (key.startsWith("--")) {
      args[key.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
    }
  }
  return args;
}

function resolveTool(name) {
  const res = spawnSync(name, ["-version"], { encoding: "utf8", shell: process.platform === "win32" });
  if (res.status === 0) return name;
  if (process.platform === "win32") {
    const wingetPkgRoot = path.join(process.env.LOCALAPPDATA || "", "Microsoft", "WinGet", "Packages");
    if (fs.existsSync(wingetPkgRoot)) {
      for (const dir of fs.readdirSync(wingetPkgRoot)) {
        if (dir.toLowerCase().includes("ffmpeg")) {
          const base = path.join(wingetPkgRoot, dir);
          for (const sub of fs.readdirSync(base)) {
            const candidate = path.join(base, sub, "bin", `${name}.exe`);
            if (fs.existsSync(candidate)) return candidate;
          }
        }
      }
    }
  }
  throw new Error(`${name} not found on PATH. Install FFmpeg first.`);
}

const args = parseArgs(process.argv);
const metaPath = path.resolve(args.meta || "assets/audio/narration_meta.json");
const outPath = path.resolve(args.out || "assets/audio/ambient.wav");
const theme = args.theme || "dark";

if (!fs.existsSync(metaPath)) {
  console.error(`Missing narration metadata: ${metaPath}`);
  process.exit(1);
}

const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
const duration = Math.max(8, Number(meta.totalDurationSec || 45) + 1.5);
const beats = Array.isArray(meta.beats) ? meta.beats : [];
const ffmpeg = resolveTool("ffmpeg");

fs.mkdirSync(path.dirname(outPath), { recursive: true });

// Warm harmonic pad (audible across laptop & phone speakers, not buried in sub-bass)
const root = theme === "light" ? "220.00" : "164.81";     // A3 / E3 warm root
const fifth = theme === "light" ? "329.63" : "246.94";    // E4 / B3 fifth
const ninth = theme === "light" ? "493.88" : "369.99";    // B4 / F#4 ninth
const tenth = theme === "light" ? "554.37" : "415.30";    // C#5 / G#4 soft shimmer
const sub = theme === "light" ? "110.00" : "110.00";      // A2 gentle foundation

// Gentle breathing envelope + soft harmonic bell swells at beat transitions (skip t=0)
const cueTerms = beats
  .slice(1)
  .map((b) => {
    const t = Number(b.start || 0).toFixed(3);
    return `0.18*exp(-pow((t-${t})/0.55,2))*(0.6*sin(2*PI*523.25*t)+0.4*sin(2*PI*659.25*t))`;
  })
  .join("+");
const extraCues = cueTerms ? `+${cueTerms}` : "";

const exprL =
  `(0.22*sin(2*PI*${sub}*t)+0.32*sin(2*PI*${root}*t)+0.24*sin(2*PI*${ninth}*t)+0.16*sin(2*PI*${tenth}*t))` +
  `*(0.76+0.24*sin(2*PI*0.09*t))${extraCues}`;
const exprR =
  `(0.22*sin(2*PI*${sub}*t+0.3)+0.30*sin(2*PI*${root}*t+0.5)+0.26*sin(2*PI*${fifth}*t)+0.18*sin(2*PI*${tenth}*t+0.9))` +
  `*(0.76+0.24*sin(2*PI*0.09*t+1.1))${extraCues}`;

const fadeOutStart = Math.max(0, duration - 2.2).toFixed(2);
const filter = [
  `aevalsrc='${exprL}|${exprR}':s=44100:d=${duration.toFixed(3)}`,
  "lowpass=f=1450",
  "aecho=0.8:0.88:70|110:0.28|0.20",
  "volume=-5dB",
  "afade=t=in:st=0:d=1.2",
  `afade=t=out:st=${fadeOutStart}:d=2.2`,
].join(",");

const run = spawnSync(
  ffmpeg,
  ["-y", "-filter_complex", filter, "-c:a", "pcm_s16le", outPath],
  { encoding: "utf8" }
);

if (run.status !== 0) {
  console.error("FFmpeg failed generating ambient pad:\n", run.stderr);
  process.exit(1);
}

console.log(JSON.stringify({ ok: true, outPath, durationSec: Number(duration.toFixed(3)), theme }, null, 2));
