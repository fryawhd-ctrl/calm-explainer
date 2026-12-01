---
name: calm-explainer
description: >-
  Turn any topic into a 45-60s 9:16 soothing, calming explainer video using HyperFrames.
  Enforces alternating 3D wireframe-glass and 2D glowing vector scenes, true audio-reactive
  waveforms, a strict first-10-words scroll-stopper hook with warm free narration, Liquid Glass
  + 4-color AI-glow captions, social metadata, preview-first review, and post-render cleanup.
---

# Calm Explainer (`calm-explainer`)

Directs **HyperFrames** (`hyperframes` skill) to transform any topic into a serene, high-craft **9:16 vertical (`1080×1920`, 30 fps)** explainer video. Every frame is deterministic HTML, CSS, SVG, GSAP, and Three.js rendered via HyperFrames.

Before writing compositions, also load the installed **`hyperframes`** and **`hyperframes-cli`** skills (`~/.gemini/config/skills/hyperframes/SKILL.md`) for the core render contract, and apply **`humanizer`** / **`no-ai-slop`** prose standards to all spoken and on-screen copy.

---

## Target Aesthetic & Guardrails

1. **Alternating 3D & 2D Studio Architecture**:
   - **Context-Driven Medium Routing:** Alternate dynamically between **Full 3D scenes** (physical objects, artifacts, machinery, geography, spatial reveals) and **Full 2D scenes** (abstract rules, timelines, ratios, maps, cause-and-effect flows) per beat—never force 2D and 3D heroes into the same frame.
   - **3D Wireframe Glass Style:** Render 3D objects in **translucent dark-glass + glowing edge-wireframe** (`EdgesGeometry` / `LineSegments` + subtle emissive rim) with slow, damped orbital drift (`power2.out` / `power3.inOut`, zero bounce).
   - **Richer Object Variation:** Vary visual objects and animations across 3–4+ distinct beats per video.
   - **2D Polarity, 1.6× Scale & Depth:** Default **Deep Obsidian Glowing** (`#07090F`) or **Warm Alabaster Contrast** (`#F7F5F0` for bright/airy topics); `1.6×` hero SVG scale (`2.5px` contours, `1px` details); `1.0 → 1.05` hero scale drift, `0.3×` particle drift, and static SVG grain (`opacity: 0.045`).
2. **Spatial Accuracy, Safe Zones & Clutter-Free Hierarchy**:
   - **Grid & Contact Math:** Derive flat surface/map/grid coordinates dynamically from `(col, row)` cell centers and snap meshes flush (`box.min.y === surfaceY`)—never hardcode arbitrary `(x, z)` offsets.
   - **Shape + Label Center Anchoring:** Never render a 2D shape in SVG while placing its label in a separate HTML layer or with guessed offsets. Wrap every 2D shape and label inside `<g transform="translate(cx, cy)">` centered at `(0, 0)` with `text-anchor="middle" dominant-baseline="central"` (or an HTML Flexbox container centered via `translate(-50%, -50%)`), keep `>= 16px` inner padding inside circles/pills, and compute all incoming/outgoing connector endpoints mathematically from `(cx, cy)` and node radius/half-extents (`cy - r`, `cy + r`, `cx ± r`).
   - **Uncropped `9:16` Framing:** Compute 3D camera distance from bounding-sphere radius and narrow `9:16` horizontal FOV so rotating objects stay clear of all viewport edges, top headers (**≥ 14% below top**, `y ≥ 270px`), and captions (**72% height**, `top: 1382px`).
   - **Mutual Exclusion:** Per scene, render **either** the top chapter header pill **or** the Liquid Glass AI-glow callout badge—never both simultaneously.
3. **Narration (Strict First-10-Words Scroll-Stopper + Unhurried Cadence)**:
   - **45–60s (`100–135` words)** across 4–5 beats at ~125–140 WPM with `0.4–0.7s` pauses.
   - **First 10 Words Hard Rule:** Must deliver a complete high-tension curiosity-gap hook (paradox, anomaly, counterintuitive claim). Throat-clearing, greetings, dates-first openings, or generic framing are banned and blocked by automated pre-render validation.
4. **Word-Highlight Captions & Persistent Audio-Reactive Waveform**:
   - **Active Captions (`72%` Y):** 3–5 word phrases with word-level active color highlighting and widow/orphan prevention (`text-wrap: balance` + `\u00A0`).
   - **Audio-Reactive Waveform:** Persistent bottom waveform in `compositions/backdrop.html` driven by the real 30 fps RMS amplitude envelope (`src/audio_envelope.json`) extracted from `narration.mp3` across all 2D/3D cuts.
5. **100% Free Audio, Social Metadata & Post-Render Cleanup**:
   - Default voice **`en-GB-SoniaNeural`** (Edge) / **`bf_emma`** (Kokoro-82M) + procedural ambient pad (`src/ambient.wav`).
   - Save `social_metadata.md` and paste social copy in chat at render confirmation.
   - Immediately after verifying `Render/<slug>.mp4`, run `scripts/post-render-cleanup.mjs` to purge temp caches/frames while keeping clean sources (`src/`, `index.html`, `compositions/`, `narration.mp3`, `captions.json`, `social_metadata.md`, `package.json`).

