# Storyboard & Shot Grammar Conventions — Implementation Spec

Reference for the shotblock 3D shot-planning tool. All numeric values assume a
standing adult subject of height **H = 1.75 m** with eye line at **1.60 m**.
Anatomical landmarks below use standard ~7.5-head figure proportions.

Last researched: 2026-06-10. Sources at bottom.

---

## 0. Subject Landmark Table (drives everything below)

Heights from ground for a 1.75 m standing human:

| Landmark        | Height (m) | Fraction of H |
|-----------------|-----------:|--------------:|
| Top of head     | 1.75       | 1.000 |
| Eye line        | 1.60       | 0.914 |
| Chin            | 1.52       | 0.869 |
| Shoulder line   | 1.43       | 0.817 |
| Mid-chest / armpit | 1.28    | 0.731 |
| Waist / navel   | 1.05       | 0.600 |
| Hip / crotch    | 0.85       | 0.486 |
| Mid-thigh (holster line) | 0.70 | 0.400 |
| Knee            | 0.50       | 0.286 |
| Ground / feet   | 0.00       | 0.000 |

---

## 1. Shot Size Taxonomy (classifier spec)

### 1.1 Definitions by bottom-of-frame cut point

Industry convention (StudioBinder, Wikipedia, MasterClass — consistent across sources):

| Code | Name | Bottom frame cuts at | Canonical description |
|------|------|----------------------|------------------------|
| EWS  | Extreme Wide Shot (Extreme Long Shot, ELS) | n/a — subject tiny in environment | Subject small/distant; establishing or vista shot |
| WS / LS | Wide Shot / Long Shot | below feet, environment dominant | Entire subject in frame plus substantial environment context |
| FS   | Full Shot | at/just below feet | Subject head-to-toe nearly fills frame; minor scenery visible |
| MLS  | Medium Long Shot (Medium Wide Shot) | **knees** (~0.50 m) | "Frames the subject from roughly the knees up" |
| Cowboy | Cowboy / American Shot | **mid-thigh** (~0.70 m) | Mid-thighs up; "holster just above the bottom frame line" |
| MS   | Medium Shot | **waist** (~1.05 m) | "Frame stops just above or just below the waist" |
| MCU  | Medium Close-Up | **mid-chest/armpit** (~1.28 m) | "From roughly the chest up"; more shoulder visible than CU |
| CU   | Close-Up | **shoulder line** (~1.43 m) | Head + shoulder line; face dominates frame |
| BCU  | Big Close-Up | **chin** (~1.52 m) | Face fills frame forehead-to-chin; top of head may crop |
| ECU  | Extreme Close-Up | facial detail | Eyes only, or single detail; "frame stops at chin and forehead" or tighter |

### 1.2 NUMERIC classifier thresholds

Let **Hf** = vertical frame height in metres measured at the subject's distance
(i.e. world-space height covered by the camera's vertical FOV at the subject
plane). Let **S = 1.75 / Hf** (subject-height-to-frame-height ratio). Bands
assume ~8 % headroom above the head for cropped shots; band edges are midpoints
between adjacent canonical cut points.

| Code   | Hf at subject plane (m) | S = 1.75/Hf      | Subject occupies (% of frame height) | Visible body (% of H) |
|--------|------------------------:|------------------|--------------------------------------:|----------------------:|
| EWS    | Hf > 7.00               | S < 0.25         | < 25 % (typically < 10 %)             | 100 % |
| WS/LS  | 2.40 < Hf ≤ 7.00        | 0.25 ≤ S < 0.73  | 25–73 %                               | 100 % |
| FS     | 1.60 < Hf ≤ 2.40        | 0.73 ≤ S < 1.09  | 73–100 %                              | 100 % |
| MLS    | 1.30 < Hf ≤ 1.60        | 1.09 ≤ S < 1.35  | fills frame (cropped at knees)        | ~71 % (knees up) |
| Cowboy | 0.95 < Hf ≤ 1.30        | 1.35 ≤ S < 1.84  | fills frame (cropped mid-thigh)       | ~60 % (mid-thigh up) |
| MS     | 0.65 < Hf ≤ 0.95        | 1.84 ≤ S < 2.69  | fills frame (cropped at waist)        | ~40 % (waist up) |
| MCU    | 0.45 < Hf ≤ 0.65        | 2.69 ≤ S < 3.89  | fills frame (cropped at chest)        | ~27 % (chest up) |
| CU     | 0.30 < Hf ≤ 0.45        | 3.89 ≤ S < 5.83  | fills frame (cropped at shoulders)    | ~18 % (head + shoulders) |
| BCU    | 0.20 < Hf ≤ 0.30        | 5.83 ≤ S < 8.75  | face fills frame                      | ~13 % (face) |
| ECU    | Hf ≤ 0.20               | S ≥ 8.75         | detail exceeds frame                  | < 13 % (eyes/detail) |

