# Developer Quest / December 2026 preview

This change is isolated from production. The direct professional portfolio is still the primary entrance. `/quest` and `/en/quest` are optional static routes, no WebGL/Three.js and no required assets beyond two small images on the homepage. The five-stage simulated incident includes rules, asynchronous architecture, AI agents, capacity/mentoring and acceptance checks. A release approval changes only local state. The same integer-cent calculation checks are shared with the existing Engineering Lab. Real evidence is linked to the existing anonymized project, AI workflow and experience sections.

## Art and sound

- `nahuel-avatar.webp`: ImageGen sprite based on two cropped face references from the user's 18 December 2026 concert (Shallow, 44 and 46 seconds); only the generated illustration is shipped. Reference frames, full concerts and unrelated people remain local. The resemblance is an editorial interpretation, not a photograph.
- `studio.webp` and `studio-preview.webp`: original ImageGen pixel-art studio, no third-party imagery. Both use the same composition; the preview uses a smaller file.
- `cat-idle.webp` and `cat-spin.webp`: derivatives of the user's existing local `oo-ee-a-e-a-cat` custom sprite sheet, version 2. Original pet unchanged. Sofi and two fictional colleagues are original SVG sprites.
- Music: original procedural Web Audio composition, 104 BPM, three synchronized gain layers, limited oscillator voices, gradual mixing, a short synthesized vowel gag and feedback cues. No audio files. No audio context before an explicit gesture. Stops on mute, hidden page and navigation. The preference is stored locally, but each visit still requires an intentional gesture. No Runway generations or credits spent.

## Guide

27 bilingual prepared FAQ entries in `content/quest-faq.ts`. Exact keyword and synonym matching, ambiguous or unknown queries fall back to contact/CV. The conversation is transient, questions stay in the browser, and private topics fall back instead of providing personal data. This is not a live chatbot or AI impersonation. Review the copy before promotion.

## Test

`npm run lint`, `npx tsc --noEmit`, `npm run build`. Start production locally on port 2404. Optional browser regression script: `python tests/quest-smoke.py` (Python Playwright and installed Chrome; overrides: `QUEST_BASE`, `QUEST_CHROME`). It checks no WebGL, initial links and CV hashes, mission errors/recovery/release, team assignment/mentoring, keyboard, NPC, sound, cat, mobile/reduced motion and the original Engineering Lab. Screenshots are written to ignored `tmp/`.

The `portfolio-ai-engineering` production source is retained at `c1b62042b4b2c382c6534b0206739d4d1499eb45`. Do not promote the quest preview without review.
