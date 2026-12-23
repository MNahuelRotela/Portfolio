# Developer Quest / December 2026 preview

This change is isolated from production. The direct professional portfolio is still the primary entrance. `/quest` and `/en/quest` are optional static routes, no WebGL/Three.js and no required assets beyond two small images on the homepage. The five-stage simulated incident includes rules, asynchronous architecture, AI agents, capacity/mentoring and acceptance checks. A release approval changes only local state. The same integer-cent calculation checks are shared with the existing Engineering Lab. Real evidence is linked to the existing anonymized project, AI workflow and experience sections.

## Art and sound

- `nahuel-avatar.webp`: ImageGen sprite based on two cropped face references from the user's 18 December 2026 concert (Shallow, 44 and 46 seconds); only the generated illustration is shipped. Reference frames, full concerts and unrelated people remain local. The resemblance is an editorial interpretation, not a photograph.
- `studio.webp` and `studio-preview.webp`: original ImageGen pixel-art studio, no third-party imagery. Both use the same composition; the preview uses a smaller file.
- `cat-idle.webp` and `cat-spin.webp`: derivatives of the user's existing local `oo-ee-a-e-a-cat` custom sprite sheet, version 2. Original pet unchanged. Sofi and two fictional colleagues are original SVG sprites.
- Music: original procedural Web Audio composition, 104 BPM, three synchronized gain layers, limited oscillator voices, gradual mixing and feedback cues. No audio files. On entry, visitors can explicitly play with sound or in silence, and use the sticky header to change their mind. The audio context resumes within the user gesture, before the score loads. Stops on mute, hidden page and navigation. The preference is stored locally, but each visit still requires an intentional gesture. No Runway generations or credits spent.
- Cat sound: the synthesized vowel gag was removed at Nahuel's request. The requested original Oo Ee A E A / spinning-cat recording is not included because reuse permission has not been verified. The optional local clip hook is disabled (`originalCatClip` is null); it loads only after sound opt-in and prevents overlapping playback. The sprite and visual gag remain unchanged. Background reference: https://knowyourmeme.com/memes/oo-ee-a-e-a-cat-remixes and https://knowyourmeme.com/memes/oo-ee-a-e-a-tiktok-sound.

## Guide

27 bilingual prepared FAQ entries in `content/quest-faq.ts`. Exact keyword and synonym matching, ambiguous or unknown queries fall back to contact/CV. The conversation is transient, questions stay in the browser, and private topics fall back instead of providing personal data. This is not a live chatbot or AI impersonation. Review the copy before promotion.

## Test

`npm run lint`, `npx tsc --noEmit`, `npm run build`. Start production locally on port 2404. Optional browser regression script: `python tests/quest-smoke.py` (Python Playwright and installed Chrome; overrides: `QUEST_BASE`, `QUEST_CHROME`). It checks no WebGL, initial links and CV hashes, mission errors/recovery/release, team assignment/mentoring, keyboard, NPC, sound, cat, mobile/reduced motion and the original Engineering Lab. Screenshots are written to ignored `tmp/`.

The `portfolio-ai-engineering` production source is retained at `c1b62042b4b2c382c6534b0206739d4d1499eb45`. Do not promote the quest preview without review.

## Immersive iteration

The second preview redesigns the entrance as two explicit experiences and turns Quest into one viewport-size scene. The map, character reactions, mission HUD, RPG dialogue and NPC overlay stay inside that scene. Native fullscreen is optional. Auto mode uses the same actions as manual, deliberately takes two wrong decisions and recovers, and pauses without resetting state. Team assignment supports pointer drag to map targets plus click/tap and keyboard selection. The new atlases contain nine protagonist poses (four distinct walk frames, idle, thinking, talking, alarm and celebration) and four poses per fictional teammate, totaling 109,926 bytes. The local cat sprites remain the user's existing derivative. No licensed meme clip was identified; the original-only audio hook stays disabled. Tests: `python tests/quest-immersive.py` exercises auto, pause, real pointer dragging, touch, responsiveness and RMS of the actual audio destination signal. `python tests/quest-smoke.py` covers the prior manual flow and CVs.
