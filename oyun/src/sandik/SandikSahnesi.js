// Sandık ekranı (2026-12-11): Tezgâh'ta açık sandığa tıklayınca açılır. Solda açık sandık ve 3 eşya yuvası,
// sağda malzemeler, altta "Tepsideki işi sakla". Dolu yuvaya tıklayınca iş tepsiye döner ve Tezgâh açılır.
// Sağ üstte ⌂ Tezgâh: tezgâh görünümüne döner, tepsideki iş olduğu gibi kalır.
import Phaser from 'phaser';
import { ALAN, PANEL, RENK, YAZI } from '../ayarlar.js';
import { dugmeKutulari, PANEL_IC } from '../kalip/duzen.js';
import { bakisaGec } from '../tezgah/dukkan.js';
import { acikSandikBoya, malzemeBoya, MALZEME_BOYUT, tilsimBoya } from './sandikCiz.js';
import { sandigaKoy, sandiktanAl, sandiktakiler, SANDIK_YUVA_SAYISI, MALZEMELER, malzemeSayisi, MALZEME_EN_COK, malzemeBul, birlestir, birlestirmeSonucu, TILSIMLAR, tilsimBul, tilsimSayisi, vitrineKoy, vitrindenAl } from './sandikKurallari.js';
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
    this.dugmeKutulari = {};
    this.vitrinKutusu = null;
    this.durum = this.registry.get('durum');
    this.ileti = veri.ileti ?? null;
    this.secim = veri.secim ?? []; // birleştirmek için seçilen malzemeler (en çok 3; ekranda kalır, kaydedilmez)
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
    this.malzemeYazisi = this.add.text(PANEL_IC.x, PANEL_IC.y + 30, 'Tamirden ara sıra artar. Tıkla, seç: üç aynı ya da üç farklı birleşir.', {
      fontFamily: YAZI, fontSize: '15px', color: RENK.bekleyenYazi, wordWrap: { width: PANEL_IC.w },
    });
    // Her malzeme: simge (×4), ad, sayı (en çok 9)
    this.malzemeSatirlari = MALZEMELER.map((m, i) => {
      const y = PANEL_IC.y + 70 + i * 50;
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
      const kutu = { x: PANEL_IC.x, y, w: 320, h: 44 };
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.malzemeSec(m.id));
      return { id: m.id, sayi: sayi.text, kutu };
    });
    this.birlestirmeyiKur(PANEL_IC.y + 280);
    this.tilsimlariKur(PANEL_IC.y + 340);

    // Alt: ileti + "Tepsideki işi sakla" (Geri/İleri yerinde, tam genişlik)
    const g = dugmeKutulari().geri;
    const koy = { x: PANEL_IC.x, y: g.y, w: PANEL_IC.w, h: g.h };
    this.iletiYazisi = this.add.text(PANEL_IC.x, koy.y - 16, this.ileti ?? '', {
      fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu, wordWrap: { width: PANEL_IC.w },
    }).setOrigin(0, 1);
    this.dugmeKutulari = { ...(this.dugmeKutulari ?? {}), koy };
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

  /** Seçim satırı: 3 kutu (seçilen malzemeler), "Birleştir ›" ve "Boşalt". */
  birlestirmeyiKur(y) {
    this.secimKutulari = [0, 1, 2].map((i) => {
      const k = { x: PANEL_IC.x + i * 52, y, w: 44, h: 44 };
      this.add.graphics().lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
      const id = this.secim[i];
      if (id) this.add.image(k.x + 2, k.y + 2, `sandik-malzeme-${id}`).setOrigin(0).setScale(4);
      return k;
    });
    const sonuc = birlestirmeSonucu(this.secim);
    const birlestirKutusu = { x: PANEL_IC.x + 168, y, w: 180, h: 44 };
    const bosaltKutusu = { x: PANEL_IC.x + 358, y, w: PANEL_IC.w - 358, h: 44 };
    const yazi = sonuc ? `Birleştir: ${tilsimBul(sonuc).ad.split(' ')[0]} ›` : 'Birleştir ›';
    this.dugmeYap(birlestirKutusu, yazi, () => this.birlestir(), Boolean(sonuc));
    this.dugmeYap(bosaltKutusu, 'Boşalt', () => this.yeniden({ secim: [] }), this.secim.length > 0);
    this.dugmeKutulari = { ...(this.dugmeKutulari ?? {}), birlestir: birlestirKutusu, bosalt: bosaltKutusu };
  }

  /** Tılsım satırı: sandıktaki tılsımlar (tıkla → vitrine), yanında vitrindeki. */
  tilsimlariKur(y) {
    const dk = this.durum.dukkan;
    this.add.text(PANEL_IC.x, y, 'Tılsımlar', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    let x = PANEL_IC.x + 96;
    this.tilsimKutulari = [];
    for (const t of TILSIMLAR) {
      const n = tilsimSayisi(dk, t.id);
      if (!n) continue;
      const ad = `sandik-tilsim-${t.id}`;
      if (!this.textures.exists(ad)) { const tx = this.textures.createCanvas(ad, 10, 10); tilsimBoya(tx.context, t.id); tx.refresh(); }
      this.add.image(x, y - 10, ad).setOrigin(0).setScale(4);
      this.add.text(x + 40, y + 18, String(n), { fontFamily: SAYI, fontSize: '12px', color: RENK.yazi });
      const kutu = { x, y: y - 10, w: 56, h: 44 };
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.vitrineKoy(t.id));
      this.tilsimKutulari.push({ id: t.id, kutu });
      x += 66;
    }
    if (x === PANEL_IC.x + 96) this.add.text(x, y, 'yok. Üç malzeme birleştir.', { fontFamily: YAZI, fontSize: '15px', color: RENK.bekleyenYazi });
    const vitrin = dk.sandik?.vitrin;
    this.vitrinYazisi = this.add.text(PANEL_IC.x, y + 46, vitrin ? `Vitrinde: ${tilsimBul(vitrin).ad} (geri al)` : 'Vitrin boş. Tılsıma tıkla, vitrine koy.', {
      fontFamily: YAZI, fontSize: '15px', color: vitrin ? RENK.yazi : RENK.bekleyenYazi,
    });
    if (vitrin) {
      this.vitrinKutusu = { x: PANEL_IC.x, y: y + 40, w: this.vitrinYazisi.width, h: 30 };
      this.add.zone(this.vitrinKutusu.x, this.vitrinKutusu.y, this.vitrinKutusu.w, this.vitrinKutusu.h).setOrigin(0)
        .setInteractive({ useHandCursor: true }).on('pointerup', () => this.dukkaniYaz(vitrindenAl(dk), 'Tılsım sandığa döndü.'));
    }
  }

  dugmeYap(k, yazi, is, etkin) {
    this.add.graphics().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(k.x, k.y, k.w, k.h, 4)
      .lineStyle(3, sayiRenk(etkin ? RENK.vurgu : RENK.cizgi)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
    this.add.text(k.x + k.w / 2, k.y + k.h / 2, yazi, { fontFamily: YAZI, fontSize: '16px', color: etkin ? RENK.vurgu : RENK.bekleyenYazi }).setOrigin(0.5);
    this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', is);
  }

  yeniden(veri = {}) { this.scene.restart({ ileti: this.ileti, secim: this.secim, ...veri }); }
  dukkaniYaz(dukkan, ileti, secim = this.secim) {
    this.registry.set('durum', { ...this.registry.get('durum'), dukkan });
    this.scene.restart({ ileti, secim });
  }

  /** Malzemeye tıklandı: seçime ekle (o malzemeden sandıkta olandan fazla seçilmez, en çok 3). */
  malzemeSec(id) {
    const secilen = this.secim.filter((x) => x === id).length;
    if (this.secim.length >= 3) { this.yeniden({ ileti: 'Üç malzeme seçtin. Birleştir ya da boşalt.' }); return; }
    if (secilen >= malzemeSayisi(this.durum.dukkan, id)) { this.yeniden({ ileti: `Başka ${malzemeBul(id).ad} yok.` }); return; }
    this.yeniden({ secim: [...this.secim, id], ileti: null });
  }

  birlestir() {
    const { dukkan, ileti } = birlestir(this.durum.dukkan, this.secim);
    if (dukkan === this.durum.dukkan) { this.yeniden({ ileti }); return; }
    this.dukkaniYaz(dukkan, ileti, []);
  }

  vitrineKoy(id) {
    const { dukkan, ileti } = vitrineKoy(this.durum.dukkan, id);
    if (dukkan === this.durum.dukkan) { this.yeniden({ ileti }); return; }
    this.dukkaniYaz(dukkan, ileti);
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
