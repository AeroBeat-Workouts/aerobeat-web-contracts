// @ts-check

import { isFiniteNumber, isNonEmptyString, isPositiveInteger, isRecord } from "./contract-guards.js";

/**
 * Theme kit manifest contract (`aerobeat/theme_kit` version 1).
 *
 * Every theme ships one plain-JSON manifest (`theme.json`) next to its menu theme module. The
 * client, the playlist service and the settings screen read it without loading the theme's code
 * or art, so they can decide whether a theme can run (kit version, client version, verbs, budget,
 * download size) before downloading it.
 *
 * The manifest describes: the occasion, the panorama viewpoint, the 360-degree environment, one
 * placement decision per scene element, the floor under the athlete, palette and typography, the
 * menu style, the world-space UI rules, the gameplay HUD, the gameplay colours, the interactable
 * verbs, measured Quest 2 budget numbers, every asset file, the provenance of the art, and the
 * preview image the theme picker grid shows.
 *
 * Gameplay visuals are fixed: note, arrow and equipment shapes are always AeroBeat's own. A theme
 * supplies only their colours (`gameplay.noteColors`, `gameplay.playfieldColor`).
 *
 * Rationale: `docs/decisions/theme-kit-contract.md`.
 */

/** Schema ID every theme kit manifest declares. */
export const themeKitSchema = "aerobeat/theme_kit";
/** Current theme kit manifest version. */
export const themeKitVersion = 1;

/**
 * @typedef {"pop" | "draw" | "launch" | "spin"} ThemeKitVerbName
 */

/**
 * Verb registry: each verb the client can offer and its current version. Changing how an
 * existing verb behaves bumps its version; new verbs are added with version 1.
 * @type {Readonly<Record<ThemeKitVerbName, number>>}
 */
export const themeKitVerbs = Object.freeze({ pop: 1, draw: 1, launch: 1, spin: 1 });

/**
 * What each registered verb means (version 1).
 * @type {Readonly<Record<ThemeKitVerbName, string>>}
 */
export const themeKitVerbDescriptions = Object.freeze({
  pop: "The athlete points at an ambient object and selects it; the theme gets onPop(point) once and the object is disabled until re-armed.",
  draw: "The athlete holds select and drags across a declared surface; the theme gets stroke points in surface coordinates (start, move, end).",
  launch: "The athlete selects an empty patch of sky; the theme gets onLaunch(direction, point) once per press, rate limited.",
  spin: "grab a floating 3D object and spin it with a flick (inertia); mouse drag, touch drag, webcam wrist swipe, VR grip+move"
});

/**
 * What a theme does when the client does not support one of its verbs:
 * `off` (the toy is not there) or `ambient` (the theme plays the effect on its own).
 * @typedef {"off" | "ambient"} ThemeKitVerbFallback
 */
/** @type {readonly ThemeKitVerbFallback[]} */
export const themeKitVerbFallbacks = Object.freeze(["off", "ambient"]);

/**
 * Where a scene element lives. If it moves, it is not in the skybox.
 * @typedef {"skybox" | "geometry" | "impostor"} ThemeKitPlacement
 */
/** @type {readonly ThemeKitPlacement[]} */
export const themeKitPlacements = Object.freeze(["skybox", "geometry", "impostor"]);

/** @typedef {"bubbles" | "panels"} ThemeKitMenuStyle */
/** @type {readonly ThemeKitMenuStyle[]} */
export const themeKitMenuStyles = Object.freeze(["bubbles", "panels"]);

/** @typedef {"holiday" | "release" | "sport" | "season" | "evergreen"} ThemeKitOccasionKind */
/** @type {readonly ThemeKitOccasionKind[]} */
export const themeKitOccasionKinds = Object.freeze(["holiday", "release", "sport", "season", "evergreen"]);

/** @typedef {"quest" | "desktop"} ThemeKitPanoramaTier */
/** @type {readonly ThemeKitPanoramaTier[]} */
export const themeKitPanoramaTiers = Object.freeze(["quest", "desktop"]);

/** @typedef {"core" | "lazy"} ThemeKitAssetTier */
/** @type {readonly ThemeKitAssetTier[]} */
export const themeKitAssetTiers = Object.freeze(["core", "lazy"]);

/**
 * What a scene element is. Optional on each element.
 * @typedef {"terrain" | "water" | "sky" | "structure" | "plant" | "prop" | "vehicle" | "effect" | "light"} ThemeKitElementKind
 */
/** @type {readonly ThemeKitElementKind[]} */
export const themeKitElementKinds = Object.freeze(["terrain", "water", "sky", "structure", "plant", "prop", "vehicle", "effect", "light"]);

/**
 * Element kinds no theme may contain: no humans or animals, painted or modelled (uncanny valley,
 * generation failures, and anything alive would need animation beyond Quest 2).
 */
export const themeKitForbiddenKinds = Object.freeze(["person", "human", "animal", "creature"]);

/**
 * Gameplay HUD parts every theme supplies (the in-song panel from the athlete score plan:
 * `aerobeat-web-assembly/design/gameplay-hud-proposal/README.md`). There is no generic fallback.
 * - `panel`: the panel surface.
 * - `header`: playlist name, "song n of N", athlete score badge.
 * - `row`: one playlist row; `rowActive`: the current song's row (holds timeline and level).
 * - `timeline`: progress, styled as `track`, `fill` and `head`.
 * - `level`: the five-step level indicator, styled as `step` (each step) and `indicator`.
 * - `iconButton`: a round button with an icon and a label.
 * - `icons`: the icon set, drawn in the button's ink.
 * @typedef {"panel" | "header" | "row" | "rowActive" | "timeline" | "level" | "iconButton" | "icons"} ThemeKitHudPartName
 */
/** @type {readonly ThemeKitHudPartName[]} */
export const themeKitHudParts = Object.freeze(["panel", "header", "row", "rowActive", "timeline", "level", "iconButton", "icons"]);

/**
 * Every styled HUD slot (its path inside `hud`) and the states it may override. A slot is one
 * style plus optional `states: {<state>: partial style}`.
 * @type {Readonly<Record<string, readonly string[]>>}
 */
export const themeKitHudStates = Object.freeze({
  panel: Object.freeze(["idle", "stepUp", "dimmed"]),
  header: Object.freeze(["idle", "paused", "scoreChanged"]),
  row: Object.freeze(["upcoming", "played"]),
  rowActive: Object.freeze(["playing", "paused"]),
  "timeline.track": Object.freeze(["playing", "paused"]),
  "timeline.fill": Object.freeze(["playing", "paused"]),
  "timeline.head": Object.freeze(["playing", "paused"]),
  "level.step": Object.freeze(["off", "on"]),
  "level.indicator": Object.freeze(["idle", "stepUp", "stepDown"]),
  iconButton: Object.freeze(["idle", "hover", "hold", "selected", "accent", "disabled"])
});

/** Number of steps in the level indicator (no difficulty names). */
export const themeKitHudLevelSteps = 5;

/**
 * Icons every theme supplies in `hud.icons`: a URL, or `"builtin"` for the client's own glyph
 * drawn in the button's ink.
 * @typedef {"pause" | "resume" | "calibrate" | "volume" | "volumeMuted" | "fullscreen" | "exitVr" | "recenter"} ThemeKitHudIconName
 */
