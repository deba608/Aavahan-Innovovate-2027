import { useCallback, useEffect, useRef, useState } from 'react';
import { NIGHT_KING, wantsHdFrames } from '../data/gallery.js';

const CONCURRENCY = 4;
const WINDOW_AHEAD = 14;
const WINDOW_BEHIND = 8;

/**
 * Progressive WebP frame loader with priority windowing and LRU cache.
 * Desktop caches all 160 frames once warmed up so scrolling forward and
 * backward is instant with zero mid-scroll network stalls. Large or dense
 * screens get the 1920×1080 set (~13.6 MB); the tier is fixed per visit so
 * the cache never mixes sizes. Frames are decoded before they are handed to
 * the canvas, so drawImage never stalls a scroll frame on a decode.
 */
export function useFrameSequence({ active, isMobile = false, frameCount = NIGHT_KING.frameCount, onFrameReady }) {
  const maxCache = isMobile ? 80 : frameCount;
  const hdRef = useRef(null);
  if (hdRef.current === null) hdRef.current = !isMobile && wantsHdFrames();
  const cacheRef = useRef(new Map());
  const inflightRef = useRef(new Set());
  const queueRef = useRef([]);
  const runningRef = useRef(0);
  const currentRef = useRef(0);
  const mountedRef = useRef(true);
  const onReadyRef = useRef(onFrameReady);
  onReadyRef.current = onFrameReady;

  const [posterReady, setPosterReady] = useState(false);

  const touch = useCallback((index, img) => {
    const map = cacheRef.current;
    if (map.has(index)) map.delete(index);
    map.set(index, img);
    while (map.size > maxCache) {
      let evicted = false;
      for (const key of map.keys()) {
        if (key !== 0 && key !== currentRef.current && Math.abs(key - currentRef.current) > 10) {
          map.delete(key);
          evicted = true;
          break;
        }
      }
      if (!evicted) break;
    }
  }, [maxCache]);

  const pump = useCallback(() => {
    if (!mountedRef.current) return;
    while (runningRef.current < CONCURRENCY && queueRef.current.length > 0) {
      const idx = queueRef.current.shift();
      if (idx < 0 || idx >= frameCount) continue;
      if (cacheRef.current.has(idx) || inflightRef.current.has(idx)) continue;

      inflightRef.current.add(idx);
      runningRef.current += 1;

      const img = new Image();
      img.decoding = 'async';
      const done = () => {
        inflightRef.current.delete(idx);
        runningRef.current -= 1;
        if (!mountedRef.current) return;
        touch(idx, img);
        if (idx === 0) setPosterReady(true);
        onReadyRef.current?.(idx, img);
        pump();
      };
      img.onload = () => { img.decode ? img.decode().then(done, done) : done(); };
      img.onerror = () => {
        inflightRef.current.delete(idx);
        runningRef.current -= 1;
        if (mountedRef.current) pump();
      };
      img.src = NIGHT_KING.frameUrl(idx, hdRef.current);
    }
  }, [frameCount, touch]);

  const enqueueAround = useCallback((target) => {
    currentRef.current = target;
    if (cacheRef.current.size >= frameCount) return; // Everything cached — zero work!
    const front = [];
    if (!cacheRef.current.has(target) && !inflightRef.current.has(target)) front.push(target);
    for (let d = 1; d <= Math.max(WINDOW_AHEAD, WINDOW_BEHIND); d++) {
      if (d <= WINDOW_AHEAD && target + d < frameCount && !cacheRef.current.has(target + d) && !inflightRef.current.has(target + d)) {
        front.push(target + d);
      }
      if (d <= WINDOW_BEHIND && target - d >= 0 && !cacheRef.current.has(target - d) && !inflightRef.current.has(target - d)) {
        front.push(target - d);
      }
    }
    if (!front.length) return;
    const frontSet = new Set(front);
    queueRef.current = [...front, ...queueRef.current.filter(i => !frontSet.has(i))];
    pump();
  }, [frameCount, pump]);

  // Poster frame on mount
  useEffect(() => {
    mountedRef.current = true;
    enqueueAround(0);
    return () => {
      mountedRef.current = false;
      queueRef.current = [];
      inflightRef.current.clear();
    };
  }, [enqueueAround]);

  // Warm up keyframes first, then remaining frames smoothly when approaching gallery
  useEffect(() => {
    if (!active || cacheRef.current.size >= frameCount) return;
    const order = [];
    for (let i = 0; i < frameCount; i += 4) order.push(i);
    for (let i = 2; i < frameCount; i += 4) order.push(i);
    for (let i = 1; i < frameCount; i += 2) order.push(i);

    const seen = new Set(queueRef.current);
    for (const idx of order) {
      if (!cacheRef.current.has(idx) && !inflightRef.current.has(idx) && !seen.has(idx)) {
        queueRef.current.push(idx);
        seen.add(idx);
      }
    }
    pump();
  }, [active, frameCount, pump]);

  const getFrame = useCallback((index) => {
    const map = cacheRef.current;
    if (map.has(index)) {
      const img = map.get(index);
      if (maxCache < frameCount) touch(index, img);
      return img;
    }
    let best = null;
    let bestDist = Infinity;
    for (const [k, img] of map.entries()) {
      const dist = Math.abs(k - index);
      if (dist < bestDist) {
        bestDist = dist;
        best = img;
      }
    }
    return best;
  }, [touch, maxCache, frameCount]);

  return { getFrame, enqueueAround, posterReady };
}
