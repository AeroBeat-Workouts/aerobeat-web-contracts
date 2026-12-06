// @ts-check

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  assertThemeKit,
  compareThemeKitVersions,
  isThemeKit,
  themeKitElementKinds,
  themeKitFloorKinds,
  themeKitFloorLimits,
  themeKitFloorShapes,
  themeKitForbiddenKinds,
  themeKitGameplayKeys,
  themeKitHudIcons,
  themeKitHudLevelSteps,
  themeKitHudParts,
  themeKitHudStates,
  themeKitMenuStyles,
  themeKitNameBlocklist,
  themeKitOccasionKinds,
  themeKitPaletteNames,
  themeKitPlacements,
  themeKitPreviewLimits,
  themeKitProblems,
  themeKitQuest2Budget,
  themeKitSchema,
  themeKitSupport,
  themeKitVerbDescriptions,
  themeKitVerbFallbacks,
  themeKitVerbs,
  themeKitVersion
} from "../src/index.js";
import * as subpath from "../src/theme-kit-contracts.js";

/**
 * Fixtures are parsed JSON, deliberately untyped: tests mutate them into invalid shapes.
 * @param {string} name
 */
const fixture = (name) => JSON.parse(readFileSync(new URL(`../test/fixtures/theme-kit/${name}.json`, import.meta.url), "utf8"));
const makeKit = () => fixture("frutiger-aero");
const MiB = 1024 * 1024;

// Constants
assert.equal(themeKitSchema, "aerobeat/theme_kit");
assert.equal(themeKitVersion, 1);
assert.deepEqual({ ...themeKitVerbs }, { pop: 1, draw: 1, launch: 1, spin: 1 });
assert.match(themeKitVerbDescriptions.spin, /spin it with a flick \(inertia\)/u);
assert.deepEqual(Object.keys(themeKitVerbDescriptions), Object.keys(themeKitVerbs), "every registered verb is described");
assert.deepEqual([...themeKitVerbFallbacks], ["off", "ambient"]);
assert.deepEqual([...themeKitPlacements], ["skybox", "geometry", "impostor"]);
assert.deepEqual([...themeKitHudParts], ["panel", "header", "row", "rowActive", "timeline", "level", "iconButton", "icons"]);
assert.deepEqual(JSON.parse(JSON.stringify(themeKitHudStates)), {
  panel: ["idle", "stepUp", "dimmed"],
  header: ["idle", "paused", "scoreChanged"],
  row: ["upcoming", "played"],
  rowActive: ["playing", "paused"],
  "timeline.track": ["playing", "paused"],
  "timeline.fill": ["playing", "paused"],
  "timeline.head": ["playing", "paused"],
  "level.step": ["off", "on"],
  "level.indicator": ["idle", "stepUp", "stepDown"],
  iconButton: ["idle", "hover", "hold", "selected", "accent", "disabled"]
});
assert.deepEqual([...themeKitHudIcons], ["pause", "resume", "calibrate", "volume", "volumeMuted", "fullscreen", "exitVr", "recenter"]);
assert.equal(themeKitHudLevelSteps, 5);
assert.deepEqual([...themeKitForbiddenKinds], ["person", "human", "animal", "creature"]);
assert.ok(!themeKitElementKinds.some((k) => themeKitForbiddenKinds.includes(k)), "no allowed kind is forbidden");
assert.deepEqual([...themeKitMenuStyles], ["bubbles", "panels"]);
assert.deepEqual([...themeKitOccasionKinds], ["holiday", "release", "sport", "season", "evergreen"]);
assert.equal(themeKitQuest2Budget.coreBytes, 8 * MiB);
assert.equal(themeKitQuest2Budget.totalBytes, 25 * MiB);
assert.deepEqual({ ...themeKitQuest2Budget.panorama }, { width: 8192, height: 4096 });
assert.equal(themeKitQuest2Budget.gpuTextureBytes, 96 * MiB);
assert.equal(themeKitQuest2Budget.triangles, 100_000);
assert.equal(themeKitQuest2Budget.drawCalls, 80);
assert.deepEqual({ ...themeKitQuest2Budget.heroAsset }, { triangles: 20_000, textureSize: 2048, gpuBytes: 8 * MiB });
assert.equal(themeKitQuest2Budget.frameMs, 13.9);
assert.equal(themeKitQuest2Budget.themeMs, 3);
assert.deepEqual([...themeKitGameplayKeys], ["noteColors", "playfieldColor"]);
assert.ok(!themeKitPaletteNames.some((n) => n === "leftHand" || n === "rightHand"), "note colours live only in gameplay.noteColors");
assert.deepEqual([...themeKitFloorShapes], ["disc", "bubble", "platform", "custom"]);
assert.deepEqual([...themeKitFloorKinds], ["structure", "terrain"]);
assert.deepEqual(JSON.parse(JSON.stringify(themeKitPreviewLimits)), { maxWidth: 1280, maxBytes: 307200, aspectRatios: [[16, 9], [4, 3]] });
assert.deepEqual(JSON.parse(JSON.stringify(themeKitFloorLimits)), { radius: { min: 0.9, max: 3 }, topHeight: { min: -0.1, max: 0.1 }, trackJoinWidth: { min: 0.5, max: 3 }, trackJoinBearing: 0 });
for (const frozen of [themeKitHudParts, themeKitHudStates, themeKitHudStates.iconButton, themeKitHudIcons, themeKitForbiddenKinds, themeKitElementKinds, themeKitVerbs, themeKitVerbDescriptions, themeKitVerbFallbacks, themeKitPlacements, themeKitMenuStyles, themeKitOccasionKinds, themeKitQuest2Budget, themeKitQuest2Budget.panorama, themeKitQuest2Budget.heroAsset, themeKitNameBlocklist, themeKitGameplayKeys, themeKitPaletteNames, themeKitFloorShapes, themeKitFloorKinds, themeKitFloorLimits, themeKitFloorLimits.radius, themeKitPreviewLimits, themeKitPreviewLimits.aspectRatios]) {
  assert.equal(Object.isFrozen(frozen), true);
}
assert.equal(subpath.isThemeKit, isThemeKit, "the subpath export and the root export are the same module");
assert.ok(compareThemeKitVersions("0.10.0", "0.9.9") > 0, "versions compare numerically, not as text");
assert.equal(compareThemeKitVersions("1.2.3", "1.2.3"), 0);
assert.ok(compareThemeKitVersions("1.2.3", "1.3.0") < 0);

