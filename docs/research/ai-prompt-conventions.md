# AI Video Generation Prompt Conventions

Research notes for ShotBlock's "AI-ready prompt" export. Covers Veo 3/3.1, Runway Gen-4,
Kling 2.x, Luma Dream Machine (Ray2), and Sora 2, based on official prompt guides and
current (2025–2026) community best practice. Sections 3–4 are implementation-ready:
the strings there can be used verbatim in the exporter.

Last updated: 2026-06-10.

---

## 1. Anatomy of a strong cinematic video prompt

All five models converge on the same underlying anatomy, even though each vendor phrases
it differently:

- Google Veo 3.1 (official): `[Cinematography] + [Subject] + [Action] + [Context] + [Style & Ambiance]`
- Kling 2.x (official-adjacent): `Subject + subject description + movement + scene + scene description + (camera language + lighting + atmosphere)`
- Luma Ray2 (official learning hub): `Main subject → Action → Details → Scene → Style → Camera → Reinforcer`
- Sora 2 (OpenAI cookbook): prose scene description, then labeled blocks for `Cinematography / Camera shot / Mood / Actions / Dialogue`
- Runway Gen-4: image carries the look; the text prompt is almost entirely **motion**

### Recommended ordering (ShotBlock canonical order)

Lead with framing, end with style. Models weight early tokens for composition and treat
trailing tokens as grading/mood:

```text
[1 shot size + angle] →
[2 subject + action (blocking)] →
[3 setting / environment] →
[4 camera movement] →
[5 lens / optical traits] →
[6 lighting] →
[7 style / film stock / mood]
```

Guidelines that hold across all models:

- **50–150 words** is the sweet spot for a single cinematic shot (Veo guidance; Sora
  agrees: "shorter prompts grant creative freedom; longer ones restrict it").
- **One shot = one prompt.** Clips are 4–10 s (20 s max on Sora); don't script multi-scene
  arcs in one prompt unless using Veo's timestamp syntax.
- **Natural sentences beat keyword soup** on Runway, Luma, and Sora. Veo and Kling
  tolerate comma-separated fragments well.
- **Describe observables, not abstractions.** "Hands shake, shoulders tense" beats
  "looks nervous" (Luma, Sora guidance).
- **Present tense, active voice.** "A woman walks," not "a woman will walk."

### Three full example prompts

**Example A — dialogue-free character moment (noir):**

> Medium close-up, low-angle shot looking up: a weathered detective in a rain-soaked
> trench coat lights a cigarette under a flickering streetlamp, in a narrow neon-lit
> alley at night, wet asphalt reflecting pink and cyan signage. Slow dolly in toward
> the subject. 85mm lens, shallow depth of field, background neon melting into soft
> bokeh. Hard neon key from camera right, cool blue rim light from behind. Moody
> neo-noir, shot on 35mm film, fine grain, desaturated shadows.

**Example B — wide action establisher:**

> Extreme wide shot, high-angle aerial view: a lone red pickup truck speeds along a
> dead-straight desert highway, kicking up a long dust plume, in a vast cracked salt
> flat under towering cumulus clouds. Drone tracking shot following the truck from
> behind, slowly craning up to reveal the horizon. 24mm wide-angle lens, deep focus,
> everything sharp. Harsh midday sunlight, hard shadows, heat shimmer above the road.
> Epic widescreen documentary style, anamorphic flare, teal-and-orange grade.

**Example C — intimate product/tabletop shot:**

> Extreme close-up, eye-level shot: a barista's hands pour steamed milk into a ceramic
> cup, the rosetta blooming across the crema, on a worn oak counter in a quiet morning
> café with out-of-focus window light behind. Locked-off static camera with a slow rack
> focus from the milk stream to the finished latte art. 100mm macro lens, razor-thin
> depth of field. Soft warm window light from the left, gentle steam catching the
> backlight. Warm, tactile commercial aesthetic, shallow film-like contrast, subtle grain.

---

## 2. Per-model quirks (2025–2026)

### Veo 3 / 3.1 (Google)

