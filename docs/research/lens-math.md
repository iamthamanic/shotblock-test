# Lens Optics Math Reference

Reference doc for the shotblock 3D shot-planning tool. All tables in this doc are
intended as machine-checkable unit-test fixtures. Unless stated otherwise:

- Lengths are in **millimeters (mm)** inside formulas; distances in worked examples
  are given in meters and converted to mm before substitution.
- Angles are in **degrees** in tables, **radians** inside `atan`/`tan`.
- The camera model is the ideal **pinhole / thin-lens** model (no distortion,
  no breathing, focus at infinity for FOV).

---

## 1. Sensor Format Table

Conventions used below:

- **Crop factor (diagonal)** = 43.2666 / diagonal, where 43.2666 mm is the full-frame
  diagonal `sqrt(36² + 24²)`. This is the standard published convention.
- **Crop factor (horizontal)** = 36 / width. Useful when matching *horizontal* FOV,
  which is usually what matters for shot planning. Provided because the two differ
  when aspect ratios differ.
- **CoC (Zeiss d/1500)** = diagonal / 1500, the classic circle-of-confusion convention.
- **CoC (common)** = the rounded value conventionally used in published DoF tables and
  apps. **Use the "CoC (common)" column as the canonical DoF fixture value.**

| Format | Width (mm) | Height (mm) | Diagonal (mm) | Crop (diag) | Crop (horiz) | CoC d/1500 (mm) | CoC common (mm) |
|---|---|---|---|---|---|---|---|
| Full Frame (35mm still) | 36.00 | 24.00 | 43.27 | 1.000 | 1.000 | 0.0288 | 0.029 |
| Super 35 (motion picture, 4-perf full aperture) | 24.89 | 18.66 | 31.11 | 1.391 | 1.446 | 0.0207 | 0.025 |
| Super 35, 16:9 active area (typical digital cine) | 24.60 | 13.80 | 28.21 | 1.534 | 1.463 | 0.0188 | 0.020 |
| APS-C (Sony/Nikon/Fuji) | 23.60 | 15.70 | 28.35 | 1.526 | 1.525 | 0.0189 | 0.019 |
| APS-C (Canon) | 22.20 | 14.80 | 26.68 | 1.622 | 1.622 | 0.0178 | 0.018 |
| Micro 4/3 | 17.30 | 13.00 | 21.64 | 1.999 | 2.081 | 0.0144 | 0.015 |
| ARRI Alexa 65 (open gate) | 54.12 | 25.58 | 59.86 | 0.723 | 0.665 | 0.0399 | 0.040 |
| IMAX (15-perf 70mm film, camera aperture) | 70.41 | 52.63 | 87.91 | 0.492 | 0.511 | 0.0586 | 0.059 |

Notes:

- "Super 35 16:9 active area" varies slightly by camera (ARRI Alexa 16:9 mode is
  23.76 × 13.37 mm; RED and others ≈ 24.6 × 13.8 mm). shotblock standardizes on
  **24.6 × 13.8 mm**.
- Super 35 motion-picture CoC of 0.025 mm is the traditional cine convention
  (slightly looser than d/1500); 0.029–0.030 mm is the traditional 135-format value.
- Crop factors < 1 (Alexa 65, IMAX) mean the format is *larger* than full frame:
  the same focal length gives a *wider* field of view.

---

## 2. Field of View

### Formula

```
FOV = 2 · atan( d / (2 · f) )
```

| Variable | Meaning | Units |
|---|---|---|
| `FOV` | angle of view across the chosen sensor dimension | radians (× 180/π for degrees) |
| `d` | sensor dimension across which FOV is measured: width → horizontal FOV, height → vertical FOV, diagonal → diagonal FOV | mm |
| `f` | lens focal length (focus at infinity; ignores focus breathing) | mm |

### Worked table — Horizontal FOV (degrees, 1 decimal place)

