# Theme kit contract

Status: accepted 2026-12-01 (plan `aerobeat-web-assembly/.plans/2026-12-01-theme-kit.md`, slice 1; Bead `aerobeat-web-assembly-wjgb`).

## Decision

Every theme ships one JSON manifest, `theme.json`, next to its menu theme module. The contract is `src/theme-kit-contracts.js` (`aerobeat/theme_kit`, version 1). `themeKitProblems(manifest)` lists every problem at once; `isThemeKit` and `assertThemeKit` wrap it. `themeKitSupport(manifest, client)` decides whether a client runs the theme and which verbs are on.

The manifest holds: occasion and featured dates, `minClient`, the panorama viewpoint, the environment (panorama per quality tier, sun), one placement decision per scene element, the theme floor, palette, typography, menu style (`bubbles` or `panels`), world-space UI rules, gameplay HUD styles, gameplay colours, verbs, measured Quest 2 budget numbers, every asset file, the picker preview image, and art provenance.

Examples that validate: `test/fixtures/theme-kit/frutiger-aero.json` and `frutiger-aqua.json` (formerly helvetica-aqua) (asset sizes and hashes are placeholders until the pipeline measures them).

## Why a separate JSON manifest

The client must decide whether it can run a theme before downloading it: kit version, client version, verbs, budget and download size. A menu theme is JavaScript with functions, so it cannot be inspected without loading its code. Plain data can be read by the client, the playlist service and the settings screen alike.

## Verbs and the capability rule

A verb is a small toy in the scene (`pop`, `draw`, `launch`, `spin`). `spin` lets the athlete grab a floating 3D object and spin it with a flick that keeps turning by inertia (mouse drag, touch drag, webcam wrist swipe, VR grip and move). The registry `themeKitVerbs` gives each verb a version; changing how a verb behaves bumps it. Each manifest verb names a `fallback`: `off` (the toy is not there) or `ambient` (the theme plays the effect by itself).

The client refuses a theme only when it does not know the kit version or is older than `minClient`; it then shows its default theme and logs the reason. Every verb the client supports is on; every other verb uses its fallback. A theme is never refused because of a verb. The validator refuses verbs missing from the registry, versions newer than the registry and missing fallbacks.

## Placement rule

Every scene element is placed in the skybox, as real geometry, or as an impostor (a flat sprite or poster), with a reason. **If it moves, it is not in the skybox**: water, falling snow, fireworks and trains must be geometry or impostors. The validator refuses `moves: true` with `placement: "skybox"`. `viewpoint` records the panorama's camera height and a scale note, because frutiger-aero's painting was seen from about 10 m up while the athlete stands at 1.6 m.

## No humans or animals

No theme contains people or animals, painted or modelled: they risk the uncanny valley and generation failures, and anything alive would need animation beyond Quest 2. Each element may declare a `kind` (`themeKitElementKinds`: terrain, water, sky, structure, plant, prop, vehicle, effect, light). The validator refuses the kinds in `themeKitForbiddenKinds` (person, human, animal, creature). The pipeline reviewer still checks the panorama crops, because the validator only sees what the manifest declares.

## Gameplay visuals are fixed

Note, arrow and equipment shapes are always AeroBeat's own. A theme may not change them; it supplies only their colours:

```json
"gameplay": { "noteColors": { "left": "#1C9BE8", "right": "#7CD43A" }, "playfieldColor": "#E8F6FF" }
```

All three colours are required and must be `#RRGGBB`. Any other key under `gameplay` (for example the old `tokens`, a note shape or an equipment model) is a problem whose message says gameplay shapes are fixed (`themeKitGameplayKeys` lists the allowed keys).

**Songs no longer set colours.** Per-song note colours are replaced by the active theme's `gameplay.noteColors`; songs no longer stamp colours on their notes.

The renderer applies these colours through `renderer.setGameplayTheme`: it maps `gameplay.noteColors.left` and `.right` onto the left- and right-hand notes, and `gameplay.playfieldColor` onto the playfield track.

`gameplay.noteColors` is the only source of note colours: `leftHand` and `rightHand` were removed from `palette` so the two cannot disagree. The other palette colours (`guard`, `obstacle`, `receptor`, ...) stay.

## Theme floor

Every theme has a floor: a platform under the athlete. It grounds the athlete in VR and gives the playfield track a natural end, so the track runs onto the floor instead of cutting off before the player. `floor` is required:

```json
"floor": { "elementId": "monorail-platform", "shape": "platform", "radius": 1.0, "topHeight": 0, "rotates": false, "trackJoin": { "bearing": 0, "width": 1.2 } }
```

