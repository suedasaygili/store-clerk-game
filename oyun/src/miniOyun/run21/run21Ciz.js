// Rün 21 çizimleri, piksel sanat (4 px): yeşil keçe masa (referans: blackjack masası), parlayan rün taşları
// (referans: altın ve mor rün taşları). Oyuncunun taşları altın, ziyaretçinin mor; kapalı taş koyu, üstünde "?".
import { PIKSEL } from '../../aletler/incele/kureCiz.js';

export const RUN21_RENK = {
  kece: 0x2a5a3a, keceKoyu: 0x224a30, kenar: 0x6a3e20, kenarAcik: 0x8a5a30, cizgi: 0xd8c890,
  altin: { kontur: 0x3a2008, koyu: 0xb87818, orta: 0xe8a830, acik: 0xffd860, parilti: 0xfff4b0, yazi: '#4a2a08' },
  mor: { kontur: 0x200a30, koyu: 0x6a2a9a, orta: 0x9a48d0, acik: 0xc888f0, parilti: 0xf0d0ff, yazi: '#2a0a40' },
  kapali: { kontur: 0x0e0b16, koyu: 0x2a2440, orta: 0x3a3456, acik: 0x4e4870, parilti: 0x6a6490, yazi: '#cfc6dc' },
};
export const TAS = { w: 18, h: 20 }; // sanat pikseli (ekranda 72 × 80)

/** Tek rün taşının dokusu (renk takımı: 'altin' | 'mor' | 'kapali'): yuvarlatılmış altıgen taş, üstten ışık. */
export function tasDokusu(sahne, takim) {
  const anahtar = `run21-tas-${takim}`;
  if (sahne.textures.exists(anahtar)) return anahtar;
  const R = RUN21_RENK[takim];
  const t = sahne.textures.createCanvas(anahtar, TAS.w, TAS.h);
  const c = t.context;
  const hex = (r) => `#${r.toString(16).padStart(6, '0')}`;
  const n = (renk, x, y, w = 1, h = 1) => { c.fillStyle = hex(renk); c.fillRect(x, y, w, h); };
  const { w, h } = TAS;
  // satır başına girinti: köşeleri yontulmuş taş
  const girinti = (y) => (y < 3 ? 3 - y : y > h - 4 ? y - (h - 4) : 0);
  for (let y = 0; y < h; y++) {
    const g = girinti(y);
    n(R.kontur, g, y, w - 2 * g, 1);
    if (y > 0 && y < h - 1) {
      const ic = g + 1;
      n(y < h / 2 ? R.orta : R.koyu, ic, y, w - 2 * ic, 1);
    }
  }
  for (let y = 2; y < h / 2; y++) n(R.acik, girinti(y) + 1, y, 2, 1); // sol üst ışık
  n(R.acik, 5, 1, w - 10, 1);
  n(R.parilti, 4, 3, 2, 1); n(R.parilti, 4, 4, 1, 1);
  t.refresh();
  return anahtar;
}

/** Masa: keçe, ahşap kenar, ortada yazı yayı ("Ziyaretçi 17'de durur"). */
export function masayiCiz(sahne, alan) {
  const g = sahne.add.graphics();
  const R = RUN21_RENK;
  g.fillStyle(R.kenar).fillRect(alan.x, alan.y, alan.w, alan.h);
  g.fillStyle(R.kenarAcik).fillRect(alan.x, alan.y, alan.w, PIKSEL);
  const ic = { x: alan.x + 16, y: alan.y + 16, w: alan.w - 32, h: alan.h - 32 };
  g.fillStyle(R.kece).fillRect(ic.x, ic.y, ic.w, ic.h);
  for (let y = 0; y < ic.h; y += PIKSEL) {
    for (let x = 0; x < ic.w; x += PIKSEL) if (((x * 5 + y * 11) / PIKSEL) % 19 === 0) g.fillStyle(R.keceKoyu).fillRect(ic.x + x, ic.y + y, PIKSEL, PIKSEL);
  }
  // ortadaki ince çizgi ve yazı
  const orta = ic.y + ic.h / 2 + 10;
  g.fillStyle(R.cizgi).fillRect(ic.x + 80, orta, ic.w - 160, PIKSEL / 2);
  sahne.add.text(alan.x + alan.w / 2, orta + 10, "ZİYARETÇİ 17'DE DURUR · 21'İ GEÇEN TAŞAR", {
    fontFamily: 'Pixelify Sans', fontSize: '14px', color: '#d8c890',
  }).setOrigin(0.5, 0).setAlpha(0.8);
  return ic;
}
