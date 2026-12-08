// Dükkân süslerinin yeri ve çizimi (sikke harcama, 2. adım; Sueda 2026-12-07). Phaser içe aktarmaz.
// Yerler dünya sanat pikseli cinsinden (pencere görünümü: pencere x 121–209, tezgâh üstü y 118).
// px(renk, x, y, w, h) kutunun içine boyar. test: rengi kesin süsün olan bir piksel (testler için).

export const SUS_RENKLERI = {
  saksi: { toprak: 0xb0603a, toprakKoyu: 0x7a3c22, yaprak: 0x4caa5a, yaprakKoyu: 0x2e7040, cicek: 0xf0d060 },
  samdan: { pirinc: 0xd8a040, pirincKoyu: 0x8a5a20, mum: 0xf2ead8, alev: 0xffc040, alevUc: 0xfff4b0 },
  flama: { ip: 0x5a3820, mavi: 0x3a5aa8, mor: 0x7a4aa8, yildiz: 0xf6dc6a },
};

export const SUS_YERLERI = {
  saksi: { x: 104, y: 98, w: 14, h: 20, test: [6, 16], ciz(px) {
    const r = SUS_RENKLERI.saksi;
    // yapraklar
    px(r.yaprakKoyu, 6, 2, 2, 10); px(r.yaprak, 2, 4, 4, 3); px(r.yaprak, 8, 3, 4, 3); px(r.yaprak, 3, 8, 3, 3); px(r.yaprak, 8, 7, 4, 3);
    px(r.yaprakKoyu, 2, 6, 3, 1); px(r.yaprakKoyu, 9, 5, 3, 1);
    px(r.cicek, 6, 0, 2, 2);
    // saksı
    px(r.toprakKoyu, 2, 12, 10, 2); px(r.toprak, 3, 14, 8, 5); px(r.toprakKoyu, 9, 14, 2, 5); px(r.toprakKoyu, 4, 19, 6, 1);
  } },
  samdan: { x: 211, y: 96, w: 8, h: 22, test: [3, 10], ciz(px) {
    const r = SUS_RENKLERI.samdan;
    px(r.alevUc, 3, 0, 2, 1); px(r.alev, 3, 1, 2, 3); px(r.alevUc, 3, 2, 1, 1);
    px(r.mum, 2, 4, 4, 10); px(0xd8cfb8, 5, 4, 1, 10);
    px(r.pirincKoyu, 1, 14, 6, 1); px(r.pirinc, 3, 15, 2, 4); px(r.pirinc, 1, 19, 6, 2); px(r.pirincKoyu, 0, 21, 8, 1);
  } },
  flama: { x: 70, y: 1, w: 190, h: 9, test: [6, 3], ciz(px) {
    const r = SUS_RENKLERI.flama;
    px(r.ip, 0, 0, 190, 1);
    for (let i = 0, x = 2; x + 9 <= 190; i++, x += 12) {
      const renk = i % 2 ? r.mor : r.mavi;
      for (let y = 0; y < 7; y++) px(renk, x + Math.floor(y * 4 / 7), 1 + y, 9 - 2 * Math.floor(y * 4 / 7), 1); // aşağı bakan üçgen
      px(r.yildiz, x + 4, 3, 1, 1); px(r.yildiz, x + 3, 2, 3, 1);
    }
  } },
};

/** Katalog küçük resmi ve Düzenle ekranı: süsü kendi kutusunda (0,0'dan) boyar. -> { w, h } */
export function susOnizle(id, px) {
  const y = SUS_YERLERI[id];
  y.ciz(px);
  return { w: y.w, h: y.h };
}