/** @type {readonly ThemeKitHudIconName[]} */
export const themeKitHudIcons = Object.freeze(["pause", "resume", "calibrate", "volume", "volumeMuted", "fullscreen", "exitVr", "recenter"]);

/**
 * Palette colour names every manifest fills in. Note colours are not here: `gameplay.noteColors`
 * is their only source.
 */
export const themeKitPaletteNames = Object.freeze(/** @type {const} */ ([
  "sky", "ink", "accent", "panel", "panelInk", "cue", "guard", "obstacle", "receptor"
]));

/**
 * The only keys a theme may set under `gameplay`. Gameplay shapes (notes, arrows, equipment) are
 * fixed across themes; a theme supplies colours only.
 */
export const themeKitGameplayKeys = Object.freeze(/** @type {const} */ (["noteColors", "playfieldColor"]));

/**
 * Shape of the theme floor, the platform under the athlete.
 * @typedef {"disc" | "bubble" | "platform" | "custom"} ThemeKitFloorShape
 */
/** @type {readonly ThemeKitFloorShape[]} */
export const themeKitFloorShapes = Object.freeze(["disc", "bubble", "platform", "custom"]);

/**
 * Element kinds a floor element may have.
 * @type {readonly ThemeKitElementKind[]}
 */
export const themeKitFloorKinds = Object.freeze(/** @type {ThemeKitElementKind[]} */ (["structure", "terrain"]));

/**
 * Floor limits in metres (inclusive). `topHeight` is the floor top relative to y = 0. The
 * playfield track always meets the floor at bearing 0 (north).
 */
export const themeKitFloorLimits = Object.freeze({
  radius: Object.freeze({ min: 0.9, max: 3 }),
  topHeight: Object.freeze({ min: -0.1, max: 0.1 }),
  trackJoinWidth: Object.freeze({ min: 0.5, max: 3 }),
  trackJoinBearing: 0
});

const MiB = 1024 * 1024;

/**
 * Limits for the generated preview image the theme picker grid shows (`preview`): 16:9 or 4:3,
 * at most 1280 px wide and at most 300 KB (binary, 307,200 bytes). The image is also listed in
 * `assets` with tier `core`.
 */
export const themeKitPreviewLimits = Object.freeze({
  maxWidth: 1280,
  maxBytes: 300 * 1024,
  aspectRatios: Object.freeze([Object.freeze([16, 9]), Object.freeze([4, 3])])
});

/**
 * Quest 2 budget: the floor every theme must fit. Bytes are binary megabytes (MiB).
 * - `coreBytes`/`totalBytes`: download of `core` assets and of all assets.
 * - `panorama`: largest Quest-tier equirect panorama.
 * - `gpuTextureBytes`: theme scenery textures.
 * - `triangles`, `drawCalls`: everything visible at once, menu included (theme scenery, menu target
 *   meshes and any other runtime meshes in view), not only theme scenery.
 * - `heroAsset`: limits for any single prop.
 * - `frameMs`: theme scene + menu frame time on an emulated Quest 2 (72 Hz).
 * - `themeMs`: theme update + render time per frame.
 */
export const themeKitQuest2Budget = Object.freeze({
  coreBytes: 8 * MiB,
  totalBytes: 25 * MiB,
  // Compressed 8k skies are allowed; all download/GPU byte budgets stay unchanged.
  panorama: Object.freeze({ width: 8192, height: 4096 }),
  gpuTextureBytes: 96 * MiB,
  triangles: 100_000,
  drawCalls: 80,
  heroAsset: Object.freeze({ triangles: 20_000, textureSize: 2048, gpuBytes: 8 * MiB }),
  frameMs: 13.9,
  themeMs: 3
});

/**
 * Words a theme `name` or `id` must not contain (generic-names rule: name the occasion or genre,
 * never a brand, title, franchise, character, team, league or real landmark). Matching is
 * case-insensitive and starts at a word boundary, so "Olympics" matches "olympic".
 * A seed list, not a full trademark check; the pipeline reviewer still checks names by hand.
 */
export const themeKitNameBlocklist = Object.freeze([
  "hunger games", "disney", "marvel", "star wars", "nfl", "nba", "fifa", "super bowl",
  "olympic", "harry potter", "pokemon", "rudolph", "coca-cola"
]);

/**
 * @typedef {Object} ThemeKitElement
 * @property {string} id Stable element id.
 * @property {ThemeKitPlacement} placement Skybox, real geometry, or impostor/poster.
 * @property {boolean} moves Whether it moves (a moving element is never in the skybox).
 * @property {string} anchor Surface id or bearing/height it is attached to.
 * @property {string} reason Why this placement.
 * @property {ThemeKitElementKind} [kind] What it is (never a person or animal).
 */

/**
 * The theme floor: a platform under the athlete that grounds them in VR. The playfield track runs
 * onto it from the north instead of cutting off before the player.
 * @typedef {Object} ThemeKitFloor
 * @property {string} elementId Id of a geometry element of kind structure or terrain.
 * @property {ThemeKitFloorShape} shape
 * @property {number} radius Metres, 0.9 to 3.
 * @property {number} topHeight Floor top relative to y = 0, metres, -0.1 to 0.1.
 * @property {false} rotates The floor never rotates.
 * @property {{bearing: 0, width: number}} trackJoin Where the track meets the floor: always north (bearing 0).
 *   `width` is in metres (0.5 to 3, usually 1.2); the renderer clamps the track to this width and
 *   ramps it down onto the floor's north edge.
 */

/**
 * Gameplay colours. Shapes are AeroBeat's own and are not themeable.
 * @typedef {Object} ThemeKitGameplay
 * @property {{left: string, right: string}} noteColors `#RRGGBB` per hand; replaces per-song colours.
 * @property {string} playfieldColor `#RRGGBB` playfield track colour.
 */

/**
 * Style of one gameplay HUD slot.
 * @typedef {Object} ThemeKitHudStyle
 * @property {string} fill `#RRGGBB` or `#RRGGBBAA`.
 * @property {string} stroke `#RRGGBB` or `#RRGGBBAA`.
 * @property {string} ink Text and icon colour, `#RRGGBB` or `#RRGGBBAA`.
 * @property {number} radius Corner radius (metres in world space, pixels on screen).
 * @property {number} fontSize Font size (same unit as radius).
 * @property {string | null} glow `#RRGGBB` glow colour, or null for none.
 * @property {string} [texture] Optional texture URL.
 */

/**
 * One styled HUD slot: its base style plus optional per-state overrides of any style field
 * (state names from `themeKitHudStates`).
 * @typedef {ThemeKitHudStyle & {states?: Readonly<Record<string, Partial<ThemeKitHudStyle>>>}} ThemeKitHudSlot
 */

/**
 * @typedef {Object} ThemeKitHud
 * @property {ThemeKitHudSlot} panel
 * @property {ThemeKitHudSlot} header
 * @property {ThemeKitHudSlot} row
 * @property {ThemeKitHudSlot} rowActive
 * @property {{track: ThemeKitHudSlot, fill: ThemeKitHudSlot, head: ThemeKitHudSlot}} timeline
 * @property {{step: ThemeKitHudSlot, indicator: ThemeKitHudSlot}} level
 * @property {ThemeKitHudSlot} iconButton
 * @property {Readonly<Record<ThemeKitHudIconName, string>>} icons URL or "builtin" per icon.
 */

