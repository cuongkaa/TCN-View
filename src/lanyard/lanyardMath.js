import * as THREE from 'three';

export const SEGMENTS = 4;
export const INV_NODE_MASS = 20;
export const SUBSTEP = 1 / 960;
export const SOLVER_ITERS = 2;

export const tmp = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
  d: new THREE.Vector3(),
  e: new THREE.Vector3(),
  f: new THREE.Vector3(),
  g: new THREE.Vector3(),
  pin: new THREE.Vector3(),
  q: new THREE.Quaternion(),
  r: new THREE.Quaternion(),
};

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function applyInertiaTensor(body, worldTorque, out) {
  tmp.r.copy(body.quaternion).invert();
  out.copy(worldTorque).applyQuaternion(tmp.r);
  out.set(
    out.x * body.inverseInertia.x,
    out.y * body.inverseInertia.y,
    out.z * body.inverseInertia.z
  );
  return out.applyQuaternion(body.quaternion);
}

export function integrateQuat(q, omegaDt) {
  const { x, y, z, w } = q;
  q.x += 0.5 * (omegaDt.x * w + omegaDt.y * z - omegaDt.z * y);
  q.y += 0.5 * (omegaDt.y * w + omegaDt.z * x - omegaDt.x * z);
  q.z += 0.5 * (omegaDt.z * w + omegaDt.x * y - omegaDt.y * x);
  q.w += 0.5 * (-omegaDt.x * x - omegaDt.y * y - omegaDt.z * z);
  q.normalize();
}

export function bodyPointInverseMass(body, localOffsetWorld, dir) {
  const rCross = tmp.c.crossVectors(localOffsetWorld, dir);
  return 1 / body.mass + rCross.dot(applyInertiaTensor(body, rCross, tmp.d));
}

export function applyBodyImpulse(body, localOffsetWorld, impulse) {
  body.position.addScaledVector(impulse, 1 / body.mass);
  integrateQuat(
    body.quaternion,
    applyInertiaTensor(body, tmp.e.crossVectors(localOffsetWorld, impulse), tmp.f)
  );
}
