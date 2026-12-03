// @ts-check

import assert from "node:assert/strict";
import {
  assertMenuTheme,
  isMenuTheme,
  menuArtKinds,
  menuDesignFrame,
  menuEnvironmentProblems,
  menuSkyKinds,
  menuWorldAxes,
  menuPlacementProblems,
  menuTargetNames,
  menuTargetRoles,
  menuThemeProblems,
  menuThemeSchema,
  menuThemeVersion
} from "../src/index.js";
import * as subpath from "../src/menu-theme-contracts.js";

const noop = () => undefined;
/** @param {number} k */
const ease = (k) => k;
const visual = () => ({ build: noop, update: noop, setContent: noop });

/** A minimal theme that satisfies the contract (functions are stubs). */
function makeTheme() {
  return {
    schema: menuThemeSchema,
    version: menuThemeVersion,
    id: "test-theme",
    name: "Test theme",
    themeVersion: "0.0.1",
    palette: { ink: "#0B4566", accent: "#FFD978" },
    typeface: "Test Sans",
    view: { eyeHeight: 1.5, horizonY: 470, clearColor: "#8DBDE6", farClip: 600 },
    motion: {
      hide: { duration: 0.42, ease },
      show: { duration: 0.62, ease },
      showDelay: 0.5,
      hideStagger: 0.05,
      showStagger: 0.06,
      glide: { delay: 0.38, duration: 0.85 },
      swap: { out: 0.24, in: 0.4 }
    },
    load: async () => undefined,
    environment: { sky: { kind: "equirect", url: "sky.jpg" }, build: noop, update: noop },
    art: { info: noop, recommendation: noop, song: noop, label: noop, action: noop },
    targets: {
      hero: visual(),
      recommendation: visual(),
      songItem: visual(),
      secondary: visual(),
      primaryAction: { ...visual(), select: noop }
    },
    wrist: { build: noop, update: noop },
    update: noop,
    warmUp: noop
  };
}

// Constants
assert.equal(menuThemeSchema, "aerobeat/menu_theme");
assert.equal(menuThemeVersion, 2);
assert.deepEqual(menuWorldAxes, { forward: [0, 0, -1], up: [0, 1, 0], right: [1, 0, 0] }, "the athlete faces north (-Z)");
assert.deepEqual([...menuSkyKinds], ["equirect", "cubemap", "shader"]);
assert.deepEqual(menuDesignFrame, { width: 1600, height: 1000, fovDegrees: 40 });
assert.deepEqual([...menuTargetRoles], ["hero", "recommendation", "songItem", "secondary", "primaryAction"]);
assert.deepEqual(Object.keys(menuTargetNames), [...menuTargetRoles], "every role names its targets");
assert.equal(Object.values(menuTargetNames).flat().length, 12, "the menu has twelve targets");
assert.ok(Object.values(menuTargetNames).flat().includes("hero"), "capture tools require a target named hero");
assert.deepEqual([...menuArtKinds], ["info", "recommendation", "song", "label", "action"]);
for (const frozen of [menuWorldAxes, menuWorldAxes.forward, menuSkyKinds, menuDesignFrame, menuTargetRoles, menuTargetNames, menuTargetNames.hero, menuArtKinds]) {
  assert.equal(Object.isFrozen(frozen), true);
}
assert.equal(subpath.isMenuTheme, isMenuTheme, "the subpath export and the root export are the same module");

// A valid theme passes with no problems
assert.deepEqual(menuThemeProblems(makeTheme()), []);
assert.equal(isMenuTheme(makeTheme()), true);
const valid = makeTheme();
assert.equal(assertMenuTheme(valid), valid);

// Every problem is reported at once
/**
 * @param {(theme: Record<string, unknown> & ReturnType<typeof makeTheme>) => void} mutate
 * @param {string} expected substring of one problem
 */
function rejects(mutate, expected) {
  const theme = makeTheme();
  mutate(/** @type {Record<string, unknown> & ReturnType<typeof makeTheme>} */ (theme));
  const problems = menuThemeProblems(theme);
  assert.ok(problems.some((p) => p.includes(expected)), `expected a problem containing "${expected}", got ${JSON.stringify(problems)}`);
  assert.equal(isMenuTheme(theme), false);
  assert.throws(() => assertMenuTheme(theme), (error) => error instanceof TypeError && error.message.includes(expected));
}

