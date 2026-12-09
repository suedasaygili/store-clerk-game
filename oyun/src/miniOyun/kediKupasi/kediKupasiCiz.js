// Kedi kupası çizimleri, piksel sanat: ters çevrilmiş bakır kupa (16 × 18, 5 kat) ve kupanın yanından çıkan kuyruk.
export const KUPA_CIZIM = { w: 16, h: 18, olcek: 5 };
const SATIRLAR = [
  '................', '......xxxx......', '.....xaaoox.....', '....xaooookx....', '....xaooookx....', '...xaoooookx....',
  '...xaooooookx...', '...xaooooookx...', '..xaooooooookx..', '..xaooooooookx..', '..xaooooooookx..', '..xaooooooookx..',
  '.xaooooooooookx.', '.xaooooooooookx.', '.xaooooooooookx.', 'xxxxxxxxxxxxxxxx', 'xbbbbbbbbbbbbbbx', 'xxxxxxxxxxxxxxxx',
];
const R = { x: 0x2a1408, a: 0xf0a060, o: 0xc06830, k: 0x7a3a18, b: 0xe8b030 };
const hex = (r) => `#${r.toString(16).padStart(6, '0')}`;

export function kupaDokusu(sahne) {
  const anahtar = 'kedi-kupa';
  if (sahne.textures.exists(anahtar)) return anahtar;
  const t = sahne.textures.createCanvas(anahtar, KUPA_CIZIM.w, KUPA_CIZIM.h);
  const c = t.context;
  SATIRLAR.forEach((s, y) => [...s].forEach((h, x) => { if (R[h] === undefined) return; c.fillStyle = hex(R[h]); c.fillRect(x, y, 1, 1); }));
  t.refresh();
  return anahtar;
}

/** Kupanın yanından çıkan kıvrık kuyruk (renk: hayvanın ana rengi). yon: 'sol' | 'sag'. */
export function kuyrukCiz(g, x, y, yon, renk) {
  const s = yon === 'sag' ? 1 : -1;
  const p = 8;
  const noktalar = [[0, 0], [1, 0], [2, -1], [3, -2], [3, -3], [3, -4], [2, -5], [1, -5]];
  for (const [dx, dy] of noktalar) {
    g.fillStyle(0x1a1020).fillRect(x + s * dx * p - 1, y + dy * p - 1, p + 2, p + 2);
  }
  for (const [dx, dy] of noktalar) g.fillStyle(renk).fillRect(x + s * dx * p, y + dy * p, p, p);
}
