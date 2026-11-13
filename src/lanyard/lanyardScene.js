import * as THREE from 'three';
import {
  CARD_DEPTH,
  CLASP_RING_RADIUS,
  CLASP_RING_TUBE,
  createCardGeometries,
  createClaspGeometry,
  createRibbonGeometry,
  createStudioEnv,
  createWovenNormalMap,
  getCardMetrics,
  METALS,
  RIBBON_STEPS,
  RING_RADIUS,
  RING_TUBE,
  STRAP_BASE_WIDTH,
} from './lanyardGeometry';
import { makeCanvasTexture } from './lanyardTextures';

export function buildLanyardRig(container, anisotropy) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  const canvas = renderer.domElement;
  canvas.className = 'lanyard-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const envRT = createStudioEnv(renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 200);
  const rigGroup = new THREE.Group();
  scene.add(rigGroup);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(-2.5, 4, 6);
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.9);
  rimLight.position.set(3.5, 0.5, 4);

  // Dedicated specular highlight light for the lanyard strap
  const strapSpecLight = new THREE.DirectionalLight(0xf5f8ff, 2.6);
  strapSpecLight.position.set(2.8, 5.5, 7.5);
  strapSpecLight.target.position.set(1.8, 1.2, 0);
  scene.add(keyLight, rimLight, strapSpecLight, strapSpecLight.target);

  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 1024;
  frontCanvas.height = 1536;
  const backCanvas = document.createElement('canvas');
  backCanvas.width = 1024;
  backCanvas.height = 1536;
  const strapCanvas = document.createElement('canvas');
  strapCanvas.width = 256;
  strapCanvas.height = 1024;

  const frontTex = makeCanvasTexture(frontCanvas, anisotropy);
  const backTex = makeCanvasTexture(backCanvas, anisotropy);
  const strapTex = makeCanvasTexture(strapCanvas, anisotropy);
  strapTex.flipY = false;
  strapTex.wrapS = THREE.RepeatWrapping;
  strapTex.wrapT = THREE.RepeatWrapping;

  const wovenNormal = createWovenNormalMap();
  const metrics = getCardMetrics('portrait', 0.25);
  const cardGeoms = createCardGeometries(metrics);
  const strapWidth = STRAP_BASE_WIDTH * 0.95;

  const edgeMat = new THREE.MeshPhysicalMaterial({ color: '#111827', roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.06 });
  const frontMat = new THREE.MeshPhysicalMaterial({ map: frontTex, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.85 });
  const backMat = new THREE.MeshPhysicalMaterial({ map: backTex, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.85 });
  const metalMat = new THREE.MeshStandardMaterial({ color: METALS.silver.color, metalness: 0.9, roughness: METALS.silver.roughness });
  const strapMat = new THREE.MeshPhysicalMaterial({
    map: strapTex,
    normalMap: wovenNormal,
    normalScale: new THREE.Vector2(0.2, 0.2),
    roughness: 0.22,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    sheen: 0.9,
    sheenRoughness: 0.25,
    sheenColor: new THREE.Color(0xdce8ff),
    envMapIntensity: 2.5,
    side: THREE.DoubleSide,
  });

  const bodyMesh = new THREE.Mesh(cardGeoms.body, edgeMat);
  const frontMesh = new THREE.Mesh(cardGeoms.face, frontMat);
  frontMesh.position.z = CARD_DEPTH / 2 + 0.008;
  const backMesh = new THREE.Mesh(cardGeoms.face, backMat);
  backMesh.position.z = -(CARD_DEPTH / 2 + 0.008);
  backMesh.rotation.y = Math.PI;

  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(RING_RADIUS, RING_TUBE, 18, 72), metalMat);
  ringMesh.position.y = metrics.ringY;
  ringMesh.rotation.y = Math.PI / 2 - 0.7;

  const cardGroup = new THREE.Group();
  cardGroup.add(bodyMesh, frontMesh, backMesh, ringMesh);

  const claspMesh = new THREE.Mesh(createClaspGeometry(strapWidth), metalMat);
  claspMesh.position.y = 0.107;
  const claspRingMesh = new THREE.Mesh(new THREE.TorusGeometry(CLASP_RING_RADIUS, CLASP_RING_TUBE, 14, 40), metalMat);
  const claspGroup = new THREE.Group();
  claspGroup.add(claspMesh, claspRingMesh);

  const ribbonMesh = new THREE.Mesh(createRibbonGeometry(RIBBON_STEPS), strapMat);
  ribbonMesh.frustumCulled = false;

  rigGroup.add(cardGroup, claspGroup, ribbonMesh);

  return {
    renderer,
    canvas,
    scene,
    envRT,
    camera,
    rigGroup,
    cardGroup,
    claspGroup,
    bodyMesh,
    frontMesh,
    backMesh,
    ringMesh,
    claspMesh,
    claspRingMesh,
    ribbonMesh,
    frontCanvas,
    backCanvas,
    strapCanvas,
    frontTex,
    backTex,
    strapTex,
    wovenNormal,
    edgeMat,
    frontMat,
    backMat,
    metalMat,
    strapMat,
    metrics,
    strapWidth,
  };
}

export function getPhysicsConfig(reduced) {
  const g = 48;
  const e = 0.7;
  const d = 0.35;
  return {
    gravity: g,
    hold: g * (2.2 + (5.5 - 2.2) * e),
    stiffness: g * 40,
    spring: g * (0.1 + (0.4 - 0.1) * e) * 4,
    bandDamping: g * (0.3 + (0.08 - 0.3) * e) * 4,
    linearDrag: 0.25 * Math.pow(16, d),
    angularDrag: 0.5 * Math.pow(12, d),
    air: 0.15,
    broadside: 0.5,
    spinAir: 0.03,
    nodeDrag: 2,
    nodeAir: 0.2,
    twist: 30,
    twistDamping: 3,
    grip: 40,
    gripDamping: 6,
    breeze: reduced ? 0 : 0.1,
  };
}

export function disposeLanyardRig(rig) {
  [
    rig.bodyMesh,
    rig.frontMesh,
    rig.backMesh,
    rig.ringMesh,
    rig.claspMesh,
    rig.claspRingMesh,
    rig.ribbonMesh,
  ].forEach((m) => m?.geometry?.dispose());
  [rig.edgeMat, rig.frontMat, rig.backMat, rig.metalMat, rig.strapMat].forEach((m) => m.dispose());
  [rig.frontTex, rig.backTex, rig.strapTex, rig.wovenNormal].forEach((t) => t.dispose());
  rig.envRT.dispose();
  rig.renderer.dispose();
  rig.canvas.parentNode?.removeChild(rig.canvas);
}

export function syncLanyardLayout(rig, state, isMobile) {
  const { camera, metrics } = rig;
  const container = rig.canvas.parentElement;
  if (!container) return null;
  camera.aspect = Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight);
  const fovRad = (camera.fov * Math.PI) / 180;
  const cardHeightRatio = isMobile ? 0.46 : 0.5;
  const dist = metrics.height / (2 * cardHeightRatio) / Math.tan(fovRad / 2);
  const worldH = 2 * dist * Math.tan(fovRad / 2);
  const worldW = worldH * camera.aspect;
  camera.position.set(0, 0, dist);
  camera.updateProjectionMatrix();
  state.anchor.set(((isMobile ? 0.5 : 0.73) - 0.5) * worldW, worldH / 2 + 0.08, 0);
  state.nodes[0].copy(state.anchor);
  return { worldH, worldW };
}
