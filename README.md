# Shotblock

**3D shot planning & storyboards for AI filmmakers.** Stage scenes in 3D, plan camera
coverage with real lens math, catch 180° rule violations before they bite, build an
animatic, and export annotated storyboards with AI-ready prompts for Veo, Runway,
Kling, Luma and Sora. Free, no signup, runs entirely in your browser.

## Features

- **Real lens math** — sensor formats (Full Frame, Super 35, Alexa 65, IMAX…), focal
  length → true FOV, hyperfocal & depth-of-field readouts, sensor-true letterboxed
  camera preview.
- **Actor blocking** — drag actors and props on a ground plane, set facing, height,
  and the axis of action between any two subjects.
- **180° rule warnings** — live HUD status before you capture, and storyboard-level
  flags on cuts that cross the line (with cutaway / neutral-shot / subject-movement
  exceptions handled per film grammar).
- **30° rule** — jump-cut risk detection between consecutive shots of the same subject.
- **Automatic shot-size classification** — EWS → ECU from subject framing fraction.
- **Animatic player** — panels cut together at per-shot durations with 24fps timecode.
- **Storyboard export** — printable 6-up sheet (industry default 2×3) with shot codes
  (1A, 1B… skipping I/O per slating convention), lens data, movement, action, timing.
- **AI-ready prompts** — per-shot prompts assembled from shot geometry + scene
  settings, with per-model variants: Veo 3, Runway Gen-4 (motion-only), Kling 2.x
  (with negative prompt), Luma Ray2, Sora 2 (labeled blocks).

## Stack

Vite · React 19 · TypeScript · three.js / react-three-fiber / drei · zustand · Vitest.

## Develop

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # 105 unit tests (lens math, shot grammar, continuity, prompts)
pnpm build
```

## Research / spec

The implementation is spec-driven from three research documents in
[`docs/research/`](docs/research/): storyboard & shot-grammar conventions, lens optics
math (test fixtures), and AI video prompt conventions. Unit tests assert against the
worked values in those docs.