**Classifier algorithm:** compute Hf = 2 · d · tan(vFOV/2) where d = distance
camera→subject along the optical axis; look up the band. For cropped shots,
cross-check that the bottom-of-frame ray intersects the body near the expected
landmark (Section 0); landmark check wins over Hf when they disagree (handles
tilted cameras and seated subjects).

Worked check (MS): bottom cut at waist 1.05 m, top of frame at 1.81 m
(1.75 + 8 % headroom) → Hf ≈ 0.76 m → S ≈ 2.3 → MS band. Correct.

---

## 2. Camera Angles

Eye line of standing adult = **1.60 m**. Pitch: positive = camera tilted up.

| Angle | Camera height (m) | Pitch | Roll | Notes / psychological read |
|-------|-------------------|-------|------|----------------------------|
| Eye level | 1.45–1.75 (≈ eye line ± 0.15) | 0° ± 5° | 0° | Neutral, conversational default |
| Shoulder level | ~1.40 | 0° to +5° | 0° | Common dialogue variant, slightly up at face |
| Hip level | ~0.85–0.95 | 0° | 0° | Western/action staging |
| Knee level | ~0.50 | 0° to +10° | 0° | Stylized low staging |
| High angle | above 1.90, typically 2.0–3.5 | −10° to −45° (down) | 0° | Subject looks small, weak, vulnerable |
| Low angle | below 1.30, typically 0.3–1.2 | +10° to +45° (up) | 0° | Subject looks powerful, threatening |
| Dutch (canted) | any | any | **±5° to ±45°** (common ±10–30°) | Unease, disorientation; roll is the defining parameter |
| Overhead / bird's eye | ≥ 3.5 (or top-down rig) | −60° to −90° | 0° | God's-eye; shows spatial relationships |
| Worm's eye | 0–0.30 (at/near ground) | +45° to +90° | 0° | Looking up from ground level; child/pet POV |

Implementation defaults: eye level = camera Y 1.60 m, pitch 0; high = 2.6 m,
pitch −25°; low = 0.8 m, pitch +20°; overhead = pitch −90°; worm = Y 0.15 m,
pitch +60°; dutch = roll ±15°.

---

## 3. Camera Movement Vocabulary (dropdown labels + prompt text)

| Label | Axis / rig | One-line definition (usable as prompt text) |
|-------|-----------|----------------------------------------------|
| Static (lock-off) | none | Camera fixed on tripod; no movement |
| Pan | rotate yaw | Camera rotates horizontally left/right from a fixed position |
| Whip pan | rotate yaw, fast | Extremely fast pan that blurs the image; used as a transition |
| Tilt | rotate pitch | Camera rotates vertically up/down from a fixed position |
| Roll | rotate roll | Camera rotates around the lens axis (canting in motion) |
| Dolly in / out | translate Z | Entire camera moves toward / away from the subject on a track or wheels |
| Truck / track L–R | translate X | Entire camera moves horizontally left/right, parallel to the subject |
| Arc | translate orbit | Camera circles around the subject keeping it framed |
| Pedestal up / down | translate Y | Entire camera moves vertically up/down without tilting |
| Crane / jib | boom translate | Camera sweeps vertically/diagonally on a crane arm, often combined with pan/tilt |
| Zoom in / out | focal length | Lens focal length changes; no camera movement; perspective stays fixed |
| Dolly zoom (Vertigo) | dolly + counter-zoom | Dolly and zoom in opposite directions; background warps, subject size constant |
| Handheld | operator body | Camera held by operator; visible organic shake and drift |
| Steadicam | stabilizer rig | Smooth floating movement following action, stabilized handheld |
| Aerial / drone | aircraft | Camera flies freely above/through the scene |

