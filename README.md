# aerobeat-web-contracts

Shared AeroBeat web contracts for service IDs, event names, custom element names, and cross-repo data shapes.

## Responsibility

This repo is the first shared contract home for the web port. It defines stable names and documented shapes that other `@aerobeat/web-*` packages consume through public exports.

It intentionally does not implement camera access, pose detection, input routing, gameplay scoring, content loading, rendering, audio playback, UI components, or assembly wiring.

## Public API Surface

- `src/service-ids.js` owns service ID constants such as `aero.cv.pose`.
- `src/event-names.js` owns event name constants such as `aero:cv:pose-frame`.
- `src/element-names.js` owns custom element registry names such as `aero-calibration-screen`.
- `src/coordinate-spaces.js` owns explicit camera-preview, gameplay-camera, athlete, and playfield spaces plus the calibrated 4x3/8x6 top-left row-major mapping helpers.
- `src/pose-shapes.js` owns normalized measured pose frames and the separate provenance-tagged gameplay-routing sample. Predicted samples carry distinct measurement/target timestamps and never masquerade as CV adapter output.
- `src/pose-adapter.js` defines the vendor-neutral structural `AeroPoseAdapter` lifecycle, frame/options, identity, telemetry, capabilities, and cleanup boundary. Optional execution telemetry can split end-to-end estimate time into vendor runtime inference and adapter postprocessing without exposing vendor objects.
- `src/body-grid-contracts.js` owns calibrated anchors, optional eight-way shoulder-relative cell-entry direction evidence, calibration/readiness, tracking-safety states (including the 0.0.60 mid-run `anchorsFrozen` flag and the `degradedAnchors` per-anchor dim set), and locked production defaults. Direction omission is a measured cell entry with ambiguous motion, not synthetic direction evidence.
- `src/input-shapes.js` retains additive compatibility for current gameplay-facing input events.
- `src/session-contracts.js` and `src/gameplay-contracts.js` own session/countdown/lease snapshots, explicit normal-Play versus unranked Visual-Test purpose, Flow/Boxing ruleset IDs (the sole Flow ruleset is exact `flow_colliders_v1`; the retired Flow Grid `flow_grid_v2` ID is deleted, with historical `flow_grid_v1` retained for legacy judgement reads), gameplay evidence (measured frames with optional current hip/knee/ankle triples, plus the 0.0.60 held "frozen" upper-body frame carrying the last measured frame's identity/timestamp and a per-tick `frozenTickId` but **never** knee evidence), judgement diagnostics, exact judgement commitment timeline truth, recipes and prototype tuning identities. The strict Flow Colliders public summary contains only stable `mode:"flow"`/ruleset identity, a latest semantic note judgement, and bounded aggregate note/bomb/wall counts; it rejects private collider, pose, geometry, timing, and provenance evidence. Visual Test cannot enter calibration/tracking states; explicit real-collision Visual Test sessions may produce version-2 gameplay judgement truth while synthetic demonstration feedback remains renderer/assembly-local. Converter identities carry dynamic selected-vs-applied truth (`regenerationRequired` true while pending, false after matching generated-package provenance); live visual and between-run scoring identities always carry false.
- `src/obstacle-contracts.js` owns mode-neutral provider-evidence and canonical `aerobeat_top_left_grid` obstacle geometry, downward occupancy, and exact derived masks; source coordinate spaces are never render/collision authority.
- `src/content-shapes.js` retains baseline map/chart/package JSDoc; `src/content-contracts.js` adds immutable hash/provenance/variant/modifier/persistence identities. `crossed_guard` is not a supported map modifier or Boxing action; ordinary same-side `guard` remains supported. Signed legacy packages containing the removed modifier must fail validation and be reimported from verified source, never silently rewritten.
- `src/beatsaver-contracts.js` owns normalized browser-facing BeatSaver summary/version, provider-neutral source-manifest and import-job shapes without exposing provider-native objects or raw archives.
- `src/note-palette-contracts.js` owns canonical opaque sRGB note-palette defaults and strict source/authored/effective/private-appearance validators. Archive provenance is retained only on source/authored integrity records and is excluded from effective runtime and renderer projection shapes.
- `src/authored-timing.js` owns the validated piecewise authored-beat-to-timeline-ms authority over ordered tempo and stop segments plus the 24-hour runtime bound. Stops use the canonical `{startBeat,durationMs}` shape and contribute when `startBeat <= targetBeat`.
- `src/theme-contracts.js` owns serializable theme tokens and background suggestions.
- `src/menu-theme-contracts.js` owns the menu theme interface (`aerobeat/menu_theme` v2): the slots a menu theme fills (view, backdrop, one visual per target role, the one show/hide motion, content art, wrist marker, palette and typeface) plus `menuThemeProblems`/`isMenuTheme`/`assertMenuTheme` and `menuPlacementProblems`. Screens, targets, input rules, wrist alignment and resize fitting belong to the shared menu runtime in `aerobeat-web-assembly/src/menu`, never to a theme. Optional `parts` adds kit appearance tokens and a visual supplier; omission uses neutral kit rendering without weakening required legacy roles or HUD requirements. Themes are code objects, not serializable data; engine objects cross the boundary as `unknown`, so the contract has no PlayCanvas dependency. Rationale: `docs/decisions/menu-theme-contract.md`.
- `src/theme-kit-contracts.js` owns the theme kit manifest (`aerobeat/theme_kit` v1): the plain-JSON `theme.json` each theme ships so clients can check it before downloading. It holds the verb registry (`pop`, `draw`, `launch`, `spin`) with `off`/`ambient` fallbacks, the scene-element placement rule (if it moves, it is not in the skybox), the no-humans-or-animals element-kind rule, the required gameplay `hud` parts (`themeKitHudParts`, per-state overrides in `themeKitHudStates`, icon set `themeKitHudIcons`; layout pending Derrick's approval), the Quest 2 budget, the generic-names blocklist, `themeKitProblems`/`isThemeKit`/`assertThemeKit`, and `themeKitSupport` (refuse only on an unknown kit version or a client older than `minClient`; unsupported verbs use their fallback). Example manifests live in `test/fixtures/theme-kit/`. Rationale: `docs/decisions/theme-kit-contract.md`.
  - **Visual rule:** every text label and icon sits on the theme's own contrast backing, inside its element, including corner Back and Play controls. Nothing floats directly over the world.
  - White plates are Aqua's backing, not a universal colour. Winter's navy-frost Back and gold Play keep their palette. The manifest checks declared mode/contrast, not rendered pixels; the kit's scene screenshots must be reviewed for text and icon backing.
- `src/host-contracts.js` owns exact-container capabilities, fullscreen state, asset policy and exact versioned direct-host command/event envelopes.
- `src/iframe-contracts.js` owns the strict immediate-parent protocol and rejects nested case/separator aliases for raw frames, pixels, screenshots, media streams/tracks, ZIP/archive bytes and audio bytes.
- `src/equipment-contracts.js` exports `flowSolidBladeRadiusWu = 0.024`, the pinned solid GLB blade radius in judge-space WU (excluding the `.03` hilt and visual-only `.045` halo); Flow Scale1 scores this radius times resolved pose scale. It also retains the legacy `saberGeometry.radius = .18` capsule descriptor without repurposing it. This shared 0.0.61 equipment geometry source also owns JUDGE-SPACE saber capsule and glove-box detection volumes (GATE 1 locked values), the equipment-mode marker-visibility constant (all wrist + nose markers hidden), the judge/presentation column-center tables, and the `judgeToPresentationPoint` helper (X − 1.5, Y unchanged) so the renderer derives visible equipment size/position from the same constants that drive detection — the "what you see is what hits" invariant.
- `src/equipment-pose-contracts.js` owns strict pure quaternion math, canonical Flow/Boxing composition, fixed-endpoint shortest-path pose resolution, the exact private renderer/gameplay resolved-pose record, transformed saber-capsule geometry and the shared flat-ended scored Boxer cylinder (`resolveGloveCylinder`), plus canonical equipment-config identity input. The historical OBB resolver remains for compatibility, not current Boxer scoring. The identity authority accepts exact `aerobeat/equipment_config` versions 2, 3, and 4, preserves the established v2/v3 bytes, records the truthful config version, and rejects every other version. It has no browser, PlayCanvas, or engine dependency.
- `src/collider-contracts.js` owns flat seven-field Flow/Boxing collider settings and shared world-space bounds for renderer and gameplay. `normalizeColliderSettings(value)` takes one mode's settings (never the whole per-mode map), fills omitted fields from defaults, and rejects unknown keys. Defaults hide equipment collider visualization and wrist obstacle radius visualization, and leave equipment scale/forward/backward depth and independent wrist bomb collider scale at 1. Wrist bomb collider scale is continuous from 0 through 2; equipment bounds remain governed only by equipment scale and depth. Legacy target bounds use world future −Z, the hit plane Z=0, and a default per-face depth of 180 ms × .006 WU/ms. Callers pass a center, base X/Y half-extents, and optionally both timing-window milliseconds and speed WU/ms; forward and backward depths are independent. `normalizeFlowColliderSettings` and `isFlowColliderSettings` accept every finite nonnegative Flow scale/forward/backward value, including zero and large representable values; `normalizeColliderSettings`/`isColliderSettings` now also accept finite nonnegative Boxer scale, forward depth and backward depth without arbitrary limits, including zero; gameplay treats zero Boxer scale as no scored contact. `resolveColliderBounds` chooses the mode-specific validator, permits zero depth extents, and throws `collider_bounds_nonfinite` when finite inputs produce nonfinite derived bounds. Scored Boxer scale changes the glove cylinder radius, never the authored note rectangle or glove art; its forward and backward depth extend the cylinder axis from the visible fist back independently of note timing. At the default Boxing glove pose, incoming beats approach from negative world Z: Depth + extends toward them and Depth − extends behind the fist, while the default +1/−0 cylinder retains its original location. Wearable glove art still rotates, and by default scored cylinder extensions remain on world/track Z regardless of wrist orientation; the front −Z cap faces incoming beats and back +Z cap faces the athlete. The scored rotating Flow saber capsule is resolved separately along the equipment's local blade axis.
- `src/directional-frame.js` exports `createDirectionalFrame(clockPosition, origin)` from the root and `@aerobeat/web-contracts/directional-frame`. It gives inverse point, vector and canonical equipment-pose transforms for the twelve clock headings (12 forward −Z, 3 right +X). Points include the explicit snapshot origin; vectors only rotate. It preserves relative Y, calibration ownership, and equipment geometry/configuration identity and scale. Rendering may use `pointToWorld`/`poseToWorld`; actual measured input must use `poseToLane` into the SAME lane frame as targets. Existing world-axis collider depth extensions require explicit integration; this pure helper does not make them lane-safe automatically. No camera/scenery rotation or runtime wiring is implemented here. Focused check: `node scripts/validate-directional-frame.js`.
- `src/index.js` exports the complete public contract surface; focused subpath exports are also declared in `package.json`.

## Rear-depth direction

`colliderDepthBackwardAthleteFacing` is a strict boolean, default Flow false / Boxing true. `normalizeFlowColliderSettings` fills the Flow default; `normalizeColliderSettings` fills the Boxing default, including old partial records.

Public `resolveSaberColliderParts(pose, volume)` and `resolveGloveColliderParts(pose, volume)` accept `depthBackwardAthleteFacing` and return deeply immutable `{start,end,radius,axis}` arrays. Axes remain unit length at zero depth. Omitted depth factors retain the existing helper defaults (forward 1, rear 0); callers pass configured factors explicitly. Flow OFF preserves its combined local-axis capsule; ON preserves the front and adds world +Z rear from the hilt. Boxing ON preserves its combined world-Z cylinder; OFF preserves the front and adds pose-rotated local +Z rear from the same rear cap. Separate arms form a union, never a diagonal bridge. Flow parts use the solid blade radius. Existing endpoint helpers, timing, targets and art remain unchanged.

## Adjacent Repos

- `aerobeat-web-cv` produces normalized pose frames and owns camera/CV service implementation.
- `aerobeat-web-input` converts pose/body-grid data into gameplay-facing input events.
- `aerobeat-web-vendor-beatsaver` normalizes BeatSaver acquisition and source inspection behind these contracts.
- `aerobeat-web-content-authoring` converts provider-neutral source material into validated local packages.
- `aerobeat-web-content` validates and loads packaged, external, and locally authored content.
- `aerobeat-web-gameplay` consumes content/input/audio contracts to run Flow and Boxing sessions.
- `aerobeat-web-assembly` wires concrete services into reconnectable `aero-game` instances and the strict iframe bridge.

## Import Rules

Consumers import contracts through `@aerobeat/web-contracts` public exports only. Do not import `src/internal`, `.testbed`, or unexported files from this repo.

## Development Shape

This is a standard AeroBeat web package:

```text
/
  README.md
  LICENSE
  .gitignore
  package.json
  package-lock.json
  src/
  .testbed/
  scripts/
  fixtures/
  assets/
  docs/
    decisions/
  .plans/
  .beads/
```

Generated `.testbed/node_modules` symlinks are local state and must not be committed.

## Validation

Run these commands before handoff:

```bash
npm run check
npm test
npm run test:browser
```

The checks enforce strict JSDoc/no-escape posture, public import boundaries, the executable generic pose-adapter contract, component-only screen/scene rules, and Playwright console-warning/error failure posture. The adapter rationale and compatibility boundary are recorded in `docs/decisions/pose-adapter-contract.md`.

## Documentation Handoff

Keep repo-local decisions under `docs/decisions/`. Public contributor or product docs belong in `aerobeat-web-docs` after the contracts are accepted.

## License

The code is [MIT](LICENSE), Copyright (c) 2026 Gambit Games LLC.

AeroBeat, the AeroBeat logo and AeroBeat art are trademarks of Gambit Games LLC. The open-source license covers the code only and grants no right to use the AeroBeat name or branding; forks must use a different name.
