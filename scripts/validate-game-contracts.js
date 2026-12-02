// @ts-check

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  aeroGameSetupHazardVignetteFields,
  aeroGameSetupIdentity,
  aeroGameSetupVisibilityFields,
  aeroHazardVignetteBounds,
  aeroVisualScaleBounds,
  isGameSetupHazardVignetteFields,
  isGameSetupVisibilityFields,
  isVisualScaleSetup,
  normalizeGameSetupHazardVignetteFields,
  normalizeGameSetupVisibilityFields,
  aeroGuardCountModes,
  aeroRowReachBounds,
  boxingActions,
  boxingColliderRowY,
  defaultGuardCountMode,
  isBoxingColliderSetupFields,
  normalizeBoxingColliderSetupFields,
  contentImportJobStates,
  conversionRecipeIds,
  defaultAssetPolicy,
  elementNames,
  eventNames,
  isBeatMapSourceManifest,
  isBeatSaverMapSummary,
  isBeatSaverVersionRef,
  isContentHash,
  isContentImportJobSnapshot,
  isContentProvenance,
  isAssetPolicy,
  isBackgroundSuggestion,
  isContainerSnapshot,
  isContentVariantIdentity,
  isCountdownSnapshot,
  isFullscreenSnapshot,
  isFlowCollidersPublicSummary,
  flowCollidersPublicCountMaximum,
  isGameCapabilities,
  isGameCommand,
  isGameEvent,
  isGameplayEvidenceSnapshot,
  isGameplayJudgement,
  isGameplayJudgementV2,
  isGameplaySessionPurpose,
  isGameplaySessionSnapshot,
  isGameplaySessionSnapshotV2,
  isGameplaySessionStartRequest,
  gameplaySessionPurposes,
  isMediaLeaseSnapshot,
  isObstacleOutcome,
  obstacleResults,
  isPersistenceHandle,
  isPrototypeTuningIdentity,
  isRulesetId,
  isThemeDescriptor,
  mapModifierIds,
  prototypeJudgementDefaults,
  rulesetIds,
  serviceIds
} from "../src/index.js";

// Game Setup v3 per-class visual scale contracts (tenl).
assert.deepEqual(aeroGameSetupIdentity, { schema: "aerobeat/game_setup", version: 3, key: "aerobeat.game-setup.v3" });
assert(Object.isFrozen(aeroGameSetupIdentity) && Object.isFrozen(aeroVisualScaleBounds));
const exactScales = { noteScalePercent: 100, obstacleScalePercent: 100, bombScalePercent: 100, markerScalePercent: 100 };
for (const value of [exactScales, { ...exactScales, noteScalePercent: 10 }, { ...exactScales, markerScalePercent: 200 }]) assert.equal(isVisualScaleSetup(value), true, `scale setup accepts bounded integer ${JSON.stringify(value)}`);
for (const value of [{}, null, [], {...exactScales, extra: 1}, {...exactScales, noteScalePercent: 9}, {...exactScales, obstacleScalePercent: 201}, {...exactScales, bombScalePercent: 100.5}, {...exactScales, markerScalePercent: -10}, Object.create(exactScales)]) assert.equal(isVisualScaleSetup(value), false, `scale setup rejects hostile/out-of-bounds ${JSON.stringify(value)}`);

// 0.0.53 wave-0 Game Setup v3 debug visibility toggles: exact own-keys guard,
// forward-compat defaults, legacy videoFit-key drop, hostile rejection, and
// round-trip.
assert.deepEqual(aeroGameSetupVisibilityFields, ["visibleToleranceRange", "visibleColliderRadius"]);
assert(Object.isFrozen(aeroGameSetupVisibilityFields));
const exactVisibility = { visibleToleranceRange: false, visibleColliderRadius: false };
for (const value of [exactVisibility, { visibleToleranceRange: true, visibleColliderRadius: false }, { visibleToleranceRange: false, visibleColliderRadius: true }]) assert.equal(isGameSetupVisibilityFields(value), true, `visibility fields accept ${JSON.stringify(value)}`);
for (const value of [
  {},
  null,
  [],
  true,
  { visibleToleranceRange: true },
  { visibleColliderRadius: true },
  { ...exactVisibility, visibleToleranceRange: "true" },
  { ...exactVisibility, visibleToleranceRange: 1 },
  { ...exactVisibility, visibleToleranceRange: null },
  { ...exactVisibility, visibleToleranceRange: undefined },
  { ...exactVisibility, extra: 1 },
  Object.create(exactVisibility),
  new (class VisibilityFields {}) ()
]) assert.equal(isGameSetupVisibilityFields(value), false, `visibility fields reject hostile/out-of-bounds ${JSON.stringify(value)}`);
assert.deepEqual(normalizeGameSetupVisibilityFields({}), exactVisibility, "v3 snapshot missing the 0.0.53 toggles normalizes to false defaults");
assert.deepEqual(normalizeGameSetupVisibilityFields({ visibleToleranceRange: true }), { visibleToleranceRange: true, visibleColliderRadius: false }, "partial 0.0.53 toggles fill the remaining defaults");
const legacyVideoFitRecord = JSON.parse(JSON.stringify({ schema: "aerobeat/game_setup", version: 3, videoFit: { enabled: true, scalePercent: 97, offsetXPercent: -4, offsetYPercent: 3, reference: "near" } }));
assert.deepEqual(normalizeGameSetupVisibilityFields(legacyVideoFitRecord), exactVisibility, "stored 0.0.51/0.0.52 records carrying videoFit normalize with the key dropped, not rejected");
assert.deepEqual(normalizeGameSetupVisibilityFields({ videoFit: { enabled: true }, visibleToleranceRange: true, visibleColliderRadius: true }), { visibleToleranceRange: true, visibleColliderRadius: true }, "legacy videoFit key does not disturb the 0.0.53 field read");
assert.deepEqual(normalizeGameSetupVisibilityFields(Object.assign(Object.create(null), { visibleToleranceRange: true, visibleColliderRadius: false })), { visibleToleranceRange: true, visibleColliderRadius: false }, "null-prototype stored v3 snapshots normalize field-by-field");
for (const hostileSnapshot of [
  null,
  [],
  true,
  { visibleToleranceRange: "true" },
  { visibleToleranceRange: 1, visibleColliderRadius: false },
  { visibleToleranceRange: null, visibleColliderRadius: false },
  { visibleToleranceRange: false, visibleColliderRadius: "false" },
  { visibleToleranceRange: false, visibleColliderRadius: 0 },
  { visibleToleranceRange: false, visibleColliderRadius: null }
]) assert.equal(normalizeGameSetupVisibilityFields(hostileSnapshot), null, `0.0.53 normalization rejects hostile ${JSON.stringify(hostileSnapshot)}`);
const visibilityRoundTrip = JSON.parse(JSON.stringify({ visibleToleranceRange: true, visibleColliderRadius: true }));
assert.deepEqual(normalizeGameSetupVisibilityFields(visibilityRoundTrip), visibilityRoundTrip, "0.0.53 visibility toggles exact round-trip through normalize/serialize");
assert(Object.isFrozen(normalizeGameSetupVisibilityFields(exactVisibility)), "normalized 0.0.53 visibility toggles are frozen");

