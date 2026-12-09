// Büyülü zar çizimleri, piksel sanat: kemik rengi zar (oyuncu, mor rün noktaları) ve mor zar (ziyaretçi, altın noktalar).
export const ZAR_BOY = 14; // sanat pikseli
const NOKTALAR = { // 3 × 3 ızgarada nokta yerleri (0-8)
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
};
const TAKIM = {
  kemik: { kontur: 0x2a1a10, yuz: 0xf0e6cc, golge: 0xc8b890, isik: 0xffffff, nokta: 0x6a2a9a, noktaIsik: 0xb060f0 },
  mor: { kontur: 0x120a20, yuz: 0x7a3ab0, golge: 0x4a2070, isik: 0xb080e0, nokta: 0xe8b030, noktaIsik: 0xfff4b0 },
};
const hex = (r) => `#${r.toString(16).padStart(6, '0')}`;

/** takim: 'kemik' | 'mor'; deger 1-6. */
export function zarDokusu(sahne, takim, deger) {
  const anahtar = `zar-${takim}-${deger}`;
  if (sahne.textures.exists(anahtar)) return anahtar;
  const R = TAKIM[takim];
  const B = ZAR_BOY;
  const t = sahne.textures.createCanvas(anahtar, B, B);
  const c = t.context;
  const n = (renk, x, y, w = 1, h = 1) => { c.fillStyle = hex(renk); c.fillRect(x, y, w, h); };
  // yuvarlatılmış kare
  n(R.kontur, 1, 0, B - 2, B); n(R.kontur, 0, 1, B, B - 2);
  n(R.yuz, 1, 1, B - 2, B - 2);
  n(R.golge, 1, B - 3, B - 2, 2); n(R.golge, B - 3, 1, 2, B - 2);
  n(R.isik, 2, 1, B - 5, 1); n(R.isik, 1, 2, 1, B - 5);
  for (const k of NOKTALAR[deger]) {
    const x = 3 + (k % 3) * 3; const y = 3 + Math.floor(k / 3) * 3;
    n(R.nokta, x, y, 2, 2); n(R.noktaIsik, x, y);
  }
  t.refresh();
  return anahtar;
}

/** Masa: mor kadife, ahşap kenar, ortada ince altın çizgi. Döner: iç dikdörtgen. */
export function zarMasasiCiz(sahne, alan) {
  const g = sahne.add.graphics();
  g.fillStyle(0x5a3a1a).fillRect(alan.x, alan.y, alan.w, alan.h);
  g.fillStyle(0x8a5a30).fillRect(alan.x, alan.y, alan.w, 4);
  const ic = { x: alan.x + 16, y: alan.y + 16, w: alan.w - 32, h: alan.h - 32 };
  g.fillStyle(0x3a1e4a).fillRect(ic.x, ic.y, ic.w, ic.h);
  for (let y = 0; y < ic.h; y += 4) for (let x = 0; x < ic.w; x += 4) if (((x * 7 + y * 3) / 4) % 17 === 0) g.fillStyle(0x2e1640).fillRect(ic.x + x, ic.y + y, 4, 4);
  g.fillStyle(0xa88a40).fillRect(ic.x + 80, ic.y + ic.h / 2 + 20, ic.w - 160, 2);
  return ic;
}