/**
 * @typedef {Object} ThemeKitPanorama
 * @property {ThemeKitPanoramaTier} tier Quality tier.
 * @property {string} url Equirect image URL.
 * @property {number} width Pixels.
 * @property {number} height Pixels.
 * @property {number} bytes File size.
 */

/**
 * Generated preview image for the theme picker grid. It is also listed in `assets` (tier `core`)
 * with the same url, bytes and sha256.
 * @typedef {Object} ThemeKitPreview
 * @property {string} url Image URL.
 * @property {number} width Pixels, at most 1280.
 * @property {number} height Pixels; width:height is 16:9 or 4:3.
 * @property {number} bytes File size, at most 300 KB (307,200 bytes).
 * @property {string} sha256 64 hex characters.
 */

/**
 * @typedef {Object} ThemeKitVerb
 * @property {string} name Registered verb name.
 * @property {number} version Verb version the theme was built for.
 * @property {ThemeKitVerbFallback} fallback What happens when the client lacks the verb.
 */

/**
 * @typedef {Object} ThemeKitAsset
 * @property {string} url File URL.
 * @property {number} bytes File size.
 * @property {string} sha256 64 lower- or upper-case hex characters.
 * @property {ThemeKitAssetTier} tier `core` (needed to show the menu) or `lazy` (loaded after).
 */

/**
 * @typedef {Object} ThemeKitMeasuredBudget
 * @property {number} coreBytes Sum of `core` asset bytes.
 * @property {number} totalBytes Sum of all asset bytes.
 * @property {number} gpuTextureBytes
 * @property {number} triangles Whole visible scene at once, menu included.
 * @property {number} drawCalls Whole visible scene at once, menu included.
 * @property {number} frameMsQuest2 Theme scene + menu frame time on emulated Quest 2.
 * @property {readonly {id: string, triangles: number, textureSize: number}[]} heroAssets
 */

/**
 * @typedef {Object} ThemeKit
 * @property {"aerobeat/theme_kit"} schema
 * @property {1} version
 * @property {string} id Stable kebab-case theme id.
 * @property {string} name Display name (generic-names rule).
 * @property {string} themeVersion Theme release.
 * @property {{kind: ThemeKitOccasionKind, from: string, to: string}} occasion Featured dates (ISO `YYYY-MM-DD`).
 * @property {string} minClient Lowest client version (`x.y.z`) that can run it.
 * @property {{panoramaEyeHeight: number, scale: string}} viewpoint Panorama camera height (m) and scale note.
 * @property {{panorama: readonly ThemeKitPanorama[], sun: {bearing: number, elevation: number}}} environment
 * @property {readonly ThemeKitElement[]} elements One placement decision per scene element.
 * @property {ThemeKitFloor} floor The platform under the athlete (required).
 * @property {Readonly<Record<typeof themeKitPaletteNames[number], string>>} palette Named `#RRGGBB` colours.
 * @property {{family: string, weights: readonly number[], url: string, licence: string}} typography
 * @property {ThemeKitMenuStyle} menuStyle
 * @property {{menuDistance: readonly [number, number], eyeHeight: number, textBacking: "panel" | "mat", minContrast: {normal: number, large: number}}} worldUi
 * Every text label AND icon must sit on the theme's own contrast backing, inside its element.
 * The backing follows the theme palette; white plates are Aqua's style, not a universal colour.
 * The manifest validates the declared mode/contrast. Rendered backing and icon containment need scene review.
 * @property {ThemeKitHud} hud Styled gameplay HUD parts (required, no fallback; layout pending Derrick's approval).
 * @property {ThemeKitGameplay} gameplay Gameplay colours only; gameplay shapes are fixed.
 * @property {readonly ThemeKitVerb[]} verbs
 * @property {{measured: ThemeKitMeasuredBudget}} budget
 * @property {readonly ThemeKitAsset[]} assets
 * @property {ThemeKitPreview} preview Picker grid preview image (required).
 * @property {{models: readonly {name: string, licence: string}[], checklist: "pass" | "fail" | "pending", reviewer: string}} provenance
 */

/**
 * What the client tells `themeKitSupport` about itself.
 * @typedef {Object} ThemeKitClient
 * @property {string} clientVersion `x.y.z`.
 * @property {readonly number[]} kitVersions Theme kit versions it understands.
 * @property {Readonly<Record<string, number>>} verbs Highest supported version per verb.
 */

/**
 * @typedef {Object} ThemeKitSupport
 * @property {boolean} run Whether the client runs the theme (otherwise it shows its default theme).
 * @property {string | null} reason Why not, or null when it runs.
 * @property {Readonly<Record<string, "on" | ThemeKitVerbFallback>>} verbs Each manifest verb: on, or its fallback.
 */

const manifestKeys = Object.freeze(["schema", "version", "id", "name", "themeVersion", "occasion", "minClient", "viewpoint", "environment", "elements", "floor", "palette", "typography", "menuStyle", "worldUi", "hud", "gameplay", "verbs", "budget", "assets", "preview", "provenance"]);
const measuredKeys = Object.freeze(["coreBytes", "totalBytes", "gpuTextureBytes", "triangles", "drawCalls", "frameMsQuest2", "heroAssets"]);

/**
 * @param {unknown} value
 * @returns {boolean}
 */
const isHexColor = (value) => typeof value === "string" && /^#[0-9A-Fa-f]{6}$/u.test(value);
/**
 * @param {unknown} value
 * @returns {boolean}
 */
const isHexColorAlpha = (value) => typeof value === "string" && /^#[0-9A-Fa-f]{6}(?:[0-9A-Fa-f]{2})?$/u.test(value);
/**
 * @param {unknown} value
 * @returns {boolean}
 */
const isPositive = (value) => isFiniteNumber(value) && value > 0;
/**
 * @param {unknown} value
 * @returns {boolean}
 */
const isNonNegativeInteger = (value) => Number.isInteger(value) && Number(value) >= 0;
/**
 * @param {unknown} value
 * @returns {boolean}
 */
const isSemver = (value) => typeof value === "string" && /^\d+\.\d+\.\d+$/u.test(value);
/**
 * @param {unknown} value
 * @returns {boolean}
 */
function isIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/**
 * Compares two `x.y.z` versions numerically.
 * @param {string} a
 * @param {string} b
 * @returns {number} Negative when a < b, 0 when equal, positive when a > b.
 */
export function compareThemeKitVersions(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i += 1) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/**
 * Reports unknown and missing keys of one object; returns false when it is not an object.
 * @param {string[]} problems
 * @param {string} path
 * @param {unknown} value
 * @param {readonly string[]} keys
 * @returns {value is Readonly<Record<string, unknown>>}
 */
function checkKeys(problems, path, value, keys) {
  if (!isRecord(value)) {
    problems.push(`${path} must be an object`);
    return false;
  }
  for (const key of Object.keys(value)) if (!keys.includes(key)) problems.push(`unknown key ${path}.${key}`);
  for (const key of keys) if (!(key in value)) problems.push(`missing key ${path}.${key}`);
  return true;
}

/**
 * Checks the style fields that are present (a slot's base style or a state override).
 * @param {string[]} problems
 * @param {string} path
 * @param {Readonly<Record<string, unknown>>} h
 */
