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

## Third preview: the office is the interface

The Quest has a new full-screen room, separately composed for wide (`studio-wide.webp`, 200,696 bytes) and tall (`studio-portrait.webp`, 152,530 bytes) screens. The `<picture>` downloads only the matching composition. The game stage occupies the viewport and does not shrink when dialogue opens. The control cluster has no persistent header/mission dashboard. The blank monitor is now a live local status display; its technical log opens on request. Conversations use paper speech bubbles, speaker markers, and concise decision beats, with evidence behind expandable explanations. The team members themselves are the drag sources; valid destinations appear in the room. Team movement uses the existing atlas poses. No new dependencies, WebGL, third-party calls, live agents or new audio assets. The two entry paths and CV files are unchanged.

Checks on the production build: ESLint, TypeScript, Next.js build; classic 108 kB / Quest 123 kB first-load JS. `tests/quest-smoke.py`: bilingual manual path, wrong decisions, keyboard assignment, mentoring, four live local checks, NPC fallback and input limit, adaptive sound/mute, cat animation and reduced motion, no JS entry links, CV byte hashes. `tests/quest-immersive.py`: deterministic auto error/recovery/pause/release, actual mouse drag, touch allocation, 320x667 through 1920x1080 including landscape, no scroll overflow, no WebGL, measured nonzero audio master RMS on desktop and mobile-emulated Chrome. Local headless Chrome captures in `tmp/`; not a physical mobile device test. Original meme audio remains pending verified reuse rights. Personalized voice and live chatbot deferred at Nahuel's request; no additional paid services.

## Final release candidate: cat audio (23 December 2026)

The prior preview limitations are superseded for the cat clip. At the portfolio owner's request and confirmation of permission, the local 1.65-second excerpt (1.48–3.13 seconds) of Goldfish Fan's supplied video (https://www.youtube.com/watch?v=ZHgyQGoeaB0) is served as a 79 KB mono PCM WAV and played after audio opt-in. The original source is credited; no synthesized replacement is used. Hover, touch, keyboard, cooldown and mute are exercised in tests/quest-cat-audio.py. Sound shows a loading state and queues a cat cue if the pointer arrives before decode completes. The owner authorized production promotion after checks. No new paid service, live chatbot, or voice cloning.
