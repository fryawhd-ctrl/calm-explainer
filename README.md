# Calm Explainer (`calm-explainer`)

An Antigravity / agent skill (`SKILL.md` standard) that turns any topic into a **45–60s `9:16` soothing, calming explainer video** using **[HyperFrames](https://github.com/heygen-com/hyperframes)** (deterministic HTML, CSS, SVG, and GSAP rendered to MP4).

Refactored with **progressive disclosure** (`SKILL.md` stays under 100 lines) while offloading palettes, SVG/GSAP motion recipes, Liquid Glass + AI-glow caption specs, and script pacing rules to `references/` and free local audio scripts to `scripts/`.

---

## Key Features

- **Dual-Polarity Outlined Visuals:** Defaults to **Deep Obsidian Glowing** (`#07090F` with glowing SVG contours and soft particles), switching to **Warm Alabaster Contrast** (`#F7F5F0` with crisp ink/indigo strokes) for bright/airy topics.
- **1.6× Hero Scale & Stroke Hierarchy:** Hero SVGs span `35–45%+` of frame width with `2.5px` primary contours and `1px` internal details (`vector-effect="non-scaling-stroke"`).
- **2.5D Parallax & Anti-Banding Grain:** Slow `1.0 → 1.05` continuous scale drift on hero stages, `0.3×` parallax drift on background particles, full-frame lower-horizon waves/arcs, and a deterministic SVG `feTurbulence` grain overlay.
- **Strict `9:16` Mobile Safe Zones & Clutter-Free Hierarchy:** Top headers stay `>= 14%` below the top edge, active captions sit at `72%` height, and each scene shows **either** a top chapter header pill **or** a highlighted callout badge—never both simultaneously.
- **Dual-Layer Liquid Glass + Word-Highlight Captions:**
  - Balanced 3–5 word phrase subtitles with calm word-level color highlighting and widow/orphan prevention (`text-wrap: balance` + non-breaking space on the final two words).
  - **Apple Liquid Glass** callout pills with a diffused **Google AI 4-color gradient aura** (`#4285F4`, `#EA4335`, `#FBBC05`, `#34A853`).
- **100% Free Audio Pipeline:** Primary **Kokoro-82M** (`npx hyperframes tts`) with **Microsoft Edge Neural TTS** (`msedge-tts`) fallback and a procedural FFmpeg ambient pad + subtle transition swells.
- **Preview-First Workflow:** Checks layout/contrast/runtime with `hyperframes check --json` and launches interactive `hyperframes preview` before rendering the final MP4.

---

## Directory Structure

```text
calm-explainer/
├── SKILL.md                          # Core 5-step workflow & guardrails
├── README.md                         # Documentation & installation guide
├── references/
│   ├── visual-motion-system.md       # Themes, safe zones, 1.6x hero scale, 2.5D parallax, grain
│   ├── liquid-captions.md            # 72% word-highlight captions & Liquid Glass AI-glow pills
│   └── script-and-hooks.md           # 45–60s beat sheet, 5–10 word hooks, narration.json schema
└── scripts/
    ├── preflight.ps1                 # Verifies Node >= 22, FFmpeg/FFprobe, Chrome, HyperFrames
    ├── generate-narration.mjs        # Kokoro-82M primary + Edge TTS fallback + word timestamps
    └── generate-ambient-audio.mjs    # Procedural FFmpeg warm pad & subtle transition swells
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
