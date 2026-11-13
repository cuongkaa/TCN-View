import * as THREE from 'three';

export function attachLanyardInput({ canvas, camera, rigGroup, hitMeshes, state, flipCard, kickLoop }) {
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let clickTrack = null;
  let hovered = false;

  const updateRay = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
  };

  const hitCard = () => {
    rigGroup.updateMatrixWorld();
    return raycaster.intersectObjects(hitMeshes, true)[0] || null;
  };

  const onDown = (e) => {
    if (e.button > 0) return;
    updateRay(e);
    const hit = hitCard();
    if (!hit) return;
    state.grab = {
      local: hit.point.clone().sub(state.body.position).applyQuaternion(state.body.quaternion.clone().invert()),
      rotation: state.body.quaternion.clone(),
      reach: hit.distance,
      from: hit.point.clone(),
      target: hit.point.clone(),
    };
    clickTrack = {
      startX: e.clientX,
      startY: e.clientY,
      maxDelta: 0,
      time: performance.now(),
      point: hit.point.clone(),
    };
    try { canvas.setPointerCapture?.(e.pointerId); } catch {}
    canvas.style.cursor = 'grabbing';
    e.preventDefault();
    kickLoop();
  };

  const onMove = (e) => {
    updateRay(e);
    if (state.grab) {
      if (clickTrack) {
        const delta = Math.hypot(e.clientX - clickTrack.startX, e.clientY - clickTrack.startY);
        if (delta > clickTrack.maxDelta) clickTrack.maxDelta = delta;
      }
      raycaster.ray.at(state.grab.reach, state.grab.target);
      kickLoop();
    } else if (e.pointerType !== 'touch') {
      hovered = !!hitCard();
      canvas.style.cursor = hovered ? 'grab' : '';
    }
  };

  const onUp = (e) => {
    if (!state.grab) return;
    state.grab = null;
    if (clickTrack) {
      const endDist = Math.hypot(e.clientX - clickTrack.startX, e.clientY - clickTrack.startY);
      const duration = performance.now() - clickTrack.time;
      if (clickTrack.maxDelta < 16 && endDist < 16 && duration < 650) {
        flipCard(clickTrack.point);
      }
    }
    clickTrack = null;
    try { canvas.releasePointerCapture?.(e.pointerId); } catch {}
    canvas.style.cursor = hovered && e.pointerType !== 'touch' ? 'grab' : '';
    kickLoop();
  };

  const onTouchStart = (e) => {
    if (e.touches.length === 1) {
      updateRay(e.touches[0]);
      if (hitCard()) e.preventDefault();
    }
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('lostpointercapture', onUp);
  canvas.addEventListener('touchstart', onTouchStart, { passive: false });

  return () => {
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onUp);
    canvas.removeEventListener('lostpointercapture', onUp);
    canvas.removeEventListener('touchstart', onTouchStart);
  };
}