The most "film-literate" of the group. Responds reliably to explicit focal lengths
("24mm wide angle", "85mm portrait lens", "200mm telephoto") and lens behavior (shallow
depth of field, rack focus, soft focus, macro, deep focus). Understands a wide
camera-grammar vocabulary: dolly shot, tracking shot, crane shot, aerial view, slow pan,
whip pan, POV, 180-degree arc shot, handheld, locked-off. Generates **native audio** —
quote dialogue in quotation marks, and use `SFX:` / `Ambient noise:` prefixes. Supports
timestamp prompting (`[00:00-00:02] ...`) for multi-beat shots. Clips are 4 / 6 / 8 s at
720p/1080p (16:9 or 9:16). Negative concepts work best phrased declaratively
("a desolate landscape with no buildings") rather than as "no X" instruction lists;
the API also accepts a separate `negativePrompt` field.

### Runway Gen-4 / Gen-4 Turbo

**Image-first, motion-only prompting.** The input image carries subject, composition,
color, and style; the text prompt should describe almost exclusively *motion* — of
subject and camera. Keep prompts simple and iterate one element at a time. Understands
movement-style keywords: `locked`, `handheld`, `dolly`, `pan`, `orbit`, `crane up/down`,
`tracking`, plus focus shifts. Focal lengths belong in the *image generation* step
(Gen-4 Image responds to lens terms), not the video prompt. **Negative prompting is
explicitly unsupported** — phrases like "no camera shake" can produce the opposite.
Clips are 5 or 10 s. Use full natural-language sentences, not keyword lists.

### Kling 2.x (Kuaishou)

Formula-driven: `[shot type] of [subject][action], [environment], [camera movement],
[lighting/mood], [style]`. Strong camera-grammar support: dolly, tracking, crane/jib,
pan, tilt, orbit (360°), handheld, steadicam, and combos like dolly zoom and arc
tracking. Has a **dedicated negative-prompt field** — use it (see §5) rather than
in-prompt negation. Motion intensity is steered with language ("subtle"/"slow" vs
"dynamic"/"rapid"). Responds to focal-length mentions but less precisely than Veo;
lighting and atmosphere words are weighted heavily. Clips are 5 or 10 s. Avoid dramatic
mid-shot lighting changes — a known morphing trigger.

### Luma Dream Machine (Ray2 / Ray3)

Conversational natural language, 3–4 sentences. Camera motion via plain phrasing —
"crane down", "tracking shot", "camera circles slowly", "push in", "pull out", "orbit
left" — and Camera Motion Concepts can be **composed** ("combine orbit left with crane
up and push in"). Less reliable for exact focal lengths; prefer the effect ("shallow
depth of field", "compressed telephoto background") over the millimeter number. Avoid
emotional abstractions; describe what is visible. Clips are 5 or 10 s (540p–1080p),
extendable to ~30 s with quality decay. `loop` keyword makes seamless loops. Reference
images via `@character` / `@style` tags. No negative-prompt field.

### Sora 2 (OpenAI)

Treats the prompt as a **production brief**. Accepts the most technical cinematography
language of any model: exact primes ("32mm spherical prime"), filtration ("Black
Pro-Mist 1/4"), lighting plans ("4×4 ultrabounce silver bounce, negative fill camera
left"), and grading notes. Supports a labeled structured format (prose paragraph + 
`Cinematography:` / `Camera shot:` / `Mood:` / `Actions:` / `Dialogue:` blocks). Longest
durations of the group: 4 / 8 / 12 / 16 / 20 s, up to 1920×1080 (sora-2-pro). Practical
limit of ~2 named characters per generation. Specificity is the lever: "jogs three steps
and stops at the curb" beats "moves quickly". No negative-prompt field; state what IS
in frame.

---

## 3. ShotBlock export template

### 3.1 Flat (one-line) template

This is the canonical prose template. Every slot is a plain string the tool fills from
shot data using the vocabulary tables in §4. Slots in `{curly braces}`; optional slots
may be dropped along with their trailing punctuation.

