# Shotblock

**3D shot planning & storyboards for AI filmmakers.** Stage scenes in 3D, plan camera
coverage with real lens math, catch 180° rule violations before they bite, build an
animatic, and export annotated storyboards with AI-ready prompts for Veo, Runway,
Kling, Luma and Sora. Free, no signup, runs entirely in your browser.

**Live:** https://shanghaicellcenter.github.io/shotblock/

> 界面为简体中文；提示词与导出内容保持英文以适配视频生成模型。
> The UI ships in Simplified Chinese; prompts and exports stay English for the video models.

## Features

### Stage & blocking
- **Actor blocking** — drag actors and props on the ground plane (Move/Rotate gizmo
  modes), eyelines, A→B walk paths, and the axis of action between any two subjects.
- **Joint-level pose editing** — a 15-DOF articulated mannequin per character: 9
  one-click pose presets (stand / sit / walk / run / point / fight / crouch / fallen /
  talk) plus per-joint sliders (head, torso, shoulders, elbows, hips, knees, full-body
  recline). Pose descriptors flow into prompts ("Maya (in red, seated)").
- **GLB model import** — drop in your own .glb characters/sets; assets persist in a
  local IndexedDB library ("my models") and degrade gracefully when missing. CC0
  sources (poly.pizza, Kenney, Quaternius) linked in-app.
- **Set library** — tables, chairs, sofas, beds, counters, walls, doors, windows,
  practical lamps and lights (real point lights), trees, cars, ground markers.
- **Crowd arrays** — one-click N×M background crowds for group scenes, with
  deterministic jitter so they read as people, not a lattice.
- **720° panorama** — import an equirect panorama as a sky dome so every camera
  angle stays on the same set; persisted with the project.
- **Scene Chat** — describe a scene in one line ("two friends argue in a kitchen at
  night") and get characters, a furniture kit, blocking and lighting — fully local,
  no API calls.

### Camera & lens
- **Real lens math** — sensor formats (Full Frame, Super 35, Alexa 65, IMAX…), focal
  length → true FOV, hyperfocal & depth-of-field readouts, delivery-aspect extraction
  (16:9 / 2.39:1 / 9:16 …), sensor-true letterboxed camera preview.
- **Framing presets** — one click to frame the selected subject as EWS…ECU, OTS,
  2-shot, POV or insert, solved from lens geometry.
- **Coverage generator** — classic 5-camera dialogue coverage (master, OTS ×2,
  CU ×2) placed on the working side of the line.
- **Camera moves** — set A/B marks, scrub the move in the preview, auto-classified
  move notes ("Push in 1.5m") on capture.
- **Key-light presets** — 9 classic camera-relative key positions (Rembrandt L/R,
  split, rim, butterfly, underlight…), previewed with a real light in the viewport
  and written into every prompt as lighting language.
- **DCC hotkeys** — V move / R rotate / Delete / Escape; outliner rename
  (double-click) and per-entity visibility toggles.

### Continuity
- **180° rule warnings** — live HUD status before you capture, storyboard-level flags
  on cuts that cross the line (cutaway / neutral-shot / subject-movement exceptions
  per film grammar), plus side lock / re-establish.
- **30° rule** — jump-cut risk detection between consecutive shots of the same subject.
- **Automatic shot-size classification** — EWS → ECU from subject framing fraction.

### Output
- **Animatic player** — panels cut together at per-shot durations with 24fps
  timecode, exportable to WebM video.
- **Capture all cameras** — every setup to the board in one click, ready for the
  printable contact sheet.
- **Storyboard export** — printable 6-up sheet (industry default 2×3) with shot codes
  (1A, 1B… skipping I/O per slating convention), lens data, movement, action, timing.
- **AI-ready prompts** — per-shot prompts assembled from shot geometry + scene
  settings, with color position markers ("Maya (in red) faces Dan (in blue)") and
  per-model variants: Veo 3, Runway Gen-4 (motion-only), Kling 2.x (with negative
  prompt), Luma Ray2, Sora 2 (labeled blocks).
- **Agent-friendly shot list JSON** — the whole plan (camera geometry, lens,
  blocking, timing, poses, prompts) as machine-readable JSON for external pipelines.
- **Consistency reference pack** — one zip with per-character turnarounds
  (front/side/back renders), every shot frame, per-shot prompts and the shot-list
  JSON: feed it to your video model so identities and staging stay locked across
  camera changes.

## Stack

Vite · React 19 · TypeScript · three.js / react-three-fiber / drei · zustand · Vitest.

## Develop

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # 169 unit tests (lens math, shot grammar, continuity, prompts, poses, parity)
pnpm lint
pnpm build
```

## Research / spec

The implementation is spec-driven from research documents in
[`docs/research/`](docs/research/): storyboard & shot-grammar conventions, lens optics
math (test fixtures), AI video prompt conventions, and a competitive teardown of
LibTV's director console (导演台). Unit tests assert against the worked values in
those docs.
