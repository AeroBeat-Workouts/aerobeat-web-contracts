// @ts-check

import { isFiniteNumber } from "./contract-guards.js";
import {
  createResolvedEquipmentPose,
  equipmentEulerDegreesToQuaternion,
  isEquipmentVector3,
  multiplyEquipmentQuaternions
} from "./equipment-pose-contracts.js";

/** @typedef {import("./equipment-pose-contracts.js").AeroVector3} AeroVector3 */
/** @typedef {import("./equipment-pose-contracts.js").AeroResolvedEquipmentPose} AeroResolvedEquipmentPose */
/**
 * @typedef {Readonly<{
 *   clockPosition: number,
 *   headingDegrees: number,
 *   origin: AeroVector3,
 *   pointToWorld: (point: unknown) => AeroVector3,
 *   pointToLane: (point: unknown) => AeroVector3,
 *   vectorToWorld: (vector: unknown) => AeroVector3,
 *   vectorToLane: (vector: unknown) => AeroVector3,
 *   poseToWorld: (pose: unknown) => AeroResolvedEquipmentPose,
 *   poseToLane: (pose: unknown) => AeroResolvedEquipmentPose
 * }>} AeroDirectionalFrame
 */

/** @param {unknown} value @returns {AeroVector3} */
function requireVector(value) {
  if (!isEquipmentVector3(value)) throw new TypeError("directional_frame_vector_invalid");
  return value;
}

/**
 * A lane's local forward is -Z. Clock headings run clockwise from 12 (0 degrees)
 * through 3 (+X), 6 (+Z), and 9 (-X). Only points include the snapshot origin;
 * vectors and equipment orientation rotate without translation. Y is unchanged
 * by rotation and relative to the explicit origin for points. No calibration is
 * inferred or rewritten.
 *
 * This does not make existing world-axis collider depth extensions lane-safe.
 * Runtime must explicitly put measured equipment and targets in the same frame,
 * respecting the existing collider settings.
 *
 * @param {unknown} clockPosition Integer 1 through 12.
 * @param {unknown} [origin] World origin of the lane, default (0, 0, 0).
 * @returns {AeroDirectionalFrame}
 */
export function createDirectionalFrame(clockPosition, origin = { x: 0, y: 0, z: 0 }) {
  if (!isFiniteNumber(clockPosition) || !Number.isInteger(clockPosition) || clockPosition < 1 || clockPosition > 12) {
    throw new RangeError("directional_frame_clock_invalid");
  }
  if (!isEquipmentVector3(origin)) throw new TypeError("directional_frame_origin_invalid");
  const snapshot = Object.freeze({ x: origin.x, y: origin.y, z: origin.z });
  const headingDegrees = (clockPosition % 12) * 30;
  const radians = headingDegrees * Math.PI / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  // Canonical right-handed quaternion yaw is the negative clockwise heading.
  const worldRotation = equipmentEulerDegreesToQuaternion({ x: 0, y: -headingDegrees, z: 0 });
  const laneRotation = equipmentEulerDegreesToQuaternion({ x: 0, y: headingDegrees, z: 0 });

  /** @param {unknown} value @param {number} direction @returns {AeroVector3} */
  function rotate(value, direction) {
    const vector = requireVector(value);
    return Object.freeze(requireVector({
      x: cosine * vector.x - direction * sine * vector.z,
      y: vector.y,
      z: direction * sine * vector.x + cosine * vector.z
    }));
  }

  /** @param {unknown} value @returns {AeroVector3} */
  function pointToWorld(value) {
    const rotated = rotate(value, 1);
    return Object.freeze(requireVector({
      x: rotated.x + snapshot.x,
      y: rotated.y + snapshot.y,
      z: rotated.z + snapshot.z
    }));
  }

  /** @param {unknown} value @returns {AeroVector3} */
  function pointToLane(value) {
    const point = requireVector(value);
    return rotate({ x: point.x - snapshot.x, y: point.y - snapshot.y, z: point.z - snapshot.z }, -1);
  }

  /** @param {unknown} value @param {boolean} toWorld @returns {AeroResolvedEquipmentPose} */
  function transformPose(value, toWorld) {
    const pose = createResolvedEquipmentPose(value);
    return createResolvedEquipmentPose({
      ...pose,
      anchor: toWorld ? pointToWorld(pose.anchor) : pointToLane(pose.anchor),
      orientation: multiplyEquipmentQuaternions(toWorld ? worldRotation : laneRotation, pose.orientation)
    });
  }

  return Object.freeze({
    clockPosition,
    headingDegrees,
    origin: snapshot,
    pointToWorld,
    pointToLane,
    vectorToWorld: (vector) => rotate(vector, 1),
    vectorToLane: (vector) => rotate(vector, -1),
    poseToWorld: (pose) => transformPose(pose, true),
    poseToLane: (pose) => transformPose(pose, false)
  });
}