```text
{shotSize}, {cameraAngle}: {subjects}, {sceneDescription}. {movement}. {focalLength}, {dofDescription}. {lighting}. {style}.
```

Slot contract:

| Slot | Source | Example value |
|---|---|---|
| `{shotSize}` | enum → §4.1 | `Medium close-up` |
| `{cameraAngle}` | enum → §4.2 | `low-angle shot looking up` |
| `{subjects}` | free text: subject(s) + action + blocking | `a weathered detective lights a cigarette, facing camera left` |
| `{sceneDescription}` | free text: setting/environment | `in a neon-lit alley at night, wet asphalt reflecting signage` |
| `{movement}` | enum → §4.3 (full sentence, no trailing period) | `Slow dolly in toward the subject` |
| `{focalLength}` | enum → §4.4 | `85mm lens` |
| `{dofDescription}` | enum → §4.5 | `shallow depth of field with soft bokeh` |
| `{lighting}` | enum or free text → §4.6 | `Hard neon key from camera right, cool rim light` |
| `{style}` | enum or free text → §4.7 | `Moody neo-noir, shot on 35mm film, fine grain` |

Capitalization rule: `{shotSize}`, `{movement}`, `{lighting}`, `{style}` are
sentence-initial → capitalize first letter. `{cameraAngle}`, `{focalLength}`,
`{dofDescription}` are mid-sentence → lowercase.

Per-model assembly switches (recommended):

| Model | Variation |
|---|---|
| `veo3` | Use full template. Append `SFX: {sfx}` / `Ambient noise: {ambience}` / quoted `{dialogue}` if present. |
| `runwayGen4` | Emit ONLY `{movement}` + subject-motion clause (`{subjects}` action verbs). Omit size/angle/lens/lighting/style — they belong in the input image. |
| `kling2x` | Full template; additionally emit the §5 negative string into Kling's negative-prompt field. |
| `lumaRay2` | Full template but replace `{focalLength}` with `{dofDescription}` only (drop the mm number). |
| `sora2` | Full template, optionally re-serialized into the labeled block format below. |

Sora 2 labeled variant:

```text
{subjects}, {sceneDescription}.

Cinematography: {shotSize}, {cameraAngle}, {focalLength}, {dofDescription}.
Camera motion: {movement}.
Lighting: {lighting}.
Mood: {style}.
```

