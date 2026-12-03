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

## Optional kit appearance (2026-12-02)

The approved menu-kit extraction adds optional `parts` without changing `aerobeat/menu_theme` version 2. Existing themes without it remain valid. Required target roles, top-level palette rules and theme-kit HUD requirements are unchanged; kit shape names are not new target roles.

`parts` has two optional fields:

- `tokens`: optional `palette` (`Readonly<Record<string, string>>`), `typeface`, `soft`, `hairline` and `lockedOverlay`. Each supplied token is a non-empty string; palette entries are colour strings, not restricted to the legacy palette's opaque `#RRGGBB` format. Omitted values use neutral kit defaults. An empty token object or palette is valid.
- `create(ctx)`: creates one kit-owned `{build(options), dispose()}` visual supplier. The context is the actual `MenuThemeContext` plus `menu`; `menu`, `app` and `pc` stay `unknown` at this contract boundary.

`build({inner, kind, w, h, corner, order})` attaches appearance beneath the caller-owned `inner` entity. `kind` is `panel`, `pill`, `bubble`, `ring` or `plate`; `w` and `h` are dimensions in design pixels. `corner` is a boolean prominent corner flag, not a radius. It returns:

```js
{
  plateSize: [width, height], // readonly content plate dimensions
  setTexture(texture),
  update({alpha, hover, arm, flash, locked, accent}), // locked/accent are optional booleans
  setOverlay(enabled),
  dispose()
}
```

`alpha`, `hover`, `arm` and `flash` are numbers. The core passes raw hold progress as `arm`, or resolves an explicit `part.progress` override before passing it. The supplier applies the accent progress floor when `accent` is enabled and preserves the approved locked tint when `locked` is enabled. `setOverlay(enabled)` controls the modal depth-test/depth-write override for the Premium modal; it does not control locked content tint.

The supplier owns its materials and cached mesh references. Dispose each view before disposing the supplier. Neither disposal owns the caller's root entity or content texture. The shared kit owns layout, native targets and input, selection callbacks, content textures, show/hide motion and premium prompts. No shader parameters cross back into the core.

Omitting `parts` or `create` requests neutral kit rendering, including token-only overrides. A supplied non-function `create` is rejected by `menuThemeProblems`/`assertMenuTheme`. Descriptor validation never invokes factories. A supplied factory that throws or returns an invalid supplier/view must fail at the runtime boundary rather than silently switching to neutral rendering; that executable boundary belongs to the shared kit, not this engine-free package.

JSDoc types for tokens, context, options, state, view and supplier are public through the existing root and menu-theme subpath exports. No renderer, browser or PlayCanvas imports are added.

## Not included

- UI audio (planned later; it becomes a new optional slot and a version bump).
- Theme selection and persistence (plan slice 5).
