import * as THREE from 'three';
import { SEGMENTS } from './lanyardMath';

export function makeCanvasTexture(canvas, anisotropy) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

export function loadImageCached(cache, url) {
  if (!url) return Promise.resolve(null);
  if (cache.has(url)) return cache.get(url);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
  cache.set(url, p);
  return p;
}

export function paintCardFace(canvas, img, bgHex = '#ffffff') {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (!img) return;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}

export function paintStrapCanvas(canvas, img, bgHex = '#0c0f17') {
  const strapWidthPx = 256;
  canvas.width = strapWidthPx;

  if (!img) {
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    return 2;
  }

  // Draw the image rotated 90 degrees so it runs along the strap length (height).
  // Original image (bandd.webp): 2170 x 725.
  // The actual graphic text & logo content bounds:
  // - Horizontal content in img (Logo start -> 'Ka' end): X = 362 to X = 1812 (span 1450px)
  // - Vertical text height in img: Y = 216 to Y = 506 (span 290px, center Y = 361)
  //
  // To ensure the full branding "Logo + CuongKa" fits completely within the visible strap
  // without 'Ka' being clipped off-screen at the top:
  // 1) Target text height across the ribbon width: ~100px (occupying a bold, readable ~39% of 256px strap)
  // 2) The full text sequence (Logo + Cuong + Ka) finishes well below the top of the viewport
  // 3) Centers text horizontally across the ribbon: text center Y (361) aligns exactly to strapWidthPx / 2
  const textContentHeight = 290;
  const targetTextHeightPx = 100;
  const scale = targetTextHeightPx / textContentHeight;

  const drawW = img.width * scale;
  const drawH = img.height * scale;

  // Align horizontal ribbon center:
  // Rotated 90 deg clockwise: canvas X = offsetX + drawH - imgY * scale
  // We want imgY = 361 to map to canvas X = strapWidthPx / 2
  const offsetX = (strapWidthPx / 2) - (drawH - 361 * scale);

  // Bottom offset on canvas above clasp:
  // We want the logo start (imgX = 362) to begin at canvas Y = 28px
  const startY = 28;
  const offsetY = startY - 362 * scale;

  // Canvas height provides comfortable spacing between repeats along the ribbon
  const canvasH = 720;
  canvas.height = canvasH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvasH / strapWidthPx;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, strapWidthPx, canvasH);

  ctx.save();
  ctx.translate(offsetX + drawH, offsetY);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(img, 0, 0, drawW, drawH);
  ctx.restore();

  return canvasH / strapWidthPx;
}

const R = new THREE.Vector3();
const z = new THREE.Vector3();
const samplePts = [];
const acrossTrack = [];
const V = {
  up: new THREE.Vector3(),
  tangent: new THREE.Vector3(),
  toCamera: new THREE.Vector3(),
  across: new THREE.Vector3(),
  facing: new THREE.Vector3(),
  end: new THREE.Vector3(),
  basis: new THREE.Matrix4(),
};
const tmpVec = new THREE.Vector3(1, 0, 0);