// Both existing themes validate
for (const name of ["frutiger-aero", "frutiger-aqua"]) {
  const kit = fixture(name);
  assert.deepEqual(themeKitProblems(kit), [], name);
  assert.equal(isThemeKit(kit), true);
  assert.equal(assertThemeKit(kit), kit);
}
assert.equal(fixture("frutiger-aero").menuStyle, "panels");
assert.equal(fixture("frutiger-aqua").menuStyle, "bubbles");
assert.equal(fixture("frutiger-aero").floor.shape, "platform", "frutiger-aero stands on a white platform in the monorail deck style");
assert.equal(fixture("frutiger-aqua").floor.shape, "disc", "frutiger-aqua stands on a clear-glass disc");

/**
 * @param {(kit: ReturnType<typeof makeKit>) => void} mutate
 * @param {string} expected substring of one problem
 */
function rejects(mutate, expected) {
  const kit = makeKit();
  mutate(kit);
  const problems = themeKitProblems(kit);
  assert.ok(problems.some((p) => p.includes(expected)), `expected a problem containing "${expected}", got ${JSON.stringify(problems)}`);
  assert.equal(isThemeKit(kit), false);
  assert.throws(() => assertThemeKit(kit), (error) => error instanceof TypeError && error.message.includes(expected));
}

assert.deepEqual(themeKitProblems(null), ["manifest must be an object"]);
assert.deepEqual(themeKitProblems([]), ["manifest must be an object"]);

