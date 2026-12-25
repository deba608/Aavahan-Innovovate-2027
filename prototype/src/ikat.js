// Stepped-diamond outline used everywhere: ornament, card motifs and 3D terraces.
export function steps(r) {
  const q = [];
  for (let i = 0; i < r; i++) q.push([i, -(r - i)], [i + 1, -(r - i)]);
  return [...q, ...q.map(([x, y]) => [-y, x]), ...q.map(([x, y]) => [-x, -y]), ...q.map(([x, y]) => [y, -x])];
}
export const path = (cx, cy, r, u) => 'M' + steps(r).map(([x, y]) => `${cx + x * u} ${cy + y * u}`).join('L') + 'Z';
