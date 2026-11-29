#!/usr/bin/env node
/**
 * Generate calm, unhurried narration + phrase-level timestamps for calm-explainer.
 * Primary: HyperFrames local Kokoro-82M (`hyperframes tts`), segmented per sentence/beat
 *          for natural calm pauses and exact timing even without Whisper.
 * Fallback: Microsoft Edge Neural TTS (`msedge-tts`) with wordBoundary metadata.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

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

function resolveFfmpegTool(name) {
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

function resolveHyperframesBin() {
  const localMjs = path.resolve(process.cwd(), "node_modules", "hyperframes", "bin", "hyperframes.mjs");
  if (fs.existsSync(localMjs)) return { cmd: process.execPath, prefixArgs: [localMjs], shell: false };
  return { cmd: process.platform === "win32" ? "npx.cmd" : "npx", prefixArgs: ["hyperframes"], shell: process.platform === "win32" };
}

function probeDurationSec(ffprobe, filePath) {
  const res = spawnSync(
    ffprobe,
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", filePath],
    { encoding: "utf8" }
  );
  if (res.status !== 0) {
    throw new Error(`ffprobe failed on ${filePath}: ${res.stderr}`);
  }
  return Number.parseFloat(res.stdout.trim());
}

function splitSentences(text) {
  const parts = text
    .replace(/\s+/g, " ")
    .trim()
    .match(/[^.!?]+[.!?]*/g);
  return (parts || [text]).map((s) => s.trim()).filter(Boolean);
}

