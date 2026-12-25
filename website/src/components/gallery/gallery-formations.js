/**
 * Normalized viewport choreography for the 12 cinematic cast photographs.
 *
 * Coordinate space:
 *   x: -1..1 (0 = viewport center, -0.5 = left quarter, +0.5 = right quarter)
 *   y: -1..1 (0 = viewport center, -0.5 = upper half, +0.5 = lower half)
 *   scale: relative to the base artifact frame width
 *   rotation: degrees
 *   opacity: 0..1
 *   zIndex: stacking depth
 *
 * Night King face safe zone (keep clear throughout Phases 1–6):
 *   x in [-0.26, +0.26], y in [-0.72, -0.02]
 */

const H = (z = 1) => ({ x: 0, y: 0.4, scale: 0.38, rotation: 0, opacity: 0, zIndex: z });

export const CAST_LENGTH = 12;

// 6 distinct formations aligned with Phases 2–7
// Cast index parity: even = AAVAHAN (0,2,4,6,8,10,11), odd = INNOVOVATE (1,3,5,7,9)
export const FORMATIONS = [
  {
    name: 'Awakening',
    at: 0.0,
    poses: [
      { x: -0.26, y: 0.56, scale: 0.42, rotation: -8, opacity: 0, zIndex: 2 },
      { x: 0.26, y: 0.56, scale: 0.42, rotation: 8, opacity: 0, zIndex: 2 },
      { x: -0.34, y: 0.62, scale: 0.38, rotation: -10, opacity: 0, zIndex: 1 },
      { x: 0.34, y: 0.62, scale: 0.38, rotation: 10, opacity: 0, zIndex: 1 },
      H(1), H(1), H(1), H(1), H(1), H(1), H(1), H(1),
    ],
  },
  {
    name: 'Hand Summoning',
    at: 0.22,
    poses: [
      // First 3 photos emerge directly from the Night King's raising hands
      { x: -0.56, y: 0.36, scale: 0.92, rotation: -6, opacity: 1, zIndex: 5 },
      { x: 0.56, y: 0.34, scale: 0.92, rotation: 6, opacity: 1, zIndex: 5 },
      { x: -0.52, y: -0.22, scale: 0.72, rotation: -4, opacity: 0.92, zIndex: 4 },
      { x: 0.54, y: -0.20, scale: 0.52, rotation: 8, opacity: 0.28, zIndex: 2 },
      { x: -0.32, y: 0.58, scale: 0.45, rotation: -5, opacity: 0, zIndex: 1 },
      { x: 0.32, y: 0.58, scale: 0.45, rotation: 5, opacity: 0, zIndex: 1 },
      H(1), H(1), H(1), H(1), H(1), H(1),
    ],
  },
  {
    name: 'Royal Mosaic',
    at: 0.37,
    poses: [
      // Asymmetric cinematic mosaic: 1 large featured (left), 2 medium, 4 smaller framing his face
      { x: -0.60, y: 0.14, scale: 1.18, rotation: -3, opacity: 1, zIndex: 6 },
      { x: 0.62, y: -0.18, scale: 0.98, rotation: 4, opacity: 1, zIndex: 5 },
      { x: 0.58, y: 0.42, scale: 0.94, rotation: -3, opacity: 1, zIndex: 6 },
      { x: -0.62, y: -0.44, scale: 0.74, rotation: 5, opacity: 0.96, zIndex: 3 },
      { x: 0.28, y: 0.56, scale: 0.68, rotation: 3, opacity: 0.92, zIndex: 4 },
      { x: -0.30, y: 0.58, scale: 0.68, rotation: -4, opacity: 0.92, zIndex: 4 },
      { x: 0.68, y: -0.52, scale: 0.64, rotation: -5, opacity: 0.85, zIndex: 2 },
      H(1), H(1), H(1), H(1), H(1),
    ],
  },
  {
    name: 'Frozen Clash',
    at: 0.54,
    poses: [
      // Staggered diagonal sweep across the frame; new photos enter, older drift back
      { x: -0.78, y: -0.46, scale: 0.68, rotation: -10, opacity: 0.45, zIndex: 2 },
      { x: -0.44, y: 0.50, scale: 1.06, rotation: -5, opacity: 1, zIndex: 7 },
      { x: 0.76, y: 0.52, scale: 0.66, rotation: 9, opacity: 0.42, zIndex: 2 },
      { x: 0.46, y: -0.46, scale: 0.88, rotation: 5, opacity: 0.98, zIndex: 5 },
      { x: -0.64, y: 0.08, scale: 0.86, rotation: 6, opacity: 0.94, zIndex: 4 },
      { x: 0.66, y: 0.06, scale: 1.02, rotation: -4, opacity: 1, zIndex: 6 },
      { x: -0.14, y: 0.62, scale: 0.82, rotation: 2, opacity: 0.96, zIndex: 5 },
      { x: 0.16, y: 0.60, scale: 0.78, rotation: -3, opacity: 0.95, zIndex: 4 },
      { x: 0.74, y: -0.42, scale: 0.84, rotation: -6, opacity: 0.9, zIndex: 3 },
      H(1), H(1), H(1),
    ],
  },
  {
    name: 'Grand Archive',
    at: 0.72,
    poses: [
      // Expansive suspended archive wrapping around the Night King with a grand lower-center hero
      { x: -0.68, y: -0.42, scale: 0.78, rotation: -5, opacity: 0.96, zIndex: 4 },
      { x: 0.68, y: -0.42, scale: 0.82, rotation: 5, opacity: 0.96, zIndex: 4 },
      { x: -0.74, y: 0.10, scale: 0.88, rotation: 4, opacity: 1, zIndex: 5 },
      { x: 0.74, y: 0.10, scale: 0.92, rotation: -4, opacity: 1, zIndex: 5 },
      { x: -0.46, y: 0.56, scale: 0.86, rotation: -3, opacity: 1, zIndex: 6 },
      { x: 0.46, y: 0.56, scale: 0.88, rotation: 3, opacity: 1, zIndex: 6 },
      { x: 0.0, y: 0.46, scale: 1.24, rotation: 0, opacity: 1, zIndex: 9 }, // central featured artifact
      { x: -0.44, y: -0.18, scale: 0.66, rotation: -7, opacity: 0.82, zIndex: 2 },
      { x: 0.44, y: -0.18, scale: 0.66, rotation: 7, opacity: 0.82, zIndex: 2 },
      { x: -0.72, y: 0.56, scale: 0.68, rotation: -6, opacity: 0.88, zIndex: 3 },
      { x: 0.72, y: 0.56, scale: 0.68, rotation: 6, opacity: 0.88, zIndex: 3 },
      { x: 0.0, y: -0.58, scale: 0.54, rotation: 0, opacity: 0, zIndex: 1 },
    ],
  },
  {
    name: 'Two Realms',
    at: 0.88,
    poses: [
      // Left Realm = INNOVOVATE (odd indices 1,3,5,7,9)
      // Right Realm = AAVAHAN (even indices 0,2,4,6,8,10,11)
      { x: 0.34, y: -0.10, scale: 0.80, rotation: 1.5, opacity: 1, zIndex: 6 }, // 0 AAVAHAN
      { x: -0.66, y: -0.10, scale: 0.82, rotation: -1.5, opacity: 1, zIndex: 6 }, // 1 INNO
      { x: 0.66, y: -0.10, scale: 0.80, rotation: 1.5, opacity: 1, zIndex: 5 }, // 2 AAVAHAN
      { x: -0.34, y: -0.10, scale: 0.82, rotation: -1.5, opacity: 1, zIndex: 5 }, // 3 INNO
      { x: 0.34, y: 0.38, scale: 0.80, rotation: -1, opacity: 1, zIndex: 6 }, // 4 AAVAHAN
      { x: -0.66, y: 0.38, scale: 0.82, rotation: 1, opacity: 1, zIndex: 6 }, // 5 INNO
      { x: 0.66, y: 0.38, scale: 0.80, rotation: -1, opacity: 1, zIndex: 5 }, // 6 AAVAHAN
      { x: -0.34, y: 0.38, scale: 0.80, rotation: 1, opacity: 1, zIndex: 5 }, // 7 INNO
      { x: 0.50, y: 0.72, scale: 0.72, rotation: 0, opacity: 0.92, zIndex: 4 }, // 8 AAVAHAN
      { x: -0.50, y: 0.72, scale: 0.72, rotation: 0, opacity: 0.92, zIndex: 4 }, // 9 INNO
      { x: 0.82, y: 0.24, scale: 0.56, rotation: 4, opacity: 0, zIndex: 1 },
      { x: -0.82, y: 0.24, scale: 0.56, rotation: -4, opacity: 0, zIndex: 1 },
    ],
  },
  {
    name: 'Archive Reveal',
    at: 1.0,
    poses: [
      { x: 0.34, y: -0.10, scale: 0.74, rotation: 0, opacity: 0, zIndex: 4 },
      { x: -0.66, y: -0.10, scale: 0.74, rotation: 0, opacity: 0, zIndex: 4 },
      { x: 0.66, y: -0.10, scale: 0.74, rotation: 0, opacity: 0, zIndex: 4 },
      { x: -0.34, y: -0.10, scale: 0.74, rotation: 0, opacity: 0, zIndex: 4 },
      { x: 0.34, y: 0.38, scale: 0.74, rotation: 0, opacity: 0, zIndex: 4 },
      { x: -0.66, y: 0.38, scale: 0.74, rotation: 0, opacity: 0, zIndex: 4 },
      { x: 0.66, y: 0.38, scale: 0.74, rotation: 0, opacity: 0, zIndex: 4 },
      { x: -0.34, y: 0.38, scale: 0.74, rotation: 0, opacity: 0, zIndex: 4 },
      { x: 0.50, y: 0.72, scale: 0.68, rotation: 0, opacity: 0, zIndex: 4 },
      { x: -0.50, y: 0.72, scale: 0.68, rotation: 0, opacity: 0, zIndex: 4 },
      H(1), H(1),
    ],
  },
];

