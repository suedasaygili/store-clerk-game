// İksir karıştır çizimleri, piksel sanat: renkli malzeme şişesi (10 × 16, 5 kat) ve kazan (grafikle).
export const SISECIK = { w: 10, h: 16, olcek: 5 };
export const RENK_KODU = {
  kirmizi: { o: 0xe04848, a: 0xff9090, k: 0x8a1a2a },
  mavi: { o: 0x4890e8, a: 0x9ccaff, k: 0x1a4a8a },
  yesil: { o: 0x50c870, a: 0xa8f0b8, k: 0x1a7a3a },
  sari: { o: 0xf0c830, a: 0xfff090, k: 0x9a7810 },
  mor: { o: 0xa060e0, a: 0xd8b0ff, k: 0x5a2a90 },
};
const SATIRLAR = [
  '...xxxx...', '...xnnx...', '...xnnx...', '...xggx...', '...xGgx...', '..xxGgxx..', '.xgGgggsx.', 'xgGaoooosx',
  'xgaooooosx', 'xgoooookkx', 'xgoooookkx', 'xsoooookkx', 'xsoooookkx', '.xsoooksx.', '..xssssx..', '...xxxx...',
];
const hex = (r) => `#${r.toString(16).padStart(6, '0')}`;

export function sisecikDokusu(sahne, renk) {
  const anahtar = `iksir-sisecik-${renk}`;
  if (sahne.textures.exists(anahtar)) return anahtar;
  const R = { x: 0x1a1020, n: 0x8a5a30, g: 0x5a6a7a, G: 0xc8e0f0, s: 0x3a4a5a, ...RENK_KODU[renk] };
  const t = sahne.textures.createCanvas(anahtar, SISECIK.w, SISECIK.h);
  const c = t.context;
  SATIRLAR.forEach((s, y) => [...s].forEach((h, x) => { if (R[h] === undefined) return; c.fillStyle = hex(R[h]); c.fillRect(x, y, 1, 1); }));
  t.refresh();
  return anahtar;
}

/** Kazan: ayaklar, kara gövde, ağız; sıvı ayrı çizilir (renk değişir). -> { sivi(renkHex), x, y } */
export function kazanCiz(sahne, x, y) {
  const g = sahne.add.graphics();
  g.fillStyle(0x0e0b16).fillRect(x - 110, y + 70, 24, 40).fillRect(x + 86, y + 70, 24, 40);
  g.fillStyle(0x2a2436).fillEllipse(x, y + 30, 260, 170);
  g.fillStyle(0x3a3448).fillEllipse(x - 40, y + 10, 90, 60);
  g.fillStyle(0x0e0b16).fillRect(x - 136, y - 34, 272, 22);
  g.fillStyle(0x4a4458).fillRect(x - 136, y - 34, 272, 6);
  const sivi = sahne.add.graphics();
  return {
    x, y,
    sivi: (renk) => { sivi.clear(); sivi.fillStyle(renk).fillEllipse(x, y - 12, 236, 30); sivi.fillStyle(0xffffff, 0.25).fillEllipse(x - 50, y - 16, 60, 8); },
  };
}
