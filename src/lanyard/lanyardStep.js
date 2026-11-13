import { applyInertiaTensor, integrateQuat, SEGMENTS, SOLVER_ITERS, SUBSTEP, tmp } from './lanyardMath';
import { solveGrab, solveSegment } from './lanyardSolver';

export function stepPhysics(state, dt, cfg, elapsed) {
  const { nodes, previous, velocities, body, grab } = state;
  const steps = Math.max(1, Math.min(32, Math.ceil(dt / SUBSTEP)));
  const h = dt / steps;
  const bx = cfg.breeze * (0.65 * Math.sin(elapsed * 0.7) + 0.35 * Math.sin(elapsed * 1.9 + 1.3));
  const bz = cfg.breeze * (0.5 * Math.cos(elapsed * 0.5 + 0.8) + 0.25 * Math.sin(elapsed * 1.3));
  const nD = Math.exp(-cfg.nodeDrag * h);
  const lD = Math.exp(-cfg.linearDrag * h);
  const aD = Math.exp(-cfg.angularDrag * h);

  for (let s = 0; s < steps; s++) {
    for (let i = 1; i < SEGMENTS; i++) {
      velocities[i].y -= cfg.gravity * h;
      velocities[i].x += bx * h;
      velocities[i].z += bz * h;
      previous[i].copy(nodes[i]);
      nodes[i].addScaledVector(velocities[i], h);
    }
    body.previous.copy(body.position);
    body.previousQuaternion.copy(body.quaternion);

    const q = body.quaternion;
    if (grab) {
      const qErr = tmp.q.copy(grab.rotation).multiply(tmp.r.copy(q).invert());
      if (qErr.w < 0) qErr.set(-qErr.x, -qErr.y, -qErr.z, -qErr.w);
      const tq = tmp.a
        .set(qErr.x, qErr.y, qErr.z)
        .multiplyScalar(2 * cfg.grip)
        .addScaledVector(body.angular, -cfg.gripDamping);
      body.angular.addScaledVector(applyInertiaTensor(body, tq, tmp.b), h);
    }

    const up = tmp.a.set(0, 1, 0).applyQuaternion(q);
    const refF = tmp.b.set(-up.x * up.z, -up.y * up.z, 1 - up.z * up.z);
    if (refF.lengthSq() > 0.001) {
      const ang = Math.atan2(
        tmp.e.crossVectors(refF, tmp.d.set(0, 0, 1).applyQuaternion(q)).dot(up),
        refF.dot(tmp.d)
      );
      let da = ang - state.twistRaw;
      if (da > Math.PI) da -= Math.PI * 2;
      else if (da < -Math.PI) da += Math.PI * 2;
      state.twist += da;
      state.twistRaw = ang;
    }

    if (!grab) {
      body.angular.addScaledVector(
        up,
        (cfg.twist * (state.turn - state.twist) - cfg.twistDamping * body.angular.dot(up)) * h
      );
    }

    body.velocity.y -= cfg.gravity * h;
    body.velocity.x += bx * 0.35 * h;
    body.velocity.z += bz * 0.35 * h;
    body.position.addScaledVector(body.velocity, h);
    integrateQuat(body.quaternion, tmp.f.copy(body.angular).multiplyScalar(h));

    state.impulses.fill(0);
    if (grab) tmp.pin.lerpVectors(grab.from, grab.target, (s + 1) / steps);
    for (let it = 0; it < SOLVER_ITERS; it++) {
      for (let i = 0; i < SEGMENTS; i++) solveSegment(state, i, h, cfg);
      if (grab) solveGrab(body, grab, tmp.pin);
    }

    for (let i = 1; i < SEGMENTS; i++) {
      const v = velocities[i].subVectors(nodes[i], previous[i]).divideScalar(h).multiplyScalar(nD);
      v.multiplyScalar(1 / (1 + cfg.nodeAir * v.length() * h));
    }

    body.velocity.subVectors(body.position, body.previous).divideScalar(h);
    const dq = tmp.q.copy(body.previousQuaternion).invert().premultiply(body.quaternion);
    body.angular.set(dq.x, dq.y, dq.z).multiplyScalar((2 / h) * (dq.w < 0 ? -1 : 1));

    const nrm = tmp.a.set(0, 0, 1).applyQuaternion(body.quaternion);
    const vn = body.velocity.dot(nrm);
    const vt = tmp.b.copy(body.velocity).addScaledVector(nrm, -vn);
    vt.multiplyScalar(1 / (1 + cfg.air * vt.length() * h));
    body.velocity
      .copy(vt)
      .addScaledVector(nrm, vn / (1 + cfg.broadside * Math.abs(vn) * h))
      .multiplyScalar(lD);
    body.angular.multiplyScalar(aD / (1 + cfg.spinAir * body.angular.length() * h));

    if (body.velocity.lengthSq() > 3600) body.velocity.setLength(60);
    if (body.angular.lengthSq() > 1600) body.angular.setLength(40);

    nodes[SEGMENTS].copy(body.hang).applyQuaternion(body.quaternion).add(body.position);
    for (let i = 0; i < SEGMENTS; i++) state.lengths[i] = nodes[i].distanceTo(nodes[i + 1]);
  }

  if (grab) grab.from.copy(grab.target);
  let energy = body.velocity.lengthSq() + body.angular.lengthSq() * 0.3;
  for (let i = 1; i < SEGMENTS; i++) energy += velocities[i].lengthSq() * 0.05;
  state.calm = energy < 2e-4 ? state.calm + dt : 0;
}
