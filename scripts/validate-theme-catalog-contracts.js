// @ts-check

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  isThemeCatalog,
  isThemePickerTier,
  playlistThemeFieldName,
  resolvePlaylistTheme,
  themeCatalogProblems,
  themeCatalogSchema,
  themeCatalogVersion,
  themePickerTiers
} from "../src/index.js";
import * as subpath from "../src/theme-kit-contracts.js";

/** Parsed JSON, deliberately untyped: tests mutate it into invalid shapes. */
const makeCatalog = () => JSON.parse(readFileSync(new URL("../test/fixtures/theme-catalog/catalog.json", import.meta.url), "utf8"));

// Constants and exports
assert.equal(themeCatalogSchema, "aerobeat/theme_catalog");
assert.equal(themeCatalogVersion, 1);
assert.equal(playlistThemeFieldName, "themeId");
assert.deepEqual([...themePickerTiers], ["paid", "admin"]);
assert.equal(subpath.resolvePlaylistTheme, resolvePlaylistTheme, "theme-kit-contracts subpath exports the resolver");
assert.equal(subpath.themeCatalogProblems, themeCatalogProblems);

// Fixture catalog validates.
const catalog = makeCatalog();
assert.deepEqual(themeCatalogProblems(catalog), []);
assert.equal(isThemeCatalog(catalog), true);
assert.deepEqual(catalog.themes.map((/** @type {{id: string}} */ t) => t.id), ["frutiger-aero", "frutiger-aqua", "winter-holidays"]);

/**
 * @param {(c: any) => void} mutate
 * @param {string} expected Substring of one reported problem.
 */
function rejects(mutate, expected) {
  const c = makeCatalog();
  mutate(c);
  const problems = themeCatalogProblems(c);
  assert.ok(problems.some((p) => p.includes(expected)), `expected a problem containing "${expected}", got ${JSON.stringify(problems)}`);
  assert.equal(isThemeCatalog(c), false);
}

assert.deepEqual(themeCatalogProblems(null), ["catalog must be an object"]);
assert.deepEqual(themeCatalogProblems([]), ["catalog must be an object"]);
rejects((c) => { c.schema = "aerobeat/theme_kit"; }, 'schema must be "aerobeat/theme_catalog"');
rejects((c) => { c.version = 2; }, "version must be 1");
rejects((c) => { c.extra = true; }, "unknown key extra");
rejects((c) => { delete c.themes; }, "missing key themes");
rejects((c) => { c.themes = {}; }, "themes must be an array");
rejects((c) => { c.themes[1] = "frutiger-aqua"; }, "themes[1] must be an object");
rejects((c) => { c.themes[2].id = "frutiger-aero"; }, 'themes[2].id "frutiger-aero" is listed twice');
rejects((c) => { c.themes[0].id = "Frutiger Aero"; }, "themes[0].id must be kebab-case");
rejects((c) => { c.themes[0].name = ""; }, "themes[0].name must be a non-empty string");
rejects((c) => { delete c.themes[0].manifestUrl; }, "missing key themes[0].manifestUrl");
rejects((c) => { c.themes[0].manifestUrl = ""; }, "themes[0].manifestUrl must be a non-empty URL");
rejects((c) => { c.themes[0].themeVersion = 2; }, "themes[0].themeVersion must be a non-empty string");
rejects((c) => { c.themes[0].menuStyle = "tiles"; }, "themes[0].menuStyle must be one of bubbles, panels");
rejects((c) => { c.themes[2].occasion.kind = "birthday"; }, "themes[2].occasion.kind must be one of");
rejects((c) => { c.themes[2].occasion.from = "2026-12-32"; }, "themes[2].occasion.from must be an ISO date");
rejects((c) => { c.themes[2].occasion.to = "2026-12-01"; }, "themes[2].occasion.from must not be after occasion.to");
rejects((c) => { c.themes[0].previewUrl = ""; }, "themes[0].previewUrl must be a non-empty URL when present");
rejects((c) => { c.themes[0].owner = "x"; }, "unknown key themes[0].owner");
rejects((c) => { c.themes[0].name = "Disney Winter"; }, 'themes[0].name uses "disney"');
// previewUrl is optional.
{
  const c = makeCatalog();
  delete c.themes[0].previewUrl;
  assert.deepEqual(themeCatalogProblems(c), []);
}
// An empty catalog is valid (every playlist falls back to the default theme).
assert.deepEqual(themeCatalogProblems({ schema: "aerobeat/theme_catalog", version: 1, themes: [] }), []);

// Picker tiers: the GET /v1/me tiers are free, paid and admin.
assert.equal(isThemePickerTier("paid"), true);
assert.equal(isThemePickerTier("admin"), true);
assert.equal(isThemePickerTier("free"), false);
assert.equal(isThemePickerTier("guest"), false);
assert.equal(isThemePickerTier(null), false);
assert.equal(isThemePickerTier(undefined), false);
assert.equal(isThemePickerTier("Paid"), false, "tiers are exact lower-case values");

