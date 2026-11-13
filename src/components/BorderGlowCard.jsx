import { useCallback, useEffect, useRef } from 'react';

const GRADIENT_POSITIONS = [
  '80% 55%',
  '69% 34%',
  '8% 6%',
  '41% 38%',
  '86% 85%',
  '82% 18%',
  '51% 4%',
];
const GRADIENT_VARS = [
  '--gradient-one',
  '--gradient-two',
  '--gradient-three',
  '--gradient-four',
  '--gradient-five',
  '--gradient-six',
  '--gradient-seven',
];
const COLOR_INDEXES = [0, 1, 2, 0, 1, 2, 1];

function parseHsl(str) {
  const match = str.match(/([\d.]+)\s+([\d.]+)%?\s+([\d.]+)%?/);
  if (!match) return { hue: 40, saturation: 80, lightness: 80 };
  return {
    hue: Number.parseFloat(match[1]),
    saturation: Number.parseFloat(match[2]),
    lightness: Number.parseFloat(match[3]),
  };
}

function buildGlowVars(glowColor, glowIntensity) {
  const { hue, saturation, lightness } = parseHsl(glowColor);
  const alphas = [100, 60, 50, 40, 30, 20, 10];
  const suffixes = ['', '-60', '-50', '-40', '-30', '-20', '-10'];
  return Object.fromEntries(
    alphas.map((a, idx) => [
      `--glow-color${suffixes[idx]}`,
      `hsl(${hue}deg ${saturation}% ${lightness}% / ${Math.min(a * glowIntensity, 100)}%)`,
    ])
  );
}

function buildGradientVars(colors) {
  const palette = colors.length ? colors : ['#c084fc'];
  const vars = Object.fromEntries(
    GRADIENT_VARS.map((name, idx) => {
      const color = palette[Math.min(COLOR_INDEXES[idx], palette.length - 1)];
      return [name, `radial-gradient(at ${GRADIENT_POSITIONS[idx]}, ${color} 0px, transparent 50%)`];
    })
  );
  vars['--gradient-base'] = `linear-gradient(${palette[0]} 0 100%)`;
  return vars;
}

export default function BorderGlowCard({
  as: Component = 'div',
  children,
  className = '',
  style,
  edgeSensitivity = 30,
  glowColor = '40 80 80',
  backgroundColor = '#120F17',
  borderRadius = 28,
  glowRadius = 40,
  glowIntensity = 1,
  coneSpread = 25,
  animated = false,
  colors = ['#c084fc', '#f472b6', '#38bdf8'],
  fillOpacity = 0.5,
  ...rest
}) {
  const cardRef = useRef(null);

  const onPointerMove = useCallback((e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const dx = x - cx;
    const dy = y - cy;
    const rx = dx === 0 ? Infinity : cx / Math.abs(dx);
    const ry = dy === 0 ? Infinity : cy / Math.abs(dy);
    const proximity = Math.min(Math.max(1 / Math.min(rx, ry), 0), 1);
    const angle = dx === 0 && dy === 0 ? 0 : ((180 / Math.PI) * Math.atan2(dy, dx) + 450) % 360;

    el.style.setProperty('--edge-proximity', `${(proximity * 100).toFixed(3)}`);
    el.style.setProperty('--cursor-angle', `${angle.toFixed(3)}deg`);
  }, []);

  useEffect(() => {
    if (!animated || !cardRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const el = cardRef.current;
    const start = performance.now();
    let raf = 0;

    const tick = (now) => {
      const t = ((now - start) % 5000) / 5000;
      el.classList.add('sweep-active');
      el.style.setProperty('--cursor-angle', `${110 + 360 * t}deg`);
      el.style.setProperty('--edge-proximity', '100');
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.classList.remove('sweep-active');
    };
  }, [animated]);

  const glowVars = buildGlowVars(glowColor, Math.max(0, glowIntensity));
  const gradientVars = buildGradientVars(colors);

  return (
    <Component
      ref={cardRef}
      onPointerMove={onPointerMove}
      className={`border-glow-card${className ? ` ${className}` : ''}`}
      style={{
        '--card-bg': backgroundColor,
        '--edge-sensitivity': Math.min(Math.max(edgeSensitivity, 0), 79),
        '--border-radius': `${borderRadius}px`,
        '--glow-padding': `${glowRadius}px`,
        '--cone-spread': Math.min(Math.max(coneSpread, 0), 100),
        '--fill-opacity': Math.min(Math.max(fillOpacity, 0), 1),
        ...glowVars,
        ...gradientVars,
        ...style,
      }}
      {...rest}
    >
      <span className="edge-light" aria-hidden="true" />
      <div className="border-glow-inner">{children}</div>
    </Component>
  );
}
