// Dükkân süslerinin çizimi (sikke harcama, 2. adım; Sueda 2026-12-07). Phaser içe aktarmaz.
// 2026-12-08: çizimler 7 kategorinin taslaklarından (veri/susler.js SUS_CIZIMLERI). Ölçüler sanat pikseli.
// px(renk, x, y, w, h) kutunun içine boyar. test: rengi kesin süsün olan bir piksel (testler için).
import { SUS_CIZIMLERI, susBul } from '../veri/susler.js';

export const SUS_YERLERI = SUS_CIZIMLERI;

/** Katalog küçük resmi ve Düzenle ekranı: süsü kendi kutusunda (0,0'dan) boyar. -> { w, h } */
export function susOnizle(id, px) {
  const y = SUS_YERLERI[id];
  y.ciz(px);
  return { w: y.w, h: y.h };
}

/** Testler için: süsün test pikselinin rengi (sayı). */
export function testRengi(id) {
  const c = SUS_YERLERI[id];
  let renk = null;
  c.ciz((r, x, y, w = 1, h = 1) => {
    if (c.test[0] >= x && c.test[0] < x + w && c.test[1] >= y && c.test[1] < y + h) renk = r;
  });
  return renk;
}

/**
 * Yere konabilen süsün altına yumuşak gölge (Sueda 2026-12-09: "biraz depth"): süsün dibinde, iki yanından içeride.
 * px(renk, x, y, w, h, saydamlik) süsün kendi kutusuna göre.
 */
export function susGolgesi(id, px) {
  const s = susBul(id);
  if (!s?.yer?.includes('zemin')) return;
  const w = SUS_YERLERI[id].w; const h = SUS_YERLERI[id].h;
  px(0x120a06, 2, h - 1, w - 4, 2, 0.35);
  px(0x120a06, 4, h + 1, w - 8, 1, 0.2);
}

/** Çizim işlevini (px) w genişliğindeki kutuda yatayda çevirir (ayna = true ise); gölgenin saydamlık gibi ek argümanları geçer. */
export const aynala = (px, w, ayna) => (ayna
  ? (renk, x, y, pw = 1, ph = 1, ...ek) => px(renk, w - x - pw, y, pw, ph, ...ek)
  : (renk, x, y, pw = 1, ph = 1, ...ek) => px(renk, x, y, pw, ph, ...ek));

/** Süsün test pikselinin x'i (çevrilmişse aynadaki yeri). */
export const testX = (id, ayna) => (ayna ? SUS_YERLERI[id].w - 1 - SUS_YERLERI[id].test[0] : SUS_YERLERI[id].test[0]);
