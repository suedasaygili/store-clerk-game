// Sandık ekranı (2026-12-11): Tezgâh'ta açık sandığa tıklayınca açılır. Solda açık sandık ve 3 eşya yuvası,
// sağda malzemeler, altta "Tepsideki işi sakla". Dolu yuvaya tıklayınca iş tepsiye döner ve Tezgâh açılır.
// Sağ üstte ⌂ Tezgâh: tezgâh görünümüne döner, tepsideki iş olduğu gibi kalır.
import Phaser from 'phaser';
import { ALAN, PANEL, RENK, YAZI } from '../ayarlar.js';
import { dugmeKutulari, PANEL_IC } from '../kalip/duzen.js';
import { bakisaGec } from '../tezgah/dukkan.js';
import { acikSandikBoya, malzemeBoya, MALZEME_BOYUT } from './sandikCiz.js';
import { sandigaKoy, sandiktanAl, sandiktakiler, SANDIK_YUVA_SAYISI, MALZEMELER, malzemeSayisi, MALZEME_EN_COK } from './sandikKurallari.js';
import { SAYI } from '../ayarlar.js';
import { esyaKucukBoya, ESYA_KUCUK } from '../tezgah/tezgahCiz.js';
import { esyaBul } from '../veri/esyalar.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const OLCEK = 4;
const SANDIK = { w: 150, h: 96 }; // sanat pikseli; ekranda ×4 = 600 × 384
const SANDIK_X = ALAN.x + (ALAN.w - SANDIK.w * OLCEK) / 2;
const SANDIK_Y = ALAN.y + 70;

/** Yuvaların ekran kutuları: açık sandığın iç boşluğunda yan yana. */
export function yuvaKutulari() {
  const w = 150; const h = 110; const ara = 24;
  const x0 = SANDIK_X + (SANDIK.w * OLCEK - (SANDIK_YUVA_SAYISI * w + (SANDIK_YUVA_SAYISI - 1) * ara)) / 2;
  const y = SANDIK_Y + Math.floor(SANDIK.h * 0.35) * OLCEK + 18;
  return Array.from({ length: SANDIK_YUVA_SAYISI }, (_, i) => ({ x: x0 + i * (w + ara), y, w, h }));
}

export class SandikSahnesi extends Phaser.Scene {
  constructor() { super('Sandik'); }

  create(veri = {}) {
    this.durum = this.registry.get('durum');
    this.ileti = veri.ileti ?? null;
    this.cameras.main.setBackgroundColor(RENK.zemin);
    this.add.text(20, 22, 'SANDIK', { fontFamily: YAZI, fontSize: '22px', color: RENK.vurgu }).setLetterSpacing(2);

    const anahtar = 'sandik-acik';
    if (this.textures.exists(anahtar)) this.textures.remove(anahtar);
    const t = this.textures.createCanvas(anahtar, SANDIK.w, SANDIK.h);
    acikSandikBoya(t.context, 0, 0, SANDIK.w, SANDIK.h);
    t.refresh();
    this.add.image(SANDIK_X, SANDIK_Y, anahtar).setOrigin(0).setScale(OLCEK);

    this.yuvalar = yuvaKutulari();
    const kayitlar = sandiktakiler(this.durum.dukkan);
    this.yuvaYazilari = this.yuvalar.map((k, i) => {
      const kayit = kayitlar[i];
      this.add.graphics().lineStyle(2, sayiRenk(kayit ? RENK.vurgu : '#6a4a32')).strokeRoundedRect(k.x, k.y, k.w, k.h, 6);
      if (!kayit) return this.add.text(k.x + k.w / 2, k.y + k.h / 2, 'Boş', { fontFamily: YAZI, fontSize: '17px', color: '#8a7060' }).setOrigin(0.5);
      const e = esyaBul(kayit.esyaId);
      const ad = `sandik-esya-${e.id}`;
      if (this.textures.exists(ad)) this.textures.remove(ad);
      const et = this.textures.createCanvas(ad, ESYA_KUCUK.w, ESYA_KUCUK.h);
      esyaKucukBoya(et.context, e);
      et.refresh();
      this.add.image(k.x + k.w / 2, k.y + 44, ad).setScale(4);
      this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.yuvayaTikla(i));
      return this.add.text(k.x + k.w / 2, k.y + k.h - 14, e.ad, { fontFamily: YAZI, fontSize: '15px', color: RENK.yazi }).setOrigin(0.5);
    });
    this.add.text(ALAN.x + ALAN.w / 2, SANDIK_Y + SANDIK.h * OLCEK + 18, 'Yarım kalan işleri burada saklayabilirsin.', {
      fontFamily: YAZI, fontSize: '17px', color: RENK.bekleyenYazi,
    }).setOrigin(0.5, 0);

