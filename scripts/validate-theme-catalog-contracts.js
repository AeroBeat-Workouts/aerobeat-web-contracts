// @ts-check

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  isThemeCatalog,
  isThemePickerTier,
  playlistThemeFieldName,
  playlistThemeToggleDefault,
  resolveTheme,
  themeCatalogProblems,
  themeCatalogSchema,
  themeCatalogVersion,
  themeContexts,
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
assert.equal(playlistThemeToggleDefault, true);
assert.deepEqual([...themeContexts], ["home", "menu", "playlist"]);
assert.ok(Object.isFrozen(themeContexts));
assert.equal(subpath.resolveTheme, resolveTheme, "theme-kit-contracts subpath exports the resolver");
assert.equal(/** @type {Record<string, unknown>} */ (subpath).resolvePlaylistTheme, undefined, "the old resolver is gone");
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
rejects((c) => { c.themes[0].previewUrl = ""; }, "themes[0].previewUrl must be a non-empty URL");
rejects((c) => { delete c.themes[1].previewUrl; }, "missing key themes[1].previewUrl");
rejects((c) => { c.themes[0].owner = "x"; }, "unknown key themes[0].owner");
rejects((c) => { c.themes[0].name = "Disney Winter"; }, 'themes[0].name uses "disney"');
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

// Resolution rule (resolveTheme).
// Catalog: frutiger-aero, frutiger-aqua, winter-holidays. Default: the client's built-in theme.
const base = { catalog, defaultThemeId: "built-in" };
/** @param {Partial<Parameters<typeof resolveTheme>[0]> & {context: "home" | "menu" | "playlist"}} input */
const resolve = (input) => resolveTheme({ ...base, ...input });
/** @param {ReturnType<typeof resolveTheme>} r */
const pick = (r) => ({ themeId: r.themeId, source: r.source });

const PERSONAL = "frutiger-aero";
const PLAYLIST = "winter-holidays";

// Every context x tier x toggle combination, with a personal and a playlist theme both in the catalog.
// Toggle values: true, false, undefined (unset = on).
for (const tier of ["paid", "admin", "free", null, undefined]) {
  const paid = tier === "paid" || tier === "admin";
  for (const toggle of [true, false, undefined]) {
    for (const context of /** @type {const} */ (["home", "menu", "playlist"])) {
      const r = resolve({ context, athleteTier: tier, athleteThemeId: PERSONAL, playlistThemeId: PLAYLIST, playInPlaylistTheme: toggle });
      /** @type {{themeId: string, source: string}} */
      let expected;
      if (context !== "playlist") expected = paid ? { themeId: PERSONAL, source: "athlete" } : { themeId: "built-in", source: "default" };
      else if (paid && toggle === false) expected = { themeId: PERSONAL, source: "athlete" };
      else expected = { themeId: PLAYLIST, source: "playlist" };
      assert.deepEqual(pick(r), expected, `${context} / tier ${String(tier)} / toggle ${String(toggle)}`);
      assert.ok(Object.isFrozen(r));
      assert.ok(r.reason.startsWith(`${context}: `), r.reason);
      // Home and menus ignore the toggle and the playlist theme entirely.
      if (context !== "playlist") assert.deepEqual(pick(resolve({ context, athleteTier: tier, athleteThemeId: PERSONAL })), expected);
    }
  }
}

