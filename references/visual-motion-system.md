# Visual & Motion System (`9:16` Soothing HyperFrames)

All animations MUST be deterministic functions of GSAP timeline time (`window.__timelines[id] = tl`, `{ paused: true }`). Never use `repeat: -1`, `requestAnimationFrame`, `Date.now()`, unseeded `Math.random()`, or infinite CSS `@keyframes`.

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

- **Top Safe Floor (`>= 14%` from top):** Keep top chapter headers / pills at **`y >= 270px`** (`270–350px` band) so mobile status bars, notches, and platform headers stay clear.
- **Hero Focal Stage (`y: 380..1160`):** Center 1.6× scaled glowing SVG illustrations across `35–45%+` of the `1080px` frame width (`420px–780px` visual span inside an `820px × 760px` stage container).
- **Supporting Badge Slot:** When a beat uses a Liquid Glass AI-glow callout badge (and therefore NO top chapter header), anchor it around `y: 1210px` (just above the `72%` caption band).
- **Active Captions (`72%` Vertical Height):** Anchor phrase captions at **`top: 72%`** (`1382px` on `1920px`), safely above bottom platform UI overlays (`1540–1920px`). Tag with `data-layout-allow-safe-zone data-layout-allow-caption-zone`.
- **Full-Frame Atmosphere (`0..1080 × 0..1920`):** Fill upper (`y: 0..320`) and lower (`y: 1460..1920`) edges with flowing luminous horizon waves, radiating concentric bottom arcs, edge framing rails, top zenith arcs, and 40+ deterministic particles (`data-layout-ignore`).

---

## 3. Hero Scale, Varied Stroke Weights & 2.5D Parallax

### A. 1.6× Hero Scale + Varied Stroke Hierarchy
Scale hero geometry up **1.6×** so primary subjects occupy **35–45%+** of the frame width without looking miniature. Enforce crisp stroke contrast with `vector-effect="non-scaling-stroke"`:
- **Primary outer contours:** `stroke-width="2.5"` with soft SVG `<feGaussianBlur stdDeviation="7">` glow.
- **Internal details (guides, scan lines, inner ticks, orbital rings):** `stroke-width="1"` at lower opacity (`0.28–0.55`).

```html
<svg viewBox="0 0 700 460" width="840" height="552" style="overflow:visible" data-layout-allow-overflow>
  <defs>
    <filter id="soft-glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="7" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
  <path id="hero-contour" d="..." fill="none" stroke="var(--stroke-accent)"
        stroke-width="2.5" vector-effect="non-scaling-stroke"
        stroke-linecap="round" stroke-linejoin="round" filter="url(#soft-glow)" />
  <line id="hero-detail" x1="120" y1="230" x2="580" y2="230"
        stroke="rgba(125,211,252,0.35)" stroke-width="1"
        vector-effect="non-scaling-stroke" stroke-dasharray="6 8" />
</svg>
```

### B. 2.5D Parallax (Hero Scale Drift + `0.3×` Particle Drift)
- **Foreground Hero Stage (`.hero-stage`):** Apply a slow, continuous `scale: 1.0 → 1.05` drift across `[0, beatDuration]` (`ease: "none"` or `"sine.inOut"`) for subtle 2.5D depth:
  ```js
  tl.fromTo(".hero-stage", { scale: 1.0 }, { scale: 1.05, duration: beatDur, ease: "none" }, 0);
  ```
- **Background Particles (`#particle-field`):** Move particles at **0.3×** relative parallax drift (`-18px` to `-36px` gentle float across the whole composition vs. `-60px` to `-120px` midground wave/arc motion) using seeded Mulberry32 positions (zero `Math.random()`).

### C. Deterministic SVG Noise Grain Overlay (Anti-Banding)
Prevent dark radial gradient banding using a static, deterministic inline SVG `feTurbulence` noise layer inside `backdrop.html` at ultra-low opacity (`0.04`, `mix-blend-mode: overlay`, `data-layout-ignore`)—never use infinite CSS `@keyframes` so every seeked frame stays deterministic:
```html
<div
  id="grain-overlay"
  data-layout-ignore
  style="
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0.045;
    mix-blend-mode: overlay;
    background-image: url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E&quot;);
  "
></div>
```

### D. Progressive Write-On, Morph & Motion Path
- **Write-On:** Measure `path.getTotalLength()` once at init and tween `strokeDashoffset: len → 0` with `power2.inOut`.
- **Motion Path:** Sample `path.getPointAtLength(state.p * len)` in a deterministic `tl.fromTo(state, { p: 0 }, { p: 1, onUpdate })` proxy.
- **Calm Transitions:** Frame 0 MUST display active glowing geometry (never blank). Overlap outgoing blur-fades (`0.55s`) with incoming write-on lines (`0.7s`), zero hard flash cuts.
