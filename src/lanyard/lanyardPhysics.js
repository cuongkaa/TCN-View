import * as THREE from 'three';
import { SEGMENTS, tmp } from './lanyardMath';

export function createPhysicsState() {
  const vecList = () => Array.from({ length: SEGMENTS + 1 }, () => new THREE.Vector3());
  return {
    nodes: vecList(),
    previous: vecList(),
    velocities: vecList(),
    lengths: new Float64Array(SEGMENTS),
    impulses: new Float64Array(SEGMENTS),
    rest: 1,
    anchor: new THREE.Vector3(),
    body: {
      position: new THREE.Vector3(),
      previous: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      previousQuaternion: new THREE.Quaternion(),
      angular: new THREE.Vector3(),
      mass: 1,
      inverseInertia: new THREE.Vector3(1, 1, 1),
      hang: new THREE.Vector3(),
    },
    grab: null,
    turn: 0,
    twist: 0,
    twistRaw: 0,
    calm: 0,
  };
}

export function resetPhysicsState(state, dims, swingIntro) {
  const { nodes, previous, velocities, body, anchor } = state;
  const startAngle = swingIntro ? 0.24 : 0;
  nodes[0].copy(anchor);
  for (let i = 1; i <= SEGMENTS; i++) {
    nodes[i].copy(nodes[i - 1]);
    nodes[i].x += Math.sin(startAngle) * state.rest;
    nodes[i].y -= Math.cos(startAngle) * state.rest;
  }
  body.quaternion.identity();
  if (swingIntro) body.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), startAngle);
  body.hang.set(0, dims.hangY, 0);
  body.position.copy(nodes[SEGMENTS]).sub(tmp.a.copy(body.hang).applyQuaternion(body.quaternion));
  body.previous.copy(body.position);
  body.previousQuaternion.copy(body.quaternion);
  body.velocity.set(swingIntro ? -1.4 : 0, 0, 0);
  body.angular.set(0, 0, swingIntro ? -1.2 : 0);
  for (let i = 0; i <= SEGMENTS; i++) {
    previous[i].copy(nodes[i]);
    velocities[i].set(0, 0, 0);
  }
  state.lengths.fill(state.rest);
  state.turn = 0;
  state.twist = 0;
  state.twistRaw = 0;
  state.calm = 0;
}

export function updateCardInertia(state, dims, strapLen) {
  state.rest = strapLen / SEGMENTS;
  const { width: w, height: h } = dims;
  const t = 0.032;
  state.body.mass = 1;
  state.body.inverseInertia.set(12 / (h * h + t * t), 12 / (w * w + t * t), 12 / (w * w + h * h));
  state.body.hang.set(0, dims.hangY, 0);
}