// Reasons.
assert.deepEqual({ ...resolve({ context: "home", athleteTier: "paid", athleteThemeId: PERSONAL }) }, { themeId: PERSONAL, source: "athlete", reason: 'home: personal theme "frutiger-aero" (paid)' });
assert.deepEqual({ ...resolve({ context: "playlist", athleteTier: "paid", athleteThemeId: PERSONAL, playlistThemeId: PLAYLIST }) }, { themeId: PLAYLIST, source: "playlist", reason: 'playlist: playlist theme "winter-holidays"' });
assert.match(resolve({ context: "playlist", athleteTier: "paid", athleteThemeId: PERSONAL, playlistThemeId: PLAYLIST, playInPlaylistTheme: false }).reason, /play in this playlist's theme" is off/u);
// A free athlete's saved personal theme and toggle are ignored (the caller keeps them).
assert.match(resolve({ context: "menu", athleteTier: "free", athleteThemeId: PERSONAL }).reason, /personal theme "frutiger-aero" ignored: tier free cannot pick themes/u);
assert.match(resolve({ context: "playlist", athleteTier: "free", athleteThemeId: PERSONAL, playlistThemeId: PLAYLIST, playInPlaylistTheme: false }).reason, /playlist theme toggle ignored: tier free/u);
assert.match(resolve({ context: "home", athleteThemeId: PERSONAL }).reason, /tier guest cannot pick themes/u);
// Paid athlete with no personal theme: home/menus use the default; toggle off also falls to the default.
assert.deepEqual({ ...resolve({ context: "home", athleteTier: "paid" }) }, { themeId: "built-in", source: "default", reason: "home: default theme" });
assert.deepEqual(pick(resolve({ context: "playlist", athleteTier: "paid", playlistThemeId: PLAYLIST, playInPlaylistTheme: false })), { themeId: "built-in", source: "default" });

// No playlist theme: paid gets the personal theme, free gets the default (toggle irrelevant).
for (const playlistThemeId of [undefined, null, ""]) {
  for (const toggle of [true, false, undefined]) {
    assert.deepEqual(pick(resolve({ context: "playlist", athleteTier: "paid", athleteThemeId: PERSONAL, playlistThemeId, playInPlaylistTheme: toggle })), { themeId: PERSONAL, source: "athlete" });
    assert.deepEqual(pick(resolve({ context: "playlist", athleteTier: "free", athleteThemeId: PERSONAL, playlistThemeId, playInPlaylistTheme: toggle })), { themeId: "built-in", source: "default" });
  }
}
assert.match(resolve({ context: "playlist", athleteTier: "paid", athleteThemeId: PERSONAL }).reason, /playlist has no theme/u);

// Catalog misses: a theme id that is not in the catalog is skipped.
// Playlist theme missing: paid falls back to the personal theme, free to the default.
{
  const r = resolve({ context: "playlist", athleteTier: "paid", athleteThemeId: PERSONAL, playlistThemeId: "new-years" });
  assert.deepEqual(pick(r), { themeId: PERSONAL, source: "athlete" });
  assert.match(r.reason, /playlist theme "new-years" is not in the catalog/u);
  assert.deepEqual(pick(resolve({ context: "playlist", athleteTier: "free", athleteThemeId: PERSONAL, playlistThemeId: "new-years" })), { themeId: "built-in", source: "default" });
}
// Personal theme missing: home/menus and toggle-off playlists fall back to the default.
for (const input of [
  { context: /** @type {const} */ ("home") },
  { context: /** @type {const} */ ("menu") },
  { context: /** @type {const} */ ("playlist"), playlistThemeId: PLAYLIST, playInPlaylistTheme: false },
  { context: /** @type {const} */ ("playlist") }
]) {
  const r = resolve({ ...input, athleteTier: "paid", athleteThemeId: "retired-theme" });
  assert.deepEqual(pick(r), { themeId: "built-in", source: "default" }, JSON.stringify(input));
  assert.match(r.reason, /personal theme "retired-theme" is not in the catalog/u);
}
// Personal theme missing does not matter when the playlist theme applies.
assert.deepEqual(pick(resolve({ context: "playlist", athleteTier: "paid", athleteThemeId: "retired-theme", playlistThemeId: PLAYLIST })), { themeId: PLAYLIST, source: "playlist" });
// Both missing: default, both reasons logged.
{
  const r = resolve({ context: "playlist", athleteTier: "paid", athleteThemeId: "retired-theme", playlistThemeId: "new-years" });
  assert.equal(r.source, "default");
  assert.match(r.reason, /new-years.*retired-theme/u);
}
// No catalog loaded (null, undefined or malformed): everything falls back to the default.
for (const missing of [null, undefined, /** @type {any} */ ({ themes: "nope" })]) {
  for (const context of /** @type {const} */ (["home", "menu", "playlist"])) {
    const r = resolveTheme({ context, playlistThemeId: PLAYLIST, athleteTier: "paid", athleteThemeId: PERSONAL, catalog: missing, defaultThemeId: "frutiger-aqua" });
    assert.deepEqual(pick(r), { themeId: "frutiger-aqua", source: "default" });
  }
}
// An unknown context is a programming error.
assert.throws(() => resolveTheme(/** @type {any} */ ({ context: "settings", catalog, defaultThemeId: "built-in" })), /context must be one of home, menu, playlist/u);
// Pure: inputs are not modified.
{
  const c = makeCatalog();
  const before = JSON.stringify(c);
  resolveTheme({ context: "playlist", playlistThemeId: PLAYLIST, athleteTier: "paid", athleteThemeId: PERSONAL, playInPlaylistTheme: false, catalog: c, defaultThemeId: "built-in" });
  assert.equal(JSON.stringify(c), before);
}

console.log("Theme catalog contract validation passed.");