Distinguish in UI: **pan/tilt = rotation only** (camera position fixed);
**dolly/truck/pedestal = translation** (camera position changes);
**zoom = optics only**.

---

## 4. Continuity Rules

### 4.1 The 180-degree rule

- **Axis of action (the "line"):** the imaginary straight line connecting two
  interacting subjects (or a subject and its object of attention, or the
  direction of travel of a moving subject).
- **Rule:** keep the camera within the 180° semicircle on ONE side of the
  axis. All cameras on the same side preserve consistent left/right screen
  positions and eyeline directions (A looks frame-right, B looks frame-left).
- **Crossing the line:** any CUT to a camera position on the far side of the
  axis. Effect: subjects swap screen sides / reverse apparent travel
  direction; disorienting.
- **Implementation check:** for subjects A, B with axis vector **v** = B − A,
  compute the sign of cross(v, camera − A).y for each shot. A sign flip
  between consecutive shots of the same scene = crossing violation, UNLESS
  one of the accepted exceptions below occurs between them.

**Accepted exceptions (do not flag):**

| Exception | Definition | Detection rule |
|-----------|------------|----------------|
| Cutaway / insert | Intervening shot with no established orientation (detail, different location) resets the line | Shot between the two violating shots contains neither A nor B |
| On-screen movement across the line | Camera dollies/arcs across the axis WITHIN one continuous shot; viewer sees the transition | Sign flip occurs mid-shot, not at a cut |
| Neutral shot on the line | Camera placed ON the axis (subject moves directly toward/away from lens); resets orientation | Camera within ±10° azimuth of the axis line |
| Subject movement re-establishes axis | A subject visibly moves, creating a new line | Subject world positions changed between shots |
| New establishing wide | A wide shot re-establishes geography before the reverse | Intervening shot classified WS/EWS containing both subjects |

### 4.2 The 30-degree rule

Two consecutive shots of the **same subject** must differ by **≥ 30°** of
camera azimuth around the subject, OR change shot size substantially
(rule of thumb: ≥ 2 bands in the Section 1.2 table, e.g. MS → CU), otherwise
the cut reads as a **jump cut** (image "jumps" without apparent purpose).

Implementation check: if same primary subject in shots n and n+1, and
|Δazimuth| < 30°, and |Δband| < 2 → warn "jump cut risk".

---

## 5. Storyboard Sheet Conventions

### 5.1 Panel contents (professional standard)

Each panel/board carries:

| Field | Convention |
|-------|------------|
| Frame image | Drawn in project aspect ratio — **16:9** is the modern standard |
| Scene number | From the lined script; fixed once locked |
| Shot ID | Scene number + setup letter (see 5.3) |
| Panel number | Sequential within the shot |
| Shot size code | EWS/WS/FS/MLS/MS/MCU/CU/ECU (Section 1) |
| Angle / lens | Camera angle + focal length in mm when known |
| Movement arrows | **Camera** arrows: thick, drawn at frame edges or outside the frame. **Subject/object** arrows: thinner, drawn next to the moving element. Pans/tilts/tracks: one oversized drawing spanning the move with start and end frame boxes and an arrow between them |
| Action description | 1–2 lines under the frame |
| Dialogue / SFX | Script excerpt under or beside the frame |
| Transition | CUT / DISS / WIPE noted between panels |
| Timing | Seconds or frames per panel (Section 6) |

### 5.2 Panels-per-page layouts

16:9 frames; industry-standard page counts:

| Layout | Grid | Use case |
|--------|------|----------|
| 1-up | full page | Pitch / presentation boards |
| 3-up | 1×3 vertical, notes column right | TV animation standard (matches Storyboard Pro / feature board pages) |
| 4-up | 2×2 | Commercial boards, A4 landscape |
| **6-up** | **2×3** | **Film industry default**; balances detail and page efficiency |
| 9-up | 3×3 | Thumbnail pass |
| 8–12-up | grids | Rapid-cut sequences / action beats |

Film-industry norm: **3–6 panels per page** for working boards.

### 5.3 Numbering conventions

- **Scenes** are numbered from the locked script (Scene 12).
- **Shots/setups** within a scene get appended letters (US convention):
  12A, 12B, 12C … New letter whenever the setup changes (camera position,
  lens, filter, static→moving). Letters **I and O are skipped** to avoid
  confusion with 1 and 0; after Z continue with AA, AB …