// Mobile-specific staggered 2-column choreography keeping the Night King visible at top
export const MOBILE_FORMATIONS = [
  {
    name: 'Awakening',
    at: 0.0,
    poses: Array.from({ length: CAST_LENGTH }, () => ({ x: 0, y: 0.55, scale: 0.45, rotation: 0, opacity: 0, zIndex: 1 })),
  },
  {
    name: 'Summoning',
    at: 0.28,
    poses: [
      { x: -0.46, y: 0.28, scale: 0.88, rotation: -3, opacity: 1, zIndex: 4 },
      { x: 0.46, y: 0.34, scale: 0.88, rotation: 3, opacity: 1, zIndex: 4 },
      H(1), H(1), H(1), H(1), H(1), H(1), H(1), H(1), H(1), H(1),
    ],
  },
  {
    name: 'Mosaic',
    at: 0.52,
    poses: [
      { x: -0.48, y: 0.14, scale: 0.86, rotation: -2, opacity: 1, zIndex: 4 },
      { x: 0.48, y: 0.20, scale: 0.86, rotation: 2, opacity: 1, zIndex: 4 },
      { x: -0.46, y: 0.56, scale: 0.84, rotation: 2, opacity: 1, zIndex: 5 },
      { x: 0.46, y: 0.62, scale: 0.84, rotation: -2, opacity: 1, zIndex: 5 },
      H(1), H(1), H(1), H(1), H(1), H(1), H(1), H(1),
    ],
  },
  {
    name: 'Two Realms',
    at: 0.84,
    poses: [
      { x: 0.46, y: 0.18, scale: 0.84, rotation: 1, opacity: 1, zIndex: 5 },
      { x: -0.46, y: 0.18, scale: 0.84, rotation: -1, opacity: 1, zIndex: 5 },
      { x: 0.46, y: 0.56, scale: 0.84, rotation: -1, opacity: 1, zIndex: 5 },
      { x: -0.46, y: 0.56, scale: 0.84, rotation: 1, opacity: 1, zIndex: 5 },
      H(1), H(1), H(1), H(1), H(1), H(1), H(1), H(1),
    ],
  },
  {
    name: 'Reveal',
    at: 1.0,
    // Fade out where they stand, as on desktop: sliding to the centre piled the
    // four photos on top of each other under the reveal heading.
    poses: [
      { x: 0.46, y: 0.18, scale: 0.78, rotation: 0, opacity: 0, zIndex: 4 },
      { x: -0.46, y: 0.18, scale: 0.78, rotation: 0, opacity: 0, zIndex: 4 },
      { x: 0.46, y: 0.56, scale: 0.78, rotation: 0, opacity: 0, zIndex: 4 },
      { x: -0.46, y: 0.56, scale: 0.78, rotation: 0, opacity: 0, zIndex: 4 },
      H(1), H(1), H(1), H(1), H(1), H(1), H(1), H(1),
    ],
  },
];

const smooth = t => t * t * (3 - 2 * t);

/**
 * Interpolate a single cast photo's pose at scroll progress `p` (0..1).
 */
export function samplePhotoPose(index, progress, isMobile = false) {
  const list = isMobile ? MOBILE_FORMATIONS : FORMATIONS;
  const p = Math.max(0, Math.min(1, progress));
  let a = list[0];
  let b = list[list.length - 1];
  for (let i = 0; i < list.length - 1; i++) {
    if (p >= list[i].at && p <= list[i + 1].at) {
      a = list[i];
      b = list[i + 1];
      break;
    }
  }
  const span = b.at - a.at || 1;
  const t = smooth(Math.max(0, Math.min(1, (p - a.at) / span)));
  const pa = a.poses[index] || H(1);
  const pb = b.poses[index] || H(1);
  const lerp = (u, v) => u + (v - u) * t;
  return {
    x: lerp(pa.x, pb.x),
    y: lerp(pa.y, pb.y),
    scale: lerp(pa.scale, pb.scale),
    rotation: lerp(pa.rotation, pb.rotation),
    opacity: lerp(pa.opacity, pb.opacity),
    zIndex: t < 0.5 ? pa.zIndex : pb.zIndex,
  };
}
