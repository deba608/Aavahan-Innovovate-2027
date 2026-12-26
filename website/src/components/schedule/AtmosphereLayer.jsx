import { useEffect, useRef } from 'react';

const THEME_COLORS = {
  default: ['rgba(196, 164, 106, 0.34)', 'rgba(232, 221, 199, 0.2)'],
  ice: ['rgba(232, 221, 199, 0.38)', 'rgba(184, 199, 209, 0.3)'],
  fire: ['rgba(156, 74, 66, 0.42)', 'rgba(196, 164, 106, 0.26)'],
  silver: ['rgba(168, 184, 200, 0.36)', 'rgba(232, 221, 199, 0.22)'],
  emerald: ['rgba(143, 154, 107, 0.32)', 'rgba(196, 164, 106, 0.26)'],
  gold: ['rgba(196, 164, 106, 0.4)', 'rgba(232, 221, 199, 0.24)'],
  crimson: ['rgba(166, 124, 74, 0.36)', 'rgba(156, 74, 66, 0.3)'],
};

/**
 * Lightweight 1x-DPR atmospheric particle layer (~30fps cap) reacting to
 * the selected kingdom's mood (snow, embers, mist, golden leaves, dust).
 * Automatically pauses when the document tab is hidden or reducedMotion is on.
 */
export default function AtmosphereLayer({ theme = 'default', reducedMotion = false, isMobile = false }) {
  const ref = useRef(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = isMobile ? 8 : 18;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let paused = document.hidden;

    const parts = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.2,
      speed: 0.0005 + Math.random() * 0.0012,
      drift: (Math.random() - 0.5) * 0.0007,
      phase: Math.random() * Math.PI * 2,
      alt: Math.random() > 0.5,
    }));

    const resize = () => {
      w = Math.max(1, Math.round(canvas.clientWidth));
      h = Math.max(1, Math.round(canvas.clientHeight));
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    const onVis = () => { paused = document.hidden; };
    document.addEventListener('visibilitychange', onVis);

    let t = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (paused || now - last < 33) return;
      last = now;
      t += 0.033;

      ctx.clearRect(0, 0, w, h);
      const mode = themeRef.current;
      const [c1, c2] = THEME_COLORS[mode] || THEME_COLORS.default;
      const fallsDown = mode === 'ice' || mode === 'emerald' || mode === 'silver';

      for (const p of parts) {
        if (fallsDown) {
          p.y += p.speed;
          p.x += p.drift + Math.sin(t * 0.8 + p.phase) * 0.00035;
          if (p.y > 1.04) { p.y = -0.04; p.x = Math.random(); }
        } else {
          p.y -= p.speed * 0.85;
          p.x += p.drift + Math.cos(t * 0.9 + p.phase) * 0.0003;
          if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
        }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;

        ctx.fillStyle = p.alt ? c1 : c2;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reducedMotion, isMobile]);

  if (reducedMotion) return null;
  return <canvas ref={ref} className="pt-atmosphere" aria-hidden="true" />;
}