- **Storyboard panels** within a shot get a sequential number:
  **12A-3 = Scene 12, shot/setup A, panel 3.**
- Inserted scenes after lock: letter prefix (A12 = new scene before 12);
  reshoots prefixed R (R12A).
- Takes (production only, not boards): 12A take 1, 2, 3 on the slate.
- Panels inserted between locked panels: suffix letters (12A-3a) or renumber
  only within the unlocked range. Never renumber locked scenes.

---

## 6. Animatic Conventions

| Parameter | Convention | Number |
|-----------|-----------|--------|
| Default panel duration | Storyboard Pro default on panel creation | **1 second (00:00:01:00 timecode)** |
| Practical action beat | typical hold per action panel | 1–3 s |
| Dialogue panel | timed to scratch audio recording, not a fixed default | audio length + ~0.5 s handle |
| Frame rate basis | film/animation timing math | 24 fps (TV: 23.976/25/30 per delivery spec) |
| Timing notation | timecode `HH:MM:SS:FF`; animation also uses frames or feet+frames (35 mm: 1 foot = 16 frames = 2/3 s at 24 fps) | — |
| Where notated | next to each panel on the sheet; per-panel duration field in animatic timeline | — |

Animatic = board panels cut together on a timeline at their assigned durations
with scratch dialogue, temp SFX/music, used to lock timing and pacing before
animation/shooting. Recommended shotblock default: **new panel = 2 s** for
live-action previz (Storyboard Pro's 1 s default is tuned for dense TV-animation
boards; previz beats average longer), user-overridable per panel, displayed as
both seconds and frames at the project fps.

---

## Sources

- StudioBinder — Guide to Camera Shots: Every Shot Size Explained: https://www.studiobinder.com/blog/types-of-camera-shots-sizes-in-film/
- Wikipedia — Shot (filmmaking) (shot scale cut points): https://en.wikipedia.org/wiki/Shot_(filmmaking)
- MasterClass — Shot Sizes Explained: https://www.masterclass.com/articles/shot-sizes-explained
- Cadrage — The 7 most common shot sizes: https://www.cadrage.app/the-7-most-common-shot-sizes-in-filmmaking/
- StudioBinder — Camera Angles Explained: https://www.studiobinder.com/blog/types-of-camera-shot-angles-in-film/
- Wikipedia — Camera angle: https://en.wikipedia.org/wiki/Camera_angle
- Wikipedia — Dutch angle: https://en.wikipedia.org/wiki/Dutch_angle
- Wikipedia — 180-degree rule: https://en.wikipedia.org/wiki/180-degree_rule
- StudioBinder — Crossing the 180 Degree Line With Purpose: https://www.studiobinder.com/blog/what-is-the-180-degree-rule-film/
- Frame.io Insider — When to break the 180-degree rule: https://blog.frame.io/2016/08/01/180-degree-rule-and-when-to-break-it/
- Vancouver Public Library — Storyboarding conventions (arrows, numbering): https://www.vpl.ca/guide/inspiration-lab-storyboarding/storyboarding-conventions
- StudioBinder — Storyboard Dimensions: Sizes, Layouts and Format: https://www.studiobinder.com/blog/storyboard-dimensions/
- StudioBinder — Storyboard Panels Template (multi-panel layouts): https://www.studiobinder.com/templates/storyboards/storyboard-panels-template/
- Toon Boom Storyboard Pro 22 docs — About the Panel Duration (1 s default, timecode): https://docs.toonboom.com/help/storyboard-pro-22/storyboard/timing/about-panel-duration.html
- Toon Boom Storyboard Pro 22 docs — How to Create an Animatic: https://docs.toonboom.com/help/storyboard-pro-22/storyboard/getting-started/animatic.html
- B&H eXplora — Tips for Second ACs: Proper Slating Technique (scene-letter numbering): https://www.bhphotovideo.com/explora/video/tips-and-solutions/tips-for-second-acs-proper-slating-technique
- Neil Oseman — Slating 101 (skip I/O, A-prefix scenes, R-prefix reshoots): https://neiloseman.com/slating-101/
- Artmann Media — Naming of scenes and shots: https://www.artmann.co.uk/quality/pre-production/naming-of-scenes-and-shots
