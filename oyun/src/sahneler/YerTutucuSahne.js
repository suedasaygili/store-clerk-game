// Henüz yapılmamış ekranlar için geçici sahne. Kalıbı gösterir, çalışma alanına "yakında" yazar.
import { AletEkrani } from '../kalip/AletEkrani.js';
import Phaser from 'phaser';
import { RENK, YAZI } from '../ayarlar.js';
import { EKRANLAR, hazirDurum } from '../durum/hazirDurumlar.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const KISAYOL_ADLARI = { incele: 'İncele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat', ayak: 'Ayak' };

export class YerTutucuSahne extends AletEkrani {
  /** @param {{key, adim, ad, geri, ileri, gecilebilir?:boolean, kisayollar?:boolean}} ayar */
  constructor(ayar) {
    super(ayar);
    this.ad = ayar.ad;
    this.gecilebilir = ayar.gecilebilir ?? false;
    this.kisayolGoster = ayar.kisayollar ?? false;
  }

  calismaAlaniniKur(alan) {
    this.add.text(alan.x + alan.w / 2, alan.y + alan.h / 2, `${this.ad} ekranı yakında`, {
      fontFamily: YAZI, fontSize: '22px', color: RENK.bekleyenYazi,
    }).setOrigin(0.5);
    if (this.kisayolGoster) this.kisayollariKur(alan);
  }

  /** Deneme kısayolları: bir ekranı, önceki adımlar bitmiş hâlde doğrudan açar (adres: ?ekran=parlat da olur). */
  kisayollariKur(alan) {
    const y = alan.y + alan.h - 80;
    const baslik = this.add.text(alan.x + 24, y + 24, 'Deneme kısayolları:', { fontFamily: YAZI, fontSize: '17px', color: RENK.bekleyenYazi })
      .setOrigin(0, 0.5);
    let x = baslik.x + baslik.width + 16;
    this.kisayollar = Object.keys(EKRANLAR).map((ekran) => {
      const ad = KISAYOL_ADLARI[ekran];
      const kutu = { x, y, w: 110, h: 48 };
      x += kutu.w + 10;
      this.add.graphics().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4)
        .lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4);
      this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, `${ad} ›`, { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
        .on('pointerup', () => {
          this.registry.set('durum', hazirDurum(ekran, this.durum.esya));
          this.scene.start(EKRANLAR[ekran]);
        });
      return { ad, ekran, kutu };
    });
  }

  bittiMi() { return this.gecilebilir; }
}
