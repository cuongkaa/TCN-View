import {
  applyBodyImpulse,
  bodyPointInverseMass,
  INV_NODE_MASS,
  SEGMENTS,
  tmp,
} from './lanyardMath';

export function solveSegment(state, i, dt, cfg) {
  const { nodes, body } = state;
  const pA = nodes[i];
  const invA = i === 0 ? 0 : INV_NODE_MASS;
  const isCard = i === SEGMENTS - 1;
  const rW = tmp.g;
  let pB = nodes[i + 1];
  if (isCard) {
    rW.copy(body.hang).applyQuaternion(body.quaternion);
    pB = tmp.b.copy(body.position).add(rW);
  }
  const diff = tmp.a.subVectors(pB, pA);
  const dist = diff.length();
  const stretch = dist - state.rest;
  if (stretch <= 0 || dist < 1e-9) return;
  const dir = diff.divideScalar(dist);
  const invB = isCard ? bodyPointInverseMass(body, rW, dir) : INV_NODE_MASS;
  const vel = (dist - state.lengths[i]) / dt;
  const lam =
    (cfg.hold * Math.tanh((cfg.stiffness * stretch) / cfg.hold) +
      cfg.spring * stretch +
      cfg.bandDamping * Math.max(0, vel)) *
      dt *
      dt -
    state.impulses[i];
  if (lam <= 0) return;
  const c = Math.min(stretch / (invA + invB), lam);
  state.impulses[i] += c;
  if (invA) pA.addScaledVector(dir, c * invA);
  if (isCard) applyBodyImpulse(body, rW, dir.multiplyScalar(-c));
  else pB.addScaledVector(dir, -c * invB);
}

export function solveGrab(body, grab, target) {
  const rW = tmp.g.copy(grab.local).applyQuaternion(body.quaternion);
  const d = tmp.a.copy(target).sub(body.position).sub(rW);
  const len = d.length();
  if (len < 1e-9) return;
  const dir = d.divideScalar(len);
  applyBodyImpulse(body, rW, dir.multiplyScalar(len / bodyPointInverseMass(body, rW, dir)));
}
