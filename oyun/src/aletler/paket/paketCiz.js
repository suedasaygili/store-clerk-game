// Paketle ekranının çizimleri, piksel sanat (4 px): keçe üstünde hediye kutusu, kurdele makarası,
// bağlanan kurdeleler ve fiyonk; çekilirken kurdele farenin ardından uzar.
import { PIKSEL } from '../incele/kureCiz.js';
import { PAKET, kutuOrtasi } from './paketKurallari.js';

export const PAKET_RENK = {
  kagit: 0x5aa8c8, kagitAcik: 0x8ccbe0, kagitKoyu: 0x3a7a9a, desen: 0xf4e9c8,
  kurdele: 0xd84860, kurdeleKoyu: 0x9a2a40, kurdeleAcik: 0xf08898,
  makara: 0xb08050, makaraKoyu: 0x6a4428, kontur: 0x1c1410, golge: 0x0e0b16, etiket: 0xf4e9c8,
};
const R = PAKET_RENK;
const MAKARA = { x: 640, y: 420, w: 64, h: 64 }; // çalışma alanı px
const KALIN = 24; // kurdele eni (px)

/** @returns {{ makaraKutusu, paketiCiz(paket), cekileniCiz(yol), eldekiniGoster(tur, n), kutu }} */
export function paketCiz(sahne, alan, esya) {
  const K = PAKET.kutu;
  const o = kutuOrtasi();
  const px = (g, renk, x, y, w, h) => g.fillStyle(renk).fillRect(alan.x + x, alan.y + y, w, h);

  // Keçe: rün ekranıyla aynı yeşil, seyrek açık benekler (sabit desen)
  const kece = sahne.add.graphics().setDepth(0);
  kece.fillStyle(0x2e5238).fillRect(alan.x, alan.y, alan.w, alan.h);
  for (let y = 0; y < alan.h; y += PIKSEL) {
    for (let x = 0; x < alan.w; x += PIKSEL) if (((x * 7 + y * 13) / PIKSEL) % 23 === 0) px(kece, 0x36603f, x, y, PIKSEL, PIKSEL);
  }

  // Kutu: gölge, kontur, kâğıt, açık üst kenar, koyu alt kenar, yıldız deseni; kapakta küçük etiket
  const kutuG = sahne.add.graphics().setDepth(1);
  px(kutuG, 0x1e3826, K.x + 12, K.y + 12, K.w, K.h);
  px(kutuG, R.kontur, K.x - PIKSEL, K.y - PIKSEL, K.w + 2 * PIKSEL, K.h + 2 * PIKSEL);
  px(kutuG, R.kagit, K.x, K.y, K.w, K.h);
  px(kutuG, R.kagitAcik, K.x, K.y, K.w, 2 * PIKSEL);
  px(kutuG, R.kagitKoyu, K.x, K.y + K.h - 3 * PIKSEL, K.w, 3 * PIKSEL);
  px(kutuG, R.kontur, K.x, K.y + 40, K.w, PIKSEL); // kapağın alt kenarı
  for (let y = K.y + 64; y < K.y + K.h - 24; y += 40) {
    for (let x = K.x + 24 + ((y / 40) % 2) * 20; x < K.x + K.w - 16; x += 40) {
      px(kutuG, R.desen, x, y, PIKSEL, PIKSEL);
      px(kutuG, R.desen, x - PIKSEL, y + PIKSEL, 3 * PIKSEL, PIKSEL);
      px(kutuG, R.desen, x, y + 2 * PIKSEL, PIKSEL, PIKSEL);
    }
  }
  const etiket = { x: K.x + K.w - 100, y: K.y + K.h - 60 };
  px(kutuG, R.kontur, etiket.x - PIKSEL, etiket.y - PIKSEL, 72 + 2 * PIKSEL, 32 + 2 * PIKSEL);
  px(kutuG, R.etiket, etiket.x, etiket.y, 72, 32);
  if (esya?.ad) {
    sahne.add.text(alan.x + etiket.x + 36, alan.y + etiket.y + 16, esya.ad.split(' ')[0], {
      fontFamily: 'Pixelify Sans', fontSize: '13px', color: '#3a2a1a',
    }).setOrigin(0.5).setDepth(1);
  }

  // Kurdeleler ve fiyonk (paketiCiz yeniler)
  const kurdeleG = sahne.add.graphics().setDepth(2);
  const yatay = () => {
    px(kurdeleG, R.kurdele, K.x, o.y - KALIN / 2, K.w, KALIN);
    px(kurdeleG, R.kurdeleAcik, K.x, o.y - KALIN / 2, K.w, PIKSEL);
    px(kurdeleG, R.kurdeleKoyu, K.x, o.y + KALIN / 2 - PIKSEL, K.w, PIKSEL);
  };
  const dikey = () => {
    px(kurdeleG, R.kurdele, o.x - KALIN / 2, K.y, KALIN, K.h);
    px(kurdeleG, R.kurdeleAcik, o.x - KALIN / 2, K.y, PIKSEL, K.h);
    px(kurdeleG, R.kurdeleKoyu, o.x + KALIN / 2 - PIKSEL, K.y, PIKSEL, K.h);
  };
  const fiyonk = () => {
    // iki ilmek (sol, sağ), iki sarkan uç, ortada düğüm
    for (const yon of [-1, 1]) {
      const x0 = yon < 0 ? o.x - 64 : o.x + 8;
      px(kurdeleG, R.kontur, x0 - PIKSEL, o.y - 28, 56 + 2 * PIKSEL, 40);
      px(kurdeleG, R.kurdele, x0, o.y - 24, 56, 32);
      px(kurdeleG, R.kurdeleKoyu, yon < 0 ? x0 + 36 : x0, o.y - 12, 20, 8);
      px(kurdeleG, R.kurdeleAcik, yon < 0 ? x0 + 8 : x0 + 24, o.y - 20, 24, PIKSEL);
      const ux = yon < 0 ? o.x - 32 : o.x + 12;
      px(kurdeleG, R.kontur, ux - PIKSEL, o.y + 8, 20 + 2 * PIKSEL, 44);
      px(kurdeleG, R.kurdele, ux, o.y + 8, 20, 40);
      px(kurdeleG, R.kurdeleKoyu, ux + (yon < 0 ? 0 : 12), o.y + 40, 8, 8);
    }
    px(kurdeleG, R.kontur, o.x - 14, o.y - 18, 28, 32);
    px(kurdeleG, R.kurdeleKoyu, o.x - 10, o.y - 14, 20, 24);
    px(kurdeleG, R.kurdele, o.x - 6, o.y - 10, 12, 12);
  };
  function paketiCiz(paket) {
    kurdeleG.clear();
    if (paket.yatay) yatay();
    if (paket.dikey) dikey();
    if (paket.fiyonk) fiyonk();
  }

  // Çekilen kurdele: basılı sürüklerken ilk noktadan fareye kalın çizgi
  const cekilenG = sahne.add.graphics().setDepth(3);
  function cekileniCiz(yol) {
    cekilenG.clear();
    if (!yol || yol.length < 2) return;
    const a = yol[0];
    const b = yol[yol.length - 1];
    cekilenG.lineStyle(KALIN - 8, R.kurdele, 0.85).lineBetween(alan.x + a.x, alan.y + a.y, alan.x + b.x, alan.y + b.y);
  }

  // Kurdele makarası: masada; elde fareyle gelir (küçük makara)
  const makaraCiz = (g, x, y) => {
    g.fillStyle(R.kontur).fillRect(x - PIKSEL, y + 8 - PIKSEL, MAKARA.w + 2 * PIKSEL, MAKARA.h - 16 + 2 * PIKSEL);
    g.fillStyle(R.makaraKoyu).fillRect(x, y + 8, MAKARA.w, 8).fillRect(x, y + MAKARA.h - 16, MAKARA.w, 8);
    g.fillStyle(R.kurdele).fillRect(x + 8, y + 16, MAKARA.w - 16, MAKARA.h - 32);
    g.fillStyle(R.kurdeleAcik).fillRect(x + 8, y + 16, MAKARA.w - 16, PIKSEL);
    g.fillStyle(R.kurdeleKoyu).fillRect(x + 8, y + MAKARA.h - 20, MAKARA.w - 16, PIKSEL);
    g.fillStyle(R.kurdele).fillRect(x + MAKARA.w - 8, y + 28, 24, 12); // sarkan uç
  };
  const masada = sahne.add.graphics().setDepth(2);
  makaraCiz(masada, alan.x + MAKARA.x, alan.y + MAKARA.y);
  const el = sahne.add.graphics().setDepth(4).setVisible(false);
  makaraCiz(el, -MAKARA.w / 2, -MAKARA.h / 2);
  el.setScale(0.5);
  function eldekiniGoster(tur, n) {
    masada.setVisible(tur !== 'kurdele');
    if (tur !== 'kurdele' || !n) { el.setVisible(false); return; }
    el.setPosition(n.x + 20, n.y + 20).setVisible(true);
  }

  return {
    makaraKutusu: { x: alan.x + MAKARA.x - 8, y: alan.y + MAKARA.y - 8, w: MAKARA.w + 32, h: MAKARA.h + 16 },
    kutu: { x: alan.x + K.x, y: alan.y + K.y, w: K.w, h: K.h },
    paketiCiz, cekileniCiz, eldekiniGoster, masada, el,
  };
}