// Keys
rejects((k) => { k.extra = 1; }, "unknown key extra");
rejects((k) => { delete k.provenance; }, "missing key provenance");
rejects((k) => { k.worldUi.extra = 1; }, "unknown key worldUi.extra");
rejects((k) => { delete k.palette.receptor; }, "missing key palette.receptor");
rejects((k) => { delete k.budget.measured.drawCalls; }, "missing key budget.measured.drawCalls");
rejects((k) => { k.assets[0].note = "x"; }, "unknown key assets[0].note");

// Identity
rejects((k) => { k.schema = "aerobeat/menu_theme"; }, "schema");
rejects((k) => { k.version = 2; }, "version must be 1");
rejects((k) => { k.id = "Frutiger Aero"; }, "id must be kebab-case");
rejects((k) => { k.minClient = "1.0"; }, "minClient must be an x.y.z version");
rejects((k) => { k.occasion.kind = "birthday"; }, "occasion.kind");
rejects((k) => { k.occasion.from = "2026-02-30"; }, "occasion.from must be an ISO date");
rejects((k) => { k.occasion = { kind: "holiday", from: "2026-12-26", to: "2026-12-18" }; }, "must not be after");

// Generic-names rule
rejects((k) => { k.name = "Hunger Games Arena"; }, 'name uses "hunger games"');
rejects((k) => { k.name = "RUDOLPH's Night"; }, 'name uses "rudolph"');
rejects((k) => { k.id = "star-wars-premiere"; }, 'id uses "star wars"');
rejects((k) => { k.name = "Summer Olympics"; }, 'name uses "olympic"');
rejects((k) => { k.id = "coca-cola-holiday"; }, 'id uses "coca-cola"');
for (const ok of ["Winter Holidays", "New Year's", "Survival Arena", "Space Opera Premiere", "Championship Night"]) {
  const kit = makeKit();
  kit.name = ok;
  assert.deepEqual(themeKitProblems(kit), [], ok);
}
{
  const kit = makeKit();
  kit.name = "Financial Night";   // contains "nfl"/"nba" letters but not as words
  assert.deepEqual(themeKitProblems(kit), [], "blocklist matches words, not letters inside words");
}

// Placement rule
rejects((k) => { k.elements[0].moves = true; }, "if it moves, it is not in the skybox");
rejects((k) => { k.elements[1].placement = "backdrop"; }, "elements[1].placement");
rejects((k) => { k.elements[1].reason = ""; }, "elements[1].reason");
rejects((k) => { k.elements[1].id = k.elements[0].id; }, "is not unique");
rejects((k) => { k.elements = []; }, "elements must list");

// No humans or animals
for (const kind of ["person", "human", "animal", "creature", "Animal"]) {
  rejects((k) => { k.elements[2].kind = kind; }, "no humans or animals in any theme");
}
rejects((k) => { k.elements[2].kind = "robot"; }, "elements[2].kind must be one of");
{
  const kit = makeKit();
  for (const e of kit.elements) if (e.id !== kit.floor.elementId) delete e.kind;
  assert.deepEqual(themeKitProblems(kit), [], "kind is optional (except on the floor element)");
}