// 0.0.54 wave-0 Game Setup v3 hazard vignette tuning fields: frozen key list,
// bounds and defaults, exact own-keys guard, forward-compat missing-fields
// defaults, inclusive bound acceptance, out-of-bounds / non-number rejection,
// legacy key drop, and round-trip.
assert.deepEqual(aeroGameSetupHazardVignetteFields, ["hazardVignetteIntensity", "hazardVignettePulseHz", "hazardVignettePulseDepth", "hazardVignetteRampMs", "hazardVignetteDecayMs"]);
assert(Object.isFrozen(aeroGameSetupHazardVignetteFields));
assert.deepEqual(aeroHazardVignetteBounds, [["hazardVignetteIntensity", 0, 1, 0.6], ["hazardVignettePulseHz", 0, 5, 2], ["hazardVignettePulseDepth", 0, 1, 0.35], ["hazardVignetteRampMs", 0, 1000, 150], ["hazardVignetteDecayMs", 0, 3000, 400]]);
assert(Object.isFrozen(aeroHazardVignetteBounds));
const exactHazardVignette = { hazardVignetteIntensity: 0.6, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 };
assert.deepEqual(normalizeGameSetupHazardVignetteFields({}), exactHazardVignette, "v3 snapshot missing the 0.0.54 hazard vignette fields normalizes to exact defaults");
// Forward-compat: an OLD (pre-0.0.54) stored snapshot lacking the fields
// normalizes cleanly to the defaults without rejection.
const legacyPre0054Snapshot = JSON.parse(JSON.stringify({ schema: "aerobeat/game_setup", version: 3, showGameplayGrid: true, guidanceBandMode: "song_beat_grid", noseCameraParallaxEnabled: true, spawnDistanceOverride: { enabled: false, normalSpawnDistanceWorldUnits: 2.6 }, noseCameraRangeXWorldUnits: 0.4, noseCameraRangeYWorldUnits: 0.4, colliderRadius: 0.2, enforceAuthoredDirection: false, directionToleranceDegrees: 15, timingWindowMs: 180, noteScalePercent: 100, obstacleScalePercent: 100, bombScalePercent: 100, markerScalePercent: 100, visibleToleranceRange: true, visibleColliderRadius: false, topRowReachWU: 0.25, bottomRowReachWU: 0.25, guardCountMode: "collision" }));
assert.deepEqual(normalizeGameSetupHazardVignetteFields(legacyPre0054Snapshot), exactHazardVignette, "pre-0.0.54 stored snapshot without hazard vignette fields normalizes cleanly to defaults");
assert.deepEqual(normalizeGameSetupHazardVignetteFields({ hazardVignetteIntensity: 0.6 }), { hazardVignetteIntensity: 0.6, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 }, "partial hazard vignette fields fill the remaining defaults");
assert.deepEqual(normalizeGameSetupHazardVignetteFields(Object.assign(Object.create(null), exactHazardVignette)), exactHazardVignette, "null-prototype stored v3 snapshots normalize hazard vignette field-by-field");
assert.deepEqual(normalizeGameSetupHazardVignetteFields({ ...exactHazardVignette, videoFit: { enabled: true }, unrelated: true }), exactHazardVignette, "removed legacy and unrelated keys are dropped, not rejected");
const inBoundsRoundTrip = JSON.parse(JSON.stringify({ hazardVignetteIntensity: 0.25, hazardVignettePulseHz: 4.5, hazardVignettePulseDepth: 0.9, hazardVignetteRampMs: 250, hazardVignetteDecayMs: 1200 }));
assert.deepEqual(normalizeGameSetupHazardVignetteFields(inBoundsRoundTrip), inBoundsRoundTrip, "in-bounds hazard vignette values exact round-trip through normalize/serialize");
assert(Object.isFrozen(normalizeGameSetupHazardVignetteFields(exactHazardVignette)), "normalized hazard vignette fields are frozen");
// Every bound is inclusive: each minimum and maximum accepts exactly.
for (const [key, minimum, maximum] of aeroHazardVignetteBounds) {
  const atMin = { ...exactHazardVignette, [key]: minimum };
  const atMax = { ...exactHazardVignette, [key]: maximum };
  assert.equal(isGameSetupHazardVignetteFields(atMin), true, `${key} accepts its inclusive minimum ${minimum}`);
  assert.equal(isGameSetupHazardVignetteFields(atMax), true, `${key} accepts its inclusive maximum ${maximum}`);
  assert.deepEqual(normalizeGameSetupHazardVignetteFields(atMin), atMin, `${key} at minimum round-trips`);
  assert.deepEqual(normalizeGameSetupHazardVignetteFields(atMax), atMax, `${key} at maximum round-trips`);
}
for (const value of [
  {},
  null,
  [],
  "0.6",
  { hazardVignetteIntensity: 0.6 },
  { hazardVignetteIntensity: 0.6, hazardVignettePulseHz: 2 },
  { ...exactHazardVignette, hazardVignetteIntensity: 1.000001 },
  { ...exactHazardVignette, hazardVignetteIntensity: -1 },
  { ...exactHazardVignette, hazardVignettePulseHz: 5.5 },
  { ...exactHazardVignette, hazardVignettePulseHz: -0.001 },
  { ...exactHazardVignette, hazardVignettePulseDepth: 1.000001 },
  { ...exactHazardVignette, hazardVignettePulseDepth: -0.1 },
  { ...exactHazardVignette, hazardVignetteRampMs: 1000.5 },
  { ...exactHazardVignette, hazardVignetteRampMs: -1 },
  { ...exactHazardVignette, hazardVignetteDecayMs: 3001 },
  { ...exactHazardVignette, hazardVignetteDecayMs: -0.5 },
  { ...exactHazardVignette, hazardVignetteIntensity: "0.6" },
  { ...exactHazardVignette, hazardVignettePulseHz: true },
  { ...exactHazardVignette, hazardVignettePulseDepth: null },
  { ...exactHazardVignette, hazardVignetteRampMs: Number.NaN },
  { ...exactHazardVignette, hazardVignetteDecayMs: Number.POSITIVE_INFINITY },
  { ...exactHazardVignette, extra: 1 },
  Object.create(exactHazardVignette),
  new (class HazardVignetteFields {}) ()
]) assert.equal(isGameSetupHazardVignetteFields(value), false, `hazard vignette fields reject hostile/out-of-bounds ${JSON.stringify(value)}`);
for (const hostileSnapshot of [
  null,
  [],
  true,
  { hazardVignetteIntensity: 1.000001, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 },
  { hazardVignetteIntensity: -1, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 },
  { hazardVignetteIntensity: 0.6, hazardVignettePulseHz: 5.5, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 },
  { hazardVignetteIntensity: 0.6, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 1000.5, hazardVignetteDecayMs: 400 },
  { hazardVignetteIntensity: 0.6, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 3001 },
  { hazardVignetteIntensity: "0.6", hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 },
  { hazardVignetteIntensity: true, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 },
  { hazardVignetteIntensity: null, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 },
  { hazardVignetteIntensity: Number.NaN, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 },
  { hazardVignetteIntensity: 0.6, hazardVignettePulseHz: Number.POSITIVE_INFINITY, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: 400 },
  { hazardVignetteIntensity: 0.6, hazardVignettePulseHz: 2, hazardVignettePulseDepth: 0.35, hazardVignetteRampMs: 150, hazardVignetteDecayMs: Number.NEGATIVE_INFINITY }
]) assert.equal(normalizeGameSetupHazardVignetteFields(hostileSnapshot), null, `0.0.54 normalization rejects hostile ${JSON.stringify(hostileSnapshot)}`);