- `elementId` names an `elements` entry with `placement: "geometry"` and `kind` `structure` or `terrain` (`themeKitFloorKinds`). The athlete stands on it, so it is real geometry, never a painting.
- `shape` is `disc`, `bubble`, `platform` or `custom` (`themeKitFloorShapes`).
- `radius` is 0.9 to 3 m; `topHeight` is the floor top relative to y = 0, -0.1 to 0.1 m (`themeKitFloorLimits`).
- `rotates` must be `false`: the floor never rotates.
- `trackJoin.bearing` must be 0: the playfield track always meets the floor at north.
- `trackJoin.width` is in metres, 0.5 to 3; the default and both examples use 1.2. The renderer clamps the track to this width and ramps it down onto the floor's north edge.

The VR gameplay renderer reads `floor.radius`, `floor.topHeight` and `floor.trackJoin`.

The examples: frutiger-aero stands on a white platform in the monorail deck style; frutiger-aqua stands on a non-rotating clear-glass disc floating on the sea. Both use radius 1.0 m, topHeight 0 and a 1.2 m track join (confirmed by the VR gameplay Lead). Colours come from the menu themes Lead.

## Gameplay HUD parts

`hud` is required and styles the in-song gameplay panel. The part list comes from the athlete score Lead's proposal (`aerobeat-web-assembly/design/gameplay-hud-proposal/README.md`, commit 13dfe0d). There is no generic fallback: a missing or partial `hud` is a problem.

The parts are listed in `themeKitHudParts`:

- `panel`: the panel surface.
- `header`: playlist name, "song n of N" and the athlete score badge.
- `row`: one playlist row.
- `rowActive`: the current song's row, which holds the timeline and the level indicator.
- `timeline`: the progress bar, styled in three pieces: `track`, `fill` and `head`.
- `level`: the five-step level indicator (no difficulty names; it replaces the old `pips`), styled as `step` (each step) and `indicator`.
- `iconButton`: a round button with an icon and a short label.
- `icons`: one entry per icon in `themeKitHudIcons` (`pause`, `resume`, `calibrate`, `volume`, `volumeMuted`, `fullscreen`, `exitVr`, `recenter`). Each is an image URL or `"builtin"`, which means the client's own glyph drawn in the button's ink.

Every styled slot gives `fill`, `stroke` and `ink` (`#RRGGBB` or `#RRGGBBAA`), `radius` and `fontSize` (metres in world space, pixels on screen), `glow` (`#RRGGBB` or null) and an optional `texture` URL. A slot may add `states`: per-state overrides of any of those fields. `themeKitHudStates` lists the states each slot may override:

| Slot | States |
|---|---|
| `panel` | idle, stepUp, dimmed |
| `header` | idle, paused, scoreChanged |
| `row` | upcoming, played |
| `rowActive` | playing, paused |
| `timeline.track`, `.fill`, `.head` | playing, paused |
| `level.step` | off, on |
| `level.indicator` | idle, stepUp, stepDown |
| `iconButton` | idle, hover, hold, selected, accent, disabled |

**Pending:** the panel's layout and placement (where it sits in VR and 2D, its size, what the header shows) are still a proposal awaiting Derrick's approval. The part list may change with that decision; the kit is still version 1 and unreleased, so it changes in place.

## Budget

Quest 2 is the floor (`themeKitQuest2Budget`): core download ≤ 8 MB, total ≤ 25 MB, Quest panorama ≤ 4096×2048, GPU textures ≤ 96 MB, ≤ 100k triangles, ≤ 80 draw calls, any single hero prop ≤ 20k triangles and a 2048² texture, frame time ≤ 13.9 ms on an emulated Quest 2, theme work ≤ 3 ms per frame. Budgets are binary megabytes. The triangle and draw-call limits cover the whole visible scene at once, menu included: theme scenery, menu target meshes and any other runtime meshes in view all count, not only theme scenery. GPU textures count the theme's scenery textures. Any measured value over its limit is a problem. Asset bytes must add up to the measured `coreBytes` and `totalBytes`, so the download numbers cannot drift from the file list.

## Preview image

Every theme ships a generated preview image for the theme picker grid. `preview` is required:

```json
"preview": { "url": "assets/preview.webp", "width": 1280, "height": 720, "bytes": 60000, "sha256": "…" }
```