assert.deepEqual(menuThemeProblems(null), ["theme must be an object"]);
assert.deepEqual(menuThemeProblems([]), ["theme must be an object"]);
rejects((t) => { t.schema = "aerobeat/theme_descriptor"; }, "schema");
rejects((t) => { t.version = 3; }, "version must be 2");
// Version 1 themes fail clearly: they name the removed backdrop and the new environment slot.
rejects((t) => { t.version = 1; }, "version 1 themes are no longer supported");
{
  const v1 = /** @type {Record<string, unknown>} */ (makeTheme());
  v1.version = 1; v1.backdrop = noop; delete v1.environment;
  const problems = menuThemeProblems(v1);
  assert.ok(problems.some((p) => p.includes("backdrop was removed in contract v2")), JSON.stringify(problems));
  assert.ok(problems.some((p) => p.includes("environment must be an object")), JSON.stringify(problems));
  assert.ok(!problems.some((p) => p.includes("unknown key backdrop")), "backdrop gets its own message, not a generic one");
}
// Environment: a sky in every direction, optional near geometry and motion
for (const sky of [{ kind: "equirect", url: "a.jpg" }, { kind: "cubemap", urls: ["px", "nx", "py", "ny", "pz", "nz"] }, { kind: "shader", material: noop }]) {
  assert.deepEqual(menuEnvironmentProblems({ sky }), [], sky.kind);
}
rejects((t) => { t.environment = undefined; }, "environment must be an object");
rejects((t) => { t.environment = { sky: { kind: "panorama", url: "a.jpg" } }; }, "environment.sky must be");
rejects((t) => { t.environment = { sky: { kind: "equirect" } }; }, "environment.sky.url");
rejects((t) => { t.environment = { sky: { kind: "cubemap", urls: ["a", "b"] } }; }, "environment.sky.urls");
rejects((t) => { t.environment = { sky: { kind: "shader" } }; }, "environment.sky.material");
rejects((t) => { t.environment = { sky: { kind: "shader", material: noop }, build: 1 }; }, "environment.build");
rejects((t) => { t.environment = { sky: { kind: "shader", material: noop }, update: "x" }; }, "environment.update");
rejects((t) => { t.environment = { sky: { kind: "shader", material: noop }, backdrop: noop }; }, "unknown key environment.backdrop");
rejects((t) => { t.id = "Frutiger Aqua"; }, "id must be kebab-case");
rejects((t) => { t.name = ""; }, "name");
rejects((t) => { t.extra = true; }, "unknown key extra");
rejects((t) => { t.palette = { ink: "#0b4566", accent: "red" }; }, "palette.accent must be #RRGGBB");
rejects((t) => { t.palette = {}; }, "at least one colour");
rejects((t) => { t.view = { ...t.view, horizonY: 1000 }; }, "view.horizonY");
rejects((t) => { t.view = { ...t.view, eyeHeight: 0 }; }, "view.eyeHeight");
rejects((t) => { t.view = { ...t.view, farClip: Number.NaN }; }, "view.farClip");
rejects((t) => { t.view = { ...t.view, clearColor: "#FFF" }; }, "view.clearColor");
rejects((t) => { t.motion = { ...t.motion, show: { duration: 0, ease } }; }, "motion.show");
rejects((t) => { t.motion = { ...t.motion, hide: { duration: 1, ease: 1 } }; }, "motion.hide");
rejects((t) => { t.motion = { ...t.motion, showStagger: -1 }; }, "motion.showStagger");
rejects((t) => { t.motion = { ...t.motion, glide: { delay: 0, duration: 0 } }; }, "motion.glide");
rejects((t) => { t.motion = { ...t.motion, swap: { out: 0.2 } }; }, "motion.swap");
rejects((t) => { t.load = null; }, "load must be a function");
rejects((t) => { t.warmUp = undefined; }, "warmUp must be a function");
rejects((t) => { t.art = { ...t.art, song: "song" }; }, "art.song");
rejects((t) => { t.targets = { ...t.targets, songItem: undefined }; }, "targets.songItem is required");
rejects((t) => { t.targets = { ...t.targets, hero: { build: noop, update: noop } }; }, "targets.hero.setContent");
rejects((t) => { t.targets = { ...t.targets, hero: { ...visual(), select: 3 } }; }, "targets.hero.select");
rejects((t) => { t.targets = { ...t.targets, dome: visual() }; }, "targets.dome is not a target role");
rejects((t) => { t.wrist = { build: noop }; }, "wrist");
{
  const theme = makeTheme();
  Object.assign(theme, { id: "Bad", typeface: "" });
  assert.equal(menuThemeProblems(theme).length, 2, "problems accumulate instead of stopping at the first");
}