const sha1 = { schema: "aerobeat/content_hash", version: 1, algorithm: "sha1", value: "a".repeat(40) };
const sha256 = { schema: "aerobeat/content_hash", version: 1, algorithm: "sha256", value: "b".repeat(64) };
assert.equal(isContentHash(sha1), true);
assert.equal(isContentHash(sha256), true);
assert.equal(isContentHash({ ...sha1, value: "A".repeat(40) }), false);

assert.equal(elementNames.game, "aero-game");
assert.equal(Object.values(elementNames).includes("aerobeat-app"), false);
assert.equal(serviceIds.bodyGrid, "aero.input.body-grid");
assert.equal(serviceIds.beatSaverVendor, "aero.vendor.beatsaver");
assert.equal(serviceIds.contentAuthoring, "aero.content.authoring");
assert.equal(eventNames.contentImportChanged, "aero:content:import-changed");
assert.deepEqual(rulesetIds, ["flow_grid_v1", "flow_colliders_v1", "boxing_semantic_track_v1", "boxing_spatial_grid_v1", "boxing_collider_v1", "boxing_collider_knee_v1", "boxing_collider_vr_v1"]);
for (const rulesetId of rulesetIds) assert.equal(isRulesetId(rulesetId), true);
for (const invalidRulesetId of ["flow_colliders", "FLOW_COLLIDERS_V1", "flow-colliders-v1", " flow_colliders_v1", "boxing_collider", "BOXING_COLLIDER_V1", null]) {
  assert.equal(isRulesetId(invalidRulesetId), false, "ruleset aliases and non-string values reject");
}

// 0.0.52 wave-0 Boxing collider row mapping: exact values at the reach grid,
// center-row pinning, the legacy full-grid invariant at reach 1.0, hostile
// inputs, and determinism.
assert.deepEqual(aeroRowReachBounds, [["topRowReachWU", 0, 1, 0.25], ["bottomRowReachWU", 0, 1, 0.25]]);
assert(Object.isFrozen(aeroRowReachBounds) && Object.isFrozen(aeroGuardCountModes) && Object.isFrozen(boxingColliderRowY(1, { topRowReachWU: 0, bottomRowReachWU: 0 })));
for (const topRowReachWU of [0, 0.25, 0.5, 1.0]) {
  for (const bottomRowReachWU of [0, 0.25, 0.5, 1.0]) {
    const reach = { topRowReachWU, bottomRowReachWU };
    assert.deepEqual(boxingColliderRowY(0, reach), { worldY: 1 + topRowReachWU, athleteY: 1.5 + topRowReachWU }, `top row maps at reach ${topRowReachWU}`);
    assert.deepEqual(boxingColliderRowY(1, reach), { worldY: 1, athleteY: 1.5 }, "center row pins to the exact shoulder anchor regardless of reach");
    assert.deepEqual(boxingColliderRowY(2, reach), { worldY: 1 - bottomRowReachWU, athleteY: 1.5 - bottomRowReachWU }, `bottom row maps at reach ${bottomRowReachWU}`);
  }
}
for (const row of [0, 1, 2]) assert.deepEqual(boxingColliderRowY(row, { topRowReachWU: 1, bottomRowReachWU: 1 }), [{ worldY: 2, athleteY: 2.5 }, { worldY: 1, athleteY: 1.5 }, { worldY: 0, athleteY: 0.5 }][row], "reach 1.0 reproduces the legacy full-grid mapping exactly");
for (const hostileRow of [3, -1, 0.5, "0", null, undefined, NaN]) {
  assert.throws(() => boxingColliderRowY(hostileRow, { topRowReachWU: 0.25, bottomRowReachWU: 0.25 }), TypeError, `hostile row ${String(hostileRow)} rejects`);
}
for (const hostileReach of [
  null,
  undefined,
  [],
  "",
  0,
  { topRowReachWU: 2, bottomRowReachWU: 0.25 },
  { topRowReachWU: -0.1, bottomRowReachWU: 0.25 },
  { topRowReachWU: 1.0001, bottomRowReachWU: 0.25 },
  { topRowReachWU: 0.25, bottomRowReachWU: 1.0001 },
  { topRowReachWU: NaN, bottomRowReachWU: 0.25 },
  { topRowReachWU: 0.25, bottomRowReachWU: Number.POSITIVE_INFINITY },
  { topRowReachWU: "0.25", bottomRowReachWU: 0.25 },
  { topRowReachWU: undefined, bottomRowReachWU: 0.25 },
  { topRowReachWU: 0.25 },
  { topRowReachWU: 0.25, bottomRowReachWU: 0.25, extra: 1 },
  Object.create(null),
  new (class Reach {}) ()
]) {
  assert.throws(() => boxingColliderRowY(0, hostileReach), TypeError, `hostile reach ${JSON.stringify(hostileReach)} rejects`);
}
const repeatedTop = boxingColliderRowY(0, { topRowReachWU: 0.25, bottomRowReachWU: 0.5 });
assert.deepEqual(boxingColliderRowY(0, { topRowReachWU: 0.25, bottomRowReachWU: 0.5 }), repeatedTop, "mapping is deterministic for identical inputs");

