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

## 2. Strict "First 10 Words" Scroll-Stopper Hook Rule

Every narration MUST open with a complete, high-tension curiosity-gap hook inside its **first 10 spoken words** (an immediate paradox, shocking historical/scientific anomaly, or direct counterintuitive claim).

**Passing Examples (<= 10 words in opening tension clause):**
- *"Your eyes go completely blind dozens of times every minute."* (10 words — immediate physiological paradox)
- *"A single teaspoon of neutron star weighs six billion tons."* (10 words — extreme scale anomaly)
- *"The color magenta does not exist as a light wavelength."* (10 words — direct counterintuitive claim)
- *"Doctors once prescribed cigarettes to calm anxious hospital patients."* (9 words — historical anomaly)

**Strictly Banned in the First 10 Words:**
- **Throat-clearing & generic framing:** *"In today's world..."*, *"Have you ever wondered..."*, *"Let's explore..."*, *"Today we're looking at..."*, *"Imagine a world..."*
- **Greetings & channel intros:** *"Hey everyone..."*, *"Welcome back..."*, *"Hi there..."*
- **Dates-first openings:** *"In the year 1846..."*, *"Back in 1928..."*, *"On July 20th..."*, *"Long ago..."*
- **AI-slop tells (`no-ai-slop`):** *"It's not X, it's Y"* binary contrasts, *"Unlock"*, *"Game-changer"*, *"Revolutionize"*, *"Effortless"*, or em-dash crutches.
- Never repeat on-screen badge text verbatim in the voiceover—let the badge distill the number or term while the voice gives context.

**Automated Validation:** `scripts/generate-narration.mjs` runs `validateOpeningHook()` automatically (also runnable standalone with `--validate-only`) and rejects openings that violate the 10-word tension boundary, start with banned dates/greetings/throat-clearing, or lack a concrete tension signal.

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

---

## 4. Social Metadata Bundle (`social_metadata.md` Template)

Save `social_metadata.md` in the topic's project folder AND paste the block in chat whenever asking the user to confirm rendering:

```markdown
# Social Metadata

## YouTube Shorts Title
<!-- High-CTR, curiosity-driven, strictly < 60 characters, zero clickbait clichés -->
Why Your Eyes Go Blind 40 Times a Minute

## YouTube Shorts Description
<!-- 2–3 concise sentences summarizing the mechanism/story + 3–5 niche hashtags -->
Every time your eyes dart between two words, your brain temporarily dims incoming visual input so the world never looks smeared. Before your gaze even settles, perception stitches the new frame backward to hide the gap.

#neuroscience #visualperception #humanbrain #psychologyfacts

## Instagram Reels Caption
<!-- Clean, human-sounding editorial hook (no AI buzzwords or em-dash spam), brief takeaway, subtle engagement prompt, 5 targeted hashtags -->
Your eyes go blind dozens of times every minute, yet the room around you stays completely still.

Your brain mutes the blur mid-glance and fills the missing moment backward in time. Next time you scan a page, notice how steady the lines feel.

Have you ever caught the illusion in a mirror?

#neuroscience #brainscience #perception #scienceexplained #calmlearning
```