function hudStyleFieldProblems(problems, path, h) {
  for (const color of ["fill", "stroke", "ink"]) {
    if (color in h && !isHexColorAlpha(h[color])) problems.push(`${path}.${color} must be #RRGGBB or #RRGGBBAA`);
  }
  if ("radius" in h && !(isFiniteNumber(h.radius) && h.radius >= 0)) problems.push(`${path}.radius must be a number >= 0`);
  if ("fontSize" in h && !isPositive(h.fontSize)) problems.push(`${path}.fontSize must be a positive number`);
  if ("glow" in h && h.glow !== null && !isHexColor(h.glow)) problems.push(`${path}.glow must be #RRGGBB or null`);
  if ("texture" in h && !isNonEmptyString(h.texture)) problems.push(`${path}.texture must be a URL when present`);
}

const hudStyleKeys = Object.freeze(["fill", "stroke", "ink", "radius", "fontSize", "glow"]);

/**
 * Checks one HUD slot: a full style, optional texture, optional per-state overrides.
 * @param {string[]} problems
 * @param {string} path
 * @param {unknown} value
 * @param {readonly string[]} states Allowed state names.
 */
function hudSlotProblems(problems, path, value, states) {
  if (!isRecord(value)) { problems.push(`${path} must be an object`); return; }
  const keys = [...hudStyleKeys, ...["texture", "states"].filter((k) => k in value)];
  checkKeys(problems, path, value, keys);
  hudStyleFieldProblems(problems, path, value);
  if (!("states" in value)) return;
  if (!isRecord(value.states)) { problems.push(`${path}.states must be an object of state overrides`); return; }
  for (const [state, override] of Object.entries(value.states)) {
    const statePath = `${path}.states.${state}`;
    if (!states.includes(state)) { problems.push(`${statePath} is not a state of ${path} (${states.join(", ")})`); continue; }
    if (!isRecord(override) || Object.keys(override).length === 0) { problems.push(`${statePath} must override at least one style field`); continue; }
    for (const key of Object.keys(override)) {
      if (![...hudStyleKeys, "texture"].includes(key)) problems.push(`unknown key ${statePath}.${key}`);
    }
    hudStyleFieldProblems(problems, statePath, override);
  }
}

/**
 * Blocklisted words found in a name or id (case-insensitive, word-start match; `-`, `_` and
 * other separators count as spaces).
 * @param {string} text
 * @returns {string[]}
 */