// 0.0.52 wave-0 Game Setup v3 Boxing fields: bounds, exact own-keys guard,
// forward-compat normalization, hostile rejection, and round-trip.
assert.deepEqual(aeroGuardCountModes, ["collision", "gesture"]);
assert.equal(defaultGuardCountMode, "collision");
const exactSetupFields = { topRowReachWU: 0.25, bottomRowReachWU: 0.25, guardCountMode: "collision" };
for (const value of [exactSetupFields, { topRowReachWU: 0, bottomRowReachWU: 1, guardCountMode: "gesture" }]) assert.equal(isBoxingColliderSetupFields(value), true, `setup fields accept ${JSON.stringify(value)}`);
for (const value of [
  {},
  null,
  [],
  { ...exactSetupFields, extra: 1 },
  { ...exactSetupFields, topRowReachWU: 1.0001 },
  { ...exactSetupFields, topRowReachWU: -0.1 },
  { ...exactSetupFields, bottomRowReachWU: 1.5 },
  { topRowReachWU: 0.25, guardCountMode: "collision" },
  { bottomRowReachWU: 0.25, guardCountMode: "collision" },
  { topRowReachWU: 0.25, bottomRowReachWU: 0.25 },
  { topRowReachWU: "0.25", bottomRowReachWU: 0.25, guardCountMode: "collision" },
  { ...exactSetupFields, topRowReachWU: Number.NaN },
  { ...exactSetupFields, guardCountMode: "collision " },
  { ...exactSetupFields, guardCountMode: "GESTURE" },
  { ...exactSetupFields, guardCountMode: null },
  Object.create(exactSetupFields),
  new (class SetupFields {}) ()
]) assert.equal(isBoxingColliderSetupFields(value), false, `setup fields reject hostile/out-of-bounds ${JSON.stringify(value)}`);
assert.deepEqual(normalizeBoxingColliderSetupFields({}), exactSetupFields, "v3 snapshot missing the wave-0 fields normalizes to defaults");
assert.deepEqual(normalizeBoxingColliderSetupFields(Object.assign(Object.create(null), { topRowReachWU: 1, bottomRowReachWU: 0.5, guardCountMode: "gesture" })), { topRowReachWU: 1, bottomRowReachWU: 0.5, guardCountMode: "gesture" }, "null-prototype stored v3 snapshots normalize field-by-field");
assert.deepEqual(normalizeBoxingColliderSetupFields({ ...exactSetupFields, unrelated: true, guardCountMode: "gesture" }), { topRowReachWU: 0.25, bottomRowReachWU: 0.25, guardCountMode: "gesture" }, "unrelated v3 fields do not disturb the wave-0 field read");
assert.deepEqual(normalizeBoxingColliderSetupFields({ topRowReachWU: 1, bottomRowReachWU: 0.5 }), { topRowReachWU: 1, bottomRowReachWU: 0.5, guardCountMode: "collision" }, "partial wave-0 fields fill the remaining defaults");
for (const hostileSnapshot of [
  null,
  [],
  "collision",
  { topRowReachWU: 1.0001, bottomRowReachWU: 0.25, guardCountMode: "collision" },
  { topRowReachWU: -0.1, bottomRowReachWU: 0.25, guardCountMode: "collision" },
  { topRowReachWU: 0.25, bottomRowReachWU: "0.25", guardCountMode: "collision" },
  { topRowReachWU: Number.NaN, bottomRowReachWU: 0.25, guardCountMode: "collision" },
  { topRowReachWU: 0.25, bottomRowReachWU: 0.25, guardCountMode: "gesture " },
  { topRowReachWU: 0.25, bottomRowReachWU: 0.25, guardCountMode: "Gesture" },
  { topRowReachWU: 0.25, bottomRowReachWU: 0.25, guardCountMode: null }
]) assert.equal(normalizeBoxingColliderSetupFields(hostileSnapshot), null, `wave-0 normalization rejects hostile ${JSON.stringify(hostileSnapshot)}`);
const setupRoundTrip = JSON.parse(JSON.stringify({ topRowReachWU: 1, bottomRowReachWU: 0.5, guardCountMode: "gesture" }));
assert.deepEqual(normalizeBoxingColliderSetupFields(setupRoundTrip), setupRoundTrip, "wave-0 setup fields exact round-trip through normalize/serialize");
assert(Object.isFrozen(normalizeBoxingColliderSetupFields(exactSetupFields)), "normalized wave-0 setup fields are frozen");
assert.deepEqual(obstacleResults, ["contact", "avoided", "unevaluated_tracking"]);
assert.deepEqual(conversionRecipeIds, ["row_family_balanced_height_v1", "cut_family_source_height_v1"]);
assert.deepEqual(mapModifierIds, ["no_squats", "no_weaves", "any_punch", "cross_body", "no_obstacles", "obstacle_visual_only"], "only the supported map modifiers remain");
assert.deepEqual(boxingActions, ["straight_left", "straight_right", "hook_left", "hook_right", "uppercut_left", "uppercut_right", "guard", "squat", "weave_left", "weave_right"], "ordinary guard and all other Boxing actions remain");
assert.equal(prototypeJudgementDefaults.timingWindowBeforeMs, 180);
assert.equal(prototypeJudgementDefaults.checkpointFreshnessMs, 150);
assert.equal(prototypeJudgementDefaults.straightQualificationMs, 100);
assert.equal(prototypeJudgementDefaults.minimumPunchSpacingMs, 360);

const flowCollidersSummary = JSON.parse(readFileSync(new URL("../fixtures/flow-colliders-public-summary-v1.json", import.meta.url), "utf8"));
assert.equal(isFlowCollidersPublicSummary(flowCollidersSummary), true, "canonical semantic-only fixture accepts");
assert.equal(flowCollidersPublicCountMaximum, 1_000_000);
assert.equal(isFlowCollidersPublicSummary({
  ...flowCollidersSummary,
  latestJudgement: null,
  notes: { hit: 0, miss: flowCollidersPublicCountMaximum },
  bombs: { contact: 0, avoided: 0, unevaluatedTracking: 0 },
  walls: { contact: flowCollidersPublicCountMaximum, avoided: 0, unevaluatedTracking: 0 }
}), true, "empty/latest-null and exact count boundaries accept");
for (const invalid of [
  { ...flowCollidersSummary, rulesetId: "flow_grid_v2" },
  { ...flowCollidersSummary, mode: "flow_colliders" },
  { ...flowCollidersSummary, latestJudgement: { result: "ignored", diagnostics: [] } },
  { ...flowCollidersSummary, latestJudgement: { result: "miss", diagnostics: ["wrong_collider", "wrong_collider"] } },
  { ...flowCollidersSummary, latestJudgement: { result: "miss", diagnostics: ["distance_miss"] } },
  { ...flowCollidersSummary, latestJudgement: { result: "miss", diagnostics: [], eventId: "private" } },
  { ...flowCollidersSummary, notes: { hit: -1, miss: 0 } },
  { ...flowCollidersSummary, notes: { hit: 0.5, miss: 0 } },
  { ...flowCollidersSummary, notes: { hit: flowCollidersPublicCountMaximum + 1, miss: 0 } },
  { ...flowCollidersSummary, bombs: { ...flowCollidersSummary.bombs, wristContacts: 1 } },
  { ...flowCollidersSummary, walls: { ...flowCollidersSummary.walls, noseContacts: 1 } },
  { ...flowCollidersSummary, unexpected: true }
]) assert.equal(isFlowCollidersPublicSummary(invalid), false, "aliases, unbounded counts, and non-contract fields reject");

const forbiddenFlowCollidersFields = [
  "wristX", "wristY", "noseX", "noseY", "coordinates", "segment", "geometry", "radius", "vector",
  "timestampMs", "contactTimestampMs", "poseIdentity", "calibrationId", "sourceId", "frameId", "collisionEvidence"
];
for (const forbiddenField of forbiddenFlowCollidersFields) {
  assert.equal(isFlowCollidersPublicSummary({ ...flowCollidersSummary, [forbiddenField]: "private" }), false, `${forbiddenField} privacy evidence rejects`);
}
const hiddenFlowSummary = { ...flowCollidersSummary };
Object.defineProperty(hiddenFlowSummary, "wristX", { value: 0.5 });
assert.equal(isFlowCollidersPublicSummary(hiddenFlowSummary), false, "hidden private evidence rejects");
const symbolicFlowSummary = { ...flowCollidersSummary, [Symbol("frameId")]: "private" };
assert.equal(isFlowCollidersPublicSummary(symbolicFlowSummary), false, "symbolic private evidence rejects");
let flowSummaryAccessorCalled = false;
const accessorFlowSummary = { ...flowCollidersSummary };
Object.defineProperty(accessorFlowSummary, "notes", { enumerable: true, get() { flowSummaryAccessorCalled = true; return { hit: 0, miss: 0 }; } });
assert.equal(isFlowCollidersPublicSummary(accessorFlowSummary), false);
assert.equal(flowSummaryAccessorCalled, false, "public summary validator must not invoke accessors");
let nestedFlowAccessorCalled = false;
const accessorFlowCounts = { hit: 24, miss: 3 };
Object.defineProperty(accessorFlowCounts, "hit", { enumerable: true, get() { nestedFlowAccessorCalled = true; return 24; } });
assert.equal(isFlowCollidersPublicSummary({ ...flowCollidersSummary, notes: accessorFlowCounts }), false);
assert.equal(nestedFlowAccessorCalled, false, "nested count validator must not invoke accessors");
const fixtureJson = JSON.stringify(flowCollidersSummary);
for (const forbiddenFragment of ["wrist", "nose", "coordinate", "segment", "geometry", "radius", "vector", "timestamp", "pose", "calibration", "source", "frame", "evidence", "eventId"]) {
  assert.equal(fixtureJson.toLowerCase().includes(forbiddenFragment.toLowerCase()), false, `fixture omits private ${forbiddenFragment} data`);
}