// Gameplay HUD parts: required, no generic fallback
rejects((k) => { delete k.hud; }, "missing key hud");
rejects((k) => { k.hud = {}; }, "missing key hud.panel");
for (const part of themeKitHudParts) {
  rejects((k) => { delete k.hud[part]; }, `missing key hud.${part}`);
}
rejects((k) => { k.hud.pips = k.hud.panel; }, "unknown key hud.pips");
rejects((k) => { delete k.hud.timeline.head; }, "missing key hud.timeline.head");
rejects((k) => { k.hud.timeline.glow = null; }, "unknown key hud.timeline.glow");
rejects((k) => { delete k.hud.level.step; }, "missing key hud.level.step");
rejects((k) => { delete k.hud.iconButton.glow; }, "missing key hud.iconButton.glow");
rejects((k) => { k.hud.row.shadow = 1; }, "unknown key hud.row.shadow");
rejects((k) => { k.hud.panel.fill = "white"; }, "hud.panel.fill must be #RRGGBB or #RRGGBBAA");
rejects((k) => { k.hud.header.ink = "#FFF"; }, "hud.header.ink");
rejects((k) => { k.hud.timeline.track.stroke = "#0B3470C"; }, "hud.timeline.track.stroke");
rejects((k) => { k.hud.panel.radius = -1; }, "hud.panel.radius");
rejects((k) => { k.hud.row.fontSize = 0; }, "hud.row.fontSize");
rejects((k) => { k.hud.level.indicator.glow = "#FFD23F80"; }, "hud.level.indicator.glow must be #RRGGBB or null");
rejects((k) => { k.hud.panel.texture = ""; }, "hud.panel.texture");
// Per-state overrides: only the slot's own states, only style fields, valid values.
rejects((k) => { k.hud.panel.states.hover = { glow: null }; }, "hud.panel.states.hover is not a state of hud.panel");
rejects((k) => { k.hud.level.step.states.stepUp = { glow: null }; }, "hud.level.step.states.stepUp is not a state");
rejects((k) => { k.hud.iconButton.states.accent = {}; }, "hud.iconButton.states.accent must override at least one style field");
rejects((k) => { k.hud.iconButton.states.hold.label = "Hold"; }, "unknown key hud.iconButton.states.hold.label");
rejects((k) => { k.hud.timeline.head.states.paused = { glow: "gold" }; }, "hud.timeline.head.states.paused.glow");
rejects((k) => { k.hud.rowActive.states = []; }, "hud.rowActive.states must be an object");
// Icons: every icon, each a URL or "builtin".
for (const icon of themeKitHudIcons) {
  rejects((k) => { delete k.hud.icons[icon]; }, `missing key hud.icons.${icon}`);
}
rejects((k) => { k.hud.icons.volumeMuted = ""; }, 'hud.icons.volumeMuted must be an image URL or "builtin"');
rejects((k) => { k.hud.icons.skip = "builtin"; }, "unknown key hud.icons.skip");
{
  const kit = makeKit();
  kit.hud.panel.texture = "assets/hud/frosted-panel.webp";
  kit.hud.icons.calibrate = "assets/hud/icon-calibrate.svg";
  kit.hud.row = { fill: "#FFFFFF", stroke: "#0B3470", ink: "#0B3470", radius: 0, fontSize: 0.02, glow: null };
  kit.hud.iconButton.states = { idle: { texture: "assets/hud/disc.webp" }, disabled: { fill: "#FFFFFF14" } };
  assert.deepEqual(themeKitProblems(kit), [], "texture, icon URLs and states are optional; any declared state may override");
}
{
  const kit = makeKit();
  for (const [slot, states] of Object.entries(themeKitHudStates)) {
    const [part, sub] = slot.split(".");
    const target = sub ? kit.hud[part][sub] : kit.hud[part];
    target.states = Object.fromEntries(states.map((state) => [state, { glow: null }]));
  }
  assert.deepEqual(themeKitProblems(kit), [], "every listed state is accepted on its slot");
}

// Environment
// Compressed 8k metadata may fit existing byte budgets; resolution is not a byte waiver.
{
  const k = makeKit(), p = k.environment.panorama[0];
  const asset = k.assets.find((a) => a.url === p.url), delta = 4 * MiB - asset.bytes;
  p.width = 8192; p.height = 4096; p.url = 'assets/sky/quest-8k.ktx2'; p.bytes = 4 * MiB;
  asset.url = p.url; asset.bytes = p.bytes;
  k.budget.measured.coreBytes += delta; k.budget.measured.totalBytes += delta;
  assert.deepEqual(themeKitProblems(k), [], 'compressed 8k within unchanged byte budgets');
}
rejects((k) => { k.environment.panorama[0].width = 16384; k.environment.panorama[0].height = 8192; }, "the quest tier must be at most 8192x4096");
rejects((k) => { k.environment.panorama[0].width = 8192; k.environment.panorama[0].height = 4096; k.budget.measured.gpuTextureBytes = 128 * MiB; }, "budget.measured.gpuTextureBytes");
rejects((k) => { k.environment.panorama = [k.environment.panorama[1]]; }, "must include a quest tier");
rejects((k) => { k.environment.sun.bearing = 360; }, "environment.sun.bearing");
rejects((k) => { k.viewpoint.panoramaEyeHeight = 0; }, "viewpoint.panoramaEyeHeight");

