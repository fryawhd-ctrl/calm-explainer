# Dual-Layer Caption System (`9:16` Liquid Glass + Word-Highlight Captions)

Combines **active phrase captions with word-level color highlighting** at `72%` canvas height and **mutually exclusive supporting badges** (either a top chapter header with pill OR a Liquid Glass + Google AI 4-color glow callout pill—never both simultaneously).

Obeys HyperFrames caption rules (`~/.gemini/config/skills/hyperframes/references/captions.md`):
- Host lives in `compositions/captions.html` mounted with `data-track-kind="captions"`.
- Full-width centered container (`left: 0; width: 100%; overflow: visible`), never `left: 50%; transform: translateX(-50%)`.
- Fade **only** `.phrase-inner` opacity at entry/exit; transition **only `color` / `text-shadow`** on individual word `<span class="cw">` elements (never fade both container and words). Always hard-kill exited groups with `tl.set(el, { visibility: "hidden" }, end)`.

---

## 1. Mutual Exclusion: Top Chapter Header OR Highlighted Callout Pill

To eliminate redundant text clutter, each scene/beat displays **at most one** supporting label element:
- **Option A — Top Chapter Header with Pill (`callout: null`):** Placed at least **14% below top edge** (`top: 276px` on `1920px`), clean Liquid Glass pill (`font-size: 28px`, uppercase `letter-spacing: 0.12em`), used for narrative/transition beats without a data callout.
- **Option B — Highlighted Liquid Glass + Google AI 4-Color Glow Pill (`callout` present):** Placed above the `72%` caption band (`top: 1205px`), **and the beat's top chapter header MUST be omitted**.

---

## 2. Layer 1: Active Phrase Captions (`72%` Height, Word Highlight, Widow-Free)

- **Vertical Placement:** `top: 72%` (`1382px` on `1920px`), safely above the bottom mobile platform UI (`>= 380px` clearance). Mark `#phrase-stage` with `data-layout-allow-safe-zone data-layout-allow-caption-zone data-layout-allow-overflow`.
- **Widow / Orphan Prevention:**
  - Set `text-wrap: balance;` and `padding: 0 210px;` (`660px` centered max line width) on `.phrase-group`.
  - Join the **last two words** of any phrase containing `>= 3` words with a non-breaking space (`\u00A0` / `&nbsp;`) inside the DOM so a single orphaned word can never wrap alone onto a second line.
- **Typography:** `Inter` or `Outfit`, `38px`, weight `500`, `line-height: 1.34`, `letter-spacing: -0.01em`.
  - Inactive words: `rgba(248, 250, 252, 0.50)` (dark) or `rgba(20, 25, 35, 0.42)` (light).
  - Active spoken word: `#FFFFFF` + soft cyan aura `0 0 18px rgba(125, 211, 252, 0.55)` (dark), or `#141923` + cobalt accent `#1D4ED8` (light).
- **GSAP Word Highlighting (Calm, No Bouncy Pop):**
  ```js
  // Fade container opacity once
  tl.set(group, { visibility: "visible" }, p.start);
  tl.fromTo(inner, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: fadeIn, ease: "power2.out" }, p.start);
  tl.to(inner, { opacity: 0, y: -4, duration: fadeOut, ease: "power2.in" }, p.end - fadeOut);
  tl.set(group, { visibility: "hidden" }, p.end);

  // Highlight each word smoothly by color as spoken (non-overlapping settle + overwrite: "auto")
  wordSpans.forEach((span, i) => {
    const w = p.words[i];
    const hiDur = Math.min(0.14, Math.max(0.06, (w.end - w.start) * 0.45));
    const settleAt = Math.min(p.end - 0.08, Math.max(w.start + hiDur + 0.01, w.end + 0.02));
    const settleDur = Math.max(0.05, Math.min(0.18, p.end - settleAt - 0.01));
    tl.fromTo(
      span,
      { color: "rgba(248, 250, 252, 0.50)", textShadow: "0 2px 14px rgba(7, 9, 15, 0.85)" },
      { color: "#7DD3FC", textShadow: "0 0 18px rgba(125, 211, 252, 0.58), 0 2px 14px rgba(7, 9, 15, 0.9)", duration: hiDur, ease: "power2.out", overwrite: "auto" },
      w.start
    );
    tl.to(
      span,
      { color: "#F8FAFC", textShadow: "0 2px 16px rgba(7, 9, 15, 0.9)", duration: settleDur, ease: "power1.out", overwrite: "auto" },
      settleAt
    );
  });
  ```

---

## 3. Layer 2: Apple Liquid Glass + Google AI 4-Color Glow Callout Badge

```css
.callout-wrap {
  position: absolute;
  left: 0;
  width: 100%;
  top: 1205px; /* Cleanly above the 72% (1382px) caption line */
  display: flex;
  justify-content: center;
  overflow: visible;
  pointer-events: none;
}

.ai-glow-aura {
  position: absolute;
  width: 450px;
  height: 80px;
  border-radius: 999px;
  background: linear-gradient(
    115deg,
    rgba(66, 133, 244, 0.65),
    rgba(234, 67, 53, 0.54),
    rgba(251, 188, 5, 0.46),
    rgba(52, 168, 83, 0.58)
  );
  filter: blur(22px);
}

.liquid-glass-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 13px 26px;
  border-radius: 999px;
  background: var(--glass-bg);
  backdrop-filter: blur(22px) saturate(165%);
  -webkit-backdrop-filter: blur(22px) saturate(165%);
  border: 1px solid var(--glass-border);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.45),
    inset 0 -1px 0 rgba(255, 255, 255, 0.10),
    0 14px 36px rgba(0, 0, 0, 0.28);
}
```
*(Remember: animate `.liquid-glass-pill` and `.ai-glow-aura` deterministically on GSAP `tl`, never CSS infinite `@keyframes`.)*
