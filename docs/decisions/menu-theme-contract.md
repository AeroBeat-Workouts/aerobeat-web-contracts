# Menu theme contract

Status: accepted 2026-11-29 (plan `aerobeat-web-assembly/.plans/2026-11-29-menu-themes.md`, slice 1).

## Decision

AeroBeat menus support swappable themes through one contract, `src/menu-theme-contracts.js` (`aerobeat/menu_theme`, version 2). The shared menu runtime (`aerobeat-web-assembly/src/menu`) calls a theme only through it.

**Shared, never themed.** The runtime owns the screens and flow (home, playlist preview, library, more, back, play), the twelve targets and their roles, flat camera-facing hit planes, the two-wrist overlap-and-hold rule, the resting-wrist safety gate, input lockout while anything moves, wrist-to-screen alignment, resize/rotation fitting, content loading and all menu copy.

**Themed.** A theme supplies:

- camera framing (`view`);
- the `environment`: the 360-degree place around the athlete (sky, near geometry, motion);
- one visual per target role (`hero`, `recommendation`, `songItem`, `secondary`, `primaryAction`), which renders hover, arming progress and selected states from runtime-owned state;
- the one show/hide motion (durations, easing, staggers, hero glide and content swap);
- content art drawn onto canvases;
- the wrist marker;
- palette and typeface.

## Why this shape

- It was extracted from the two style comps that share one interaction system (`design/style-comps/helvetica-aqua` and `frutiger-aero`). Every slot exists because those comps differ there; nothing else is abstracted.
- Hit areas come from the theme as one rectangle per target (`placement.hit`), but the runtime builds the flat plane. This keeps "what you see is what you hit" a theme decision, while the hit geometry stays one rule.
- Wrist markers are placed by the runtime on the camera ray, scaled so that the theme's declared rim is the real 56 px hit disc. Alignment therefore cannot drift between themes.
- Themes are JavaScript objects with functions. Engine objects (entities, materials, textures) are typed `unknown`, so this package keeps no PlayCanvas or browser dependency. The validator checks structure (keys, function slots, numbers, colours) rather than rendering behaviour. Behaviour is proven per theme by its alignment and flow probes.
- `menuThemeProblems` returns every problem at once, so theme authors can fix them in one pass.

## Version 2: 360-degree environments (2026-11-30)

Plan slice 6.1. Version 1 drew the world on one quad pinned to the camera. That crops or stretches outside 16:10 and means nothing in VR, where the viewer turns their head. Version 2 replaces `backdrop` with `environment`:

- **World axes.** The athlete stands fixed at the origin facing north: forward is -Z, up +Y, right (east) +X (`menuWorldAxes`). The design camera sits at (0, `view.eyeHeight`, 0).
- **`environment.sky`** covers every direction: an equirectangular image (`{kind: "equirect", url}`, centre column faces north), a cubemap (`{kind: "cubemap", urls}`), or a procedural shader (`{kind: "shader", material(ctx)}`). The runtime draws it first on its own layer, centred on the viewer.
- **`environment.build(ctx)`** (optional) builds near geometry in world space (ground, water surface).
- **`environment.update(ctx, dt)`** (optional) animates it each frame.

The runtime now also owns any-aspect fitting (a wide or tall screen shows more of the same world) and WebXR (head tracking, and controller or hand rays as one more pointer on the same target rules). The theme context gains `headPosition` and `xr`.

Version 1 themes fail with a message naming the removed `backdrop` and the new `environment`, rather than a generic unknown-key error. There is no compatibility path in the runtime.

## Not included

- UI audio (planned later; it becomes a new optional slot and a version bump).
- Theme selection and persistence (plan slice 5).