### 3.2 Structured JSON schema variant

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://shotblock.app/schemas/ai-video-prompt.json",
  "title": "ShotBlockAIVideoPrompt",
  "type": "object",
  "required": ["shotSize", "subjects", "sceneDescription"],
  "properties": {
    "shotSize": {
      "type": "string",
      "enum": ["ECU", "CU", "MCU", "MS", "MWS", "WS", "EWS", "OTS", "TWO_SHOT", "POV", "INSERT"],
      "description": "Internal shot-size enum; mapped to prompt words via vocab table 4.1"
    },
    "cameraAngle": {
      "type": "string",
      "enum": ["eyeLevel", "low", "high", "dutch", "overhead", "wormsEye", "shoulderLevel", "hipLevel", "aerial"],
      "default": "eyeLevel"
    },
    "focalLength": {
      "type": "integer",
      "enum": [14, 18, 24, 35, 50, 85, 100, 135, 200],
      "description": "Millimeters; mapped via vocab table 4.4"
    },
    "dofDescription": {
      "type": "string",
      "enum": ["shallow", "deep", "rackFocus", "softFocus", "macro"],
      "default": "shallow"
    },
    "movement": {
      "type": "string",
      "enum": [
        "static", "panLeft", "panRight", "tiltUp", "tiltDown",
        "dollyIn", "dollyOut", "truckLeft", "truckRight",
        "pedestalUp", "pedestalDown", "craneUp", "craneDown",
        "orbitCW", "orbitCCW", "trackingFollow", "trackingLead",
        "handheld", "steadicam", "zoomIn", "zoomOut",
        "dollyZoom", "whipPan", "droneFlyover"
      ],
      "default": "static"
    },
    "subjects": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": ["description", "action"],
        "properties": {
          "description": { "type": "string", "description": "Who/what, with visual detail" },
          "action": { "type": "string", "description": "Observable action, present tense" },
          "blocking": { "type": "string", "description": "Position/movement in frame, e.g. 'enters frame left, stops at center'" }
        }
      }
    },
    "sceneDescription": {
      "type": "string",
      "description": "Setting and environment, concrete and visual"
    },
    "lighting": {
      "type": "string",
      "description": "Enum key from table 4.6 or free text (key/fill/rim, direction, quality)"
    },
    "style": {
      "type": "string",
      "description": "Enum key from table 4.7 or free text (genre, film stock, grade, mood)"
    },
    "audio": {
      "type": "object",
      "description": "Veo 3 / Sora 2 only",
      "properties": {
        "dialogue": { "type": "string" },
        "sfx": { "type": "string" },
        "ambience": { "type": "string" }
      }
    },
    "negativePrompt": {
      "type": "string",
      "description": "Only emitted for models with a negative field (Kling, Veo API). See section 5."
    },
    "durationSeconds": {
      "type": "integer",
      "description": "Clamped per model: Veo 4/6/8; Runway 5/10; Kling 5/10; Luma 5/10; Sora 4/8/12/16/20"
    },
    "targetModel": {
      "type": "string",
      "enum": ["veo3", "runwayGen4", "kling2x", "lumaRay2", "sora2", "generic"]
    }
  }
}
```

Serialization rule: render `subjects[]` as
`"{description} {action}, {blocking}"` joined with `"; "`, then feed into the flat
template's `{subjects}` slot.

---

## 4. Vocabulary mapping tables (internal enum → prompt string)

### 4.1 Shot size (`shotSize`)

| Enum | Prompt string |
|---|---|
| `ECU` | `extreme close-up` |
| `CU` | `close-up` |
| `MCU` | `medium close-up` |
| `MS` | `medium shot` |
| `MWS` | `medium wide shot (cowboy shot)` |
| `WS` | `wide shot` |
| `EWS` | `extreme wide establishing shot` |
| `OTS` | `over-the-shoulder shot` |
| `TWO_SHOT` | `two-shot` |
| `POV` | `first-person POV shot` |
| `INSERT` | `insert detail shot` |

### 4.2 Camera angle (`cameraAngle`)

| Enum | Prompt string |
|---|---|
| `eyeLevel` | `eye-level shot` |
| `low` | `low-angle shot looking up` |
| `high` | `high-angle shot looking down` |
| `dutch` | `dutch angle, tilted frame` |
| `overhead` | `overhead top-down shot` |
| `wormsEye` | `worm's-eye view from the ground` |
| `shoulderLevel` | `shoulder-level shot` |
| `hipLevel` | `hip-level shot` |
| `aerial` | `aerial view` |

### 4.3 Camera movement (`movement`) — full sentences, no trailing period

| Enum | Prompt string |
|---|---|
| `static` | `Locked-off static camera, no movement` |
| `panLeft` | `Slow pan left across the scene` |
| `panRight` | `Slow pan right across the scene` |
| `tiltUp` | `Camera tilts up slowly` |
| `tiltDown` | `Camera tilts down slowly` |
| `dollyIn` | `Slow dolly in toward the subject` |
| `dollyOut` | `Slow dolly out, pulling away from the subject` |
| `truckLeft` | `Camera trucks left, moving laterally past the scene` |
| `truckRight` | `Camera trucks right, moving laterally past the scene` |
| `pedestalUp` | `Camera rises vertically, keeping the subject framed` |
| `pedestalDown` | `Camera lowers vertically, keeping the subject framed` |
| `craneUp` | `Crane shot sweeping upward to reveal the scene` |
| `craneDown` | `Crane shot descending toward the subject` |
| `orbitCW` | `Camera orbits clockwise around the subject` |
| `orbitCCW` | `Camera orbits counterclockwise around the subject` |
| `trackingFollow` | `Tracking shot following the subject from behind` |
| `trackingLead` | `Tracking shot leading the subject, camera moving backward` |
| `handheld` | `Handheld camera with subtle natural shake` |
| `steadicam` | `Smooth steadicam glide following the action` |
| `zoomIn` | `Slow zoom in on the subject` |
| `zoomOut` | `Slow zoom out revealing the surroundings` |
| `dollyZoom` | `Dolly zoom (vertigo effect), background warping while the subject stays fixed` |
| `whipPan` | `Fast whip pan` |
| `droneFlyover` | `Aerial drone shot flying over the scene` |

