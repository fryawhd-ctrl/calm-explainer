# Calm Explainer (`calm-explainer`)

An Antigravity / agent skill (`SKILL.md` standard) that turns any topic into a **45–60s `9:16` soothing, calming explainer video** using **[HyperFrames](https://github.com/heygen-com/hyperframes)** (deterministic HTML, CSS, SVG, GSAP, and Three.js rendered to MP4).

Refactored with **progressive disclosure** (`SKILL.md` stays concise) while offloading 3D wireframe rules, 2D motion recipes, Liquid Glass + word-highlight caption specs, and script pacing rules to `references/` and free local audio/cleanup scripts to `scripts/`.

---

## Key Features

- **Alternating 3D & 2D Studio Architecture:** Routes beats dynamically between **Full 3D wireframe-glass scenes** (`EdgesGeometry` / `LineSegments` + translucent dark-glass fill + slow damped orbital drift) and **Full 2D glowing vector scenes**, varying 3–4+ distinct objects per video.
- **Spatial Accuracy & Uncropped `9:16` Framing:** Uses single-source-of-truth `(col, row)` grid cell math with flush surface contact (`box.min.y === surfaceY`) and bounding-sphere camera distance math for rotating 3D objects.
- **Strict `9:16` Safe Zones & Clutter-Free Hierarchy:** Top headers sit `>= 14%` below top, active captions sit at `72%` height, and scenes show either a top chapter header pill OR a highlighted callout badge—never both simultaneously.
- **Word-Highlight Captions & Audio-Reactive Waveform:**
  - Balanced 3–5 word phrase subtitles with calm word-level active color highlighting and widow/orphan prevention.
  - **Apple Liquid Glass** callout pills with a diffused **Google AI 4-color gradient aura**.
  - Persistent bottom **audio-reactive waveform** driven by the real 30 fps RMS amplitude envelope (`src/audio_envelope.json`) extracted from `narration.mp3`.
- **Strict First-10-Words Hook & Social Bundle:** Pre-TTS automated hook validation blocks throat-clearing/dates-first intros, and render confirmation automatically saves `social_metadata.md` alongside ready-to-paste YouTube Shorts + Instagram Reels copy.
- **100% Free Audio & Post-Render Cleanup:** Defaults to `en-GB-SoniaNeural` (Edge) / `bf_emma` (Kokoro-82M) with `--voice` / `--speed` / `--pitch` overrides, procedural ambient audio (`src/ambient.wav`), and automatic cache/scratch cleanup after exporting to `Render/`.

---

## Directory Structure

```text
calm-explainer/
├── SKILL.md                          # Core 5-step workflow & guardrails
├── README.md                         # Documentation & installation guide
├── references/
│   ├── 3d-wireframe-architecture.md  # Translucent wireframe 3D, grid math, safe 9:16 camera
│   ├── visual-motion-system.md       # 2D themes, RMS audio-reactive waveform, 2.5D parallax, grain
│   ├── liquid-captions.md            # 72% word-highlight captions & Liquid Glass AI-glow pills
│   └── script-and-hooks.md           # Alternating 3D/2D beat sheet, 10-word hooks, social template
└── scripts/
    ├── preflight.ps1                 # Verifies Node >= 22, FFmpeg/FFprobe, Chrome, HyperFrames
    ├── generate-narration.mjs        # Hook check + narration.mp3 + captions.json + RMS envelope
    ├── generate-ambient-audio.mjs    # Procedural FFmpeg warm pad & subtle transition swells
    └── post-render-cleanup.mjs       # Verifies Render/*.mp4 and purges temp caches/frames
```

---

## Prerequisites & Installation

### Prerequisites
- **Node.js ≥ 22**
- **FFmpeg & FFprobe** (`winget install --id Gyan.FFmpeg -e` on Windows)
- **HyperFrames** (`npm install hyperframes` in your video workspace) and the upstream HyperFrames skills (`hyperframes`, `hyperframes-cli`, `media-use`)
- Optional fallback TTS: `npm install msedge-tts`

### Install Skill
```bash
# Via skills CLI
npx skills add fryawhd-ctrl/calm-explainer

# Or clone directly into your Antigravity global skills directory
git clone https://github.com/fryawhd-ctrl/calm-explainer.git ~/.gemini/config/skills/calm-explainer
```
