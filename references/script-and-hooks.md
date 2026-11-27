# Script Structure, Scroll-Stopping Hooks & Pacing

## 1. The 45–60s Calm Beat Sheet (`100–135` Words)

Target spoken cadence: **125–140 words per minute** (calm, unhurried, ~0.4–0.7s pause between beats).

| Beat | Window | Word Budget | Role |
| :--- | :--- | :--- | :--- |
| **1. Scroll-Stopper Hook** | `0–5s` | 8–14 words (first 5–10 words carry the hook) | Quiet paradox, counter-intuitive truth, or vivid sensory question that makes the viewer pause without loud hype |
| **2. Grounding** | `5–16s` | 22–30 words | Anchor the abstract topic in an everyday sensation, object, or moment |
| **3. Mechanism (Morph)** | `16–38s` | 40–52 words | Walk through 2–3 clear steps while one glowing vector diagram transforms on screen |
| **4. Key Insight (Payoff)** | `38–50s` | 20–26 words | Deliver the core takeaway; trigger the final Liquid Glass AI-glow callout badge |
| **5. Quiet Resonance** | `50–58s` | 10–15 words | One serene closing line; hold final visual calmly for `>= 2.0s` |

---

## 2. Calm Scroll-Stopper Hook Patterns (First 5–10 Words)

Every opening must spark curiosity inside the **first 5–10 words** while sounding calm, warm, and human:
- **Quiet Paradox:** *"Your eyes actually go blind dozens of times a minute."* (saccadic masking)
- **Hidden Scale Shift:** *"There is a sound inside your ear you have never heard."*
- **Everyday Mystery:** *"The color magenta does not exist as a wavelength of light."*
- **Counter-Intuitive Relief:** *"Forgetting most of what you read helps your brain stay sharp."*

**Banned Openers & AI-Slop Tells (`no-ai-slop`):**
- Never start with *"In today's fast-paced world..."*, *"Have you ever wondered..."*, *"Let's dive into..."*, or *"Here's the secret..."*.
- Never use binary contrasts (*"It's not X, it's Y"*), hype adjectives (*unlock, game-changer, revolutionize, effortless*), or em-dash crutches.
- Never repeat on-screen badge text verbatim in the voiceover—let the badge distill the number or term while the voice gives context.

---

## 3. `narration.json` Contract (Input for `generate-narration.mjs`)

Write `narration.json` in the project root before running Step 3:

```json
{
  "title": "Why Saccadic Masking Saves Your Sanity",
  "theme": "dark",
  "voice": {
    "kokoro": "af_heart",
    "edge": "en-US-AvaMultilingualNeural",
    "speed": 0.92
  },
  "pauseBetweenBeatsSec": 0.5,
  "beats": [
    {
      "id": "beat-1",
      "text": "Your eyes actually go blind dozens of times every minute. Yet the world in front of you feels completely still.",
      "callout": {
        "label": "HIDDEN PAUSE",
        "value": "40+ micro-blinds / min"
      }
    },
    {
      "id": "beat-2",
      "text": "Every time your gaze jumps from one word to the next, your brain briefly mutes the blurred motion.",
      "callout": null
    }
  ]
}
```
