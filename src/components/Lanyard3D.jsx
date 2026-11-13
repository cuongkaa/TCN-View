import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { LANYARD_ASSETS } from '../data/portfolioData';
import { clamp, SEGMENTS, tmp } from '../lanyard/lanyardMath';
import { createPhysicsState, resetPhysicsState, updateCardInertia } from '../lanyard/lanyardPhysics';
import { stepPhysics } from '../lanyard/lanyardStep';
import { RIBBON_NORMAL_ANGLES, RIBBON_PROFILE, RIBBON_STEPS } from '../lanyard/lanyardGeometry';
import { loadLanyardTextures, updateRibbonMesh } from '../lanyard/lanyardTextures';
import { buildLanyardRig, disposeLanyardRig, getPhysicsConfig, syncLanyardLayout } from '../lanyard/lanyardScene';
import { attachLanyardInput } from '../lanyard/lanyardInput';

export default function Lanyard3D({ isMobile = false, intro = true, className = '' }) {
  const containerRef = useRef(null);
  const isMobileRef = useRef(isMobile);
  const introRef = useRef(intro);
  const syncRef = useRef(null);
  isMobileRef.current = isMobile;
  introRef.current = intro;

  useEffect(() => {
    syncRef.current?.();
  }, [isMobile, intro]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const rig = buildLanyardRig(container, 8);
    if (!rig) return;

    const {
      renderer,
      canvas,
      scene,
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
    } = rig;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = createPhysicsState();
    const curve = new THREE.CatmullRomCurve3([], false, 'centripetal');

    let strapAspect = 2, rafId = 0, visible = true, alive = true, elapsed = 0;
    let lastTime = performance.now(), introOffset = 0, introStart = null, introReady = false;
    let nextFlip = 5 + Math.random() * 6, autoFlipping = false;

    const renderFrame = () => {
      cardGroup.position.copy(state.body.position);
      cardGroup.quaternion.copy(state.body.quaternion);
      updateRibbonMesh({
        curve,
        geom: ribbonMesh.geometry,
        steps: RIBBON_STEPS,
        width: rig.strapWidth,
        strapAspect,
        profile: RIBBON_PROFILE,
        normalAngles: RIBBON_NORMAL_ANGLES,
        camera,
        state,
        claspGroup,
      });
      renderer.render(scene, camera);
    };

    loadLanyardTextures(rig, LANYARD_ASSETS, isMobile, () => alive, (aspect) => {
      strapAspect = aspect;
      renderFrame();
      kickLoop();
    });

    const syncLayout = () => {
      const info = syncLanyardLayout(rig, state, isMobileRef.current);
      if (!info) return;
      const strapLen = info.worldH * (isMobileRef.current ? 0.28 : 0.27);
      updateCardInertia(state, rig.metrics, strapLen);
      if (!introReady) {
        introReady = true;
        const shouldSwing = introRef.current && !reduced;
        resetPhysicsState(state, rig.metrics, shouldSwing);
        introOffset = 0;
        rigGroup.position.x = 0;
      }
      renderFrame();
    };

    const flipCard = (hitPoint, impulse = 9) => {
      const up = tmp.a.set(0, 1, 0).applyQuaternion(state.body.quaternion);
      let dir = state.turn > 0 ? -1 : 1;
      if (state.turn === 0) {
        const toCam = tmp.c.subVectors(hitPoint, camera.position).normalize();
        dir = tmp.b.subVectors(hitPoint, state.body.position).cross(toCam).dot(up) < 0 ? -1 : 1;
      }
      state.turn = state.turn === 0 ? Math.PI * dir : 0;
      state.body.angular.addScaledVector(up, impulse * dir);
    };

    const cfg = getPhysicsConfig(reduced);
    const tick = (now) => {
      rafId = 0;
      if (!alive || !visible) return;
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;
      if (introOffset > 0 && introRef.current) {
        if (introStart === null) introStart = now;
        const p = clamp((now - introStart) / 140, 0, 1);
        rigGroup.position.x = introOffset * (1 - Math.pow(1 - p, 3));
        if (p === 1) introOffset = 0;
      }
      if (!reduced && !state.grab) {
        if (autoFlipping && state.twist * Math.sign(state.turn) >= Math.PI * 0.85) {
          autoFlipping = false;
          flipCard(state.body.position, 3.5);
          nextFlip = elapsed + 8 + Math.random() * 12;
        } else if (!autoFlipping && state.turn === 0 && elapsed >= nextFlip) {
          flipCard(state.body.position, 3.5);
          autoFlipping = state.turn !== 0;
        }
      }
      stepPhysics(state, dt, cfg, elapsed);
      if (!Number.isFinite(state.body.position.x + state.body.quaternion.w)) {
        state.grab = null;
        resetPhysicsState(state, rig.metrics, false);
      }
      renderFrame();
      rafId = requestAnimationFrame(tick);
    };

    const kickLoop = () => { if (!rafId && visible && alive) { lastTime = performance.now(); rafId = requestAnimationFrame(tick); } };
    const detachInput = attachLanyardInput({
      canvas,
      camera,
      rigGroup,
      hitMeshes: [bodyMesh, frontMesh, backMesh, ringMesh, claspMesh, claspRingMesh],
      state,
      flipCard,
      kickLoop,
    });
    const onResize = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false);
      syncLayout();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);
    const io = new IntersectionObserver(
      ([e]) => {
        const rect = container.getBoundingClientRect();
        const inView = e.isIntersecting || (rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight + 200);
        visible = inView;
        if (visible) kickLoop();
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(container);
    syncRef.current = syncLayout;
    onResize();
    kickLoop();

    return () => { alive = false; cancelAnimationFrame(rafId); syncRef.current = null; ro.disconnect(); io.disconnect(); detachInput(); disposeLanyardRig(rig); };
  }, [isMobile]);

  return <div ref={containerRef} className={`lanyard ${className}`.trim()} />;
}
