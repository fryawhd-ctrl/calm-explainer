# Visual & Motion System (`9:16` Soothing HyperFrames)

All animations MUST be deterministic functions of GSAP timeline time (`window.__timelines[id] = tl`, `{ paused: true }`). Never use `repeat: -1`, `requestAnimationFrame`, `Date.now()`, unseeded `Math.random()`, or infinite CSS `@keyframes`.

**Scene Medium Isolation:** Use **Full 2D scenes** (this guide) for abstract rules, timelines, ratios, maps, or cause-and-effect flows, and **Full 3D scenes** (`3d-wireframe-architecture.md`) for physical objects, machinery, geography, or spatial reveals. Alternate dynamically across 3–4+ distinct objects/beats without forcing 2D and 3D heroes into the same beat.

---

## 1. Dual-Polarity Theme Tokens

Pick **Theme A (Default)** for space, sleep, psychology, tech, deep focus, cosmos, or nocturnal topics. Pick **Theme B** for nature, mindfulness, daylight habits, architecture, wellness, or topics that feel airy and light.

### Theme A: Deep Obsidian Glowing (Default)
```css
:root {
  --bg-base: #07090F;
  --bg-radial: #101829;
  --stroke-primary: #E2ECFF;
  --stroke-accent: #7DD3FC;      /* Soft sky cyan */
  --stroke-secondary: #A78BFA;   /* Soft twilight violet */
  --glow-color: rgba(125, 211, 252, 0.55);
  --particle-color: rgba(196, 225, 255, 0.45);
  --text-primary: #F1F5F9;
  --text-muted: rgba(241, 245, 249, 0.52);
  --glass-bg: rgba(15, 23, 42, 0.58);
  --glass-border: rgba(255, 255, 255, 0.28);
}
```

### Theme B: Warm Alabaster Contrast
```css
:root {
  --bg-base: #F7F5F0;
  --bg-radial: #EAE5DA;
  --stroke-primary: #1B2230;
  --stroke-accent: #2563EB;      /* Crisp cobalt */
  --stroke-secondary: #0D9488;   /* Calm sage teal */
  --glow-color: rgba(37, 99, 235, 0.22);
  --particle-color: rgba(27, 34, 48, 0.16);
  --text-primary: #141923;
  --text-muted: rgba(20, 25, 35, 0.45);
  --glass-bg: rgba(255, 255, 255, 0.72);
  --glass-border: rgba(255, 255, 255, 0.88);
}
```

---

## 2. Strict `9:16` Vertical Safe Zones (`1080×1920`)

- **Top Safe Floor (`>= 14%` from top):** Keep top chapter headers / pills at **`y >= 270px`** (`270–350px` band).
- **Hero Focal Stage (`y: 380..1160`):** Center 1.6× scaled 2D SVGs (or 3D wireframe heroes) across `35–45%+` of frame width, clear of headers and captions.
- **Supporting Badge Slot:** Liquid Glass AI-glow callout badge sits at `y: 1205px` (only on beats with NO top chapter header).
- **Active Captions (`72%` Height):** Anchor phrase captions at **`top: 72%`** (`1382px`), tagged `data-layout-allow-safe-zone data-layout-allow-caption-zone`.
- **Bottom Audio-Reactive Waveform (`y: 1730..1860`):** Persistent `backdrop.html` waveform responds to `src/audio_envelope.json` across all 2D/3D scene cuts (`data-layout-ignore`).

---

## 3. True Audio-Reactive Waveform (`src/audio_envelope.json`)

`scripts/generate-narration.mjs` extracts a normalized 30 fps RMS amplitude array (`{ fps: 30, samples: [...] }`) directly from `narration.mp3`. Drive a persistent 33-bar or symmetric ribbon SVG waveform inside `compositions/backdrop.html` via GSAP `onUpdate` (never synthetic sine-only fakes):

```js
// Interpolate real RMS amplitude [0..1] at exact timeline second t
function sampleEnv(samples, fps, t) {
  const idx = t * fps;
  const i0 = Math.max(0, Math.min(samples.length - 1, Math.floor(idx)));
  const i1 = Math.max(0, Math.min(samples.length - 1, i0 + 1));
  const frac = idx - i0;
  return samples[i0] * (1 - frac) + samples[i1] * frac;
}

// Inside backdrop timeline onUpdate: shape 33 centered bars around y=1795
// During pauses env drops near 0 -> bars settle smoothly to 6px baseline ripple
const proxy = { t: 0 };
tl.fromTo(proxy, { t: 0 }, {
  t: totalDuration,
  duration: totalDuration,
  ease: "none",
  onUpdate: () => {
    const amp = sampleEnv(ENV.samples, ENV.fps, proxy.t);
    bars.forEach((b, i) => {
      const distCenter = Math.abs(i - 16) / 16;
      const taper = 1 - distCenter * 0.72;
      const ripple = 0.72 + 0.28 * Math.sin(proxy.t * 5.2 + i * 0.55);
      const h = 6 + amp * 54 * taper * ripple;
      b.setAttribute("y", (1795 - h / 2).toFixed(1));
      b.setAttribute("height", h.toFixed(1));
    });
  },
}, 0);
```

---

## 4. 2D Hero Scale, Varied Strokes, 2.5D Parallax & Grain

- **1.6× Scale + Stroke Hierarchy:** `stroke-width="2.5"` on primary outer contours, `stroke-width="1"` on internal guides/ticks, both with `vector-effect="non-scaling-stroke"`.
- **2.5D Parallax:** Slow continuous `scale: 1.0 → 1.05` drift on `.hero-stage`, `0.3×` drift on Mulberry32-seeded background particles.
- **Anti-Banding Grain:** Static deterministic SVG `feTurbulence` overlay (`opacity: 0.045`, `mix-blend-mode: overlay`, `data-layout-ignore`) in `backdrop.html`.
- **Single-Source-of-Truth Grid Math (2D Maps/Diagrams):** Derive `(x, y)` coordinates strictly from `col`/`row` grid helpers rather than ad-hoc hardcoded pixel offsets.
- **Unified Shape + Label Center Anchoring:** Wrap every 2D circle, pill, or box and its label inside one `<g transform="translate(cx, cy)">` (shape centered at `(0, 0)`, `<text x="0" y="0" text-anchor="middle" dominant-baseline="central">`)—or one Flexbox node centered via `translate(-50%, -50%)`—with `>= 16px` inner padding and connector endpoints computed mathematically from `(cx, cy)` and node radius/half-extents (e.g., `cy - r`, `cy + r`, `cx ± r`).
- **Calm Transitions:** Frame 0 MUST show active hero geometry (never blank). Overlap outgoing blur-fades (`0.55s`) with incoming write-on lines (`0.7s`).
