// @ts-check

import assert from "node:assert/strict";
import { createDirectionalFrame } from "@aerobeat/web-contracts/directional-frame";
import {
  createResolvedEquipmentPose,
  equipmentEulerDegreesToQuaternion,
  gloveObbGeometry,
  isNormalizedEquipmentQuaternion,
  resolveSaberCapsule,
  saberCapsuleGeometry
} from "../src/equipment-pose-contracts.js";

/** @typedef {import("../src/equipment-pose-contracts.js").AeroVector3} AeroVector3 */
/** @typedef {import("../src/equipment-pose-contracts.js").AeroQuaternion} AeroQuaternion */

/** @param {number} actual @param {number} expected */
function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);
}
/** @param {AeroVector3} actual @param {AeroVector3} expected */
function vectorNear(actual, expected) {
  near(actual.x, expected.x);
  near(actual.y, expected.y);
  near(actual.z, expected.z);
}
/** @param {AeroQuaternion} actual @param {AeroQuaternion} expected */
function orientationNear(actual, expected) {
  assert.ok(isNormalizedEquipmentQuaternion(actual));
  // q and -q encode the same rotation, including at the 180-degree boundary.
  near(Math.abs(actual.x * expected.x + actual.y * expected.y + actual.z * expected.z + actual.w * expected.w), 1);
}

const origin = { x: 4.25, y: 1.7, z: -8.5 };
const point = { x: -1.2, y: 0.65, z: -3.4 };
const vector = { x: 0.7, y: -0.4, z: 1.25 };
const inputBefore = JSON.stringify({ origin, point, vector });
const configIdentity = {
  schema: /** @type {const} */ ("aerobeat/equipment_config_identity"),
  version: /** @type {const} */ (1),
  algorithm: /** @type {const} */ ("sha256"),
  value: "a".repeat(64)
};

for (let clock = 1; clock <= 12; clock += 1) {
  const frame = createDirectionalFrame(clock, origin);
  assert.equal(frame.clockPosition, clock);
  assert.equal(frame.headingDegrees, (clock % 12) * 30);
  assert.ok(Object.isFrozen(frame));
  assert.ok(Object.isFrozen(frame.origin));
  vectorNear(frame.pointToLane(frame.pointToWorld(point)), point);
  vectorNear(frame.pointToWorld(frame.pointToLane(point)), point);
  vectorNear(frame.vectorToLane(frame.vectorToWorld(vector)), vector);
  vectorNear(frame.vectorToWorld(frame.vectorToLane(vector)), vector);
  assert.equal(frame.pointToWorld(point).y, point.y + origin.y);
  assert.equal(frame.vectorToWorld(vector).y, vector.y);
  vectorNear(frame.pointToWorld({ x: 0, y: 0, z: 0 }), origin);
  vectorNear(frame.vectorToWorld(vector), createDirectionalFrame(clock).vectorToWorld(vector));
  assert.ok(Object.isFrozen(frame.pointToWorld(point)));
  assert.ok(Object.isFrozen(frame.vectorToLane(vector)));

  for (const mode of /** @type {const} */ (["flow", "boxing"])) {
    const pose = createResolvedEquipmentPose({
      role: mode === "flow" ? "left_wrist" : "right_wrist",
      mode,
      anchor: point,
      scale: 1.35,
      orientation: equipmentEulerDegreesToQuaternion({ x: 27, y: -41, z: 63 }),
      geometryIdentity: mode === "flow" ? saberCapsuleGeometry.identity : gloveObbGeometry.identity,
      configIdentity
    });
    const poseBefore = JSON.stringify(pose);
    const worldPose = frame.poseToWorld(pose);
    for (const transformed of [worldPose, frame.poseToLane(pose)]) {
      assert.equal(transformed.role, pose.role);
      assert.equal(transformed.mode, pose.mode);
      assert.equal(transformed.scale, pose.scale);
      assert.equal(transformed.geometryIdentity, pose.geometryIdentity);
      assert.deepEqual(transformed.configIdentity, pose.configIdentity);
      assert.ok(Object.isFrozen(transformed));
      assert.ok(Object.isFrozen(transformed.anchor));
      assert.ok(Object.isFrozen(transformed.orientation));
      assert.ok(Object.isFrozen(transformed.configIdentity));
    }
    for (const restored of [frame.poseToLane(worldPose), frame.poseToWorld(frame.poseToLane(pose))]) {
      vectorNear(restored.anchor, pose.anchor);
      orientationNear(restored.orientation, pose.orientation);
    }
    if (mode === "flow") {
      // The canonical +X capsule, tilted on all axes, verifies quaternion order
      // and yaw sign independently of point/vector inverse cancellation.
      const laneCapsule = resolveSaberCapsule(pose);
      const worldCapsule = resolveSaberCapsule(worldPose);
      vectorNear(worldCapsule.start, frame.pointToWorld(laneCapsule.start));
      vectorNear(worldCapsule.end, frame.pointToWorld(laneCapsule.end));
      vectorNear(worldCapsule.axis, frame.vectorToWorld(laneCapsule.axis));
      near(worldCapsule.radius, laneCapsule.radius);
    }
    assert.equal(JSON.stringify(pose), poseBefore);
  }
}
assert.equal(JSON.stringify({ origin, point, vector }), inputBefore);

for (const [clock, expected] of /** @type {Array<[number, AeroVector3]>} */ ([
  [12, { x: 0, y: 0, z: -1 }],
  [3, { x: 1, y: 0, z: 0 }],
  [6, { x: 0, y: 0, z: 1 }],
  [9, { x: -1, y: 0, z: 0 }]
])) {
  vectorNear(createDirectionalFrame(clock).vectorToWorld({ x: 0, y: 0, z: -1 }), expected);
}
vectorNear(createDirectionalFrame(1).vectorToWorld({ x: 0, y: 0, z: -1 }), { x: 0.5, y: 0, z: -Math.sqrt(3) / 2 });

const snapshotFrame = createDirectionalFrame(3, origin);
origin.x = 99;
origin.y = 99;
origin.z = 99;
vectorNear(snapshotFrame.pointToWorld({ x: 0, y: 0, z: 0 }), { x: 4.25, y: 1.7, z: -8.5 });
assert.throws(() => Object.assign(snapshotFrame, { clockPosition: 6 }), TypeError);
assert.throws(() => Object.assign(snapshotFrame.origin, { y: 99 }), TypeError);
vectorNear(createDirectionalFrame(12).pointToWorld(point), point);

for (const clock of [0, 13, -1, 1.5, NaN, Infinity, "3", null]) {
  assert.throws(() => createDirectionalFrame(clock), /directional_frame_clock_invalid/u);
}
for (const invalid of [null, {}, { x: 0, y: 0 }, { x: NaN, y: 0, z: 0 }, { x: 0, y: Infinity, z: 0 }, { x: 0, y: 0, z: "1" }]) {
  assert.throws(() => createDirectionalFrame(12, invalid), /directional_frame_origin_invalid/u);
  for (const transform of [snapshotFrame.pointToWorld, snapshotFrame.pointToLane, snapshotFrame.vectorToWorld, snapshotFrame.vectorToLane]) {
    assert.throws(() => transform(invalid), /directional_frame_vector_invalid/u);
  }
}
assert.throws(() => snapshotFrame.poseToWorld({}), /resolved_equipment_pose_invalid/u);
assert.throws(() => snapshotFrame.poseToLane({}), /resolved_equipment_pose_invalid/u);
console.log("Directional frame checks passed: all 12 headings, points/vectors, origin snapshot/Y, and canonical equipment pose/capsule transforms.");