export function themeKitBlockedNames(text) {
  /** @param {string} s */
  const norm = (s) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/gu, " ").trim()} `;
  const hay = norm(text);
  return themeKitNameBlocklist.filter((word) => hay.includes(norm(word).trimEnd()));
}

/**
 * Lists every problem with a theme kit manifest, so authors get all of them at once.
 * An empty list means the manifest satisfies the contract.
 *
 * @param {unknown} value
 * @returns {string[]}
 */
export function themeKitProblems(value) {
  if (!isRecord(value)) return ["manifest must be an object"];
  /** @type {string[]} */
  const problems = [];
  const m = value;
  for (const key of Object.keys(m)) if (!manifestKeys.includes(key)) problems.push(`unknown key ${key}`);
  for (const key of manifestKeys) if (!(key in m)) problems.push(`missing key ${key}`);

  if (m.schema !== themeKitSchema) problems.push(`schema must be "${themeKitSchema}"`);
  if (m.version !== themeKitVersion) problems.push(`version must be ${themeKitVersion}`);
  if (!(typeof m.id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(m.id))) problems.push("id must be kebab-case");
  if (!isNonEmptyString(m.name)) problems.push("name must be a non-empty string");
  for (const field of /** @type {const} */ (["id", "name"])) {
    const text = m[field];
    if (typeof text === "string") {
      for (const word of themeKitBlockedNames(text)) problems.push(`${field} uses "${word}": the generic-names rule allows the occasion or genre, never a brand, title, franchise, character, team, league or real landmark`);
    }
  }
  if (!isNonEmptyString(m.themeVersion)) problems.push("themeVersion must be a non-empty string");
  if (!isSemver(m.minClient)) problems.push("minClient must be an x.y.z version");

  if (checkKeys(problems, "occasion", m.occasion, ["kind", "from", "to"])) {
    const o = m.occasion;
    if (!themeKitOccasionKinds.includes(/** @type {ThemeKitOccasionKind} */ (o.kind))) problems.push(`occasion.kind must be one of ${themeKitOccasionKinds.join(", ")}`);
    if (!isIsoDate(o.from)) problems.push("occasion.from must be an ISO date (YYYY-MM-DD)");
    if (!isIsoDate(o.to)) problems.push("occasion.to must be an ISO date (YYYY-MM-DD)");
    if (isIsoDate(o.from) && isIsoDate(o.to) && String(o.from) > String(o.to)) problems.push("occasion.from must not be after occasion.to");
  }

  if (checkKeys(problems, "viewpoint", m.viewpoint, ["panoramaEyeHeight", "scale"])) {
    if (!isPositive(m.viewpoint.panoramaEyeHeight)) problems.push("viewpoint.panoramaEyeHeight must be a positive number of metres");
    if (!isNonEmptyString(m.viewpoint.scale)) problems.push("viewpoint.scale must be a non-empty note");
  }

  if (checkKeys(problems, "environment", m.environment, ["panorama", "sun"])) {
    const env = m.environment;
    if (!Array.isArray(env.panorama) || env.panorama.length === 0) {
      problems.push("environment.panorama must list at least one tier");
    } else {
      env.panorama.forEach((p, i) => {
        const path = `environment.panorama[${i}]`;
        if (!checkKeys(problems, path, p, ["tier", "url", "width", "height", "bytes"])) return;
        if (!themeKitPanoramaTiers.includes(/** @type {ThemeKitPanoramaTier} */ (p.tier))) problems.push(`${path}.tier must be one of ${themeKitPanoramaTiers.join(", ")}`);
        if (!isNonEmptyString(p.url)) problems.push(`${path}.url must be a non-empty string`);
        if (!isPositiveInteger(p.width) || !isPositiveInteger(p.height)) problems.push(`${path}.width and height must be positive integers`);
        if (!isPositiveInteger(p.bytes)) problems.push(`${path}.bytes must be a positive integer`);
        const max = themeKitQuest2Budget.panorama;
        if (p.tier === "quest" && isFiniteNumber(p.width) && isFiniteNumber(p.height) && (p.width > max.width || p.height > max.height)) {
          problems.push(`${path} is ${p.width}x${p.height}: the quest tier must be at most ${max.width}x${max.height}`);
        }
      });
      if (!env.panorama.some((p) => isRecord(p) && p.tier === "quest")) problems.push("environment.panorama must include a quest tier");
    }
    if (checkKeys(problems, "environment.sun", env.sun, ["bearing", "elevation"])) {
      const sun = env.sun;
      if (!(isFiniteNumber(sun.bearing) && sun.bearing >= 0 && sun.bearing < 360)) problems.push("environment.sun.bearing must be degrees clockwise from north, 0 to under 360");
      if (!(isFiniteNumber(sun.elevation) && sun.elevation >= -90 && sun.elevation <= 90)) problems.push("environment.sun.elevation must be degrees from -90 to 90");
    }
  }

  if (!Array.isArray(m.elements) || m.elements.length === 0) {
    problems.push("elements must list every scene element");
  } else {
    const ids = new Set();
    m.elements.forEach((e, i) => {
      const path = `elements[${i}]`;
      if (!isRecord(e)) { problems.push(`${path} must be an object`); return; }
      checkKeys(problems, path, e, "kind" in e ? ["id", "placement", "moves", "anchor", "reason", "kind"] : ["id", "placement", "moves", "anchor", "reason"]);
      if (!isNonEmptyString(e.id)) problems.push(`${path}.id must be a non-empty string`);
      else if (ids.has(e.id)) problems.push(`${path}.id "${e.id}" is not unique`);
      ids.add(e.id);
      if (!themeKitPlacements.includes(/** @type {ThemeKitPlacement} */ (e.placement))) problems.push(`${path}.placement must be one of ${themeKitPlacements.join(", ")}`);
      if (typeof e.moves !== "boolean") problems.push(`${path}.moves must be a boolean`);
      if (!isNonEmptyString(e.anchor)) problems.push(`${path}.anchor must name a surface or bearing/height`);
      if (!isNonEmptyString(e.reason)) problems.push(`${path}.reason must explain the placement`);
      if ("kind" in e) {
        if (typeof e.kind === "string" && themeKitForbiddenKinds.includes(e.kind.toLowerCase())) problems.push(`${path} "${String(e.id)}" is a ${e.kind}: no humans or animals in any theme, painted or modelled`);
        else if (!themeKitElementKinds.includes(/** @type {ThemeKitElementKind} */ (e.kind))) problems.push(`${path}.kind must be one of ${themeKitElementKinds.join(", ")}`);
      }
      if (e.moves === true && e.placement === "skybox") problems.push(`${path} "${String(e.id)}" moves but is placed in the skybox: if it moves, it is not in the skybox (use geometry or impostor)`);
    });
  }

  if (checkKeys(problems, "floor", m.floor, ["elementId", "shape", "radius", "topHeight", "rotates", "trackJoin"])) {
    const f = m.floor;
    const L = themeKitFloorLimits;
    /** @param {unknown} n @param {{min: number, max: number}} r */
    const within = (n, r) => isFiniteNumber(n) && n >= r.min && n <= r.max;
    if (!isNonEmptyString(f.elementId)) {
      problems.push("floor.elementId must name an element");
    } else {
      const element = Array.isArray(m.elements) ? m.elements.find((e) => isRecord(e) && e.id === f.elementId) : undefined;
      if (!isRecord(element)) problems.push(`floor.elementId "${String(f.elementId)}" is not an element id`);
      else {
        if (element.placement !== "geometry") problems.push(`floor.elementId "${String(f.elementId)}" must be placed as geometry (the athlete stands on it)`);
        if (!themeKitFloorKinds.includes(/** @type {ThemeKitElementKind} */ (element.kind))) problems.push(`floor.elementId "${String(f.elementId)}" must be an element of kind ${themeKitFloorKinds.join(" or ")}`);
      }
    }
    if (!themeKitFloorShapes.includes(/** @type {ThemeKitFloorShape} */ (f.shape))) problems.push(`floor.shape must be one of ${themeKitFloorShapes.join(", ")}`);
    if (!within(f.radius, L.radius)) problems.push(`floor.radius must be ${L.radius.min} to ${L.radius.max} metres`);
    if (!within(f.topHeight, L.topHeight)) problems.push(`floor.topHeight must be ${L.topHeight.min} to ${L.topHeight.max} metres from y = 0`);
    if (f.rotates !== false) problems.push("floor.rotates must be false: the floor never rotates");
    if (checkKeys(problems, "floor.trackJoin", f.trackJoin, ["bearing", "width"])) {
      if (f.trackJoin.bearing !== L.trackJoinBearing) problems.push("floor.trackJoin.bearing must be 0: the playfield track meets the floor at north");
      if (!within(f.trackJoin.width, L.trackJoinWidth)) problems.push(`floor.trackJoin.width must be ${L.trackJoinWidth.min} to ${L.trackJoinWidth.max} metres`);
    }
  }

  if (checkKeys(problems, "palette", m.palette, themeKitPaletteNames)) {
    for (const name of themeKitPaletteNames) {
      if (name in m.palette && !isHexColor(m.palette[name])) problems.push(`palette.${name} must be #RRGGBB`);
    }
  }

  if (checkKeys(problems, "typography", m.typography, ["family", "weights", "url", "licence"])) {
    const t = m.typography;
    if (!isNonEmptyString(t.family)) problems.push("typography.family must be a non-empty string");
    if (!Array.isArray(t.weights) || t.weights.length === 0 || !t.weights.every((w) => Number.isInteger(w) && w >= 100 && w <= 900)) problems.push("typography.weights must list font weights from 100 to 900");
    if (!isNonEmptyString(t.url)) problems.push("typography.url must be a non-empty string");
    if (!isNonEmptyString(t.licence)) problems.push("typography.licence must name the font licence");
  }

  if (!themeKitMenuStyles.includes(/** @type {ThemeKitMenuStyle} */ (m.menuStyle))) problems.push(`menuStyle must be one of ${themeKitMenuStyles.join(", ")}`);

  if (checkKeys(problems, "worldUi", m.worldUi, ["menuDistance", "eyeHeight", "textBacking", "minContrast"])) {
    const w = m.worldUi;
    const d = w.menuDistance;
    if (!(Array.isArray(d) && d.length === 2 && d.every(isFiniteNumber) && d[0] >= 1.5 && d[1] <= 2 && d[0] <= d[1])) problems.push("worldUi.menuDistance must be [min, max] metres within 1.5 to 2");
    if (w.eyeHeight !== 1.6) problems.push("worldUi.eyeHeight must be 1.6 (metres, the athlete's eye)");
    if (w.textBacking !== "panel" && w.textBacking !== "mat") problems.push('worldUi.textBacking must be "panel" or "mat"');
    if (checkKeys(problems, "worldUi.minContrast", w.minContrast, ["normal", "large"])) {
      if (!(isFiniteNumber(w.minContrast.normal) && w.minContrast.normal >= 4.5)) problems.push("worldUi.minContrast.normal must be at least 4.5");
      if (!(isFiniteNumber(w.minContrast.large) && w.minContrast.large >= 3)) problems.push("worldUi.minContrast.large must be at least 3");
    }
  }

  if (checkKeys(problems, "hud", m.hud, themeKitHudParts)) {
    const hud = m.hud;
    if ("timeline" in hud) checkKeys(problems, "hud.timeline", hud.timeline, ["track", "fill", "head"]);
    if ("level" in hud) checkKeys(problems, "hud.level", hud.level, ["step", "indicator"]);
    for (const [slot, states] of Object.entries(themeKitHudStates)) {
      const [part, sub] = slot.split(".");
      if (!(part in hud)) continue;
      const parent = hud[part];
      if (sub === undefined) hudSlotProblems(problems, `hud.${slot}`, parent, states);
      else if (isRecord(parent) && sub in parent) hudSlotProblems(problems, `hud.${slot}`, parent[sub], states);
    }
    if ("icons" in hud && checkKeys(problems, "hud.icons", hud.icons, themeKitHudIcons)) {
      for (const icon of themeKitHudIcons) {
        if (icon in hud.icons && !isNonEmptyString(hud.icons[icon])) problems.push(`hud.icons.${icon} must be an image URL or "builtin"`);
      }
    }
  }

  if (isRecord(m.gameplay)) {
    const g = m.gameplay;
    for (const key of Object.keys(g)) {
      if (!themeKitGameplayKeys.includes(/** @type {typeof themeKitGameplayKeys[number]} */ (key))) problems.push(`gameplay.${key} is not allowed: gameplay shapes (notes, arrows, equipment) are fixed across themes; a theme sets only gameplay.noteColors and gameplay.playfieldColor`);
    }
    for (const key of themeKitGameplayKeys) if (!(key in g)) problems.push(`missing key gameplay.${key}`);
    if ("noteColors" in g && checkKeys(problems, "gameplay.noteColors", g.noteColors, ["left", "right"])) {
      for (const hand of ["left", "right"]) {
        if (hand in g.noteColors && !isHexColor(g.noteColors[hand])) problems.push(`gameplay.noteColors.${hand} must be #RRGGBB`);
      }
    }
    if ("playfieldColor" in g && !isHexColor(g.playfieldColor)) problems.push("gameplay.playfieldColor must be #RRGGBB");
  } else {
    problems.push("gameplay must be an object");
  }

  if (!Array.isArray(m.verbs)) {
    problems.push("verbs must be a list (empty when the theme has no verbs)");
  } else {
    const names = new Set();
    m.verbs.forEach((v, i) => {
      const path = `verbs[${i}]`;
      if (!checkKeys(problems, path, v, ["name", "version", "fallback"])) return;
      const registered = typeof v.name === "string" && Object.hasOwn(themeKitVerbs, v.name)
        ? themeKitVerbs[/** @type {ThemeKitVerbName} */ (v.name)]
        : undefined;
      if (registered === undefined) problems.push(`${path}.name "${String(v.name)}" is not in the verb registry (${Object.keys(themeKitVerbs).join(", ")})`);
      else if (names.has(v.name)) problems.push(`${path}.name "${String(v.name)}" is listed twice`);
      names.add(v.name);
      if (!isPositiveInteger(v.version)) problems.push(`${path}.version must be a positive integer`);
      else if (registered !== undefined && v.version > registered) problems.push(`${path}.version ${v.version} is newer than the registry's ${String(v.name)} v${registered}`);
      if (!themeKitVerbFallbacks.includes(/** @type {ThemeKitVerbFallback} */ (v.fallback))) problems.push(`${path}.fallback must be one of ${themeKitVerbFallbacks.join(", ")}`);
    });
  }

  /** @type {number | null} */
  let coreSum = 0;
  /** @type {number | null} */
  let totalSum = 0;
  if (!Array.isArray(m.assets) || m.assets.length === 0) {
    problems.push("assets must list every file");
    coreSum = null; totalSum = null;
  } else {
    m.assets.forEach((a, i) => {
      const path = `assets[${i}]`;
      if (!checkKeys(problems, path, a, ["url", "bytes", "sha256", "tier"])) { coreSum = null; totalSum = null; return; }
      if (!isNonEmptyString(a.url)) problems.push(`${path}.url must be a non-empty string`);
      if (!(typeof a.sha256 === "string" && /^[0-9a-fA-F]{64}$/u.test(a.sha256))) problems.push(`${path}.sha256 must be 64 hex characters`);
      if (!themeKitAssetTiers.includes(/** @type {ThemeKitAssetTier} */ (a.tier))) problems.push(`${path}.tier must be one of ${themeKitAssetTiers.join(", ")}`);
      if (!isPositiveInteger(a.bytes)) { problems.push(`${path}.bytes must be a positive integer`); coreSum = null; totalSum = null; return; }
      if (totalSum !== null) totalSum += Number(a.bytes);
      if (coreSum !== null && a.tier === "core") coreSum += Number(a.bytes);
    });
  }

  if (checkKeys(problems, "budget", m.budget, ["measured"]) && checkKeys(problems, "budget.measured", m.budget.measured, measuredKeys)) {
    const b = m.budget.measured;
    const q = themeKitQuest2Budget;
    /** @type {readonly [string, number][]} */
    const limits = [["coreBytes", q.coreBytes], ["totalBytes", q.totalBytes], ["gpuTextureBytes", q.gpuTextureBytes], ["triangles", q.triangles], ["drawCalls", q.drawCalls], ["frameMsQuest2", q.frameMs]];
    for (const [key, limit] of limits) {
      const n = b[key];
      const valid = key === "frameMsQuest2" ? isPositive(n) : isNonNegativeInteger(n);
      if (!valid) problems.push(`budget.measured.${key} must be ${key === "frameMsQuest2" ? "a positive number" : "a non-negative integer"}`);
      else if (Number(n) > limit) problems.push(`budget.measured.${key} ${String(n)} is over the Quest 2 budget of ${limit}`);
    }
    if (coreSum !== null && isNonNegativeInteger(b.coreBytes) && b.coreBytes !== coreSum) problems.push(`budget.measured.coreBytes ${String(b.coreBytes)} does not match the core assets' ${coreSum} bytes`);
    if (totalSum !== null && isNonNegativeInteger(b.totalBytes) && b.totalBytes !== totalSum) problems.push(`budget.measured.totalBytes ${String(b.totalBytes)} does not match the assets' ${totalSum} bytes`);
    if (!Array.isArray(b.heroAssets)) {
      problems.push("budget.measured.heroAssets must be a list");
    } else {
      b.heroAssets.forEach((h, i) => {
        const path = `budget.measured.heroAssets[${i}]`;
        if (!checkKeys(problems, path, h, ["id", "triangles", "textureSize"])) return;
        if (!isNonEmptyString(h.id)) problems.push(`${path}.id must be a non-empty string`);
        if (!isNonNegativeInteger(h.triangles)) problems.push(`${path}.triangles must be a non-negative integer`);
        else if (Number(h.triangles) > q.heroAsset.triangles) problems.push(`${path} "${String(h.id)}" has ${String(h.triangles)} triangles: over the hero asset budget of ${q.heroAsset.triangles}`);
        if (!isNonNegativeInteger(h.textureSize)) problems.push(`${path}.textureSize must be a non-negative integer`);
        else if (Number(h.textureSize) > q.heroAsset.textureSize) problems.push(`${path} "${String(h.id)}" has a ${String(h.textureSize)} texture: over the hero asset budget of ${q.heroAsset.textureSize}`);
      });
    }
  }

  if (checkKeys(problems, "preview", m.preview, ["url", "width", "height", "bytes", "sha256"])) {
    const p = m.preview;
    const L = themeKitPreviewLimits;
    if (!isNonEmptyString(p.url)) problems.push("preview.url must be a non-empty string");
    if (!isPositiveInteger(p.width) || !isPositiveInteger(p.height)) {
      problems.push("preview.width and height must be positive integers");
    } else {
      const w = Number(p.width);
      const h = Number(p.height);
      if (w > L.maxWidth) problems.push(`preview.width ${w} is over the ${L.maxWidth} px limit`);
      if (!L.aspectRatios.some(([rw, rh]) => w * rh === h * rw)) problems.push(`preview is ${w}x${h}: the aspect ratio must be ${L.aspectRatios.map(([rw, rh]) => `${rw}:${rh}`).join(" or ")}`);
    }
    if (!isPositiveInteger(p.bytes)) problems.push("preview.bytes must be a positive integer");
    else if (Number(p.bytes) > L.maxBytes) problems.push(`preview.bytes ${String(p.bytes)} is over the ${L.maxBytes} byte (300 KB) limit`);
    if (!(typeof p.sha256 === "string" && /^[0-9a-fA-F]{64}$/u.test(p.sha256))) problems.push("preview.sha256 must be 64 hex characters");
    if (isNonEmptyString(p.url) && Array.isArray(m.assets)) {
      const asset = m.assets.find((a) => isRecord(a) && a.url === p.url);
      if (!isRecord(asset)) problems.push(`preview.url "${p.url}" must be listed in assets (tier core)`);
      else {
        if (asset.tier !== "core") problems.push(`preview asset "${p.url}" must be tier core`);
        if (asset.bytes !== p.bytes) problems.push(`preview.bytes does not match its assets entry`);
        if (typeof asset.sha256 !== "string" || typeof p.sha256 !== "string" || asset.sha256.toLowerCase() !== p.sha256.toLowerCase()) problems.push(`preview.sha256 does not match its assets entry`);
      }
    }
  }

  if (checkKeys(problems, "provenance", m.provenance, ["models", "checklist", "reviewer"])) {
    const p = m.provenance;
    if (!Array.isArray(p.models)) {
      problems.push("provenance.models must be a list");
    } else {
      p.models.forEach((model, i) => {
        const path = `provenance.models[${i}]`;
        if (!checkKeys(problems, path, model, ["name", "licence"])) return;
        if (!isNonEmptyString(model.name)) problems.push(`${path}.name must be a non-empty string`);
        if (!isNonEmptyString(model.licence)) problems.push(`${path}.licence must be a non-empty string`);
      });
    }
    if (!["pass", "fail", "pending"].includes(/** @type {string} */ (p.checklist))) problems.push('provenance.checklist must be "pass", "fail" or "pending"');
    if (typeof p.reviewer !== "string") problems.push("provenance.reviewer must be a string");
    else if (p.checklist !== "pending" && p.reviewer.length === 0) problems.push("provenance.reviewer must name the reviewer once the checklist has a verdict");
  }

  return problems;
}