// Public renderer-seam examples: corner is a flag, locked/accent are optional state.
/** @type {import("../src/menu-theme-contracts.js").MenuThemePartOptions} */
const partOptions = { inner: {}, kind: "panel", w: 320, h: 180, corner: true, order: 10 };
/** @type {import("../src/menu-theme-contracts.js").MenuThemePartState} */
const partState = { alpha: 1, hover: 0, arm: 0.25, flash: 0 };
/** @type {import("../src/menu-theme-contracts.js").MenuThemePartState} */
const accentedLockedState = { ...partState, locked: true, accent: true };
assert.equal(partOptions.corner, true);
assert.equal(accentedLockedState.arm, partState.arm, "accent floor is supplier-owned, not pre-applied by core");

// Optional kit parts remain additive to version 2. Validation never executes theme code.
let factoryCalls = 0;
/** @type {import("../src/menu-theme-contracts.js").MenuThemeParts} */
const customParts = {
  tokens: {
    palette: Object.freeze({ ink: "#123456", accent: "rgba(255, 255, 255, 0.5)" }),
    typeface: "Test Sans", soft: "#eeeeee", hairline: "#cccccc", lockedOverlay: "rgba(0, 0, 0, 0.5)"
  },
  create: (ctx) => {
    factoryCalls += 1;
    assert.ok(ctx.menu);
    return {
      build: (options) => ({
        plateSize: [options.w, options.h], setTexture: noop, update: noop,
        setOverlay: noop, dispose: noop
      }),
      dispose: noop
    };
  }
};
for (const parts of [{}, { tokens: {} }, { tokens: { palette: {} } }, { tokens: { soft: "#fff" } }, { create: customParts.create }, customParts]) {
  const theme = { ...makeTheme(), parts };
  assert.deepEqual(menuThemeProblems(theme), []);
  assert.equal(isMenuTheme(theme), true);
  assert.equal(assertMenuTheme(theme), theme);
}
assert.equal(factoryCalls, 0, "descriptor validation does not create engine resources");
for (const parts of [null, [], false, "neutral"]) {
  rejects((t) => { t.parts = parts; }, "parts must be an object");
}
for (const create of [null, false, 1, "create", {}]) {
  rejects((t) => { t.parts = { create }; }, "parts.create must be a function");
}
rejects((t) => { t.parts = { build: noop }; }, "unknown key parts.build");
for (const tokens of [null, [], "tokens"]) {
  rejects((t) => { t.parts = { tokens }; }, "parts.tokens must be an object");
}
rejects((t) => { t.parts = { tokens: { unknown: "x" } }; }, "unknown key parts.tokens.unknown");
for (const key of ["typeface", "soft", "hairline", "lockedOverlay"]) {
  for (const value of [null, 1, ""]) {
    rejects((t) => { t.parts = { tokens: { [key]: value } }; }, `parts.tokens.${key} must be a non-empty string`);
  }
}
for (const palette of [null, [], "palette", { ink: 1 }, { ink: "" }]) {
  rejects((t) => { t.parts = { tokens: { palette } }; }, "parts.tokens.palette");
}
// New parts cannot replace required visuals or become legacy roles.
rejects((t) => { t.parts = customParts; t.targets = { ...t.targets, hero: undefined }; }, "targets.hero is required");
rejects((t) => { t.parts = customParts; t.targets = { ...t.targets, panel: visual() }; }, "targets.panel is not a target role");
rejects((t) => { t.parts = customParts; t.palette = { ink: "rgba(0,0,0,0.5)" }; }, "palette.ink must be #RRGGBB");

// Target placement returned by a visual's build()
assert.deepEqual(menuPlacementProblems({ depth: 6.2, position: [928, 380], hit: { width: 200, height: 200 } }, false), []);
assert.deepEqual(menuPlacementProblems({ depth: 6.2, position: [470, 430], center: [800, 430], hit: { width: 500, height: 437, y: -12.5 } }, true), []);
assert.ok(menuPlacementProblems({ depth: 6.2, position: [470, 430], hit: { width: 500, height: 437 } }, true).some((p) => p.includes("center")));
assert.ok(menuPlacementProblems({ depth: 0, position: [0, 0], hit: { width: 1, height: 1 } }, false).some((p) => p.includes("depth")));
assert.ok(menuPlacementProblems({ depth: 1, position: [0], hit: { width: 1, height: 1 } }, false).some((p) => p.includes("position")));
assert.ok(menuPlacementProblems({ depth: 1, position: [0, 0], hit: { width: 0, height: 1 } }, false).some((p) => p.includes("hit")));
assert.ok(menuPlacementProblems({ depth: 1, position: [0, 0], hit: { width: 1, height: 1, x: "1" } }, false).some((p) => p.includes("hit")));
assert.deepEqual(menuPlacementProblems(null, false), ["placement must be an object"]);

console.log("Menu theme contract validation passed.");
