#!/usr/bin/env node
/**
 * Automatic post-render cleanup for calm-explainer projects.
 * Verifies the master MP4 inside Render/ exists and is non-empty, then deletes
 * temporary build caches, intermediate frames, and scratch artifacts while keeping
 * clean source files (src/, index.html, compositions/, narration.mp3, captions.json,
 * social_metadata.md, package.json, Render/).
 */
import fs from "node:fs";
import path from "node:path";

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

function findMasterMp4(projectDir, explicitVideo) {
  if (explicitVideo) {
    const p = path.resolve(projectDir, explicitVideo);
    if (fs.existsSync(p) && fs.statSync(p).size > 0) return p;
    return null;
  }
  const renderDir = path.join(projectDir, "Render");
  if (!fs.existsSync(renderDir)) return null;
  const mp4 = fs.readdirSync(renderDir).find((f) => f.toLowerCase().endsWith(".mp4"));
  if (!mp4) return null;
  const full = path.join(renderDir, mp4);
  return fs.statSync(full).size > 0 ? full : null;
}

const args = parseArgs(process.argv);
const projectDir = path.resolve(args.project || process.cwd());
const masterMp4 = findMasterMp4(projectDir, args.video);

if (!masterMp4) {
  console.error(
    "Cleanup aborted: verified non-empty master .mp4 not found in Render/. Export and verify with ffprobe before cleaning."
  );
  process.exit(1);
}

const scratchDirs = [
  path.join(projectDir, ".hyperframes", "artifacts"),
  path.join(projectDir, ".hyperframes", "cache"),
  path.join(projectDir, ".thumbnails"),
  path.join(projectDir, ".waveform-cache"),
  path.join(projectDir, ".remotion"),
  path.join(projectDir, ".tmp_tts"),
  path.join(projectDir, "snapshots"),
  path.join(projectDir, "frames"),
  path.join(projectDir, "still"),
  path.join(projectDir, "temp"),
  path.join(projectDir, "tmp"),
  path.join(projectDir, "renders"),
  path.join(projectDir, "src", ".tmp_tts"),
];

const removed = [];
for (const dir of scratchDirs) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
    removed.push(path.relative(projectDir, dir));
  }
}

// Remove stray scratch files at project root or src/ (never touch Render/*.mp4)
const cleanRoots = [projectDir, path.join(projectDir, "src")];
for (const dir of cleanRoots) {
  if (!fs.existsSync(dir)) continue;
  for (const entry of fs.readdirSync(dir)) {
    if (
      /\.(tmp|part|log)$/i.test(entry) ||
      /^(_?raw_|temp_|frame-|contact-sheet).*\.(wav|mp3|mp4|png|jpg|jpeg)$/i.test(entry)
    ) {
      const target = path.join(dir, entry);
      if (fs.statSync(target).isFile()) {
        fs.rmSync(target, { force: true });
        removed.push(path.relative(projectDir, target));
      }
    }
  }
}

console.log(
  JSON.stringify(
    {
      ok: true,
      masterVideo: path.relative(projectDir, masterMp4),
      masterSizeBytes: fs.statSync(masterMp4).size,
      removed,
    },
    null,
    2
  )
);