Inputs: Full Frame uses `d = 36.0` mm. Super 35 16:9 uses `d = 24.6` mm.
Computed as `degrees(2 · atan(d / (2 · f)))`, rounded half-up to 1 decimal.

| Focal length f (mm) | FF horizontal FOV (°), d = 36.0 | S35 16:9 horizontal FOV (°), d = 24.6 |
|---|---|---|
| 14 | 104.3 | 82.6 |
| 24 | 73.7 | 54.3 |
| 35 | 54.4 | 38.7 |
| 50 | 39.6 | 27.6 |
| 85 | 23.9 | 16.5 |
| 135 | 15.2 | 10.4 |

Unrounded values (for tolerance-based tests, ±0.05°):

| f (mm) | FF (°) | S35 16:9 (°) |
|---|---|---|
| 14 | 104.2500 | 82.6032 |
| 24 | 73.7398 | 54.2703 |
| 35 | 54.4322 | 38.7259 |
| 50 | 39.5978 | 27.6407 |
| 85 | 23.9132 | 16.4678 |
| 135 | 15.1893 | 10.4118 |

Example substitution (FF 50mm): `2 · atan(36 / (2·50)) = 2 · atan(0.36)
= 2 · 0.3458 rad = 0.6916 rad = 39.5978° → 39.6°`.

---

## 3. Depth of Field

### Formulas

```
H    = f² / (N · c) + f                  (hyperfocal distance)
Dn   = s · (H − f) / (H + s − 2f)        (near limit of acceptable focus)
Df   = s · (H − f) / (H − s)   if s < H  (far limit)
Df   = ∞                       if s ≥ H
DoF  = Df − Dn
```

| Variable | Meaning | Units |
|---|---|---|
| `H` | hyperfocal distance, measured from the lens | mm |
| `f` | focal length | mm |
| `N` | f-number (aperture), e.g. 2.8 | dimensionless |
| `c` | circle of confusion for the format (Section 1, "CoC common") | mm |
| `s` | focus (subject) distance, measured from the lens | mm |
| `Dn`, `Df` | near / far limits of acceptable sharpness | mm |

All distances must be in the same unit (mm here) before substitution.

### Worked examples (results rounded to 2 decimals, meters)

**Example 1 — 50mm, f/2.8, Full Frame (c = 0.029 mm), subject at 3 m (s = 3000 mm)**

```
H  = 50² / (2.8 · 0.029) + 50 = 2500 / 0.0812 + 50 = 30838.1773 mm = 30.84 m
Dn = 3000 · (30838.1773 − 50) / (30838.1773 + 3000 − 100) = 2737.6859 mm = 2.74 m
Df = 3000 · (30838.1773 − 50) / (30838.1773 − 3000)       = 3317.9087 mm = 3.32 m
DoF = 3317.9087 − 2737.6859 = 580.2228 mm = 0.58 m
```

**Example 2 — 85mm, f/1.4, Full Frame (c = 0.029 mm), subject at 2 m (s = 2000 mm)**

```
H  = 85² / (1.4 · 0.029) + 85 = 7225 / 0.0406 + 85 = 178040.6650 mm = 178.04 m
Dn = 2000 · (178040.6650 − 85) / (178040.6650 + 2000 − 170) = 1978.7069 mm = 1.98 m
Df = 2000 · (178040.6650 − 85) / (178040.6650 − 2000)       = 2021.7563 mm = 2.02 m
DoF = 43.0494 mm = 0.04 m
```

**Example 3 — 35mm, f/4, Super 35 (c = 0.025 mm), subject at 5 m (s = 5000 mm)**

```
H  = 35² / (4.0 · 0.025) + 35 = 1225 / 0.1 + 35 = 12285.0000 mm = 12.29 m
Dn = 5000 · (12285 − 35) / (12285 + 5000 − 70) = 3557.9437 mm = 3.56 m
Df = 5000 · (12285 − 35) / (12285 − 5000)      = 8407.6870 mm = 8.41 m
DoF = 4849.7433 mm = 4.85 m
```