/** Split a sentence into calm 3-5 word caption phrases, breaking at punctuation when natural. */
function chunkSentenceIntoPhrases(sentence) {
  const tokens = sentence.trim().split(/\s+/).filter(Boolean);
  const chunks = [];
  let cur = [];
  for (const tok of tokens) {
    cur.push(tok);
    const endsClause = /[,;:—.!?]$/.test(tok);
    if (cur.length >= 5 || (cur.length >= 3 && endsClause)) {
      chunks.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length > 0) {
    if (chunks.length > 0 && cur.length === 1) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${cur[0]}`;
    } else {
      chunks.push(cur.join(" "));
    }
  }
  return chunks;
}

function distributeWordsOverWindow(text, startSec, endSec) {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const totalChars = tokens.reduce((acc, t) => acc + t.length, 0) || 1;
  const dur = Math.max(0.15, endSec - startSec);
  let cursor = startSec;
  return tokens.map((tok, idx) => {
    const share = (tok.length / totalChars) * dur;
    const wStart = Number(cursor.toFixed(3));
    const wEnd = Number((idx === tokens.length - 1 ? endSec : cursor + share).toFixed(3));
    cursor += share;
    return { text: tok, start: wStart, end: wEnd };
  });
}

function distributePhrasesOverWindow(sentence, startSec, endSec) {
  const chunks = chunkSentenceIntoPhrases(sentence);
  const totalChars = chunks.reduce((acc, c) => acc + c.length, 0) || 1;
  const dur = Math.max(0.2, endSec - startSec);
  let cursor = startSec;
  return chunks.map((text, idx) => {
    const share = (text.length / totalChars) * dur;
    const pStart = Number(cursor.toFixed(3));
    const pEnd = Number((idx === chunks.length - 1 ? endSec : cursor + share).toFixed(3));
    cursor += share;
    const cleanText = text.replace(/[,;:]$/, "");
    return {
      text: cleanText,
      start: pStart,
      end: pEnd,
      words: distributeWordsOverWindow(cleanText, pStart, pEnd),
    };
  });
}

function makeSilenceWav(ffmpeg, outPath, durationSec) {
  const res = spawnSync(
    ffmpeg,
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "anullsrc=r=44100:cl=mono",
      "-t",
      durationSec.toFixed(3),
      "-c:a",
      "pcm_s16le",
      outPath,
    ],
    { encoding: "utf8" }
  );
  if (res.status !== 0) throw new Error(`Failed creating silence WAV: ${res.stderr}`);
}

function to44kMonoWav(ffmpeg, inPath, outPath) {
  const res = spawnSync(
    ffmpeg,
    ["-y", "-i", inPath, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", outPath],
    { encoding: "utf8" }
  );
  if (res.status !== 0) throw new Error(`Failed transcoding ${inPath}: ${res.stderr}`);
}

async function synthSentenceKokoro({ hf, text, voice, speed, outWav }) {
  const res = spawnSync(
    hf.cmd,
    [...hf.prefixArgs, "tts", text, "-v", voice, "-s", String(speed), "-o", outWav],
    { encoding: "utf8", shell: Boolean(hf.shell) }
  );
  if (res.status !== 0 || !fs.existsSync(outWav)) {
    throw new Error(`Kokoro TTS failed (${res.status}): ${res.stderr || res.stdout}`);
  }
}

const VOICE_PRESETS = {
  "calm-british-female": { edge: "en-GB-SoniaNeural", kokoro: "bf_emma" },
  "warm-us-male": { edge: "en-US-AndrewMultilingualNeural", kokoro: "am_michael" },
  "warm-us-female": { edge: "en-US-AvaMultilingualNeural", kokoro: "af_heart" },
  "deep-doc-male": { edge: "en-US-BrianMultilingualNeural", kokoro: "am_adam" },
  "measured-british-male": { edge: "en-GB-RyanNeural", kokoro: "bm_george" },
};

function resolveVoiceConfig(script, args, requestedEngine) {
  let kokoroVoice = script.voice?.kokoro || "bf_emma";
  let edgeVoice = script.voice?.edge || "en-GB-SoniaNeural";
  let engine = requestedEngine === "edge" ? "edge" : "kokoro";

  const presetKey = args.voice && VOICE_PRESETS[args.voice] ? args.voice : script.voice?.preset;
  if (presetKey && VOICE_PRESETS[presetKey]) {
    if (!args.voice && !script.voice?.kokoro) kokoroVoice = VOICE_PRESETS[presetKey].kokoro;
    if (!args.voice && !script.voice?.edge) edgeVoice = VOICE_PRESETS[presetKey].edge;
    if (args.voice && VOICE_PRESETS[args.voice]) {
      kokoroVoice = VOICE_PRESETS[args.voice].kokoro;
      edgeVoice = VOICE_PRESETS[args.voice].edge;
    }
  }

  if (typeof args.voice === "string" && !VOICE_PRESETS[args.voice]) {
    if (/^[a-z]{2}-[A-Z]{2}-/i.test(args.voice) || /Neural$/i.test(args.voice)) {
      edgeVoice = args.voice;
      if (requestedEngine === "auto") engine = "edge";
    } else if (/^[a-z]{2}_[a-z0-9_]+$/i.test(args.voice)) {
      kokoroVoice = args.voice;
      if (requestedEngine === "auto") engine = "kokoro";
    }
  }

  const speed = Number(args.speed ?? script.voice?.speed ?? 0.92);
  const pitch = String(args.pitch ?? script.voice?.pitch ?? "default");
  return { kokoroVoice, edgeVoice, speed, pitch, activeEngine: engine };
}

async function synthSentenceEdge({ text, voice, speed, pitch, tmpDir, outWav, ffmpeg }) {
  const projectRequire = createRequire(path.join(process.cwd(), "package.json"));
  const { MsEdgeTTS, OUTPUT_FORMAT } = projectRequire("msedge-tts");
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {
    wordBoundaryEnabled: true,
    sentenceBoundaryEnabled: true,
  });

  const pct = Math.round((speed - 1.0) * 100);
  const rateStr = `${pct >= 0 ? "+" : ""}${pct}%`;
  const prosody = { rate: rateStr };
  if (pitch && pitch !== "default") prosody.pitch = pitch;

  const segDir = path.join(tmpDir, `edge_${Date.now()}_${Math.floor(Math.random() * 1e5)}`);
  fs.mkdirSync(segDir, { recursive: true });
  try {
    const { audioFilePath, metadataFilePath } = await tts.toFile(segDir, text, prosody);
    to44kMonoWav(ffmpeg, audioFilePath, outWav);
    let words = [];
    if (metadataFilePath && fs.existsSync(metadataFilePath)) {
      const raw = JSON.parse(fs.readFileSync(metadataFilePath, "utf8"));
      const entries = Array.isArray(raw) ? raw : raw.Metadata || [];
      words = entries
        .filter((e) => (e.Type || e.type) === "WordBoundary")
        .map((e) => {
          const data = e.Data || e.data || {};
          const offset = Number(data.Offset ?? data.offset ?? 0) / 1e7;
          const dur = Number(data.Duration ?? data.duration ?? 0) / 1e7;
          const wordText = data.text?.Text || data.Text || "";
          return { text: wordText, start: offset, end: offset + dur };
        })
        .filter((w) => w.text);
    }
    return words;
  } finally {
    tts.close();
  }
}

function buildPhrasesFromWords(words, offsetSec, fallbackSentence, segStart, segEnd) {
  if (!words || words.length === 0) {
    return distributePhrasesOverWindow(fallbackSentence, segStart, segEnd);
  }
  const groups = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    const endsClause = /[,;:—.!?]$/.test(w.text);
    if (cur.length >= 5 || (cur.length >= 3 && endsClause)) {
      groups.push(cur);
      cur = [];
    }
  }
  if (cur.length > 0) {
    if (groups.length > 0 && cur.length === 1) {
      groups[groups.length - 1].push(cur[0]);
    } else {
      groups.push(cur);
    }
  }
  return groups.map((g) => {
    const mappedWords = g.map((x, idx) => ({
      text: idx === g.length - 1 ? x.text.replace(/[,;:]$/, "") : x.text,
      start: Number((offsetSec + x.start).toFixed(3)),
      end: Number((offsetSec + x.end).toFixed(3)),
    }));
    return {
      text: mappedWords.map((x) => x.text).join(" "),
      start: mappedWords[0].start,
      end: Number((mappedWords[mappedWords.length - 1].end + 0.08).toFixed(3)),
      words: mappedWords,
    };
  });
}

function validateOpeningHook(openingText) {
  const clean = String(openingText || "").replace(/\s+/g, " ").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const firstTenWords = words.slice(0, 10);
  const firstTenText = firstTenWords.join(" ");
  const errors = [];

  if (words.length < 5) {
    errors.push(`Opening hook has only ${words.length} words (need a complete 5-10 word scroll-stopper).`);
  }

  const bannedOpeningPatterns = [
    { re: /^(hi|hello|hey|greetings|welcome)\b/i, label: "greeting opener" },
    { re: /^(today|in this video|let'?s|we'?re going to|have you ever|ever wondered|imagine|picture this)\b/i, label: "throat-clearing opener" },
    { re: /^(in (the year )?\d{3,4}|back in \d{3,4}|on [a-z]+ \d{1,2}|long ago|once upon)\b/i, label: "dates-first or storybook opener" },
  ];
  for (const { re, label } of bannedOpeningPatterns) {
    if (re.test(firstTenText)) {
      errors.push(`Banned ${label} detected in first 10 words: "${firstTenText}"`);
    }
  }

  if (/\b(fast-paced|world where|secret to|dive into|unlock|game-changer|revolutionize)\b/i.test(firstTenText)) {
    errors.push(`Banned generic framing / AI-slop phrase in first 10 words: "${firstTenText}"`);
  }

  // Opening tension clause must conclude or pivot within the first 10-11 words (or deliver tension inside first 10 words)
  const firstSentenceMatch = clean.match(/^[^.!?]+[.!?]?/);
  const firstSentenceWords = (firstSentenceMatch ? firstSentenceMatch[0] : clean).trim().split(/\s+/).filter(Boolean);
  const hasPunctBreakIn10 = firstTenWords.slice(0, 10).some((w) => /[.!?;:—]$/.test(w));
  if (firstSentenceWords.length > 13 && !hasPunctBreakIn10) {
    errors.push(
      `Opening sentence runs ${firstSentenceWords.length} words with no break inside the first 10 words ("${firstTenText}"). Tighten the scroll-stopper hook into the first 10 words.`
    );
  }

  const tensionSignalRe =
    /\b(never|not|no|cannot|can't|doesn't|don't|isn't|without|zero|blind|invisible|silent|missing|erases?|deletes?|forgets?|kills?|stops?|breaks?|lies?|illusion|paradox|myth|wrong|hidden|secretly|actually|strangely|impossible|every|dozens|hundreds|thousands|millions|billions|\d+)\b|[?]/i;
  if (!tensionSignalRe.test(firstTenText)) {
    errors.push(
      `First 10 words lack a clear tension/paradox/anomaly cue ("${firstTenText}"). Lead with a counterintuitive claim, anomaly, or surprising number.`
    );
  }

  return { ok: errors.length === 0, firstTenWords: firstTenText, wordCount: words.length, errors };
}

/**
 * Extract a smooth 30 fps [0..1] RMS amplitude envelope directly from a 44.1kHz 16-bit mono PCM WAV.
 */
function extractRmsEnvelopeFromWav(wavPath, fps = 30) {
  const buf = fs.readFileSync(wavPath);
  let sampleRate = 44100;
  let dataOffset = -1;
  let dataSize = 0;
  let offset = 12;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString("ascii", offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === "fmt " && chunkSize >= 16) {
      sampleRate = buf.readUInt32LE(offset + 12);
    } else if (chunkId === "data") {
      dataOffset = offset + 8;
      dataSize = Math.min(chunkSize, buf.length - dataOffset);
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (dataOffset < 0 || dataSize <= 0) {
    throw new Error(`Invalid PCM WAV (missing data chunk): ${wavPath}`);
  }

  const totalSamples = Math.floor(dataSize / 2);
  const winSize = Math.max(1, Math.round(sampleRate / fps));
  const rawRms = [];

  for (let start = 0; start < totalSamples; start += winSize) {
    const end = Math.min(totalSamples, start + winSize);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = buf.readInt16LE(dataOffset + i * 2) / 32768;
      sumSq += s * s;
    }
    rawRms.push(Math.sqrt(sumSq / Math.max(1, end - start)));
  }

  // Normalize relative to active speech RMS (typically ~0.18-0.24 at -16 LUFS) with gentle smoothing
  const sorted = [...rawRms].sort((a, b) => a - b);
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0.2;
  const refPeak = Math.max(0.08, p95);

  let smoothed = 0;
  const samples = rawRms.map((val) => {
    const norm = Math.min(1, val / refPeak);
    const alpha = norm > smoothed ? 0.45 : 0.18;
    smoothed = smoothed + alpha * (norm - smoothed);
    return Number(smoothed.toFixed(4));
  });

  return { fps, durationSec: Number((totalSamples / sampleRate).toFixed(3)), samples };
}

async function main() {
  const args = parseArgs(process.argv);
  const defaultInput = fs.existsSync(path.resolve("src/narration.json")) ? "src/narration.json" : "narration.json";
  const inputPath = path.resolve(args.input || defaultInput);
  const outDir = path.resolve(args["out-dir"] || ".");
  const srcDir = path.resolve(args["src-dir"] || "src");
  const requestedEngine = String(args.engine || "auto").toLowerCase();
  const validateOnly = Boolean(args["validate-only"]);

  if (!fs.existsSync(inputPath)) {
    console.error(`Missing narration script: ${inputPath}`);
    process.exit(1);
  }

  const script = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  const beats = Array.isArray(script.beats) ? script.beats : [];
  if (beats.length === 0) {
    console.error("narration.json must contain a non-empty 'beats' array.");
    process.exit(1);
  }

  const hookCheck = validateOpeningHook(beats[0]?.text);
  if (!hookCheck.ok) {
    console.error("Hook validation FAILED (First 10 Words Scroll-Stopper Rule):");
    for (const err of hookCheck.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  const voiceConfig = resolveVoiceConfig(script, args, requestedEngine);
  if (validateOnly) {
    console.log(JSON.stringify({ ok: true, hookCheck, voiceConfig }, null, 2));
    return;
  }

  const ffmpeg = resolveFfmpegTool("ffmpeg");
  const ffprobe = resolveFfmpegTool("ffprobe");
  const hf = resolveHyperframesBin();

  const { kokoroVoice, edgeVoice, speed, pitch, activeEngine: resolvedEngine } = voiceConfig;
  const beatPause = Number(script.pauseBetweenBeatsSec ?? 0.5);
  const sentencePause = 0.28;
  const leadInSec = 0.35;

  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(srcDir, { recursive: true });
  const tmpDir = path.join(srcDir, ".tmp_tts");
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  let activeEngine = resolvedEngine;
  const concatFiles = [];
  const leadSilence = path.join(tmpDir, "lead_silence.wav");
  makeSilenceWav(ffmpeg, leadSilence, leadInSec);
  concatFiles.push(leadSilence);

  let cursor = leadInSec;
  const beatMeta = [];
  const phrases = [];
  const callouts = [];

  for (let bIdx = 0; bIdx < beats.length; bIdx++) {
    const beat = beats[bIdx];
    const sentences = splitSentences(beat.text);
    const beatStart = Number(cursor.toFixed(3));

    for (let sIdx = 0; sIdx < sentences.length; sIdx++) {
      const sentence = sentences[sIdx];
      const rawWav = path.join(tmpDir, `b${bIdx}_s${sIdx}_raw.wav`);
      const normWav = path.join(tmpDir, `b${bIdx}_s${sIdx}.wav`);
      let edgeWords = null;

      if (activeEngine === "kokoro") {
        try {
          await synthSentenceKokoro({ hf, text: sentence, voice: kokoroVoice, speed, outWav: rawWav });
          to44kMonoWav(ffmpeg, rawWav, normWav);
        } catch (err) {
          if (requestedEngine === "kokoro") throw err;
          console.warn(`Kokoro failed (${err.message}). Switching to msedge-tts fallback...`);
          activeEngine = "edge";
        }
      }

      if (activeEngine === "edge") {
        edgeWords = await synthSentenceEdge({
          text: sentence,
          voice: edgeVoice,
          speed,
          pitch,
          tmpDir,
          outWav: normWav,
          ffmpeg,
        });
      }

      const dur = probeDurationSec(ffprobe, normWav);
      const segStart = cursor;
      const segEnd = cursor + dur;
      concatFiles.push(normWav);

      if (edgeWords && edgeWords.length > 0) {
        phrases.push(...buildPhrasesFromWords(edgeWords, segStart, sentence, segStart, segEnd));
      } else {
        phrases.push(...distributePhrasesOverWindow(sentence, segStart, segEnd));
      }

      cursor = segEnd;

      // Calm inter-sentence pause
      if (sIdx < sentences.length - 1) {
        const sp = path.join(tmpDir, `sp_${bIdx}_${sIdx}.wav`);
        makeSilenceWav(ffmpeg, sp, sentencePause);
        concatFiles.push(sp);
        cursor += sentencePause;
      }
    }

    const beatEnd = Number((cursor + (bIdx < beats.length - 1 ? beatPause : 0)).toFixed(3));
    beatMeta.push({
      id: beat.id || `beat-${bIdx + 1}`,
      start: beatStart,
      end: beatEnd,
      callout: beat.callout || null,
    });

    if (beat.callout && beat.callout.value) {
      callouts.push({
        id: `callout-${bIdx + 1}`,
        beatId: beat.id || `beat-${bIdx + 1}`,
        label: beat.callout.label || "KEY INSIGHT",
        value: beat.callout.value,
        start: Number((beatStart + 0.4).toFixed(3)),
        end: Number(Math.max(beatStart + 2.2, beatEnd - 0.25).toFixed(3)),
      });
    }

    if (bIdx < beats.length - 1 && beatPause > 0) {
      const bp = path.join(tmpDir, `bp_${bIdx}.wav`);
      makeSilenceWav(ffmpeg, bp, beatPause);
      concatFiles.push(bp);
      cursor += beatPause;
    }
  }

  // Clamp consecutive phrases so two captions never overlap on screen
  for (let i = 0; i < phrases.length - 1; i++) {
    const maxEnd = Number((phrases[i + 1].start - 0.04).toFixed(3));
    if (phrases[i].end > maxEnd) {
      phrases[i].end = Math.max(phrases[i].start + 0.15, maxEnd);
    }
  }

  // Tail calm hold (2.0s after final word)
  const tailSec = 2.0;
  const tailSilence = path.join(tmpDir, "tail_silence.wav");
  makeSilenceWav(ffmpeg, tailSilence, tailSec);
  concatFiles.push(tailSilence);
  cursor += tailSec;

  const listPath = path.join(tmpDir, "concat.txt");
  fs.writeFileSync(
    listPath,
    concatFiles.map((f) => `file '${f.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`).join("\n"),
    "utf8"
  );

  const rawJoined = path.join(tmpDir, "joined.wav");
  const joinRes = spawnSync(
    ffmpeg,
    ["-y", "-f", "concat", "-safe", "0", "-i", listPath, "-c", "copy", rawJoined],
    { encoding: "utf8" }
  );
  if (joinRes.status !== 0) throw new Error(`Concat failed: ${joinRes.stderr}`);

  const normWav = path.join(tmpDir, "narration_norm.wav");
  const normRes = spawnSync(
    ffmpeg,
    ["-y", "-i", rawJoined, "-af", "loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", "44100", "-ac", "1", normWav],
    { encoding: "utf8" }
  );
  if (normRes.status !== 0) throw new Error(`Loudnorm failed: ${normRes.stderr}`);

  const finalNarration = path.join(outDir, "narration.mp3");
  const mp3Res = spawnSync(
    ffmpeg,
    ["-y", "-i", normWav, "-codec:a", "libmp3lame", "-q:a", "2", "-ar", "44100", "-ac", "1", finalNarration],
    { encoding: "utf8" }
  );
  if (mp3Res.status !== 0) throw new Error(`MP3 encode failed: ${mp3Res.stderr}`);

  const envelope = extractRmsEnvelopeFromWav(normWav, 30);
  const totalDurationSec = Number(probeDurationSec(ffprobe, finalNarration).toFixed(3));
  const captionsOut = path.join(outDir, "captions.json");
  const metaOut = path.join(srcDir, "narration_meta.json");
  const envelopeOut = path.join(srcDir, "audio_envelope.json");

  fs.writeFileSync(captionsOut, JSON.stringify({ phrases, callouts }, null, 2), "utf8");
  fs.writeFileSync(envelopeOut, JSON.stringify(envelope), "utf8");
  fs.writeFileSync(
    metaOut,
    JSON.stringify(
      {
        title: script.title || "Untitled",
        theme: script.theme || "dark",
        engine: activeEngine,
        voice: activeEngine === "kokoro" ? kokoroVoice : edgeVoice,
        speed,
        pitch,
        totalDurationSec,
        beats: beatMeta,
      },
      null,
      2
    ),
    "utf8"
  );

  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(
    JSON.stringify(
      { ok: true, engine: activeEngine, finalNarration, captionsOut, metaOut, envelopeOut, totalDurationSec },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