// Palette, typography, menu, world UI, gameplay
rejects((k) => { k.palette.cue = "gold"; }, "palette.cue must be #RRGGBB");
rejects((k) => { k.typography.weights = [50]; }, "typography.weights");
rejects((k) => { k.typography.licence = ""; }, "typography.licence");
rejects((k) => { k.menuStyle = "cards"; }, "menuStyle");
rejects((k) => { k.worldUi.menuDistance = [1, 2]; }, "worldUi.menuDistance");
rejects((k) => { k.worldUi.menuDistance = [1.5, 2.5]; }, "worldUi.menuDistance");
rejects((k) => { k.worldUi.eyeHeight = 1.7; }, "worldUi.eyeHeight");
rejects((k) => { k.worldUi.textBacking = "none"; }, "worldUi.textBacking");
rejects((k) => { k.worldUi.minContrast.normal = 3; }, "worldUi.minContrast.normal");
rejects((k) => { k.palette.leftHand = "#1BC6C6"; }, "unknown key palette.leftHand");

// Gameplay visuals are fixed: a theme sets colours only.
rejects((k) => { delete k.gameplay; }, "missing key gameplay");
rejects((k) => { k.gameplay = "blue"; }, "gameplay must be an object");
rejects((k) => { delete k.gameplay.noteColors; }, "missing key gameplay.noteColors");
rejects((k) => { delete k.gameplay.playfieldColor; }, "missing key gameplay.playfieldColor");
for (const key of ["tokens", "noteShape", "arrowModel", "equipment", "leftHandColor"]) {
  rejects((k) => { k.gameplay[key] = "x"; }, `gameplay.${key} is not allowed: gameplay shapes (notes, arrows, equipment) are fixed across themes`);
}
rejects((k) => { delete k.gameplay.noteColors.right; }, "missing key gameplay.noteColors.right");
rejects((k) => { k.gameplay.noteColors.shape = "star"; }, "unknown key gameplay.noteColors.shape");
rejects((k) => { k.gameplay.noteColors.left = "cyan"; }, "gameplay.noteColors.left must be #RRGGBB");
rejects((k) => { k.gameplay.noteColors.right = "#FF7A3D80"; }, "gameplay.noteColors.right must be #RRGGBB");
rejects((k) => { k.gameplay.playfieldColor = "#FFF"; }, "gameplay.playfieldColor must be #RRGGBB");