// Resolution rule.
const base = { catalog, defaultThemeId: "frutiger-aqua" };
/** @param {Partial<Parameters<typeof resolvePlaylistTheme>[0]>} input */
const resolve = (input) => resolvePlaylistTheme({ ...base, ...input });

// 1. A paid athlete's catalog choice wins over the playlist.
{
  const r = resolve({ playlistThemeId: "winter-holidays", athleteTier: "paid", athleteThemeId: "frutiger-aero" });
  assert.equal(r.themeId, "frutiger-aero");
  assert.equal(r.source, "athlete");
  assert.match(r.reason, /athlete \(paid\) chose "frutiger-aero"/u);
  assert.ok(Object.isFrozen(r));
}
assert.equal(resolve({ playlistThemeId: "winter-holidays", athleteTier: "admin", athleteThemeId: "frutiger-aero" }).source, "athlete");
assert.equal(resolve({ athleteTier: "paid", athleteThemeId: "winter-holidays" }).themeId, "winter-holidays", "paid choice applies with no playlist theme");
// 2. Free athlete: their saved choice is ignored; the playlist theme applies.
{
  const r = resolve({ playlistThemeId: "winter-holidays", athleteTier: "free", athleteThemeId: "frutiger-aero" });
  assert.deepEqual({ themeId: r.themeId, source: r.source }, { themeId: "winter-holidays", source: "playlist" });
  assert.match(r.reason, /tier free cannot pick themes/u);
}
// Guest (no tier) is treated the same as free.
assert.equal(resolve({ playlistThemeId: "winter-holidays", athleteThemeId: "frutiger-aero" }).source, "playlist");
assert.match(resolve({ playlistThemeId: "winter-holidays", athleteTier: null, athleteThemeId: "frutiger-aero" }).reason, /tier guest/u);
// Paid choice not in the catalog: falls through to the playlist.
{
  const r = resolve({ playlistThemeId: "winter-holidays", athleteTier: "paid", athleteThemeId: "retired-theme" });
  assert.deepEqual({ themeId: r.themeId, source: r.source }, { themeId: "winter-holidays", source: "playlist" });
  assert.match(r.reason, /athlete choice "retired-theme" is not in the catalog/u);
}
// Paid athlete with no choice: the playlist theme.
assert.deepEqual({ ...resolve({ playlistThemeId: "frutiger-aero", athleteTier: "paid" }) }, { themeId: "frutiger-aero", source: "playlist", reason: 'playlist names "frutiger-aero"' });
// 3. Default: no themes named.
assert.deepEqual({ ...resolve({}) }, { themeId: "frutiger-aqua", source: "default", reason: "default theme; no athlete or playlist theme" });
// Playlist theme not in the catalog: default.
{
  const r = resolve({ playlistThemeId: "new-years" });
  assert.deepEqual({ themeId: r.themeId, source: r.source }, { themeId: "frutiger-aqua", source: "default" });
  assert.match(r.reason, /playlist theme "new-years" is not in the catalog/u);
}
// Both choices outside the catalog: default, both reasons logged.
{
  const r = resolve({ playlistThemeId: "new-years", athleteTier: "paid", athleteThemeId: "retired-theme" });
  assert.equal(r.source, "default");
  assert.match(r.reason, /retired-theme.*new-years/u);
}
// Empty strings count as "not set".
assert.equal(resolve({ playlistThemeId: "", athleteTier: "paid", athleteThemeId: "" }).reason, "default theme; no athlete or playlist theme");
// No catalog loaded (null, undefined or malformed): everything falls back to the default.
for (const missing of [null, undefined, /** @type {any} */ ({ themes: "nope" })]) {
  const r = resolvePlaylistTheme({ playlistThemeId: "winter-holidays", athleteTier: "paid", athleteThemeId: "frutiger-aero", catalog: missing, defaultThemeId: "frutiger-aqua" });
  assert.equal(r.source, "default");
  assert.equal(r.themeId, "frutiger-aqua");
}
// The default need not be in the catalog (the client's built-in theme).
assert.equal(resolvePlaylistTheme({ catalog, defaultThemeId: "built-in" }).themeId, "built-in");
// Pure: inputs are not modified.
{
  const c = makeCatalog();
  const before = JSON.stringify(c);
  resolvePlaylistTheme({ playlistThemeId: "winter-holidays", athleteTier: "paid", athleteThemeId: "frutiger-aero", catalog: c, defaultThemeId: "frutiger-aqua" });
  assert.equal(JSON.stringify(c), before);
}

console.log("Theme catalog contract validation passed.");