/**
 * @param {unknown} value
 * @returns {value is ThemeKit}
 */
export function isThemeKit(value) {
  return themeKitProblems(value).length === 0;
}

/**
 * Throws a TypeError listing every problem when `value` is not a valid theme kit manifest.
 * @param {unknown} value
 * @returns {ThemeKit}
 */
export function assertThemeKit(value) {
  const problems = themeKitProblems(value);
  if (problems.length > 0) throw new TypeError(`invalid theme kit: ${problems.join("; ")}`);
  return /** @type {ThemeKit} */ (value);
}

/**
 * Capability check: can this client run the theme, and which verbs are on?
 *
 * The client refuses a theme only when it does not know the kit version or is older than
 * `minClient` (it then shows its default theme and logs `reason`). Each verb the client supports
 * at the manifest's version or newer is `on`; every other verb uses its fallback. A theme is
 * never refused because of a verb. (The device budget check is the client's, not this function's.)
 *
 * @param {Pick<ThemeKit, "version" | "minClient" | "verbs">} manifest A valid manifest.
 * @param {ThemeKitClient} client
 * @returns {ThemeKitSupport}
 */
export function themeKitSupport(manifest, client) {
  /** @type {Record<string, "on" | ThemeKitVerbFallback>} */
  const verbs = {};
  for (const verb of manifest.verbs) {
    const supported = Object.hasOwn(client.verbs, verb.name) ? client.verbs[verb.name] : undefined;
    verbs[verb.name] = isFiniteNumber(supported) && supported >= verb.version ? "on" : verb.fallback;
  }
  /** @type {string | null} */
  let reason = null;
  if (!client.kitVersions.includes(manifest.version)) {
    reason = `theme kit version ${manifest.version} is unknown to this client (knows ${client.kitVersions.join(", ") || "none"})`;
  } else if (!isSemver(client.clientVersion) || !isSemver(manifest.minClient)) {
    reason = `cannot compare client version ${client.clientVersion} with minClient ${manifest.minClient}`;
  } else if (compareThemeKitVersions(client.clientVersion, manifest.minClient) < 0) {
    reason = `client ${client.clientVersion} is older than the theme's minClient ${manifest.minClient}`;
  }
  return Object.freeze({ run: reason === null, reason, verbs: Object.freeze(verbs) });
}

