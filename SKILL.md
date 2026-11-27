---
name: calm-explainer
description: >-
  Turn any topic into a 45-60s 9:16 soothing, calming explainer video using HyperFrames.
  Enforces slow glowing/contrast vector motion, a 5-10 word scroll-stopping hook with warm
  unhurried free narration, procedural ambient audio, and dual-layer Liquid Glass + 4-color
  AI-glow captions, following a preview-first workflow.
---

# Calm Explainer (`calm-explainer`)

Directs **HyperFrames** (`hyperframes` skill) to transform any topic into a serene, high-craft **9:16 vertical (`1080×1920`, 30 fps)** explainer video. Every frame is deterministic HTML, CSS, SVG, and GSAP rendered via HyperFrames.

Before writing compositions, also load the installed **`hyperframes`** and **`hyperframes-cli`** skills (`~/.gemini/config/skills/hyperframes/SKILL.md`) for the core render contract, and apply **`humanizer`** / **`no-ai-slop`** prose standards to all spoken and on-screen copy.

---

## Target Aesthetic & Guardrails

1. **Visuals (Dual-Polarity, 1.6× Hero Scale, 2.5D Parallax & Grain)**:
   - Default to **Deep Obsidian Glowing** (`#07090F` background, glowing SVG outlines, soft particles). Switch to **Warm Alabaster Contrast** (`#F7F5F0` background, crisp ink/indigo vectors, soft light motes) for bright/airy topics or user request.
   - Scale hero SVG illustrations **1.6×** to occupy **35–45%+** of the frame width, with varied stroke weights (`2.5px` primary contours, `1px` internal details, `vector-effect="non-scaling-stroke"`).
   - Motion & depth: slow continuous motion, **2.5D parallax** (`1.0 → 1.05` slow scale drift on hero stage, `0.3×` drift on background particles), write-on lines, morphs, motion paths, and a static **SVG noise grain overlay** (`opacity: 0.04`) to prevent gradient banding.
2. **Safe Zones & Clutter-Free Hierarchy**:
   - Keep top headers **≥ 14% below top** (`y ≥ 270px`). Place active captions at **72% vertical height** (`top: 1382px`, above bottom platform UI).
   - **Never show both simultaneously:** per scene, render **either** the top chapter header with pill **or** the highlighted Liquid Glass AI-glow callout badge—never both.
3. **Narration (Strict First-10-Words Scroll-Stopper + Unhurried Cadence)**:
   - **45–60s total (`100–135` words)** across 4–5 beats at ~125–140 WPM with natural `0.4–0.7s` pauses.
   - **First 10 Words Hard Rule:** The first 10 spoken words MUST deliver a complete high-tension curiosity-gap scroll-stopper (paradox, anomaly, or direct counterintuitive claim). Throat-clearing intros, greetings, dates-first openings (`"In the year 1846..."`), or generic framing are banned. Must pass the automated hook validation check before TTS/render.
4. **Dual-Layer Captions (Word-Level Highlight + No Widows)**:
   - **Active Captions (`72%` Y):** 3–5 word balanced phrases with calm **word-level active color highlighting** and widow/orphan prevention (`text-wrap: balance` + `\u00A0` joining the last two words).
   - **Key Callout Badges:** **Apple Liquid Glass** pill (`backdrop-filter: blur` + specular rim) with soft orbiting **Google AI 4-color gradient glow** (`#4285F4`, `#EA4335`, `#FBBC05`, `#34A853`) on scenes without a top chapter header.
5. **100% Free Audio & Social Metadata Bundle**:
   - Primary: **Kokoro-82M** (`npx hyperframes tts`) per sentence/beat; Fallback: **Edge Neural TTS** (`msedge-tts`) with word-boundary metadata.
   - Soundbed: Procedural FFmpeg ambient pad + subtle transition swells (`data-volume="0.42"`), softly mixed under `-16 LUFS` voice.
   - Every render-confirmation prompt MUST output a ready-to-paste social copy block (in chat AND saved as `social_metadata.md` in the project folder).

---

## 5-Step Preview-First Workflow