export function updateRibbonMesh({
  curve,
  geom,
  steps,
  width,
  strapAspect,
  profile,
  normalAngles,
  camera,
  state,
  claspGroup,
}) {
  const e = state.nodes[SEGMENTS];
  const t = 0.236;
  let n = 3;
  for (; n > 0 && state.nodes[n].distanceTo(e) < t * 1.1; ) n--;
  let r = V.up.subVectors(state.nodes[n], e);
  if (r.lengthSq() < 1e-8) r.set(0, 1, 0).applyQuaternion(state.body.quaternion);
  r.normalize();
  R.copy(e).addScaledVector(r, t);
  z.copy(e).addScaledVector(r, 0.0885);

  curve.points.length = 0;
  for (let i = 0; i <= n; i++) curve.points.push(state.nodes[i]);
  curve.points.push(R, z);
  curve.updateArcLengths();

  while (samplePts.length < steps) samplePts.push(new THREE.Vector3());
  while (acrossTrack.length < steps) acrossTrack.push(new THREE.Vector3());

  for (let i = 0; i < steps; i++) curve.getPointAt(i / (steps - 1), samplePts[i]);

  const totalLen = curve.getLength();
  const a = 1 - R.distanceTo(z) / Math.max(totalLen, 0.001);
  const posAttr = geom.getAttribute('position');
  const normAttr = geom.getAttribute('normal');
  const uvAttr = geom.getAttribute('uv');
  const u = profile.length;
  const d = state.rest * SEGMENTS;
  const f = d / (width * strapAspect);
  const p = width / Math.max(1, totalLen / Math.max(d, 0.001)) ** 0.35;
  const { tangent: m, toCamera: h, across: g, facing: _ } = V;

  for (let i = 0; i < steps; i++) {
    m.subVectors(samplePts[Math.min(steps - 1, i + 1)], samplePts[Math.max(0, i - 1)]);
    if (m.lengthSq() < 1e-12) m.set(0, -1, 0);
    m.normalize();
    h.subVectors(camera.position, samplePts[i]).normalize();
    let tVec = acrossTrack[i].crossVectors(h, m);
    if (tVec.lengthSq() < 1e-10) tVec.copy(i > 0 ? acrossTrack[i - 1] : tmpVec.set(1, 0, 0));
    tVec.normalize();
    if (i > 0 && tVec.dot(acrossTrack[i - 1]) < 0) tVec.negate();

    const twistAngle = -state.twist * Math.min(1, (i / (steps - 1)) / a) ** 1.3;
    _.crossVectors(m, tVec);
    g.copy(tVec).multiplyScalar(Math.cos(twistAngle)).addScaledVector(_, Math.sin(twistAngle));
    _.crossVectors(m, g);

    const pt = samplePts[i];
    const vCoord = (1 - i / (steps - 1)) * f;
    for (let j = 0; j < u; j++) {
      const idx = i * u + j;
      const offset = (profile[j] - 0.5) * p;
      const [cNorm, dNorm] = normalAngles[j];
      posAttr.setXYZ(idx, pt.x + g.x * offset, pt.y + g.y * offset, pt.z + g.z * offset);
      normAttr.setXYZ(idx, _.x * cNorm + g.x * dNorm, _.y * cNorm + g.y * dNorm, _.z * cNorm + g.z * dNorm);
      uvAttr.setXY(idx, 1 - profile[j], vCoord);
    }
  }

  V.end.copy(g);
  posAttr.needsUpdate = true;
  normAttr.needsUpdate = true;
  uvAttr.needsUpdate = true;

  if (claspGroup) {
    g.copy(V.end).addScaledVector(r, -V.end.dot(r)).normalize();
    _.crossVectors(g, r).normalize();
    V.basis.makeBasis(g, r, _);
    claspGroup.quaternion.setFromRotationMatrix(V.basis);
    claspGroup.position.copy(e);
  }
}

export function loadLanyardTextures(rig, assets, isMobile, isAlive, onReady) {
  const cache = new Map();
  const fUrl = isMobile ? assets.frontMobile : assets.frontDesktop;
  const bUrl = isMobile ? assets.backMobile : assets.backDesktop;
  Promise.all([
    loadImageCached(cache, fUrl),
    loadImageCached(cache, bUrl),
    loadImageCached(cache, assets.strap),
  ]).then(([fImg, bImg, sImg]) => {
    if (!isAlive()) return;
    paintCardFace(rig.frontCanvas, fImg, '#0b1224');
    rig.frontTex.needsUpdate = true;
    paintCardFace(rig.backCanvas, bImg, '#0b1224');
    rig.backTex.needsUpdate = true;
    const aspect = paintStrapCanvas(rig.strapCanvas, sImg, '#0c0f17');
    
    // Dispose old texture to prevent WebGL dimension mismatch errors on canvas resize
    rig.strapTex.dispose();
    const newTex = makeCanvasTexture(rig.strapCanvas, rig.frontTex.anisotropy || 8);
    newTex.flipY = false;
    newTex.wrapS = THREE.RepeatWrapping;
    newTex.wrapT = THREE.RepeatWrapping;
    rig.strapTex = newTex;
    rig.strapMat.map = newTex;
    rig.strapMat.needsUpdate = true;
    
    onReady(aspect);
  });
}