Fixture table:

| # | f (mm) | N | c (mm) | s (m) | H (m) | Near (m) | Far (m) | DoF (m) |
|---|---|---|---|---|---|---|---|---|
| 1 | 50 | 2.8 | 0.029 | 3.0 | 30.84 | 2.74 | 3.32 | 0.58 |
| 2 | 85 | 1.4 | 0.029 | 2.0 | 178.04 | 1.98 | 2.02 | 0.04 |
| 3 | 35 | 4.0 | 0.025 | 5.0 | 12.29 | 3.56 | 8.41 | 4.85 |

---

## 4. Focal Length ↔ three.js PerspectiveCamera

three.js `PerspectiveCamera.fov` is the **vertical** field of view in **degrees**.

### Conversion

```
vfov = degrees( 2 · atan( sensorHeight / (2 · f) ) )
```

| Variable | Meaning | Units |
|---|---|---|
| `vfov` | value to assign to `camera.fov` | degrees |
| `sensorHeight` | physical sensor height (e.g. 24.0 for FF, 13.8 for S35 16:9) | mm |
| `f` | focal length | mm |

```ts
const vfovDeg = (f: number, sensorHeight: number) =>
  THREE.MathUtils.radToDeg(2 * Math.atan(sensorHeight / (2 * f)));

camera.fov = vfovDeg(50, 24);   // 26.99° for FF 50mm
camera.updateProjectionMatrix();
```

Fixtures: `vfov(50, 24) = 26.9915°`, `vfov(35, 24) = 37.8493°`,
`vfov(85, 24) = 16.0714°`, `vfov(50, 13.8) = 15.7144°`.

### Caution: built-in `setFocalLength` / `filmGauge`

`camera.setFocalLength(f)` uses `camera.filmGauge` (default **35**, treated as the
larger film dimension) and `getFilmHeight() = filmGauge / max(aspect, 1)` — i.e. the
sensor height it assumes *depends on the render aspect*. For faithful sensor
simulation, **set `fov` yourself from the real sensor height** and do not rely on
the `filmGauge` default.

### Aspect handling / letterboxing

`camera.aspect` controls the horizontal FOV: `hfov = 2·atan(aspect · tan(vfov/2))`.

- If the render viewport aspect **equals** the sensor aspect (width/height), set
  `camera.aspect = viewportWidth / viewportHeight` and the frame matches the sensor
  exactly.
- If the viewport aspect **differs** from the sensor aspect, setting
  `camera.aspect = viewportAspect` silently changes the horizontal FOV — the framing
  no longer matches the real camera. To preserve the true camera frame:
  1. Keep `camera.aspect = sensorAspect` (e.g. 36/24 = 1.5 or 24.6/13.8 ≈ 1.7826).
  2. Letterbox/pillarbox: compute the largest rect of `sensorAspect` that fits the
     viewport and render into it via `renderer.setViewport` + `setScissor`
     (viewport wider than sensor → pillarbox bars left/right; viewport taller →
     letterbox bars top/bottom).
- Alternative (fill viewport, keep *horizontal* FOV correct, crop/extend vertically):
  `vfov' = degrees(2 · atan( tan(radians(hfov)/2) / viewportAspect ))` with
  `camera.aspect = viewportAspect`. Only use when matching horizontal framing is
  the requirement and vertical crop is acceptable.

---

## 5. Cinema Primes and T-stops

Standard cinema prime set used by shotblock: **16, 24, 35, 50, 85, 135 mm**
(common extended set adds 14, 18, 21, 25, 27, 29, 32, 40, 65, 75, 100 mm).

**T-stop vs f-stop:** the f-stop is the geometric ratio `N = f / aperture-diameter`,
while the T-stop is the f-stop corrected for actual light transmission
(`T = N / sqrt(transmittance)`) — T-stops govern exposure, f-stops govern depth of
field, and T ≥ f always (e.g. an f/1.4 cine lens may be T1.5).