### 4.4 Focal length (`focalLength`)

| Enum (mm) | Prompt string |
|---|---|
| `14` | `14mm ultra-wide lens, dramatic perspective distortion` |
| `18` | `18mm wide-angle lens, expansive perspective` |
| `24` | `24mm wide-angle lens` |
| `35` | `35mm lens, natural field of view` |
| `50` | `50mm lens, true-to-eye perspective` |
| `85` | `85mm portrait lens` |
| `100` | `100mm macro lens` |
| `135` | `135mm telephoto lens, compressed background` |
| `200` | `200mm telephoto lens, heavy background compression` |

### 4.5 Depth of field (`dofDescription`)

| Enum | Prompt string |
|---|---|
| `shallow` | `shallow depth of field with soft bokeh` |
| `deep` | `deep focus, everything sharp from foreground to background` |
| `rackFocus` | `rack focus shifting from foreground to background` |
| `softFocus` | `soft dreamy focus` |
| `macro` | `razor-thin macro depth of field` |

### 4.6 Lighting (`lighting`) — sentence-initial

| Enum | Prompt string |
|---|---|
| `goldenHour` | `Warm golden-hour sunlight, long soft shadows` |
| `blueHour` | `Cool blue-hour twilight, soft ambient glow` |
| `midday` | `Harsh midday sun, hard shadows` |
| `overcast` | `Soft diffused overcast light, low contrast` |
| `nightStreet` | `Night scene lit by streetlights and storefront signs` |
| `neon` | `Hard neon key light with colored rim, reflections on wet surfaces` |
| `moonlight` | `Cold moonlight, deep blue shadows` |
| `candlelight` | `Flickering warm candlelight, intimate falloff` |
| `firelight` | `Warm flickering firelight dancing on faces` |
| `fluorescent` | `Harsh greenish fluorescent overhead lighting` |
| `tungsten` | `Warm tungsten practical lamps` |
| `windowSoft` | `Soft natural window light from one side` |
| `highKey` | `Bright high-key lighting, minimal shadows` |
| `lowKey` | `Low-key chiaroscuro lighting, deep shadows` |
| `backlit` | `Strong backlight, subject edged in rim light` |
| `silhouette` | `Subject in full silhouette against a bright background` |
| `volumetric` | `Volumetric light rays cutting through haze` |

### 4.7 Style / film stock / mood (`style`) — sentence-initial

| Enum | Prompt string |
|---|---|
| `cinematic35` | `Cinematic, shot on 35mm film, fine grain, filmic contrast` |
| `cinematic16` | `Gritty 16mm documentary film look, visible grain` |
| `anamorphic` | `Anamorphic widescreen, horizontal lens flares, oval bokeh` |
| `noir` | `Classic film noir, black and white, hard shadows` |
| `neoNoir` | `Moody neo-noir, desaturated shadows, neon accents` |
| `documentary` | `Naturalistic documentary realism` |
| `tealOrange` | `Blockbuster teal-and-orange color grade` |
| `pastel` | `Soft pastel palette, gentle contrast` |
| `cyberpunk` | `Cyberpunk aesthetic, saturated neons against darkness` |
| `vintage80s` | `Retro 1980s aesthetic, slightly grainy color film` |
| `nature` | `Polished nature-documentary cinematography` |
| `commercial` | `Glossy commercial product aesthetic, pristine detail` |
| `dreamlike` | `Dreamlike, ethereal, soft glow and haze` |
| `animation3d` | `Stylized 3D animation, soft global illumination` |