- The aspect ratio is 16:9 or 4:3 (`themeKitPreviewLimits`).
- It is at most 1280 px wide and at most 300 KB (307,200 bytes).
- The same file is listed in `assets` with tier `core` and the same `bytes` and `sha256`, so it counts toward the core download budget.

The catalog entry's `previewUrl` points at this image. Examples: frutiger-aero uses 1280×720, frutiger-aqua 640×480 (placeholder sizes and hashes).

## Names

`name` and `id` must not contain a word from `themeKitNameBlocklist` (case-insensitive, whole words). The list is a small seed. It catches obvious brand and franchise names. It does not replace the reviewer's trademark check.

## Playlist themes and the paid-athlete picker (slice 6)

Each playlist can name a theme. A paid athlete can also pick a personal theme in settings and choose, per playlist, whether to play in the playlist's theme. Bead `aerobeat-web-assembly-ieee`.

**Theme catalog.** The picker and the client read one catalog, `aerobeat/theme_catalog` version 1: `{schema, version, themes: [{id, name, manifestUrl, themeVersion, occasion, menuStyle, previewUrl}]}`. Each entry carries enough to list and preview a theme without downloading it; `manifestUrl` points at the theme's `theme.json` and `previewUrl` (required) at its preview image. Ids are kebab-case and unique, and names follow the generic-names rule. `themeCatalogProblems(catalog)` lists every problem; `isThemeCatalog` wraps it. Example: `test/fixtures/theme-catalog/catalog.json` (frutiger-aero, frutiger-aqua, winter-holidays). Who publishes the catalog (built into the client or served next to the themes) is the menu integration Lead's choice; the contract is the same either way.

**Who may pick.** `isThemePickerTier(tier)` is true for `paid` and `admin`, the tiers `GET /v1/me` returns alongside `free` (service: `aerobeat-bsgen-service`; client view: `aerobeat-web-api`). Guests and `free` athletes cannot pick.

**What each athlete sees.**

| | Home and menus | Playing a playlist |
|---|---|---|
| Paid, toggle on (the default) | personal theme | playlist's theme |
| Paid, toggle off | personal theme | personal theme |
| Free or guest | default theme | playlist's theme |

- **Personal theme:** set in settings, paid only.
- **"Play in this playlist's theme" toggle:** shown on each playlist's detail screen, paid only, remembered per athlete. It defaults to on (`playlistThemeToggleDefault = true`).
- **Free athletes:** their saved personal theme and toggle are ignored but kept, so they come back if the athlete upgrades.

**Fallbacks.** A theme id that is not in the catalog (retired theme, typo, catalog not loaded) is skipped, never an error. When there is no usable playlist theme, a paid athlete gets the personal theme and a free athlete the default. When a paid athlete has no usable personal theme, they get the default. The default theme is the client's built-in theme and need not be in the catalog.

**Resolver.** `resolveTheme({context, playlistThemeId, athleteTier, athleteThemeId, playInPlaylistTheme, catalog, defaultThemeId})` applies the rules above. `context` is `"home"`, `"menu"` or `"playlist"` (`themeContexts`); an unset `playInPlaylistTheme` counts as on. It returns a frozen `{themeId, source, reason}`, where `source` is `"athlete"`, `"playlist"` or `"default"` and `reason` says what was chosen and what was skipped. The function is pure: the client fetches `/v1/me`, the athlete's settings, the playlist and the catalog, and passes them in. It replaces the earlier `resolvePlaylistTheme`, where a paid athlete's choice always beat the playlist.

**Playlist field.** These contracts do not define the playlist record. The playlist service owns it (`aerobeat-bsgen-service`, `src/domain/playlists.js`, typedef `Playlist`), and today it has only a free-text `theme` label (for example "Christmas mix") plus admin-only `themeNotes`. `playlistThemeFieldName` is `"themeId"`: the service adds an optional `themeId` (a catalog id) to the record, accepts it on the admin playlist routes, and returns it in the athlete view (`publicPlaylist` in `src/api/handler.js`). The `theme` label stays as it is. The per-athlete toggle is athlete settings data, not part of the playlist record.

## Relation to the menu theme contract

This slice does not change `aerobeat/menu_theme` (still version 2). Menu theme contract version 3, agreed separately with the menu themes Lead, will make the theme module report its manifest `id` and generalise `ctx.addPoppable` into the verb hook.

## Not included

- The budget meter and emulated Quest 2 run that fill `budget.measured` (plan slice 3).
- Runtime verb input (`draw`, `launch`, `spin`) in the menu runtime (plan slice 2).
- Device budget checks above Quest 2: every device gets the same theme for now.