// Theme floor: required, a non-rotating geometry structure or terrain the track runs onto from the north.
rejects((k) => { delete k.floor; }, "missing key floor");
rejects((k) => { k.floor = null; }, "floor must be an object");
for (const key of ["elementId", "shape", "radius", "topHeight", "rotates", "trackJoin"]) {
  rejects((k) => { delete k.floor[key]; }, `missing key floor.${key}`);
}
rejects((k) => { k.floor.spin = 0; }, "unknown key floor.spin");
rejects((k) => { k.floor.elementId = ""; }, "floor.elementId must name an element");
rejects((k) => { k.floor.elementId = "nowhere"; }, 'floor.elementId "nowhere" is not an element id');
rejects((k) => { k.floor.elementId = "domes-and-city"; }, "must be placed as geometry");
rejects((k) => { k.floor.elementId = "lagoon-and-pool"; }, "must be an element of kind structure or terrain");
rejects((k) => { delete k.elements.find((e) => e.id === k.floor.elementId).kind; }, "must be an element of kind structure or terrain");
rejects((k) => { k.floor.shape = "square"; }, "floor.shape must be one of disc, bubble, platform, custom");
for (const radius of [0.75, 0.89, 3.01, "1"]) rejects((k) => { k.floor.radius = radius; }, "floor.radius must be 0.9 to 3 metres");
{
  const kit = makeKit();
  kit.floor.radius = 0.9;
  assert.deepEqual(themeKitProblems(kit), [], "floor radius 0.9 m is the minimum");
}
for (const topHeight of [-0.11, 0.11, null]) rejects((k) => { k.floor.topHeight = topHeight; }, "floor.topHeight must be -0.1 to 0.1");
for (const rotates of [true, "false", 0]) rejects((k) => { k.floor.rotates = rotates; }, "floor.rotates must be false: the floor never rotates");
rejects((k) => { k.floor.trackJoin = 0; }, "floor.trackJoin must be an object");
rejects((k) => { k.floor.trackJoin.bearing = 90; }, "floor.trackJoin.bearing must be 0: the playfield track meets the floor at north");
rejects((k) => { delete k.floor.trackJoin.width; }, "missing key floor.trackJoin.width");
for (const width of [0.49, 3.5]) rejects((k) => { k.floor.trackJoin.width = width; }, "floor.trackJoin.width must be 0.5 to 3 metres");
{
  const kit = makeKit();
  kit.elements.find((e) => e.id === kit.floor.elementId).kind = "terrain";
  Object.assign(kit.floor, { shape: "custom", radius: 3, topHeight: -0.1 });
  kit.floor.trackJoin.width = 0.5;
  assert.deepEqual(themeKitProblems(kit), [], "terrain floors, custom shapes and the limit values are accepted");
}
for (const shape of themeKitFloorShapes) {
  const kit = makeKit();
  kit.floor.shape = shape;
  assert.deepEqual(themeKitProblems(kit), [], `floor shape ${shape}`);
}

// Verbs
rejects((k) => { k.verbs.push({ name: "catch", version: 1, fallback: "off" }); }, '"catch" is not in the verb registry');
rejects((k) => { k.verbs[0].version = 2; }, "newer than the registry");
rejects((k) => { delete k.verbs[0].fallback; }, "missing key verbs[0].fallback");
rejects((k) => { k.verbs[0].fallback = "hide"; }, "verbs[0].fallback must be one of off, ambient");
rejects((k) => { k.verbs.push({ name: "pop", version: 1, fallback: "off" }); }, "listed twice");
rejects((k) => { k.verbs.push({ name: "toString", version: 1, fallback: "off" }); }, "not in the verb registry");
{
  const kit = makeKit();
  kit.verbs = [];
  assert.deepEqual(themeKitProblems(kit), [], "a theme may have no verbs");
}

// Budget and assets
rejects((k) => { k.budget.measured.triangles = 100_001; }, "budget.measured.triangles 100001 is over the Quest 2 budget");
rejects((k) => { k.budget.measured.drawCalls = 81; }, "budget.measured.drawCalls");
rejects((k) => { k.budget.measured.gpuTextureBytes = 97 * MiB; }, "budget.measured.gpuTextureBytes");
rejects((k) => { k.budget.measured.frameMsQuest2 = 14.2; }, "budget.measured.frameMsQuest2 14.2 is over");
rejects((k) => { k.budget.measured.heroAssets[0].triangles = 20_001; }, "over the hero asset budget of 20000");
rejects((k) => { k.budget.measured.heroAssets[0].textureSize = 4096; }, "over the hero asset budget of 2048");
rejects((k) => { k.budget.measured.coreBytes += 1; }, "does not match the core assets");
rejects((k) => { k.budget.measured.totalBytes -= 1; }, "does not match the assets");
rejects((k) => {
  k.assets[0].bytes = 9 * MiB;
  k.budget.measured.coreBytes = 9 * MiB + 180000 + 60000;
  k.budget.measured.totalBytes = 9 * MiB + 180000 + 60000 + 9800000;
}, "budget.measured.coreBytes 9677184 is over the Quest 2 budget");
rejects((k) => { k.assets[2].bytes = 22 * MiB; k.budget.measured.totalBytes = 3440000 + 22 * MiB; }, "budget.measured.totalBytes 26508672 is over the Quest 2 budget");
rejects((k) => { k.assets[0].sha256 = "abc"; }, "assets[0].sha256 must be 64 hex");
rejects((k) => { k.assets[0].tier = "eager"; }, "assets[0].tier");