/* ------------------------------------------------------------------------------------------ */
/* Theme catalog, playlist theme link and theme resolution (plan slice 6).                    */
/* ------------------------------------------------------------------------------------------ */

/** Schema ID of the theme catalog the settings picker reads. */
export const themeCatalogSchema = "aerobeat/theme_catalog";
/** Current theme catalog version. */
export const themeCatalogVersion = 1;

/**
 * Name of the optional playlist field that names a theme by catalog id. The playlist record is
 * owned by the playlist service (`aerobeat-bsgen-service`, `src/domain/playlists.js`), not by
 * these contracts; that service adds the field and returns it to athletes. It is separate from
 * the service's existing free-text `theme` label.
 */
export const playlistThemeFieldName = "themeId";

/**
 * Athlete tiers (from `GET /v1/me` `tier`) that may pick their own theme in settings. The
 * service's tiers are `free`, `paid` and `admin`; `admin` gets every paid feature.
 * @type {readonly string[]}
 */
export const themePickerTiers = Object.freeze(["paid", "admin"]);

/**
 * One theme the picker can offer. Enough to list and preview it without downloading the theme;
 * `manifestUrl` points at its `aerobeat/theme_kit` manifest (`theme.json`).
 * @typedef {Object} ThemeCatalogEntry
 * @property {string} id Stable kebab-case theme id (the manifest's `id`).
 * @property {string} name Display name (generic-names rule).
 * @property {string} manifestUrl URL of the theme's `theme.json`.
 * @property {string} themeVersion Theme release (the manifest's `themeVersion`).
 * @property {{kind: ThemeKitOccasionKind, from: string, to: string}} occasion Featured dates (ISO `YYYY-MM-DD`).
 * @property {ThemeKitMenuStyle} menuStyle
 * @property {string} previewUrl Preview image URL for the picker grid (the manifest's `preview` image).
 */

/**
 * @typedef {Object} ThemeCatalog
 * @property {"aerobeat/theme_catalog"} schema
 * @property {1} version
 * @property {readonly ThemeCatalogEntry[]} themes Unique ids, in the order the picker shows them.
 */

/**
 * Where the theme is shown: the home screen, a menu, or while playing a playlist.
 * @typedef {"home" | "menu" | "playlist"} ThemeContext
 */
/** @type {readonly ThemeContext[]} */
export const themeContexts = Object.freeze(["home", "menu", "playlist"]);

/**
 * Default of the per-playlist "Play in this playlist's theme" toggle (paid athletes only;
 * remembered per athlete). Unset means on.
 */
export const playlistThemeToggleDefault = true;

/**
 * @typedef {Object} ResolvedTheme
 * @property {string} themeId The theme to show.
 * @property {"athlete" | "playlist" | "default"} source Which rule chose it.
 * @property {string} reason Plain-language why (for logs and tests).
 */

const catalogKeys = Object.freeze(["schema", "version", "themes"]);
const catalogEntryKeys = Object.freeze(["id", "name", "manifestUrl", "themeVersion", "occasion", "menuStyle", "previewUrl"]);

/**
 * Lists every problem with a theme catalog. An empty list means it satisfies the contract.
 * @param {unknown} value
 * @returns {string[]}
 */