assert.deepEqual(gameplaySessionPurposes, ["play", "visual_test"]);
assert.equal(isGameplaySessionPurpose("play"), true);
assert.equal(isGameplaySessionPurpose("visual_test"), true);
assert.equal(isGameplaySessionPurpose("test"), false);

const variantIdentity = {
  schema: "aerobeat/content_variant_identity",
  version: 1,
  packageId: "pkg-1",
  chartId: "chart-1",
  rulesetId: "boxing_spatial_grid_v1",
  recipeId: "cut_family_source_height_v1",
  modifierIds: ["cross_body", "any_punch"],
  mapHash: sha256,
  scoreIdentityHash: sha256,
  ranked: false
};
assert.equal(isContentVariantIdentity(variantIdentity), true, "other supported modifiers remain valid");
for (const invalid of ["crossed_guard", "CROSSED_GUARD", " crossed_guard", null, { id: "crossed_guard" }]) {
  assert.equal(isContentVariantIdentity({ ...variantIdentity, modifierIds: [invalid] }), false, "removed guard modifier and untrusted aliases reject");
}
assert.equal(isContentVariantIdentity({ ...variantIdentity, modifierIds: ["cross_body", "crossed_guard"] }), false, "mixed supported/removed modifiers reject without rewriting signed map identity");
assert.equal(isContentVariantIdentity({ ...variantIdentity, modifierIds: "cross_body" }), false, "modifier identities must be an array");

assert.equal(isBeatSaverMapSummary({
  schema: "aerobeat/beatsaver_map_summary",
  version: 1,
  mapId: "4858",
  name: "Papercut",
  songAuthorName: "Linkin Park",
  levelAuthorName: "mapper",
  durationSeconds: 187,
  coverUrl: "https://cdn.example/cover.png",
  tags: ["rock"]
}), true);

assert.equal(isBeatSaverVersionRef({
  schema: "aerobeat/beatsaver_version_ref",
  version: 1,
  mapId: "4858",
  versionHash: "a".repeat(40),
  downloadUrl: "https://r2cdn.example/map.zip",
  createdAt: "2022-05-12T00:00:00Z",
  difficulties: ["Standard/Expert"]
}), true);

const manifest = {
  schema: "aerobeat/beatmap_source_manifest",
  version: 2,
  sourceProvider: "beatsaver",
  sourceId: "4858",
  sourceVersionHash: "a".repeat(40),
  infoFormat: "v2",
  metadataPath: "Info.dat",
  entries: [{ path: "Expert.dat", kind: "difficulty", byteLength: 42, hash: sha256 }],
  difficulties: [{ id: "Standard/Expert", characteristic: "Standard", difficulty: "Expert", path: "Expert.dat", beatMapFormat: "v3", beatMapVersion: "3.3.0", notePalette: null }],
  totalUncompressedBytes: 42,
  archiveHash: sha1
};
assert.equal(isBeatMapSourceManifest(manifest), true);
assert.equal(isBeatMapSourceManifest({ ...manifest, entries: [{ ...manifest.entries[0], path: "../escape.dat" }] }), false);
assert.equal(isBeatMapSourceManifest({ ...manifest, providerNative: { raw: true } }), false);
assert.equal(isBeatMapSourceManifest({ ...manifest, entries: [{ ...manifest.entries[0], bytes: new Uint8Array([1]) }] }), false);

const persistence = {
  schema: "aerobeat/persistence_handle",
  version: 1,
  storage: "indexeddb",
  namespace: "aerobeat.content.v1",
  key: "pkg-1",
  packageId: "pkg-1",
  packageHash: sha256
};
assert.equal(isPersistenceHandle(persistence), true);
assert.equal(isPersistenceHandle({ ...persistence, database: { providerNative: true } }), false);
assert.equal(contentImportJobStates.includes("converting"), true);
const importJob = {
  schema: "aerobeat/content_import_job_snapshot",
  version: 1,
  jobId: "job-1",
  state: "complete",
  progress: 1,
  sourceId: "4858",
  sourceVersionHash: "a".repeat(40),
  difficultyId: "Standard/Expert",
  errorCode: null,
  errorMessage: null,
  result: persistence
};
assert.equal(isContentImportJobSnapshot(importJob), true);
assert.equal(isContentImportJobSnapshot({ ...importJob, archiveBytes: new Uint8Array([1]) }), false);

