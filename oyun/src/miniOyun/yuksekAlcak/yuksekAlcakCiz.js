// Yüksek mi alçak mı çizimleri, piksel sanat: fal kartının yüzü (krem, altın çerçeve) ve sırtı (mor, ay).
// Sayı ve sembol kartın üstüne ayrı konur (sayı Press Start 2P, sembol Kazı kazanın çizimi).
import { SEMBOLLER } from '../kaziKazan/kaziKazanKurallari.js';

export const KART = { w: 30, h: 44 }; // sanat pikseli
const hex = (r) => `#${r.toString(16).padStart(6, '0')}`;

/** Sayıya göre sembol (0-21 → 6 sembol sırayla). */
export const kartSembolu = (sayi) => SEMBOLLER[sayi % SEMBOLLER.length];

function tuval(sahne, anahtar) {
  const t = sahne.textures.createCanvas(anahtar, KART.w, KART.h);
  const c = t.context;
  return { t, n: (renk, x, y, w = 1, h = 1) => { c.fillStyle = hex(renk); c.fillRect(x, y, w, h); } };
}

export function kartYuzuDokusu(sahne) {
  const anahtar = 'ya-yuz';
  if (sahne.textures.exists(anahtar)) return anahtar;
  const { t, n } = tuval(sahne, anahtar);
  const { w, h } = KART;
  n(0x2a1440, 1, 0, w - 2, h); n(0x2a1440, 0, 1, w, h - 2);
  n(0xf4ead0, 1, 1, w - 2, h - 2);
  n(0xd8b860, 3, 3, w - 6, 1); n(0xd8b860, 3, h - 4, w - 6, 1); n(0xd8b860, 3, 3, 1, h - 6); n(0xd8b860, w - 4, 3, 1, h - 6);
  for (const [x, y] of [[5, 5], [w - 6, 5], [5, h - 6], [w - 6, h - 6]]) { n(0xe8b030, x, y); n(0xe8b030, x - 1, y); n(0xe8b030, x + 1, y); n(0xe8b030, x, y - 1); n(0xe8b030, x, y + 1); }
  n(0xe0d0a8, 1, h - 3, w - 2, 2);
  t.refresh();
  return anahtar;
}

export function kartSirtiDokusu(sahne) {
  const anahtar = 'ya-sirt';
  if (sahne.textures.exists(anahtar)) return anahtar;
  const { t, n } = tuval(sahne, anahtar);
  const { w, h } = KART;
  n(0x120a20, 1, 0, w - 2, h); n(0x120a20, 0, 1, w, h - 2);
  n(0x4a2470, 1, 1, w - 2, h - 2);
  n(0x7a48b0, 3, 3, w - 6, 1); n(0x7a48b0, 3, h - 4, w - 6, 1); n(0x7a48b0, 3, 3, 1, h - 6); n(0x7a48b0, w - 4, 3, 1, h - 6);
  for (let y = 5; y < h - 5; y += 4) for (let x = 5 + (y % 8 ? 2 : 0); x < w - 5; x += 4) n(0x5a3088, x, y);
  // hilal
  const cx = 15; const cy = 22;
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
    const ic = x * x + y * y <= 36; const kes = (x - 3) * (x - 3) + (y + 1) * (y + 1) <= 25;
    if (ic && !kes) n(0xe8d890, cx + x, cy + y);
  }
  t.refresh();
  return anahtar;
}
