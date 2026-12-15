// Dil seçici (Sueda 2026-12-12): Tezgâh'ın üst çubuğunda küçük "TR | EN" düğmesi. Seçilen dil kaydedilir ve sahne
// yeniden çizilir; oyun durumu (registry) olduğu gibi kalır.
import Phaser from 'phaser';
import { RENK, YAZI } from '../ayarlar.js';
import { DILLER, } from './dil.js';
import { etkinDil, diliDegistir } from './etkinDil.js';

export const DIL_SECICI = { x: 690, y: 14, w: 110, h: 36 };
const ETIKET = { tr: 'TR', en: 'EN' };

/** Düğmeyi kurar; testler için her dilin kutusunu döner. `engel()` true ise tıklama geçmez (katalog açıkken). */
export function dilSeciciKur(sahne, { engel = () => false } = {}) {
  const k = DIL_SECICI;
  const renk = Phaser.Display.Color.HexStringToColor(RENK.vurgu).color;
  sahne.add.graphics().lineStyle(2, renk).strokeRoundedRect(k.x, k.y, k.w, k.h, 4)
    .lineStyle(1, renk, 0.6).lineBetween(k.x + k.w / 2, k.y + 8, k.x + k.w / 2, k.y + k.h - 8);
  const kutular = {};
  DILLER.forEach((d, i) => {
    const kutu = { x: k.x + (i * k.w) / 2, y: k.y, w: k.w / 2, h: k.h };
    const secili = etkinDil() === d;
    sahne.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, ETIKET[d], {
      fontFamily: YAZI, fontSize: '16px', fontStyle: secili ? 'bold' : 'normal', color: secili ? RENK.vurgu : RENK.bekleyenYazi,
    }).setOrigin(0.5);
    sahne.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => { if (!engel()) diliDegistir(sahne.game, d); });
    kutular[d] = kutu;
  });
  return kutular;
}