const anchor = {
  schema: "aerobeat/body_grid_anchor_snapshot",
  version: 1,
  anchor: "nose",
  calibrationId: "cal-1",
  measurementTimestampMs: 100,
  valid: true,
  confidence: 0.9,
  rawX: 0.5,
  rawY: 0.5,
  x: 0.5,
  y: 0.5,
  cell: 6,
  subcell: 28
};
const guardEvidence = {
  schema: "aerobeat/gameplay_evidence_snapshot",
  version: 1,
  calibrationId: "cal-1",
  measuredSourceFrameId: "epoch:1",
  measurementTimestampMs: 100,
  provenance: "measured",
  activeBoxingActions: ["guard", "squat"],
  anchors: [anchor],
  entries: []
};
assert.equal(isGameplayEvidenceSnapshot(guardEvidence), true, "ordinary guard remains valid alongside other actions");
const kneePoint = { x: -.2, y: 1.4 };
const kneePose = { schema: "aerobeat/measured_knee_pose", version: 1, calibrationId: "cal-1", measuredSourceFrameId: "epoch:1", measurementTimestampMs: 100, legs: [{ side: "left", hip: kneePoint, knee: { x: .2, y: .9 }, ankle: { x: .2, y: 1.5 }, confidence: .9 }] };
assert.equal(isGameplayEvidenceSnapshot({ ...guardEvidence, kneePose }), true, "fresh measured lower-body points may be outside upper-body grid");
assert.equal(isGameplayEvidenceSnapshot({ ...guardEvidence, kneePose: { ...kneePose, legs: [] } }), false, "empty knee pose is absent, never a stale placeholder");
assert.equal(isGameplayEvidenceSnapshot({ ...guardEvidence, kneePose: { ...kneePose, legs: [...kneePose.legs, kneePose.legs[0]] } }), false, "duplicate knee side cannot add a second scored leg");
assert.equal(isGameplayEvidenceSnapshot({ ...guardEvidence, kneePose: { ...kneePose, legs: [{ ...kneePose.legs[0], knee: { x: Number.NaN, y: .9 } }] } }), false, "nonfinite knee geometry cannot reach gameplay");
assert.equal(isGameplayEvidenceSnapshot({ ...guardEvidence, kneePose: { ...kneePose, measuredSourceFrameId: "stale" } }), false, "knee source frame must bind to the same measurement");
assert.equal(isGameplayEvidenceSnapshot({ ...guardEvidence, kneePose, provenance: "frozen", frozenTickId: 1 }), false, "frozen upper-body evidence cannot replay an old knee hit");
for (const invalid of ["crossed_guard", "CROSSED_GUARD", " crossed_guard", null, { action: "crossed_guard" }]) {
  assert.equal(isGameplayEvidenceSnapshot({ ...guardEvidence, activeBoxingActions: [invalid] }), false, "removed guard action and untrusted aliases reject");
}
assert.equal(isGameplayEvidenceSnapshot({ ...guardEvidence, activeBoxingActions: ["guard", "crossed_guard"] }), false, "mixed ordinary/removed guard actions reject");
assert.equal(isGameplayEvidenceSnapshot({ ...guardEvidence, activeBoxingActions: "guard" }), false, "actions must be an array");
const offGridAnchor = {
  ...anchor,
  rawX: -0.2,
  rawY: 1.3,
  x: -0.2,
  y: 1.3,
  cell: null,
  subcell: null
};
const offGridEvidence = {
  schema: "aerobeat/gameplay_evidence_snapshot",
  version: 1,
  calibrationId: "cal-1",
  measuredSourceFrameId: "epoch:off-grid",
  measurementTimestampMs: 100,
  provenance: "measured",
  activeBoxingActions: [],
  anchors: [offGridAnchor],
  entries: []
};
assert.equal(isGameplayEvidenceSnapshot(offGridEvidence), true, "measured gameplay evidence accepts finite off-grid anchors without scoring cells");
assert.equal(isGameplayEvidenceSnapshot(structuredClone(offGridEvidence)), true, "off-grid gameplay evidence remains plain clone-safe data");
assert.equal(isGameplayEvidenceSnapshot({ ...offGridEvidence, anchors: [{ ...offGridAnchor, x: Number.NaN }] }), false, "gameplay evidence rejects nonfinite off-grid anchors");
assert.equal(isGameplayEvidenceSnapshot({ ...offGridEvidence, anchors: [{ ...offGridAnchor, cell: 0 }] }), false, "gameplay evidence rejects off-grid anchors with inconsistent scoring cells");
assert.equal(isGameplayEvidenceSnapshot({ ...offGridEvidence, anchors: [{ ...offGridAnchor, valid: false }] }), false, "gameplay evidence rejects invalid anchors that retain off-grid staged coordinates");
assert.equal(isGameplayEvidenceSnapshot(Object.assign(new (class Evidence {})(), offGridEvidence)), false, "gameplay evidence remains restricted to plain records");
assert.equal(isGameplayEvidenceSnapshot({
  schema: "aerobeat/gameplay_evidence_snapshot",
  version: 1,
  calibrationId: "cal-1",
  measuredSourceFrameId: "epoch:1",
  measurementTimestampMs: 100,
  provenance: "predicted",
  activeBoxingActions: [],
  anchors: [anchor],
  entries: []
}), false);
// 0.0.60 W4: frozen frames hold the last measured frame's identity/timestamp,
// carry no semantic or motion evidence, and are keyed by a per-tick identity.
assert.equal(isGameplayEvidenceSnapshot({
  schema: "aerobeat/gameplay_evidence_snapshot",
  version: 1,
  calibrationId: "cal-1",
  measuredSourceFrameId: "epoch:1",
  measurementTimestampMs: 100,
  provenance: "frozen",
  frozenTickId: 1,
  activeBoxingActions: [],
  anchors: [anchor],
  entries: []
}), true, "a frozen evidence frame with a per-tick identity is valid");
assert.equal(isGameplayEvidenceSnapshot({
  schema: "aerobeat/gameplay_evidence_snapshot",
  version: 1,
  calibrationId: "cal-1",
  measuredSourceFrameId: "epoch:1",
  measurementTimestampMs: 100,
  provenance: "measured",
  frozenTickId: 1,
  activeBoxingActions: [],
  anchors: [anchor],
  entries: []
}), false, "measured frames must not carry a frozenTickId");
assert.equal(isGameplayEvidenceSnapshot({
  schema: "aerobeat/gameplay_evidence_snapshot",
  version: 1,
  calibrationId: "cal-1",
  measuredSourceFrameId: "epoch:1",
  measurementTimestampMs: 100,
  provenance: "frozen",
  activeBoxingActions: [],
  anchors: [anchor],
  entries: []
}), false, "frozen frames require the per-tick identity");
assert.equal(isGameplayEvidenceSnapshot({
  schema: "aerobeat/gameplay_evidence_snapshot",
  version: 1,
  calibrationId: "cal-1",
  measuredSourceFrameId: "epoch:1",
  measurementTimestampMs: 100,
  provenance: "frozen",
  frozenTickId: 0,
  activeBoxingActions: [],
  anchors: [anchor],
  entries: []
}), false, "the per-tick identity is 1-based");
assert.equal(isGameplayEvidenceSnapshot({
  schema: "aerobeat/gameplay_evidence_snapshot",
  version: 1,
  calibrationId: "cal-1",
  measuredSourceFrameId: "epoch:1",
  measurementTimestampMs: 100,
  provenance: "frozen",
  frozenTickId: 1.5,
  activeBoxingActions: [],
  anchors: [anchor],
  entries: []
}), false, "the per-tick identity must be an integer");
assert.equal(isGameplayEvidenceSnapshot({
  schema: "aerobeat/gameplay_evidence_snapshot",
  version: 1,
  calibrationId: "cal-1",
  measuredSourceFrameId: "epoch:1",
  measurementTimestampMs: 100,
  provenance: "frozen",
  frozenTickId: "1",
  activeBoxingActions: [],
  anchors: [anchor],
  entries: []
}), false, "the per-tick identity must be a number");

assert.equal(isGameplayJudgement({
  schema: "aerobeat/gameplay_judgement",
  version: 1,
  eventId: "event-1",
  rulesetId: "boxing_spatial_grid_v1",
  recipeId: "row_family_balanced_height_v1",
  result: "miss",
  beatCenterTimestampMs: 1000,
  evidenceTimestampMs: null,
  timingOffsetMs: null,
  diagnostics: ["no_input"],
  shadow: false
}), true, "legacy version 1 judgement remains accepted");
const committedJudgement = {
  schema: "aerobeat/gameplay_judgement",
  version: 2,
  sessionPurpose: "play",
  eventId: "event-1",
  rulesetId: "boxing_spatial_grid_v1",
  recipeId: "row_family_balanced_height_v1",
  result: "miss",
  beatCenterTimestampMs: 1000,
  committedTimelinePositionMs: 1180,
  evidenceTimestampMs: null,
  timingOffsetMs: null,
  diagnostics: ["no_input"],
  shadow: false
};
assert.equal(isGameplayJudgementV2(committedJudgement), true);
assert.equal(isGameplayJudgement(committedJudgement), true);
const visualTestJudgement = { ...committedJudgement, sessionPurpose: "visual_test" };
assert.equal(isGameplayJudgementV2(visualTestJudgement), true, "real Visual Test judgement truth accepts");
assert.equal(isGameplayJudgement(visualTestJudgement), true, "generic judgement validation admits Visual Test v2 truth");
assert.equal(isGameplayJudgementV2({
  ...committedJudgement,
  rulesetId: "flow_colliders_v1",
  recipeId: null,
  diagnostics: ["wrong_collider"]
}), true, "Flow Colliders exact ruleset and bounded semantic diagnostic accept");
for (const invalid of [
  { ...committedJudgement, sessionPurpose: "test" },
  { ...committedJudgement, sessionPurpose: "visual-test" },
  { ...committedJudgement, sessionPurpose: null },
  { ...committedJudgement, committedTimelinePositionMs: -1 },
  { ...committedJudgement, committedTimelinePositionMs: Number.POSITIVE_INFINITY },
  { ...committedJudgement, diagnostics: ["no_input", "no_input"] },
  { ...committedJudgement, synthetic: true },
  { ...committedJudgement, result: "perfect" }
]) assert.equal(isGameplayJudgementV2(invalid), false, "synthetic, ambiguous, or unbounded judgement truth rejects");
// 4-tier scoring results are accepted; the legacy "hit" alias is also accepted.
assert.equal(isGameplayJudgementV2({ ...committedJudgement, result: "great" }), true, "4-tier great result accepts");
assert.equal(isGameplayJudgementV2({ ...committedJudgement, result: "good" }), true, "4-tier good result accepts");
assert.equal(isGameplayJudgementV2({ ...committedJudgement, result: "almost" }), true, "4-tier almost result accepts");
assert.equal(isGameplayJudgementV2({ ...committedJudgement, result: "hit" }), true, "legacy hit result still accepts");
const missingCommitment = { ...committedJudgement }; Reflect.deleteProperty(missingCommitment, "committedTimelinePositionMs");
assert.equal(isGameplayJudgementV2(missingCommitment), false);
let judgementAccessorCalled = false;
const accessorJudgement = { ...committedJudgement };
Object.defineProperty(accessorJudgement, "committedTimelinePositionMs", { enumerable: true, get() { judgementAccessorCalled = true; return 1180; } });
assert.equal(isGameplayJudgementV2(accessorJudgement), false);
assert.equal(isGameplayJudgement(accessorJudgement), false);
assert.equal(judgementAccessorCalled, false, "version 2 judgement validators must not invoke accessors");
let diagnosticAccessorCalled = false;
const accessorDiagnostics = [];
Object.defineProperty(accessorDiagnostics, "0", { enumerable: true, get() { diagnosticAccessorCalled = true; return "no_input"; } });
accessorDiagnostics.length = 1;
assert.equal(isGameplayJudgementV2({ ...committedJudgement, diagnostics: accessorDiagnostics }), false);
assert.equal(diagnosticAccessorCalled, false, "version 2 judgement diagnostics must not invoke accessors");
const extraDiagnosticProperty = ["no_input"]; extraDiagnosticProperty.extra = true;
assert.equal(isGameplayJudgementV2({ ...committedJudgement, diagnostics: extraDiagnosticProperty }), false);

