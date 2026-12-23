# Nahuel Matías Rotela — Professional Portfolio

AI-enabled Software Engineer and hands-on Tech Lead. The 2026 redesign uses
server-rendered Spanish and English pages at / and /en, native links, a
local-font editorial layout and small interactive React components.

The original cinematic portfolio is preserved at commit 29b991d.

Cinematic, bilingual portfolio for Nahuel Matías Rotela, a hands-on Tech Lead and backend-oriented Full Stack Developer based in Tarragona, Spain.

## Core narrative

The portfolio presents software engineering as an end-to-end discipline:

1. Understand the business problem.
2. Design a system around real constraints.
3. Build across frontend, backend, workers and data.
4. Keep operation and technical decisions visible.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- CSS motion with reduced-motion support
- Accessible HTML architecture explorer
- Opt-in four-scene editorial work log

## Main sections

- Professional positioning
- Anonymized case studies
- AI engineering workflow and runnable synthetic compensation example
- Product-scale exploration and synthetic CSV download
- Interactive system topology
- Experience timeline
- Technical capabilities
- Personal story
- Optional cinematic work log
- Contact

## Local development

```bash
npm install
npm run dev -- --port 2404
```

Open `http://localhost:2404`.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Content

The bilingual source of truth lives in `content/portfolio.ts`.

Both CVs were updated from the approved 21 December 2026 PDFs.
All case-study clients and illustrative datasets remain anonymized.

## Assets

The optional editorial work log is served from public/editorial/day-*.webp.
The original cinematic sequence is also preserved as source material:

```text
public/frames/hero/frame_0001.jpg
...
public/frames/hero/frame_0121.jpg
```

The optional Developer Quest uses a lightweight studio preview and personalized
pixel avatar in the main hero. The full experience lives at `/quest` and
`/en/quest`; see [QUEST_PREVIEW.md](QUEST_PREVIEW.md) for asset provenance,
audio behavior and regression tests. The work log's four original ImageGen
scenes load on demand and retain the morning-to-night narrative.
Local Geist fonts are bundled with the app.

## Contact

`nahuelmatiasrotela@gmail.com`