// Preview image: required, 16:9 or 4:3, at most 1280 px wide and 300 KB, listed in assets as core.
assert.deepEqual(fixture("frutiger-aero").preview, { url: "assets/preview.webp", width: 1280, height: 720, bytes: 60000, sha256: "0000000000000000000000000000000000000000000000000000000000000004" });
assert.deepEqual([fixture("frutiger-aqua").preview.width, fixture("frutiger-aqua").preview.height], [640, 480], "frutiger-aqua uses a 4:3 preview");
rejects((k) => { delete k.preview; }, "missing key preview");
rejects((k) => { k.preview = "assets/preview.webp"; }, "preview must be an object");
for (const key of ["url", "width", "height", "bytes", "sha256"]) {
  rejects((k) => { delete k.preview[key]; }, `missing key preview.${key}`);
}
rejects((k) => { k.preview.alt = "x"; }, "unknown key preview.alt");
rejects((k) => { k.preview.url = ""; }, "preview.url must be a non-empty string");
rejects((k) => { k.preview.width = 1280.5; }, "preview.width and height must be positive integers");
rejects((k) => { k.preview.height = 0; }, "preview.width and height must be positive integers");
rejects((k) => { k.preview.width = 1920; k.preview.height = 1080; }, "preview.width 1920 is over the 1280 px limit");
for (const [width, height] of [[1280, 800], [1000, 1000], [720, 1280], [1280, 719]]) {
  rejects((k) => { k.preview.width = width; k.preview.height = height; }, `preview is ${width}x${height}: the aspect ratio must be 16:9 or 4:3`);
}
for (const [width, height] of [[1280, 720], [1280, 960], [640, 360], [320, 240]]) {
  const kit = makeKit();
  Object.assign(kit.preview, { width, height });
  assert.deepEqual(themeKitProblems(kit), [], `preview ${width}x${height}`);
}
rejects((k) => { k.preview.bytes = 0; }, "preview.bytes must be a positive integer");
rejects((k) => {
  k.preview.bytes = 307201;
  k.assets[3].bytes = 307201;
  k.budget.measured.coreBytes = 3380000 + 307201;
  k.budget.measured.totalBytes = 13180000 + 307201;
}, "preview.bytes 307201 is over the 307200 byte (300 KB) limit");
{
  const kit = makeKit();
  kit.preview.bytes = 307200;
  kit.assets[3].bytes = 307200;
  kit.budget.measured.coreBytes = 3380000 + 307200;
  kit.budget.measured.totalBytes = 13180000 + 307200;
  assert.deepEqual(themeKitProblems(kit), [], "a 300 KB preview is the limit");
}
rejects((k) => { k.preview.sha256 = "abc"; }, "preview.sha256 must be 64 hex characters");
rejects((k) => { k.preview.url = "assets/other.webp"; }, 'preview.url "assets/other.webp" must be listed in assets (tier core)');
rejects((k) => {
  k.assets[3].tier = "lazy";
  k.budget.measured.coreBytes -= 60000;
}, 'preview asset "assets/preview.webp" must be tier core');
rejects((k) => { k.preview.bytes = 59999; }, "preview.bytes does not match its assets entry");
rejects((k) => { k.preview.sha256 = "f".repeat(64); }, "preview.sha256 does not match its assets entry");
{
  const kit = makeKit();
  kit.preview.sha256 = kit.preview.sha256.toUpperCase();
  assert.deepEqual(themeKitProblems(kit), [], "sha256 comparison ignores hex case");
}

// Provenance
rejects((k) => { k.provenance.checklist = "ok"; }, "provenance.checklist");
rejects((k) => { k.provenance.checklist = "pass"; }, "provenance.reviewer must name the reviewer");
rejects((k) => { k.provenance.models = [{ name: "x" }]; }, "missing key provenance.models[0].licence");

