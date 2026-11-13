import * as THREE from 'three';
import { clamp, lerp } from './lanyardMath';

export const CARD_SIZES = { portrait: [1.6, 2.4], landscape: [2.25, 1.6] };
export const ANCHOR_POS = { left: 0.27, center: 0.5, right: 0.73 };
export const CARD_DEPTH = 0.018;
export const BEVEL = 0.007;
export const RIBBON_STEPS = 72;
export const RING_RADIUS = 0.095;
export const RING_TUBE = 0.0135;
export const CLASP_RING_RADIUS = 0.036;
export const CLASP_RING_TUBE = 0.0105;
export const HANG_OFFSET = 0.095;
export const STRAP_BASE_WIDTH = 0.36;
export const RIBBON_PROFILE = [0, 0.07, 0.93, 1];
export const RIBBON_NORMALS = [-0.95, -0.28, 0.28, 0.95];
export const RIBBON_NORMAL_ANGLES = RIBBON_NORMALS.map((a) => [Math.cos(a), Math.sin(a)]);

export const METALS = {
  silver: { color: '#d9dce2', roughness: 0.16 },
  gold: { color: '#e4b965', roughness: 0.2 },
  graphite: { color: '#4d4f55', roughness: 0.28 },
};

export function getCardMetrics(orientation, cornerRadius) {
  const [width, height] = CARD_SIZES[orientation] || CARD_SIZES.portrait;
  const radius = lerp(0.03, Math.min(width, height) * 0.2, clamp(cornerRadius, 0, 1));
  const slot = { width: 0.34, height: 0.07, y: height / 2 - 0.13 };
  const ringY = height / 2 - 0.055;
  return { width, height, radius, slot, ringY, hangY: ringY + HANG_OFFSET };
}

function roundedRectPath(path, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  const k = rad * 0.4477;
  path.moveTo(x + rad, y);
  path.lineTo(x + w - rad, y);
  path.bezierCurveTo(x + w - k, y, x + w, y + k, x + w, y + rad);
  path.lineTo(x + w, y + h - rad);
  path.bezierCurveTo(x + w, y + h - k, x + w - k, y + h, x + w - rad, y + h);
  path.lineTo(x + rad, y + h);
  path.bezierCurveTo(x + k, y + h, x, y + h - k, x, y + h - rad);
  path.lineTo(x, y + rad);
  path.bezierCurveTo(x, y + k, x + k, y, x + rad, y);
}

export function createCardGeometries(metrics) {
  const { width, height, radius, slot } = metrics;
  const outer = new THREE.Shape();
  roundedRectPath(outer, -width / 2 + BEVEL, -height / 2 + BEVEL, width - BEVEL * 2, height - BEVEL * 2, Math.max(radius - BEVEL, 0.005));

  const hole = new THREE.Path();
  roundedRectPath(hole, -slot.width / 2 - BEVEL, slot.y - slot.height / 2 - BEVEL, slot.width + BEVEL * 2, slot.height + BEVEL * 2, slot.height / 2 + BEVEL);
  outer.holes.push(hole);

  const body = new THREE.ExtrudeGeometry(outer, {
    depth: CARD_DEPTH,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 5,
    curveSegments: 24,
  });
  body.translate(0, 0, -CARD_DEPTH / 2);

  const face = new THREE.ShapeGeometry(outer, 24);
  const pos = face.getAttribute('position');
  const uv = face.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + width / 2) / width, (pos.getY(i) + height / 2) / height);
  }
  uv.needsUpdate = true;
  return { body, face };
}

export function createClaspGeometry(strapWidth) {
  const s = new THREE.Shape();
  const w = strapWidth * 1.16;
  roundedRectPath(s, -w / 2 + 0.014, -0.061, w - 0.028, 0.122, 0.024);
  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 6,
    curveSegments: 10,
  });
  geom.translate(0, 0, -0.01);
  return geom;
}

export function createRibbonGeometry(steps) {
  const cols = RIBBON_PROFILE.length;
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(steps * cols * 3), 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(steps * cols * 3), 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(steps * cols * 2), 2));
  const idx = [];
  for (let i = 0; i < steps - 1; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j;
      idx.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
    }
  }
  geom.setIndex(idx);
  return geom;
}

export function createStudioEnv(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0.035, 0.035, 0.04);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const mats = [];
  const addPanel = (intensity, pos, scale, rotY = 0) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(intensity, intensity, intensity) });
    mats.push(mat);
    const m = new THREE.Mesh(box, mat);
    m.position.set(...pos);
    m.scale.set(...scale);
    if (rotY) m.rotation.y = rotY;
    scene.add(m);
  };
  // High-contrast front & overhead studio softboxes for crisp specular highlights
  addPanel(3.6, [-7, 6, 8], [6, 12, 1], 0.5);
  addPanel(4.5, [5.5, 4.5, 8.5], [6, 12, 1], -0.4);
  addPanel(2.0, [10, 2, -6], [5, 10, 1], -0.4);
  addPanel(3.0, [2, 12, 4], [14, 2, 14]);
  addPanel(0.4, [0, -14, 0], [20, 1, 20]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(scene, 0.04);
  pmrem.dispose();
  box.dispose();
  mats.forEach((m) => m.dispose());
  return rt;
}

export function createWovenNormalMap() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const sample = (x, y) => Math.sin((((x % 8) + 8) % 8) / 8 * Math.PI) * Math.sin((((y % 8) + 8) % 8) / 8 * Math.PI);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x - 1, y) - sample(x + 1, y)) * 1.4;
      const dy = (sample(x, y - 1) - sample(x, y + 1)) * 1.4;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      data[i] = ((dx / len) * 0.5 + 0.5) * 255;
      data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