export function themeCatalogProblems(value) {
  if (!isRecord(value)) return ["catalog must be an object"];
  /** @type {string[]} */
  const problems = [];
  for (const key of Object.keys(value)) if (!catalogKeys.includes(key)) problems.push(`unknown key ${key}`);
  for (const key of catalogKeys) if (!(key in value)) problems.push(`missing key ${key}`);
  if (value.schema !== themeCatalogSchema) problems.push(`schema must be "${themeCatalogSchema}"`);
  if (value.version !== themeCatalogVersion) problems.push(`version must be ${themeCatalogVersion}`);
  if (!Array.isArray(value.themes)) {
    if ("themes" in value) problems.push("themes must be an array");
    return problems;
  }
  /** @type {Set<string>} */
  const seen = new Set();
  value.themes.forEach((/** @type {unknown} */ entry, /** @type {number} */ i) => {
    const path = `themes[${i}]`;
    if (!isRecord(entry)) { problems.push(`${path} must be an object`); return; }
    checkKeys(problems, path, entry, catalogEntryKeys);
    if (!(typeof entry.id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(entry.id))) problems.push(`${path}.id must be kebab-case`);
    else if (seen.has(entry.id)) problems.push(`${path}.id "${entry.id}" is listed twice`);
    else seen.add(entry.id);
    if (!isNonEmptyString(entry.name)) problems.push(`${path}.name must be a non-empty string`);
    for (const field of /** @type {const} */ (["id", "name"])) {
      const text = entry[field];
      if (typeof text === "string") for (const word of themeKitBlockedNames(text)) problems.push(`${path}.${field} uses "${word}" (generic-names rule)`);
    }
    if (!isNonEmptyString(entry.manifestUrl)) problems.push(`${path}.manifestUrl must be a non-empty URL`);
    if (!isNonEmptyString(entry.themeVersion)) problems.push(`${path}.themeVersion must be a non-empty string`);
    if (checkKeys(problems, `${path}.occasion`, entry.occasion, ["kind", "from", "to"])) {
      const o = entry.occasion;
      if (!themeKitOccasionKinds.includes(/** @type {ThemeKitOccasionKind} */ (o.kind))) problems.push(`${path}.occasion.kind must be one of ${themeKitOccasionKinds.join(", ")}`);
      if (!isIsoDate(o.from)) problems.push(`${path}.occasion.from must be an ISO date (YYYY-MM-DD)`);
      if (!isIsoDate(o.to)) problems.push(`${path}.occasion.to must be an ISO date (YYYY-MM-DD)`);
      if (isIsoDate(o.from) && isIsoDate(o.to) && String(o.from) > String(o.to)) problems.push(`${path}.occasion.from must not be after occasion.to`);
    }
    if (!themeKitMenuStyles.includes(/** @type {ThemeKitMenuStyle} */ (entry.menuStyle))) problems.push(`${path}.menuStyle must be one of ${themeKitMenuStyles.join(", ")}`);
    if ("previewUrl" in entry && !isNonEmptyString(entry.previewUrl)) problems.push(`${path}.previewUrl must be a non-empty URL`);
  });
  return problems;
}

/**
 * @param {unknown} value
 * @returns {value is ThemeCatalog}
 */
export function isThemeCatalog(value) {
  return themeCatalogProblems(value).length === 0;
}

/**
 * Whether an athlete with this `GET /v1/me` tier may pick their own theme in settings.
 * Guests (no tier) and `free` athletes cannot; unknown tiers cannot.
 * @param {unknown} tier
 * @returns {boolean}
 */
export function isThemePickerTier(tier) {
  return typeof tier === "string" && themePickerTiers.includes(tier);
}

/**
 * Picks the theme to show. Pure; the caller supplies every input.
 *
 * - Personal theme (`athleteThemeId`): set in settings, picker tiers only (`paid`, `admin`).
 *   Used on home and in menus.
 * - Playlist toggle (`playInPlaylistTheme`, "Play in this playlist's theme"): picker tiers only,
 *   remembered per athlete, unset means on (`playlistThemeToggleDefault`). On: playing the
 *   playlist uses its theme. Off: playing it uses the personal theme.
 * - Free athletes and guests: home and menus use the default theme; playing a playlist uses the
 *   playlist's theme. Their saved personal theme and toggle are ignored here but kept by the
 *   caller, so they come back if the athlete upgrades.
 * - A theme id that is not in the catalog (removed theme, typo, catalog not loaded) is skipped.
 *   With no usable playlist theme, a paid athlete gets the personal theme and a free athlete the
 *   default. With no usable personal theme, a paid athlete gets the default.
 * - `defaultThemeId` is the client's built-in theme; it need not be in the catalog.
 *
 * @param {{context: ThemeContext, playlistThemeId?: string | null, athleteTier?: string | null, athleteThemeId?: string | null, playInPlaylistTheme?: boolean, catalog: ThemeCatalog | null | undefined, defaultThemeId: string}} input
 * @returns {ResolvedTheme}
 */
export function resolveTheme({ context, playlistThemeId, athleteTier, athleteThemeId, playInPlaylistTheme, catalog, defaultThemeId }) {
  if (!themeContexts.includes(context)) throw new TypeError(`context must be one of ${themeContexts.join(", ")}`);
  const ids = new Set(isRecord(catalog) && Array.isArray(catalog.themes) ? catalog.themes.map((t) => t.id) : []);
  const has = (/** @type {unknown} */ id) => typeof id === "string" && ids.has(id);
  const paid = isThemePickerTier(athleteTier);
  const tier = typeof athleteTier === "string" && athleteTier.length > 0 ? athleteTier : "guest";
  const toggleOn = typeof playInPlaylistTheme === "boolean" ? playInPlaylistTheme : playlistThemeToggleDefault;
  /** @type {string[]} */
  const notes = [];
  /**
   * @param {string} themeId
   * @param {ResolvedTheme["source"]} source
   * @param {string} why
   * @returns {ResolvedTheme}
   */
  const done = (themeId, source, why) => Object.freeze({ themeId, source, reason: [`${context}: ${why}`, ...notes].join("; ") });
  /** The personal theme for a paid athlete, otherwise the default. */
  const personalOrDefault = () => {
    if (paid && isNonEmptyString(athleteThemeId)) {
      if (has(athleteThemeId)) return done(athleteThemeId, "athlete", `personal theme "${athleteThemeId}" (${tier})`);
      notes.push(`personal theme "${athleteThemeId}" is not in the catalog`);
    }
    return done(defaultThemeId, "default", "default theme");
  };

  if (!paid) {
    if (isNonEmptyString(athleteThemeId)) notes.push(`personal theme "${athleteThemeId}" ignored: tier ${tier} cannot pick themes`);
    if (context === "playlist" && playInPlaylistTheme === false) notes.push(`playlist theme toggle ignored: tier ${tier}`);
  }
  if (context !== "playlist") return personalOrDefault();
  if (paid && !toggleOn) {
    notes.push("\"play in this playlist's theme\" is off");
    return personalOrDefault();
  }
  if (isNonEmptyString(playlistThemeId)) {
    if (has(playlistThemeId)) return done(playlistThemeId, "playlist", `playlist theme "${playlistThemeId}"`);
    notes.push(`playlist theme "${playlistThemeId}" is not in the catalog`);
  } else {
    notes.push("playlist has no theme");
  }
  return personalOrDefault();
}
