# Portfolio design discovery

## December 2026 evolution

Retain the warm human photography, graphite and paper themes, cyan signal
color and NR mark. Put recruiter-oriented content first: positioning, case
studies, AI engineering and technical evidence.

- Replace the blocking scroll introduction with a compact editorial hero.
- Make the work log opt-in, using four newly generated editorial scenes
  to retain the morning-to-night narrative with a cleaner, lighter image set.
  Keep the original frames untouched.
- Remove WebGL, Three.js and Framer Motion from the app. Use a keyboard-accessible
  HTML architecture route and restrained CSS motion.
- Demonstrate SDD through a runnable illustrative compensation scenario and
  acceptance checks, clearly distinct from real customer systems.
- Keep both languages available as static, indexable pages, with normal links
  that work before hydration and with JavaScript disabled.
- Preserve the July version at commit 29b991d for rollback.

The notes below record the earlier cinematic design.

## Critical audit

- The day-to-night sequence is the strongest original idea in the site.
- The source frames are not sharp enough for a clean luxury-cinema treatment.
- Long full-bleed exposure makes compression and interpolation artifacts feel accidental.
- The content is credible, but too many sections use the same pattern: eyebrow, large title, paragraph, card.
- The 3D topology demonstrates technical ability, while the projects themselves still look mostly textual.
- The portfolio needs a repeatable signature rather than more unrelated effects.

## Design thesis

**A systems engineer's field log.**

The website should feel like a living record of decisions moving through a system: timestamps,
traces, routes, operational signals, annotated diagrams and concise human notes.

The visual identity is not "futuristic tech". It is:

- Editorial structure
- Operational telemetry
- Warm human photography
- Precise cyan system signals
- Visible decisions and movement

## Hero decision

Keep the image sequence, but stop pretending it is pristine video.

Reframe it as captured evidence from one working day:

- Shorter scroll duration
- Deliberate raster and film treatment
- Frame counter and timecode
- Four explicit narrative acts
- Stronger first-person copy
- Faster mobile frame strategy

If higher quality frames become available later, the treatment can be reduced without changing
the component architecture.

## Motion principles

1. Motion must explain state, direction or hierarchy.
2. One dominant movement per viewport.
3. Static readability before animation.
4. Mobile receives its own choreography, not a scaled desktop version.
5. Reduced-motion users receive the same information without the performance cost.

## Expected result

Within five seconds a visitor should understand:

- Nahuel builds systems, not isolated screens.
- He combines technical depth with product and operational judgement.
- The portfolio itself demonstrates interaction, performance thinking and architecture.

Within forty-five seconds a recruiter should be able to reach projects, role, stack and contact.

## Implemented signature elements

- System-log hero telemetry
- Kinetic operating-principles rail
- Animated architecture fingerprints for project case studies
- Guided 3D system journey
- Editorial career and personal-story layout
- Warm paper light theme and observability-console dark theme