---

## 5-Step Preview-First Workflow

### Step 1: Preflight & Topic Grounding
1. Run preflight in the topic project folder:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "$HOME\.gemini\config\skills\calm-explainer\scripts\preflight.ps1"
   ```
2. Research verified topic facts (`search_web` when factual accuracy matters) and pick theme polarity (`dark` default or `light`).

### Step 2: Hook, Storyboard & Hook Validation
Read **[references/script-and-hooks.md](./references/script-and-hooks.md)**.
1. Draft `src/narration.json` (`100–135` words, 4–5 beats) assigning each beat's `medium` (`"3d"` or `"2d"`), distinct `visualObject`, and mutually exclusive chapter header or `callout`.
2. Audit against `no-ai-slop` and validate the first 10 words before audio synthesis:
   ```bash
   node "$HOME/.gemini/config/skills/calm-explainer/scripts/generate-narration.mjs" --input src/narration.json --validate-only
   ```

### Step 3: Generate Narration, RMS Waveform Envelope & Ambient Pad
1. Synthesize `narration.mp3`, `captions.json`, `src/narration_meta.json`, and 30 fps `src/audio_envelope.json` (override anytime with `--voice`, `--speed`, `--pitch`):
   ```bash
   node "$HOME/.gemini/config/skills/calm-explainer/scripts/generate-narration.mjs" --input src/narration.json --out-dir . --src-dir src --engine auto --voice en-GB-SoniaNeural
   ```
   | Prompt Tone / Preset | Edge Neural (`--voice`) | Kokoro-82M | Vibe |
   | :--- | :--- | :--- | :--- |
   | **`calm-british-female` (Default)** | `en-GB-SoniaNeural` | `bf_emma` | Calm, soothing, serene British female |
   | **`warm-us-male`** | `en-US-AndrewMultilingualNeural` | `am_michael` | Warm, conversational US male |
   | **`warm-us-female`** | `en-US-AvaMultilingualNeural` | `af_heart` | Warm, gentle, intimate US female |
   | **`deep-doc-male`** | `en-US-BrianMultilingualNeural` | `am_adam` | Deep, grounded documentary US male |
   | **`measured-british-male`** | `en-GB-RyanNeural` | `bm_george` | Measured, composed British male |

2. Generate the procedural ambient pad matched to `src/narration_meta.json`:
   ```bash
   node "$HOME/.gemini/config/skills/calm-explainer/scripts/generate-ambient-audio.mjs" --meta src/narration_meta.json --out src/ambient.wav
   ```

### Step 4: Compose Alternating 3D/2D Scenes & Verify
Read **[references/3d-wireframe-architecture.md](./references/3d-wireframe-architecture.md)**, **[references/visual-motion-system.md](./references/visual-motion-system.md)**, and **[references/liquid-captions.md](./references/liquid-captions.md)**.
1. Author `index.html` (`1080×1920`, `30` fps), persistent `compositions/backdrop.html` (with `src/audio_envelope.json`-driven bottom waveform + grain), alternating `compositions/beat-1.html`…`beat-N.html` (pure 3D Three.js wireframe-glass or pure 2D glowing SVG), and `compositions/captions.html` (`72%` height).
2. Mount `<audio id="narration-track" src="narration.mp3" data-volume="1" ...>` and `<audio id="ambient-track" src="src/ambient.wav" data-volume="0.42" ...>`.
3. Enforce the HyperFrames Contract (`window.__timelines[id] = tl`, `fromTo`, zero `repeat: -1`, zero `requestAnimationFrame` or unseeded `Math.random()`), then run `npx hyperframes check --json` and `npx hyperframes snapshot --at 0.5,<midpoints>`.

### Step 5: Preview-First Review, Render & Post-Render Cleanup
1. Launch preview (`--foreground --no-open` as a daemon in non-TTY agent environments; verify `http://localhost:3002` returns `200`):
   ```bash
   npx hyperframes preview --foreground --no-open
   ```
2. Generate `social_metadata.md`, share the preview URL + storyboard summary + ready-to-paste social copy in chat, and **wait for user confirmation**.
3. On confirmation, export master MP4 to `Render/<slug>.mp4`, verify via `ffprobe`, and immediately run automatic post-render cleanup:
   ```bash
   npx hyperframes render --quality delivery -o Render/explainer.mp4
   ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height -of json Render/explainer.mp4
   node "$HOME/.gemini/config/skills/calm-explainer/scripts/post-render-cleanup.mjs" --video Render/explainer.mp4
   ```

---

## References & Scripts
- **[3D Wireframe Architecture](./references/3d-wireframe-architecture.md)** | **[Visual & Motion System](./references/visual-motion-system.md)**
- **[Liquid Glass & Word Captions](./references/liquid-captions.md)** | **[Script, Hooks & Social Bundle](./references/script-and-hooks.md)**
- **[Preflight](./scripts/preflight.ps1)** | **[Narration & Envelope](./scripts/generate-narration.mjs)** | **[Ambient Audio](./scripts/generate-ambient-audio.mjs)** | **[Post-Render Cleanup](./scripts/post-render-cleanup.mjs)**
