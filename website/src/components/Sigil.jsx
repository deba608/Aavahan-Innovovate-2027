import { ikatPath } from '../stage/shared.js';
/** Every event gets its own ikat emblem, worked out from its name. */
export default function Sigil({ name, size = 72 }) {
  let h = 2166136261; for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const bit = i => (h >>> i) & 1, inner = 3 + (h % 3), u = 5, d = [ikatPath(50, 50, 9, u)]; d.push(ikatPath(50, 50, 8, u)); if (bit(3)) d.push(ikatPath(50, 50, inner + 1, u)); d.push(ikatPath(50, 50, inner, u)); if (bit(5) || inner > 3) d.push(ikatPath(50, 50, inner - 2, u)); if (bit(7)) d.push(ikatPath(50, 50, 1, u));
  const far = bit(9) ? 28 : 24, arms = [[0, -1], [1, 0], [0, 1], [-1, 0]].filter((_, i) => bit(11) || i % 2 === bit(12)); arms.forEach(([x, y]) => d.push(ikatPath(50 + x * far, 50 + y * far, 1 + bit(14), 2.6)));
  return <svg className="sigil" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true"><path fillRule="evenodd" d={d.join('')} /></svg>;
}
