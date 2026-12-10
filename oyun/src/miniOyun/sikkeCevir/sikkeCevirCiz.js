// Sikke çevir çizimleri, piksel sanat: büyük altın sikke (24 × 24, 8 kat). Yazı yüzünde yıldız rünü, tura yüzünde hilal.
export const BUYUK_SIKKE = { boy: 24, olcek: 8 };
const hex = (r) => `#${r.toString(16).padStart(6, '0')}`;
const R = { kontur: 0x3a2008, koyu: 0xb87818, orta: 0xe8a830, acik: 0xffd860, parilti: 0xfff4b0, damga: 0x8a5a10 };

/** yuz: 'yazi' | 'tura'. */
export function buyukSikkeDokusu(sahne, yuz) {
  const anahtar = `sikke-cevir-${yuz}`;
  if (sahne.textures.exists(anahtar)) return anahtar;
  const B = BUYUK_SIKKE.boy;
  const t = sahne.textures.createCanvas(anahtar, B, B);
  const c = t.context;
  const n = (renk, x, y, w = 1, h = 1) => { c.fillStyle = hex(renk); c.fillRect(x, y, w, h); };
  const m = (B - 1) / 2;
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
    const d = Math.hypot(x - m, y - m);
    if (d > 11.6) continue;
    if (d > 10.6) n(R.kontur, x, y);
    else if (d > 9.2) n(x + y < B - 2 ? R.acik : R.koyu, x, y); // kabarık kenar
    else if (d > 8.4) n(R.koyu, x, y); // iç çizgi
    else n(x + y < B - 6 ? R.orta : 0xd89820, x, y);
  }
  n(R.parilti, 6, 5, 2, 1); n(R.parilti, 5, 6, 1, 2);
  if (yuz === 'yazi') { // yıldız rünü: dikey çizgi + iki çapraz
    for (let y = 6; y <= 17; y++) n(R.damga, 11, y, 2, 1);
    for (let i = 0; i < 5; i++) { n(R.damga, 13 + i, 7 + i); n(R.damga, 10 - i, 7 + i); n(R.damga, 13 + i, 16 - i); n(R.damga, 10 - i, 16 - i); }
  } else { // hilal
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      if (x * x + y * y <= 36 && (x - 3) * (x - 3) + (y + 1) * (y + 1) > 22) n(R.damga, 11 + x, 12 + y);
    }
  }
  t.refresh();
  return anahtar;
}
