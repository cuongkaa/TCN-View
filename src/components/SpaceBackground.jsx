import { useEffect, useRef } from 'react';

const OCEAN_RAYS = [
  { left: '10%', width: '140px', angle: '-12deg', duration: '9s', delay: '0s', opacity: 0.22 },
  { left: '32%', width: '180px', angle: '-6deg', duration: '12s', delay: '2s', opacity: 0.26 },
  { left: '55%', width: '130px', angle: '8deg', duration: '10.5s', delay: '4s', opacity: 0.2 },
  { left: '78%', width: '160px', angle: '15deg', duration: '13s', delay: '1s', opacity: 0.24 },
];

export default function SpaceBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = isMobile ? 85 : 190;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let isScrolling = false;
    let scrollTimeout = null;

    // Ocean particles: bubbles & bioluminescent plankton
    const particles = Array.from({ length: count }, () => {
      const isBubble = Math.random() > 0.45;
      const r = isBubble ? 1.8 + Math.random() * 4.2 : 0.6 + Math.random() * 1.4;
      return {
        baseX: Math.random(),
        x: Math.random(),
        y: Math.random(),
        r,
        isBubble,
        speed: (0.015 + Math.random() * 0.04) * (isBubble ? 1.2 : 0.7),
        swayAmp: 0.003 + Math.random() * 0.012,
        swaySpeed: 0.8 + Math.random() * 1.6,
        swayOffset: Math.random() * Math.PI * 2,
        alpha: isBubble ? 0.25 + Math.random() * 0.55 : 0.35 + Math.random() * 0.55,
        pulseSpeed: 0.6 + Math.random() * 1.5,
        pulseOffset: Math.random() * Math.PI * 2,
      };
    });

    const resize = () => {
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    let lastTime = performance.now();

    const draw = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      const timeSec = now * 0.001;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reducedMotion && !(isMobile && isScrolling)) {
          p.y -= p.speed * dt;
          if (p.y < -0.05) {
            p.y = 1.05;
            p.baseX = Math.random();
          }
        }

        // Gentle horizontal current sway
        const sway = Math.sin(timeSec * p.swaySpeed + p.swayOffset) * p.swayAmp;
        p.x = p.baseX + sway;

        const pulse = reducedMotion
          ? 1
          : 0.8 + 0.2 * Math.sin(timeSec * p.pulseSpeed + p.pulseOffset);
        const alpha = Math.min(1, p.alpha * pulse);
        const px = p.x * width;
        const py = p.y * height;

        if (p.isBubble) {
          // Render translucent glass-like water bubble
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(14, 165, 233, ${alpha * 0.15})`;
          ctx.fill();

          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(186, 230, 253, ${alpha * 0.7})`;
          ctx.stroke();

          // Bubble specular highlight (tiny shiny dot on top-left)
          ctx.beginPath();
          ctx.arc(px - p.r * 0.35, py - p.r * 0.35, Math.max(0.6, p.r * 0.24), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
          ctx.fill();
        } else {
          // Bioluminescent glowing plankton / deep-sea motes
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(45, 212, 191, ${alpha})`;
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = isMobile ? 0 : 6;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const onScroll = () => {
      if (!isMobile) return;
      isScrolling = true;
      window.clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        isScrolling = false;
      }, 120);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(scrollTimeout);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      <div
        className="particles-container particles-background"
        style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="particles-canvas" />
      </div>
      <div className="ocean-rays-background" aria-hidden="true">
        {OCEAN_RAYS.map((r, idx) => (
          <span
            key={idx}
            className="ocean-ray"
            style={{
              '--ray-left': r.left,
              '--ray-width': r.width,
              '--ray-angle': r.angle,
              '--ray-duration': r.duration,
              '--ray-delay': r.delay,
              '--ray-opacity': r.opacity,
            }}
          />
        ))}
      </div>
    </>
  );
}
