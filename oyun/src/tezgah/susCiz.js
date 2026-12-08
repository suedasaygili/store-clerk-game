// Dükkân süslerinin çizimi (sikke harcama, 2. adım; Sueda 2026-12-07). Phaser içe aktarmaz.
// 2026-12-08: çizimler 7 kategorinin taslaklarından (veri/susler.js SUS_CIZIMLERI). Ölçüler sanat pikseli.
// px(renk, x, y, w, h) kutunun içine boyar. test: rengi kesin süsün olan bir piksel (testler için).
import { SUS_CIZIMLERI } from '../veri/susler.js';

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