const obstacleOutcome = {
  schema: "aerobeat/obstacle_outcome",
  version: 1,
  eventId: "flow-obstacle-1",
  rulesetId: "flow_colliders_v1",
  result: "contact",
  intervalStartTimestampMs: 37039.99938964844,
  intervalEndTimestampMs: 37064.99938964844,
  committedTimelinePositionMs: 37065,
  firstContactTimelinePositionMs: 37040,
  contactDurationMs: 25,
  contactEpisodeId: "session-1:obstacle-episode:1",
  evidenceFrameId: "frame-2",
  calibrationId: "cal-1",
  consequenceApplied: true
};
assert.equal(isObstacleOutcome(obstacleOutcome), true);
assert.equal(isObstacleOutcome({ ...obstacleOutcome, rulesetId: "flow_grid_v2" }), false, "retired Flow Grid ruleset rejects");
assert.equal(isObstacleOutcome({ ...obstacleOutcome, rulesetId: "flow_grid_v1" }), false);
assert.equal(isObstacleOutcome({ ...obstacleOutcome, intervalEndTimestampMs: obstacleOutcome.intervalStartTimestampMs }), false);
assert.equal(isObstacleOutcome({ ...obstacleOutcome, contactDurationMs: 26 }), false);
assert.equal(isObstacleOutcome({ ...obstacleOutcome, noseX: 0.5 }), false);
const avoidedObstacle = { ...obstacleOutcome, result: "avoided", firstContactTimelinePositionMs: null, contactDurationMs: 0, contactEpisodeId: null, evidenceFrameId: null, calibrationId: null, consequenceApplied: false };
assert.equal(isObstacleOutcome(avoidedObstacle), true);
assert.equal(isObstacleOutcome({ ...avoidedObstacle, consequenceApplied: true }), false);

assert.equal(isCountdownSnapshot({
  schema: "aerobeat/countdown_snapshot",
  version: 1,
  state: "three",
  reason: "tracking_resume",
  value: 3,
  timestampMs: 200,
  gameplayTimeFrozen: true,
  calibrationId: "cal-2"
}), true);

assert.equal(isGameplaySessionSnapshot({
  schema: "aerobeat/gameplay_session_snapshot",
  version: 1,
  sessionId: "session-1",
  state: "playing",
  timestampMs: 1000,
  timelinePositionMs: 250,
  packageId: "pkg-1",
  chartId: "chart-1",
  calibrationId: "cal-2",
  rulesetId: "boxing_semantic_track_v1",
  recipeId: "row_family_balanced_height_v1",
  ranked: false,
  pauseReason: null
}), true, "legacy version 1 session remains accepted");
const visualTestSession = {
  schema: "aerobeat/gameplay_session_snapshot",
  version: 2,
  sessionId: "session-test-1",
  state: "playing",
  purpose: "visual_test",
  timestampMs: 1000,
  timelinePositionMs: 250,
  packageId: "pkg-1",
  chartId: "chart-1",
  calibrationId: null,
  rulesetId: "flow_grid_v1",
  recipeId: null,
  ranked: false,
  pauseReason: null
};
assert.equal(isGameplaySessionSnapshotV2(visualTestSession), true);
assert.equal(isGameplaySessionSnapshot(visualTestSession), true);
assert.equal(isGameplaySessionSnapshotV2({ ...visualTestSession, state: "paused_manual" }), true, "menu pause retains visual-test purpose");
for (const invalid of [
  { ...visualTestSession, ranked: true },
  { ...visualTestSession, calibrationId: "cal-forbidden" },
  { ...visualTestSession, state: "calibrating" },
  { ...visualTestSession, state: "countdown" },
  { ...visualTestSession, state: "paused_tracking" },
  { ...visualTestSession, purpose: "test" },
  { ...visualTestSession, sessionId: "x".repeat(257) },
  { ...visualTestSession, syntheticJudgements: [] }
]) assert.equal(isGameplaySessionSnapshotV2(invalid), false, "visual test cannot become ranked/calibrated/judgement-bearing truth");
const normalPlaySession = { ...visualTestSession, purpose: "play", calibrationId: "cal-2", state: "countdown" };
assert.equal(isGameplaySessionSnapshotV2(normalPlaySession), true, "normal Play retains calibration/countdown lifecycle");
let sessionAccessorCalled = false;
const accessorSession = { ...visualTestSession };
Object.defineProperty(accessorSession, "purpose", { enumerable: true, get() { sessionAccessorCalled = true; return "visual_test"; } });
assert.equal(isGameplaySessionSnapshotV2(accessorSession), false);
assert.equal(isGameplaySessionSnapshot(accessorSession), false);
assert.equal(sessionAccessorCalled, false, "version 2 session validators must not invoke accessors");
const explicitTestStart = { schema: "aerobeat/gameplay_session_start", version: 1, purpose: "visual_test" };
assert.equal(isGameplaySessionStartRequest(explicitTestStart), true);
assert.equal(isGameplaySessionStartRequest({ ...explicitTestStart, purpose: "play" }), true);
assert.equal(isGameplaySessionStartRequest({ ...explicitTestStart, purpose: "test" }), false);
assert.equal(isGameplaySessionStartRequest({ ...explicitTestStart, package: {} }), false);
assert.equal(isGameplaySessionStartRequest({ ...explicitTestStart, purpose: "play", input: "xr" }), true, "camera-free XR Play start");
assert.equal(isGameplaySessionStartRequest({ ...explicitTestStart, input: "camera" }), true);
assert.equal(isGameplaySessionStartRequest({ ...explicitTestStart, input: "hands" }), false);
let startAccessorCalled = false;
const accessorStart = { ...explicitTestStart };
Object.defineProperty(accessorStart, "purpose", { enumerable: true, get() { startAccessorCalled = true; return "visual_test"; } });
assert.equal(isGameplaySessionStartRequest(accessorStart), false);
assert.equal(startAccessorCalled, false, "start request validator must not invoke accessors");