---

## 6. Subject Framing Math

Question: what fraction of the frame height does a subject of height `h` occupy?

### Formula (pinhole projection — canonical for shotblock tests)

```
d        = dot( subjectPos − cameraPos, cameraForward )   (depth along optical axis)
imageH   = f · h / d                                       (image height on sensor)
fraction = imageH / sh = (f · h) / (d · sh)
```

Equivalent FOV form: `fraction = h / (2 · d · tan(vfov / 2))` — identical because
`2 · tan(vfov/2) = sh / f`.

| Variable | Meaning | Units |
|---|---|---|
| `cameraPos`, `subjectPos` | world positions | m (any consistent unit) |
| `cameraForward` | unit vector along camera look direction | — |
| `d` | perpendicular depth from camera to subject, along the optical axis (**not** the Euclidean distance unless the subject is on-axis) | same unit as positions |
| `h` | subject real-world height | same unit as `d` |
| `f` | focal length | mm |
| `sh` | sensor height | mm |
| `fraction` | portion of frame height occupied (>1 means subject overflows frame) | dimensionless |

`f/sh` is dimensionless, so `d` and `h` may stay in meters — no unit conversion needed.

Notes:

- This is the pinhole approximation, valid for `d >> f`. The exact thin-lens
  magnification is `m = f / (d − f)`; at d = 4 m with f = 50 mm the difference is
  ~1.3% — ignored for shot planning. **Tests use the pinhole formula.**
- The subject is assumed vertically centered enough that perspective foreshortening
  of its own height is negligible (true for normal framing distances).

### Worked example

1.8 m tall actor, camera 4 m away on-axis, 50 mm lens, full-frame sensor (sh = 24 mm):

```
d        = 4.0 m,  h = 1.8 m,  f = 50 mm,  sh = 24 mm
imageH   = 50 mm · 1.8 / 4.0 = 22.5 mm
fraction = 22.5 / 24 = 0.9375
```

The actor fills **93.75%** of the frame height (a full-body shot with slight headroom).

Fixture: `framingFraction(f=50, sh=24, h=1.8, d=4.0) === 0.9375` (exact).

---

## Sources

1. Angle of view formula — Wikipedia, "Angle of view (photography)": https://en.wikipedia.org/wiki/Angle_of_view_(photography)
2. Depth of field & hyperfocal formulas — Wikipedia, "Depth of field": https://en.wikipedia.org/wiki/Depth_of_field ; "Hyperfocal distance": https://en.wikipedia.org/wiki/Hyperfocal_distance
3. Circle of confusion conventions (d/1500, 0.029/0.025 values) — Wikipedia, "Circle of confusion": https://en.wikipedia.org/wiki/Circle_of_confusion
4. Super 35 dimensions (24.89 × 18.66 mm) — Wikipedia, "Super 35": https://en.wikipedia.org/wiki/Super_35 ; 16:9 active areas from ARRI/RED published sensor specs
5. ARRI Alexa 65 sensor (54.12 × 25.58 mm open gate) — ARRI Alexa 65 technical specifications: https://www.arri.com
6. IMAX 15/70 camera aperture (70.41 × 52.63 mm) — Wikipedia, "IMAX": https://en.wikipedia.org/wiki/IMAX
7. Crop factor (diagonal convention) — Wikipedia, "Crop factor": https://en.wikipedia.org/wiki/Crop_factor
8. three.js PerspectiveCamera (`fov` is vertical, degrees; `filmGauge`, `setFocalLength`) — three.js docs: https://threejs.org/docs/#api/en/cameras/PerspectiveCamera
9. T-stop vs f-stop — Wikipedia, "F-number" (T-stop section): https://en.wikipedia.org/wiki/F-number
10. Pinhole camera projection / magnification — Wikipedia, "Pinhole camera model": https://en.wikipedia.org/wiki/Pinhole_camera_model
