// @ts-check

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  assertThemeKit,
  compareThemeKitVersions,
  isThemeKit,
  themeKitElementKinds,
  themeKitForbiddenKinds,
  themeKitHudParts,
  themeKitMenuStyles,
  themeKitNameBlocklist,
  themeKitOccasionKinds,
  themeKitPlacements,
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
assert.deepEqual([...themeKitHudParts], ["panel", "button", "timeline", "row", "pips"]);
assert.deepEqual([...themeKitForbiddenKinds], ["person", "human", "animal", "creature"]);
assert.ok(!themeKitElementKinds.some((k) => themeKitForbiddenKinds.includes(k)), "no allowed kind is forbidden");
assert.deepEqual([...themeKitMenuStyles], ["bubbles", "panels"]);
assert.deepEqual([...themeKitOccasionKinds], ["holiday", "release", "sport", "season", "evergreen"]);
assert.equal(themeKitQuest2Budget.coreBytes, 8 * MiB);
assert.equal(themeKitQuest2Budget.totalBytes, 25 * MiB);
assert.deepEqual({ ...themeKitQuest2Budget.panorama }, { width: 4096, height: 2048 });
assert.equal(themeKitQuest2Budget.gpuTextureBytes, 96 * MiB);
assert.equal(themeKitQuest2Budget.triangles, 100_000);
assert.equal(themeKitQuest2Budget.drawCalls, 80);
assert.deepEqual({ ...themeKitQuest2Budget.heroAsset }, { triangles: 20_000, textureSize: 2048, gpuBytes: 8 * MiB });
assert.equal(themeKitQuest2Budget.frameMs, 13.9);
assert.equal(themeKitQuest2Budget.themeMs, 3);
for (const frozen of [themeKitHudParts, themeKitForbiddenKinds, themeKitElementKinds, themeKitVerbs, themeKitVerbDescriptions, themeKitVerbFallbacks, themeKitPlacements, themeKitMenuStyles, themeKitOccasionKinds, themeKitQuest2Budget, themeKitQuest2Budget.panorama, themeKitQuest2Budget.heroAsset, themeKitNameBlocklist]) {
  assert.equal(Object.isFrozen(frozen), true);
}
assert.equal(subpath.isThemeKit, isThemeKit, "the subpath export and the root export are the same module");
assert.ok(compareThemeKitVersions("0.10.0", "0.9.9") > 0, "versions compare numerically, not as text");
assert.equal(compareThemeKitVersions("1.2.3", "1.2.3"), 0);
assert.ok(compareThemeKitVersions("1.2.3", "1.3.0") < 0);

// Both existing themes validate
for (const name of ["frutiger-aero", "helvetica-aqua"]) {
  const kit = fixture(name);
  assert.deepEqual(themeKitProblems(kit), [], name);
  assert.equal(isThemeKit(kit), true);
  assert.equal(assertThemeKit(kit), kit);
}
assert.equal(fixture("frutiger-aero").menuStyle, "panels");
assert.equal(fixture("helvetica-aqua").menuStyle, "bubbles");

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
  for (const e of kit.elements) delete e.kind;
  assert.deepEqual(themeKitProblems(kit), [], "kind is optional");
}

// Gameplay HUD parts: required, no generic fallback
rejects((k) => { delete k.hud; }, "missing key hud");
rejects((k) => { k.hud = {}; }, "missing key hud.panel");
for (const part of ["panel", "button", "timeline", "row", "pips"]) {
  rejects((k) => { delete k.hud[part]; }, `missing key hud.${part}`);
}
rejects((k) => { delete k.hud.pips.glow; }, "missing key hud.pips.glow");
rejects((k) => { k.hud.extra = k.hud.panel; }, "unknown key hud.extra");
rejects((k) => { k.hud.row.shadow = 1; }, "unknown key hud.row.shadow");
rejects((k) => { k.hud.panel.fill = "white"; }, "hud.panel.fill must be #RRGGBB or #RRGGBBAA");
rejects((k) => { k.hud.button.ink = "#FFF"; }, "hud.button.ink");
rejects((k) => { k.hud.timeline.stroke = "#0B3470C"; }, "hud.timeline.stroke");
rejects((k) => { k.hud.panel.radius = -1; }, "hud.panel.radius");
rejects((k) => { k.hud.row.fontSize = 0; }, "hud.row.fontSize");
rejects((k) => { k.hud.pips.glow = "#FFD23F80"; }, "hud.pips.glow must be #RRGGBB or null");
rejects((k) => { k.hud.panel.texture = ""; }, "hud.panel.texture");
{
  const kit = makeKit();
  kit.hud.panel.texture = "assets/hud/frosted-panel.webp";
  kit.hud.button.fill = "#FFD23F";
  kit.hud.button.glow = null;
  assert.deepEqual(themeKitProblems(kit), [], "texture is optional; alpha is optional; glow may be null");
}

// Environment
rejects((k) => { k.environment.panorama[0].width = 8192; k.environment.panorama[0].height = 4096; }, "the quest tier must be at most 4096x2048");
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
rejects((k) => { k.gameplay.tokens.saberGlow = "#FFFFFF"; }, "gameplay.tokens.saberGlow is not a gameplay theme token");
rejects((k) => { k.gameplay.tokens.leftHandColor = null; }, "gameplay.tokens.leftHandColor");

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
  k.budget.measured.coreBytes = 9 * MiB + 180000;
  k.budget.measured.totalBytes = 9 * MiB + 180000 + 9800000;
}, "budget.measured.coreBytes 9617184 is over the Quest 2 budget");
rejects((k) => { k.assets[2].bytes = 22 * MiB; k.budget.measured.totalBytes = 3380000 + 22 * MiB; }, "budget.measured.totalBytes 26448672 is over the Quest 2 budget");
rejects((k) => { k.assets[0].sha256 = "abc"; }, "assets[0].sha256 must be 64 hex");
rejects((k) => { k.assets[0].tier = "eager"; }, "assets[0].tier");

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
