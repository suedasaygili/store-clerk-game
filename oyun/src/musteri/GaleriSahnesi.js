// Deneme galerisi (Sueda 130 müşteri tipine tek yerden baksın): sayfa başına 65 müşteri (13 × 5), ifade ve renk değiştirilebilir.
// Adres: ?ekran=musteriler ya da Tezgâh'taki "Deneme kısayolları ▸ › Müşteriler ›". Yalnız bakmak için; oyun durumuna dokunmaz.
import Phaser from 'phaser';
import { GENISLIK, RENK, YAZI } from '../ayarlar.js';
import { MUSTERI_TIPLERI } from '../veri/musteriTipleri.js';
import { musteriyiBoya, MUSTERI_BOYUT, IFADELER } from './musteriCiz.js';
import { baslangicDurumu } from '../tezgah/dukkan.js';

const SUTUN = 13;
const SATIR = 5;
const SAYFA = SUTUN * SATIR;
const OLCEK = 2;
const HUCRE = { w: 100, h: 106 };
const UST = 34;
const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

export class GaleriSahnesi extends Phaser.Scene {
  constructor() { super('Galeri'); }

  create(veri = {}) {
    this.sesDugmesiYeri = 'gizli'; // deneme galerisi: üst sıra portrelerle dolu (Oturum 34)
    this.sayfa = veri.sayfa ?? 0;
    this.ifade = veri.ifade ?? 'normal';
    this.varyant = veri.varyant ?? 0;
    const tipler = MUSTERI_TIPLERI.slice(this.sayfa * SAYFA, (this.sayfa + 1) * SAYFA);
    this.kartlar = tipler.map((t) => ({ tip: t.id, ad: t.ad }));

    const sayfaSayisi = Math.ceil(MUSTERI_TIPLERI.length / SAYFA);
    this.add.text(10, 8, `Müşteri tipleri (${MUSTERI_TIPLERI.length}) · sayfa ${this.sayfa + 1}/${sayfaSayisi}`, {
      fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu,
    });

    const sol = (GENISLIK - SUTUN * HUCRE.w) / 2;
    const anahtar = 'galeri-sayfa';
    if (this.textures.exists(anahtar)) this.textures.remove(anahtar);
    const t = this.textures.createCanvas(anahtar, SUTUN * HUCRE.w, SATIR * HUCRE.h);
    const c = t.context;
    tipler.forEach((tip, i) => {
      const x = (i % SUTUN) * HUCRE.w + (HUCRE.w - MUSTERI_BOYUT.w * OLCEK) / 2;
      const y = Math.floor(i / SUTUN) * HUCRE.h;
      c.fillStyle = '#2f5a8a';
      c.fillRect(x, y, MUSTERI_BOYUT.w * OLCEK, MUSTERI_BOYUT.h * OLCEK);
      musteriyiBoya(c, { tip: tip.id, varyant: this.varyant }, this.ifade, OLCEK, x, y);
    });
    t.refresh();
    this.add.image(sol, UST, anahtar).setOrigin(0);
    tipler.forEach((tip, i) => {
      this.add.text(sol + (i % SUTUN) * HUCRE.w + HUCRE.w / 2, UST + Math.floor(i / SUTUN) * HUCRE.h + MUSTERI_BOYUT.h * OLCEK + 1, tip.ad, {
        fontFamily: YAZI, fontSize: '11px', color: RENK.yazi,
      }).setOrigin(0.5, 0);
    });

    const y = UST + SATIR * HUCRE.h + 6;
    const tanim = [
      ['onceki', '‹ Önceki', 150, () => this.yenile({ sayfa: (this.sayfa + sayfaSayisi - 1) % sayfaSayisi })],
      ['sonraki', 'Sonraki ›', 150, () => this.yenile({ sayfa: (this.sayfa + 1) % sayfaSayisi })],
      ['ifade', `İfade: ${this.ifade}`, 220, () => this.yenile({ ifade: IFADELER[(IFADELER.indexOf(this.ifade) + 1) % IFADELER.length] })],
      ['renk', `Renk: ${this.varyant + 1}/3`, 160, () => this.yenile({ varyant: (this.varyant + 1) % 3 })],
      ['don', 'Tezgâha dön ›', 200, () => { this.registry.set('durum', baslangicDurumu()); this.scene.start('Tezgah'); }],
    ];
    this.dugmeKutulari = {};
    let x = sol;
    for (const [ad, yazi, w, is] of tanim) {
      const kutu = { x, y, w, h: 48 };
      this.add.graphics().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(kutu.x, kutu.y, w, 48, 4)
        .lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(kutu.x, kutu.y, w, 48, 4);
      this.add.text(x + w / 2, y + 24, yazi, { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, w, 48).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', is);
      this.dugmeKutulari[ad] = kutu;
      x += w + 12;
    }
  }

  yenile(degisen) {
    this.scene.restart({ sayfa: this.sayfa, ifade: this.ifade, varyant: this.varyant, ...degisen });
  }
}
