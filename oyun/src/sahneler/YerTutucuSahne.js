// Henüz yapılmamış ekranlar için geçici sahne. Kalıbı gösterir, çalışma alanına "yakında" yazar.
import { AletEkrani } from '../kalip/AletEkrani.js';
import { RENK, YAZI } from '../ayarlar.js';

export class YerTutucuSahne extends AletEkrani {
  /** @param {{key, adim, ad, geri, ileri, gecilebilir?:boolean}} ayar */
  constructor(ayar) {
    super(ayar);
    this.ad = ayar.ad;
    this.gecilebilir = ayar.gecilebilir ?? false;
  }

  calismaAlaniniKur(alan) {
    this.add.text(alan.x + alan.w / 2, alan.y + alan.h / 2, `${this.ad} ekranı yakında`, {
      fontFamily: YAZI, fontSize: '22px', color: RENK.bekleyenYazi,
    }).setOrigin(0.5);
  }

  bittiMi() { return this.gecilebilir; }
}