assert.equal(isGameCapabilities({
  schema: "aerobeat/game_capabilities",
  version: 1,
  secureContext: true,
  camera: true,
  fullscreen: true,
  autoplay: false,
  webgl2: true,
  indexedDb: true,
  worker: true,
  directBeatSaverCors: true,
  localZipImport: true,
  limitations: ["autoplay_gesture_required"]
}), true);
const container = {
  schema: "aerobeat/container_snapshot",
  version: 1,
  widthCssPx: 640,
  heightCssPx: 360,
  devicePixelRatio: 2,
  visible: true,
  fullscreen: false
};
assert.equal(isContainerSnapshot(container), true);
assert.equal(isContainerSnapshot({ ...container, viewportWidth: 1920 }), false);
const fullscreen = {
  schema: "aerobeat/fullscreen_snapshot",
  version: 1,
  supported: true,
  active: false,
  requestPending: true,
  errorCode: null
};
assert.equal(isFullscreenSnapshot(fullscreen), true);
assert.equal(isFullscreenSnapshot({ ...fullscreen, owner: "parent" }), false);
const directCommand = { schema: "aerobeat/game_command", version: 1, commandId: "command-1", type: "start", payload: null };
const directEvent = { schema: "aerobeat/game_event", version: 1, eventId: "event-1", type: "ready", timestampMs: 0, payload: null };
assert.equal(isGameCommand(directCommand), true, "legacy null Start remains normal Play");
assert.equal(isGameCommand({ ...directCommand, payload: explicitTestStart }), true, "explicit visual-test Start is valid");
assert.equal(isGameCommand({ ...directCommand, payload: { ...explicitTestStart, purpose: "test" } }), false);
assert.equal(isGameCommand({ ...directCommand, payload: {} }), false, "Start does not accept ambiguous payloads");
assert.equal(isGameCommand({ ...directCommand, type: "test", payload: null }), false, "visual test is a bounded Start purpose, not an alias command");
assert.equal(isGameCommand({ ...directCommand, unexpected: true }), false);
assert.equal(isGameEvent(directEvent), true);
assert.equal(isGameEvent({ ...directEvent, unexpected: true }), false);
assert.equal(isAssetPolicy(defaultAssetPolicy), true);
const mediaLease = {
  schema: "aerobeat/media_lease_snapshot",
  version: 1,
  ownerInstanceId: "game-1",
  generation: 2,
  state: "owned",
  resources: ["camera", "audio"]
};
assert.equal(isMediaLeaseSnapshot(mediaLease), true);
assert.equal(isMediaLeaseSnapshot({ ...mediaLease, tracks: [] }), false);
const tuningIdentity = {
  schema: "aerobeat/prototype_tuning_identity",
  version: 1,
  profileId: "aero.converter.canonical",
  profileVersion: "1.0.0",
  contentHash: "c".repeat(64),
  class: "converter_regeneration",
  regenerationRequired: true
};
assert.equal(isPrototypeTuningIdentity(tuningIdentity), true, "pending converter identity is valid");
assert.equal(isPrototypeTuningIdentity({ ...tuningIdentity, regenerationRequired: false }), true, "applied converter identity is valid after provenance matches");
for (const profileClass of ["live_visual", "between_run_ruleset"]) {
  assert.equal(isPrototypeTuningIdentity({ ...tuningIdentity, class: profileClass, regenerationRequired: false }), true);
  assert.equal(isPrototypeTuningIdentity({ ...tuningIdentity, class: profileClass, regenerationRequired: true }), false, `${profileClass} cannot require regeneration`);
}
for (const missingField of Object.keys(tuningIdentity)) {
  const missing = { ...tuningIdentity };
  Reflect.deleteProperty(missing, missingField);
  assert.equal(isPrototypeTuningIdentity(missing), false, `missing ${missingField} rejects`);
}
assert.equal(isPrototypeTuningIdentity({ ...tuningIdentity, unexpected: true }), false);
assert.equal(isPrototypeTuningIdentity({ ...tuningIdentity, profileId: "x".repeat(257) }), false);
assert.equal(isPrototypeTuningIdentity({ ...tuningIdentity, profileVersion: "x".repeat(257) }), false);
assert.equal(isPrototypeTuningIdentity({ ...tuningIdentity, contentHash: `sha256:${"c".repeat(64)}` }), false);
assert.equal(isPrototypeTuningIdentity({ ...tuningIdentity, contentHash: "C".repeat(64) }), false);
assert.equal(isPrototypeTuningIdentity({ ...tuningIdentity, profileId: new Uint8Array([1]) }), false);
class TuningIdentity { constructor() { Object.assign(this, tuningIdentity); } }
assert.equal(isPrototypeTuningIdentity(new TuningIdentity()), false);
const symbolicTuning = { ...tuningIdentity, [Symbol("extra")]: true };
assert.equal(isPrototypeTuningIdentity(symbolicTuning), false);
const hiddenTuning = { ...tuningIdentity };
Object.defineProperty(hiddenTuning, "hidden", { value: true });
assert.equal(isPrototypeTuningIdentity(hiddenTuning), false);
let tuningGetterCalled = false;
const accessorTuning = { ...tuningIdentity };
Object.defineProperty(accessorTuning, "profileId", { enumerable: true, get() { tuningGetterCalled = true; return "unsafe"; } });
assert.equal(isPrototypeTuningIdentity(accessorTuning), false);
assert.equal(tuningGetterCalled, false, "tuning predicate must not invoke accessors");

const provenance = {
  schema: "aerobeat/content_provenance",
  version: 1,
  sourceProvider: "beatsaver",
  sourceId: "4858",
  sourceVersionHash: "a".repeat(40),
  sourceDifficulty: "Expert",
  recipeVersion: "1",
  sourceEventIds: ["event-1"]
};
assert.equal(isContentProvenance(provenance), true);
assert.equal(isContentProvenance({ ...provenance, converterProfile: tuningIdentity }), false, "content provenance exact shape remains strict");
let provenanceGetterCalled = false;
const accessorProvenance = { ...provenance };
Object.defineProperty(accessorProvenance, "sourceId", { enumerable: true, get() { provenanceGetterCalled = true; return "unsafe"; } });
assert.equal(isContentProvenance(accessorProvenance), false);
assert.equal(provenanceGetterCalled, false, "content provenance must not invoke accessors");
assert.equal(isThemeDescriptor({
  schema: "aerobeat/theme_descriptor",
  version: 1,
  id: "default",
  themeVersion: "1",
  tokens: {
    leftHandColor: "#0A84FF",
    rightHandColor: "#3DBE63",
    guardColor: "#8B5CF6",
    obstacleColor: "#E5484D",
    receptorColor: "rgba(215,244,255,.3)",
    approachLeadMs: 1500,
    targetStartScale: 0.4,
    targetHitScale: 1,
    approachEasing: "linear",
    hitEasing: "ease-out",
    missEasing: "ease-in"
  },
  contentHash: sha256
}), true);
assert.equal(isBackgroundSuggestion({
  schema: "aerobeat/background_suggestion",
  version: 1,
  source: "song",
  kind: "image",
  url: "https://cdn.example/background.webp",
  hash: sha256,
  themeId: "default"
}), true);

console.log("Gameplay, content, session, BeatSaver, theme, and host contract validation passed.");
