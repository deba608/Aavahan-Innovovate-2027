import { useEffect, useRef } from 'react';
import { sampleHandPositions } from '../../data/gallery.js';

/**
 * Lightweight 1x-DPR particle & hand-energy overlay (~30fps throttled)
 * so ambient snow and blue energy trails never compete with scroll frame rate.
 * Completely paused when the gallery is out of view.
 */
export default function GalleryParticles({ active, isMobile, progressRef, canvasApiRef, trailTargetsRef }) {
  const fxRef = useRef(null);

  useEffect(() => {
    const canvas = fxRef.current;
    if (!canvas || !active) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = isMobile ? 14 : 30;
    let w = 0;
    let h = 0;
    let raf = 0;
    let disposed = false;
    let lastDraw = 0;

    const flakes = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 1.6,
      vy: 0.0009 + Math.random() * 0.0018,
      vx: (Math.random() - 0.5) * 0.0008,
      a: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let t = 0;
    const draw = (now) => {
      if (disposed) return;
      raf = requestAnimationFrame(draw);
      if (now - lastDraw < 32) return; // ~30fps cap for ambient overlay
      lastDraw = now;
      t += 0.032;

      ctx.clearRect(0, 0, w, h);

      const p = progressRef.current || 0;
      const hands = sampleHandPositions(p);
      const nkCanvas = canvasApiRef.current;

      if (nkCanvas && hands.energy > 0.05 && p < 0.94) {
        const [lx, ly] = nkCanvas.mapPoint(hands.left[0], hands.left[1]);
        const [rx, ry] = nkCanvas.mapPoint(hands.right[0], hands.right[1]);
        const radius = isMobile ? 48 : 78;
        const alpha = hands.energy * 0.24;

        for (const [hx, hy] of [[lx, ly], [rx, ry]]) {
          if (hx < -80 || hx > w + 80 || hy < -80 || hy > h + 80) continue;
          const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, radius);
          g.addColorStop(0, `rgba(219, 234, 254, ${alpha})`);
          g.addColorStop(0.4, `rgba(169, 207, 226, ${alpha * 0.55})`);
          g.addColorStop(1, 'rgba(169, 207, 226, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(hx, hy, radius, 0, Math.PI * 2);
          ctx.fill();
        }

        if (p > 0.12 && p < 0.34 && trailTargetsRef?.current?.length) {
          const trailAlpha = p < 0.22 ? (p - 0.12) / 0.1 : Math.max(0, (0.34 - p) / 0.12);
          ctx.lineWidth = 1.1;
          ctx.strokeStyle = `rgba(169, 207, 226, ${(trailAlpha * 0.38).toFixed(3)})`;
          ctx.beginPath();
          for (const target of trailTargetsRef.current) {
            if (!target || target.opacity < 0.05) continue;
            const origin = target.side === 'left' ? [lx, ly] : [rx, ry];
            const midX = (origin[0] + target.x) * 0.5;
            const midY = Math.min(origin[1], target.y) - 28;
            ctx.moveTo(origin[0], origin[1]);
            ctx.quadraticCurveTo(midX, midY, target.x, target.y);
          }
          ctx.stroke();
        }
      }

      // Single batched draw pass for drifting snow flakes
      ctx.fillStyle = 'rgba(219, 234, 254, 0.52)';
      ctx.beginPath();
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t * 0.7 + f.phase) * 0.0003;
        if (f.y > 1.04) { f.y = -0.04; f.x = Math.random(); }
        if (f.x < -0.04) f.x = 1.04;
        if (f.x > 1.04) f.x = -0.04;
        const px = f.x * w;
        const py = f.y * h;
        ctx.moveTo(px + f.r, py);
        ctx.arc(px, py, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
    };
    raf = requestAnimationFrame(draw);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active, isMobile, progressRef, canvasApiRef, trailTargetsRef]);

  return <canvas ref={fxRef} className="fa-fx-canvas" aria-hidden="true" />;
}