{
  const kit = makeKit();
  Object.assign(kit, { id: "Bad", menuStyle: "cards" });
  assert.equal(themeKitProblems(kit).length, 2, "problems accumulate instead of stopping at the first");
}

// Capability check
const allVerbs = { pop: 1, draw: 1, launch: 1, spin: 1 };
/** @param {Partial<import("../src/theme-kit-contracts.js").ThemeKitClient>} over */
const client = (over = {}) => ({ clientVersion: "1.0.0", kitVersions: [1], verbs: allVerbs, ...over });
const winter = { ...makeKit(), minClient: "1.0.0", verbs: [{ name: "pop", version: 1, fallback: /** @type {const} */ ("off") }, { name: "draw", version: 1, fallback: /** @type {const} */ ("off") }] };
const newYear = { ...makeKit(), minClient: "1.0.0", verbs: [{ name: "pop", version: 1, fallback: /** @type {const} */ ("off") }, { name: "launch", version: 1, fallback: /** @type {const} */ ("ambient") }] };
assert.deepEqual(themeKitProblems(winter), []);
assert.deepEqual(themeKitProblems(newYear), []);
const spinner = { ...makeKit(), minClient: "1.0.0", verbs: [{ name: "pop", version: 1, fallback: /** @type {const} */ ("off") }, { name: "spin", version: 1, fallback: /** @type {const} */ ("off") }] };
// spin is a registered verb: a manifest using it validates.
assert.deepEqual(themeKitProblems(spinner), []);
rejects((k) => { k.verbs.push({ name: "spin", version: 2, fallback: "off" }); }, "newer than the registry's spin v1");

// All verbs supported: runs with every verb on.
assert.deepEqual(themeKitSupport(winter, client()), { run: true, reason: null, verbs: { pop: "on", draw: "on" } });
// Client without draw: still runs; draw falls back to off.
assert.deepEqual(themeKitSupport(winter, client({ verbs: { pop: 1 } })), { run: true, reason: null, verbs: { pop: "on", draw: "off" } });
// spin supported: on. Client without spin (an older client): spin falls back, theme still runs.
assert.deepEqual(themeKitSupport(spinner, client()), { run: true, reason: null, verbs: { pop: "on", spin: "on" } });
assert.deepEqual(themeKitSupport(spinner, client({ verbs: { pop: 1, draw: 1, launch: 1 } })), { run: true, reason: null, verbs: { pop: "on", spin: "off" } });
assert.equal(themeKitSupport({ ...spinner, verbs: [{ name: "spin", version: 1, fallback: "ambient" }] }, client({ verbs: { pop: 1 } })).verbs.spin, "ambient");
// Client without launch: launch plays on its own (ambient).
assert.deepEqual(themeKitSupport(newYear, client({ verbs: { pop: 1 } })), { run: true, reason: null, verbs: { pop: "on", launch: "ambient" } });
// Client knows an older verb version only: fallback.
assert.equal(themeKitSupport({ ...newYear, verbs: [{ name: "launch", version: 2, fallback: "ambient" }] }, client()).verbs.launch, "ambient");
// A client that knows no verbs never refuses a theme because of a verb.
assert.equal(themeKitSupport(winter, client({ verbs: {} })).run, true);
// Client only knows an older kit version: refused, default theme.
{
  const result = themeKitSupport(winter, client({ kitVersions: [0] }));
  assert.equal(result.run, false);
  assert.match(String(result.reason), /theme kit version 1 is unknown/u);
}
// Client older than minClient: refused.
{
  const result = themeKitSupport({ ...winter, minClient: "1.10.0" }, client({ clientVersion: "1.9.3" }));
  assert.equal(result.run, false);
  assert.match(String(result.reason), /older than the theme's minClient 1\.10\.0/u);
}
assert.equal(themeKitSupport({ ...winter, minClient: "1.2.0" }, client({ clientVersion: "1.10.0" })).run, true, "1.10.0 is newer than 1.2.0");
assert.equal(themeKitSupport(winter, client({ clientVersion: "1.0.0" })).run, true, "equal to minClient runs");

console.log("Theme kit contract validation passed.");
