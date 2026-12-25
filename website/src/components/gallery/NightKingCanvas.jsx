import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { NIGHT_KING } from '../../data/gallery.js';

/**
 * High-performance HTML5 canvas renderer for the Night King frame sequence.
 * - Backing store follows the screen's pixel density (capped at 2), so the
 *   browser never stretches the canvas a second time after drawImage.
 * - High-quality smoothing for the frame scale-up.
 * - Retains the last rendered frame while new frames decode (zero blank flashes).
 * - Preserves aspect ratio and keeps the Night King's face clear across viewports.
 */
const NightKingCanvas = forwardRef(function NightKingCanvas({ getFrame, isMobile }, ref) {
  const canvasRef = useRef(null);
  const lastDrawnImgRef = useRef(null);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1, drawRect: { x: 0, y: 0, w: 0, h: 0 } });
  const targetIndexRef = useRef(0);

  const computeDrawRect = (cw, ch, iw, ih) => {
    const imgRatio = iw / ih;
    const canvasRatio = cw / ch;
    let dw, dh, dx, dy;

    if (isMobile && canvasRatio < 0.9) {
      dw = Math.max(cw * 1.12, ch * 0.54 * imgRatio);
      dh = dw / imgRatio;
      dx = (cw - dw) * 0.5;
      dy = Math.max(0, ch * 0.04);
    } else if (canvasRatio > imgRatio) {
      dw = cw;
      dh = cw / imgRatio;
      dx = 0;
      dy = (ch - dh) * 0.22;
    } else {
      dh = ch;
      dw = ch * imgRatio;
      dx = (cw - dw) * 0.5;
      dy = 0;
    }
    return { x: dx, y: dy, w: dw, h: dh };
  };

  const paint = (img) => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    const { w, h, dpr } = sizeRef.current;
    if (w <= 0 || h <= 0) return;

    const iw = img.naturalWidth || NIGHT_KING.width;
    const ih = img.naturalHeight || NIGHT_KING.height;
    const rect = computeDrawRect(w, h, iw, ih);
    sizeRef.current.drawRect = rect;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#08090D';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);

    if (isMobile && w / h < 0.9) {
      const fadeStart = rect.y + rect.h * 0.62;
      const grad = ctx.createLinearGradient(0, fadeStart, 0, rect.y + rect.h + 12);
      grad.addColorStop(0, 'rgba(8, 9, 13, 0)');
      grad.addColorStop(1, '#08090D');
      ctx.fillStyle = grad;
      ctx.fillRect(0, fadeStart, w, rect.y + rect.h - fadeStart + 20);
    }
    lastDrawnImgRef.current = img;
  };

  useImperativeHandle(ref, () => ({
    drawFrame(index) {
      targetIndexRef.current = index;
      const img = getFrame(index);
      if (!img || img === lastDrawnImgRef.current) return;
      paint(img);
    },
    redrawIfReady(index) {
      if (Math.abs(index - targetIndexRef.current) <= 2) {
        const img = getFrame(targetIndexRef.current);
        if (img && img !== lastDrawnImgRef.current) paint(img);
      }
    },
    mapPoint(nx, ny) {
      const r = sizeRef.current.drawRect;
      return [r.x + nx * r.w, r.y + ny * r.h];
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      // Match device pixels (cap 2): a lower backing store gets upscaled again by the browser and reads soft
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      sizeRef.current = { ...sizeRef.current, w, h, dpr };
      const img = getFrame(targetIndexRef.current) || lastDrawnImgRef.current;
      if (img) paint(img);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    return () => window.removeEventListener('resize', resize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile]);

  return <canvas ref={canvasRef} className="fa-nk-canvas" aria-hidden="true" />;
});

export default NightKingCanvas;