### Step 1: Preflight & Topic Grounding
1. Run the preflight check in the target project directory:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "$HOME\.gemini\config\skills\calm-explainer\scripts\preflight.ps1"
   ```
   Confirm Node.js ≥ 22, `ffmpeg`/`ffprobe`, Chrome, and `hyperframes` are ready.
2. Research the topic (`search_web` when factual accuracy matters) and note 2–4 verified facts or numbers. Do not invent statistics.
3. Choose visual polarity: **Dark Glowing** (default) or **Light Contrast** (bright/airy topics).

### Step 2: Hook, Script & Storyboard
Read **[references/script-and-hooks.md](./references/script-and-hooks.md)**.
1. Write a 4–5 beat narration JSON (`narration.json`) totaling **100–135 words**:
   - **Beat 1 (Hook)**: First **5–10 words** are a calm scroll-stopper paired with immediate Frame 0 visual motion (never black).
   - **Beats 2–4**: One concrete mental model or object morphing continuously as the voice names each step.
   - **Beat 5**: Quiet resonant closing thought (hold final visual ≥ 2.0 s).
   - Assign **either** a top chapter header **or** a Liquid Glass `callout` (`label`, `value`) per beat—never both.
2. Audit every line against `no-ai-slop` (zero *"It's not X, it's Y"*, *"In a world where..."*, *"Unlock"*, *"Game-changer"*, or em-dash crutches), and run the automated opening-hook check before audio generation:
   ```bash
   node "$HOME/.gemini/config/skills/calm-explainer/scripts/generate-narration.mjs" --input narration.json --validate-only
   ```
   If the first 10 words fail validation (throat-clearing, dates-first, generic framing, or missing concrete tension), rewrite `beats[0].text` before proceeding.

### Step 3: Generate Free Narration, Timestamps & Ambient Audio
1. Synthesize narration and word/phrase timings into `assets/audio/`:
   ```bash
   node "$HOME/.gemini/config/skills/calm-explainer/scripts/generate-narration.mjs" --input narration.json --out-dir assets/audio --engine auto
   ```
2. Generate the calming ambient pad + soft transition swells matched to `assets/audio/narration_meta.json`:
   ```bash
   node "$HOME/.gemini/config/skills/calm-explainer/scripts/generate-ambient-audio.mjs" --meta assets/audio/narration_meta.json --out assets/audio/ambient.wav
   ```

### Step 4: Compose 9:16 HyperFrames Scenes & Verify
Read **[references/visual-motion-system.md](./references/visual-motion-system.md)** and **[references/liquid-captions.md](./references/liquid-captions.md)**.
1. Initialize `index.html` (`1080×1920`, `30` fps, `data-duration="<totalDuration>"`) with `compositions/backdrop.html` (2.5D particle drift + SVG noise grain overlay) and modular `compositions/beat-1.html`…`beat-N.html` scenes (`<template>` + `#root` + `window.__timelines[id] = tl`).
2. Author `compositions/captions.html` (`data-track-kind="captions"`) at `top: 72%` with `data-layout-allow-safe-zone data-layout-allow-caption-zone`, word-level active color highlighting, widow-free wrapping, and mutually exclusive callout badges.
3. Mount `<audio id="narration-track" ...>` (`data-volume="1"`) and `<audio id="ambient-track" ...>` (`data-volume="0.42"`, `data-fade-in="1.2"`, `data-fade-out="2.0"`).
4. Enforce the HyperFrames Contract (`gsap.timeline({ paused: true })`, `gsap.fromTo`, no `repeat: -1`, no `Date.now()`/unseeded `Math.random()`, no CSS `transform` on GSAP targets, no `display`/`visibility`/`autoAlpha` tweens on `.clip`), then run `npx hyperframes check --json` and `npx hyperframes snapshot --at 0.5,<midpoints>` to inspect visually.

### Step 5: Preview-First Review, Social Bundle & Final Render
1. Start the interactive Studio preview (`--foreground --no-open` as a daemon in non-TTY agent environments; verify `http://localhost:3002` returns `200`):
   ```bash
   npx hyperframes preview --foreground --no-open
   ```
2. Generate and save `social_metadata.md` in the project folder following **[references/script-and-hooks.md](./references/script-and-hooks.md)** (YouTube Shorts Title `< 60` chars, 2–3 sentence YouTube Shorts Description + 3–5 hashtags, and humanized Instagram Reels Caption + 5 hashtags).
3. **Stop and wait for user review:** share the preview URL, brief storyboard summary, and the ready-to-paste social copy block directly in chat when asking to confirm rendering. Render only after confirmation:
   ```bash
   npx hyperframes render --quality delivery -o renders/explainer.mp4
   ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height -of json renders/explainer.mp4
   ```

---

## References & Scripts
- **[Visual & Motion System](./references/visual-motion-system.md)** | **[Liquid Glass & AI-Glow Captions](./references/liquid-captions.md)** | **[Script, Hooks & Pacing](./references/script-and-hooks.md)**
- **[Preflight](./scripts/preflight.ps1)** | **[Narration Generator](./scripts/generate-narration.mjs)** | **[Ambient Audio Generator](./scripts/generate-ambient-audio.mjs)**