    // Sağ panel: malzemeler
    this.add.graphics().fillStyle(sayiRenk(RENK.panel)).fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
    this.add.text(PANEL_IC.x, PANEL_IC.y, 'MALZEMELER', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.malzemeYazisi = this.add.text(PANEL_IC.x, PANEL_IC.y + 30, 'Tamirden sonra ara sıra bir şey artar, buraya gelir.', {
      fontFamily: YAZI, fontSize: '15px', color: RENK.bekleyenYazi, wordWrap: { width: PANEL_IC.w },
    });
    // Her malzeme: simge (×4), ad, sayı (en çok 9)
    this.malzemeSatirlari = MALZEMELER.map((m, i) => {
      const y = PANEL_IC.y + 76 + i * 56;
      const ad = `sandik-malzeme-${m.id}`;
      if (!this.textures.exists(ad)) {
        const t = this.textures.createCanvas(ad, MALZEME_BOYUT, MALZEME_BOYUT);
        malzemeBoya(t.context, m.id);
        t.refresh();
      }
      const n = malzemeSayisi(this.durum.dukkan, m.id);
      this.add.image(PANEL_IC.x, y, ad).setOrigin(0).setScale(4).setAlpha(n ? 1 : 0.35);
      this.add.text(PANEL_IC.x + 56, y + 10, m.ad, { fontFamily: YAZI, fontSize: '18px', color: n ? RENK.yazi : RENK.bekleyenYazi });
      const sayi = this.add.text(PANEL_IC.x + 260, y + 13, `${n}/${MALZEME_EN_COK}`, { fontFamily: SAYI, fontSize: '14px', color: n ? RENK.vurgu : RENK.bekleyenYazi });
      return { id: m.id, sayi: sayi.text };
    });

    // Alt: ileti + "Tepsideki işi sakla" (Geri/İleri yerinde, tam genişlik)
    const g = dugmeKutulari().geri;
    const koy = { x: PANEL_IC.x, y: g.y, w: PANEL_IC.w, h: g.h };
    this.iletiYazisi = this.add.text(PANEL_IC.x, koy.y - 16, this.ileti ?? '', {
      fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu, wordWrap: { width: PANEL_IC.w },
    }).setOrigin(0, 1);
    this.dugmeKutulari = { koy };
    this.add.graphics().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(koy.x, koy.y, koy.w, koy.h, 4)
      .lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(koy.x, koy.y, koy.w, koy.h, 4);
    const tepsideki = this.durum.esya && this.durum.gelen?.alindi ? this.durum.esya.ad : null;
    this.add.text(koy.x + koy.w / 2, koy.y + koy.h / 2, tepsideki ? `Tepsideki ${tepsideki}: sakla ›` : 'Tepsideki işi sakla ›', {
      fontFamily: YAZI, fontSize: '17px', color: RENK.yazi,
    }).setOrigin(0.5);
    this.add.zone(koy.x, koy.y, koy.w, koy.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.sakla());

    // ⌂ Tezgâh (istasyonlardaki düğmeyle aynı yer)
    const k = dugmeKutulari().tezgah;
    this.dugmeKutulari.tezgah = k;
    this.add.graphics().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(k.x, k.y, k.w, k.h, 4)
      .lineStyle(3, sayiRenk(RENK.vurgu)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
    this.add.text(k.x + k.w / 2, k.y + k.h / 2, '⌂ Tezgâh', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.tezgahaDon());
  }

  /** Tepsideki başlanmış işi sandığa koy; müşterinin sözü (adıyla) iletide. */
  sakla() {
    const musteri = this.durum.esya ? this.durum.dukkan.musteriler?.[this.durum.esya.id] : null;
    const { durum, ileti } = sandigaKoy(this.durum);
    const soz = durum !== this.durum && musteri?.ad ? `${musteri.ad}: ${ileti}` : ileti;
    this.registry.set('durum', durum);
    this.scene.restart({ ileti: soz });
  }

  /** Dolu yuvaya tıklandı: iş tepsiye döner, Tezgâh açılır; olmuyorsa ileti. */
  yuvayaTikla(i) {
    const { durum, ileti } = sandiktanAl(this.durum, i);
    if (ileti) { this.ileti = ileti; this.iletiYazisi.setText(ileti); return; }
    this.registry.set('durum', durum);
    this.input.setDefaultCursor('default');
    this.scene.start('Tezgah');
  }

  tezgahaDon() {
    this.registry.set('durum', bakisaGec(this.registry.get('durum'), 'tezgah'));
    this.input.setDefaultCursor('default');
    this.scene.start('Tezgah');
  }
}