---

## 5. Negative prompts and artifacts to avoid

### 5.1 Where negatives go, per model

| Model | Mechanism |
|---|---|
| Veo 3 | `negativePrompt` API field; in prose, state the positive ("empty street") not "no people" |
| Runway Gen-4 | **None — never emit negative phrasing.** "No camera shake" can yield shake. |
| Kling 2.x | Dedicated negative-prompt UI/API field — always fill it |
| Luma Ray2 | None; describe what IS present |
| Sora 2 | None; describe what IS present |

### 5.2 Canonical negative string (Kling field / Veo `negativePrompt`)

```text
blur, distortion, warping, morphing faces, extra limbs, extra fingers, deformed hands, watermark, text overlay, subtitles, logo, low quality, compression artifacts, flickering, jitter, inconsistent lighting, unnatural physics, duplicated subject, frame jumps
```

### 5.3 Things to avoid IN the positive prompt (all models)

- **Negation words** ("no", "without", "don't") — models frequently render the negated thing.
- **More than ~2 named characters** (hard limit on Sora; quality cliff elsewhere).
- **Multi-scene scripts in one clip** — one shot per prompt; chain clips instead
  (exception: Veo timestamp syntax).
- **Contradictory camera instructions** ("static locked-off shot, fast whip pan").
- **Mid-shot lighting changes** — known morphing trigger on Kling.
- **On-screen text/captions requests** — typography is unreliable on all five; composite in post.
- **Abstract emotion words** without observable correlates ("she feels sad" → "her shoulders slump, she wipes her eyes").
- **Fast complex motion + many subjects** — limb duplication and physics breaks; reduce
  motion intensity ("subtle", "slow") or split the shot.
- **Brand names, celebrity likenesses, copyrighted characters** — filtered or degraded
  on Veo/Sora.
- **Keyword spam / quality incantations** ("masterpiece, best quality, 8k") — image-model
  habits that add noise; all five vendors recommend natural sentences instead.

---

## Sources

1. Google Cloud Blog — "Ultimate prompting guide for Veo 3.1": https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1
2. OpenAI Cookbook — "Sora 2 Prompting Guide": https://developers.openai.com/cookbook/examples/sora/sora2_prompting_guide
3. Runway Help Center — "Gen-4 Video Prompting Guide": https://help.runwayml.com/hc/en-us/articles/39789879462419-Gen-4-Video-Prompting-Guide
4. Runway Help Center — "Camera Terms, Prompts, & Examples": https://help.runwayml.com/hc/en-us/articles/46749315925395-Camera-Terms-Prompts-Examples
5. Luma Labs Learning Hub — "Dream Machine Guide: Best practices": https://lumalabs.ai/learning-hub/best-practices
6. Luma Labs Learning Hub — "How to Generate with Ray2": https://lumalabs.ai/learning-hub/dream-machine-how-to-generate-with-ray2
7. Luma Labs Changelog — "Camera Motion Concepts": https://lumalabs.ai/changelog/camera-motion-concepts-launch
8. Kling AI Blog — "Kling AI Prompt Guide": https://kling.ai/blog/kling-ai-prompt-guide
9. Ambience AI — "Kling AI Prompt Guide (2026): Camera & Negative Prompts": https://www.ambienceai.com/tutorials/kling-prompting-guide
10. GeeLark — "Kling 2.1 Master Prompt Guide": https://www.geelark.com/blog/kling-2-1-master-prompt-guide/
11. Skywork — "26 Essential Veo 3.1 Prompt Patterns (2025)": https://skywork.ai/blog/veo-3-1-prompt-patterns-shot-lists-camera-moves-lighting-cues/
12. Veo3AI — "Veo 3 Camera Control Prompts 2026": https://www.veo3ai.io/blog/veo-3-camera-control-prompts-2026
13. fal.ai — "How to Write Prompts That Work for Sora 2": https://fal.ai/learn/devs/how-to-write-prompts-sora-2
