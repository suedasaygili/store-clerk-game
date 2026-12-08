// "Dükkânı düzenle" (Sueda, 2026-12-07: "oyuncu kendi dizsin, ona da alan ayarlayalım"): pencere görünümünde süsü
// sürükleyip izinli alana (duvar, tavan, tezgâh üstü) bırakır. Kurallar saf: yerlesimKurallari.js. Ceza yok: konamayan
// bırakış eski yerine döner, ileti nedenini söyler. Dünya ana kamerada (görüş 72 px aşağıdan), şerit ui kamerada.
import Phaser from 'phaser';
import { GENISLIK, YUKSEKLIK, RENK, YAZI } from '../ayarlar.js';
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { tezgahCiz } from '../tezgah/tezgahCiz.js';
import { KOSELER } from '../tezgah/tezgahKurallari.js';
import { GORUS } from '../tezgah/bakis.js';
import { SUS_YERLERI } from '../tezgah/susCiz.js';
import { susBul } from '../veri/susler.js';
import { ALANLAR } from './alanlar.js';
import { konumOner, yerlesebilirMi, yerlestir, susKonumu, yerleriniBul } from './yerlesimKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const ALAN_RENGI = { duvar: 0xf0c040, tavan: 0x50c8ff, yuzey: 0x70e070 };
const SERIT = { x: 16, y: GORUS.y + GORUS.h + 6, w: GENISLIK - 32, h: 40 };
const ILK_ILETI = 'Süsü sürükle: sarı duvar, mavi tavan, yeşil tezgâh üstü';
const BOS_ILETI = 'Henüz süs yok: Katalog\'dan sikkeyle al';
const sanat = (k) => ({ x: k.x / PIKSEL, y: k.y / PIKSEL, w: k.w / PIKSEL, h: k.h / PIKSEL });

export class DuzenleSahnesi extends Phaser.Scene {
  constructor() { super('Duzenle'); }

  get durum() { return this.registry.get('durum'); }

  /** Süsün yerleşim verisi: SUSLER'deki `yer`, yoksa varsayılan yerinin içinde kaldığı alanlar. */
  susBilgisi(id) {
    const c = SUS_YERLERI[id];
    return { w: c.w, h: c.h, yer: susBul(id)?.yer ?? yerleriniBul(c) };
  }

  create() {
    const { dukkan } = this.durum;
    this.dunya = this.add.container(0, 0);
    this.dk = tezgahCiz(this, this.dunya, KOSELER, {
      hatiralar: dukkan.hikaye?.hatiralar ?? [],
      sira: Math.max(0, dukkan.pencere.length - 1),
    });
    // Engeller: hatıralar ve "+N" rozeti (pencerenin içi kuralda hep engel)
    this.engeller = [
      ...Object.values(this.dk.hatiraKutulari ?? {}).map((k) => ({ ...sanat(k), ad: 'hatıra' })),
      ...(this.dk.rozetKutusu ? [{ ...sanat(this.dk.rozetKutusu), ad: 'rozet' }] : []),
    ];
    this.alanlariCiz();
    this.susler = {};
    for (const id of dukkan.susler ?? []) if (SUS_YERLERI[id] && susKonumu(dukkan, id, SUS_YERLERI[id]).x != null) this.susuKur(id);
    this.golgeCizimi = this.add.graphics();
    this.dunya.add(this.golgeCizimi);
    this.surukle = null;

    const ana = this.cameras.main;
    ana.setViewport(GORUS.x, GORUS.y, GORUS.w, GORUS.h);
    ana.setScroll(0, 0);
    this.seridiKur();
    if (!Object.keys(this.susler).length) this.iletiYaz(BOS_ILETI); // şeritteki Düzenle düğmesiyle süssüz gelinebilir
    this.ui = this.cameras.add(0, 0, GENISLIK, YUKSEKLIK);
    this.ui.ignore(this.dunya);
    ana.ignore(this.children.list.filter((o) => o !== this.dunya));

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.tasi(p));
    this.input.on('pointerup', (p) => this.birak(p));
  }

  alanlariCiz() {
    const g = this.add.graphics();
    for (const [alan, kutular] of Object.entries(ALANLAR)) {
      for (const r of kutular) {
        // Tavan ve tezgâh üstü ince şerit (süs oraya asılır / üstüne konur); duvar sütunu dolu kutu. Üst üste binmesin.
        const k = alan === 'tavan' ? { ...r, h: 3 } : alan === 'yuzey' ? { ...r, y: r.y + r.h - 3, h: 3 } : r;
        g.fillStyle(ALAN_RENGI[alan], alan === 'duvar' ? 0.14 : 0.55).fillRect(k.x * PIKSEL, k.y * PIKSEL, k.w * PIKSEL, k.h * PIKSEL);
        g.lineStyle(2, ALAN_RENGI[alan], 0.8).strokeRect(k.x * PIKSEL, k.y * PIKSEL, k.w * PIKSEL, k.h * PIKSEL);
      }
    }
    this.dunya.add(g);
  }

  susuKur(id) {
    const c = SUS_YERLERI[id];
    const g = this.add.graphics();
    c.ciz((renk, x, y, w = 1, h = 1) => g.fillStyle(renk).fillRect(x * PIKSEL, y * PIKSEL, w * PIKSEL, h * PIKSEL));
    const k = susKonumu(this.durum.dukkan, id, c);
    g.setPosition(k.x * PIKSEL, k.y * PIKSEL);
    this.dunya.add(g);
    this.susler[id] = { g, ...k };
  }

  /** Ekran noktası → sanat pikseli (dünya). */
  sanatNoktasi(p) { return { x: (p.x - GORUS.x) / PIKSEL, y: (p.y - GORUS.y) / PIKSEL }; }

  bas(p) {
    if (p.y > GORUS.y + GORUS.h || p.y < GORUS.y) return;
    const n = this.sanatNoktasi(p);
    // Üstte çizilen (sonra eklenen) süs önce
    const id = Object.keys(this.susler).reverse().find((i) => {
      const s = this.susler[i]; const c = SUS_YERLERI[i];
      return n.x >= s.x && n.x <= s.x + c.w && n.y >= s.y && n.y <= s.y + c.h;
    });
    if (!id) return;
    const s = this.susler[id];
    this.surukle = { id, tutX: n.x - s.x, tutY: n.y - s.y };
    s.g.setAlpha(0.8);
    this.dunya.bringToTop(s.g); // eldeki süs her şeyin önünde
    this.tasi(p);
  }

  tasi(p) {
    if (!this.surukle) return;
    const { id, tutX, tutY } = this.surukle;
    const n = this.sanatNoktasi(p);
    const sus = this.susBilgisi(id);
    const k = konumOner(sus, n.x - tutX, n.y - tutY);
    const sonuc = k ? this.dene(id, k) : { tamam: false, neden: 'Bu süsün konacağı yer henüz yok' };
    this.surukle.konum = k;
    this.surukle.sonuc = sonuc;
    this.golgeCizimi.clear();
    if (k) {
      const renk = sonuc.tamam ? 0x70e070 : 0xff5050;
      this.golgeCizimi.fillStyle(renk, 0.25).fillRect(k.x * PIKSEL, k.y * PIKSEL, sus.w * PIKSEL, sus.h * PIKSEL)
        .lineStyle(3, renk, 1).strokeRect(k.x * PIKSEL, k.y * PIKSEL, sus.w * PIKSEL, sus.h * PIKSEL);
      this.susler[id].g.setPosition(k.x * PIKSEL, k.y * PIKSEL); // süs eldeyken gölgenin içinde
    }
    this.iletiYaz(sonuc.tamam ? 'Bırakınca buraya konur' : sonuc.neden);
  }

  dene(id, k) {
    const digerleri = Object.entries(this.susler).filter(([i]) => i !== id)
      .map(([i, s]) => ({ x: s.x, y: s.y, w: SUS_YERLERI[i].w, h: SUS_YERLERI[i].h }));
    return yerlesebilirMi(this.susBilgisi(id), k, { digerleri, engeller: this.engeller });
  }

  birak() {
    if (!this.surukle) return;
    const { id, konum, sonuc } = this.surukle;
    const s = this.susler[id];
    s.g.setAlpha(1);
    this.golgeCizimi.clear();
    this.surukle = null;
    if (!konum || !sonuc?.tamam) { // eski yerine döner
      s.g.setPosition(s.x * PIKSEL, s.y * PIKSEL);
      this.iletiYaz(sonuc?.neden ?? ILK_ILETI);
      return;
    }
    const d = this.durum;
    this.registry.set('durum', { ...d, dukkan: yerlestir(d.dukkan, id, konum) });
    Object.assign(s, konum);
    s.g.setPosition(konum.x * PIKSEL, konum.y * PIKSEL);
    this.iletiYaz('Konuldu');
  }

  seridiKur() {
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(SERIT.x, SERIT.y, SERIT.w, SERIT.h, 4);
    g.lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(SERIT.x, SERIT.y, SERIT.w, SERIT.h, 4);
    this.ileti = this.add.text(SERIT.x + 14, SERIT.y + SERIT.h / 2, ILK_ILETI, { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc' }).setOrigin(0, 0.5);
    const bw = 180;
    const k = { x: SERIT.x + SERIT.w - bw - 4, y: SERIT.y + 2, w: bw, h: SERIT.h - 4 };
    g.lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
    this.add.text(k.x + k.w / 2, k.y + k.h / 2, 'Bitti ›', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => {
      this.registry.set('durum', { ...this.durum, bakis: 'pencere' });
      this.scene.start('Tezgah', {});
    });
    this.bittiDugmesi = k;
    const baslik = this.add.text(16, 24, 'Dükkânı düzenle', { fontFamily: YAZI, fontSize: '22px', color: RENK.yazi });
    this.baslik = baslik;
  }

  iletiYaz(metin) { this.ileti.setText(metin); }

  // --- Testlere: ekrandaki yerler ---
  get iletiYazisi() { return this.ileti?.text; }

  get susKutulari() {
    return Object.fromEntries(Object.entries(this.susler ?? {}).map(([id, s]) => {
      const c = SUS_YERLERI[id];
      return [id, { x: s.x * PIKSEL, y: GORUS.y + s.y * PIKSEL, w: c.w * PIKSEL, h: c.h * PIKSEL,
        test: { x: (s.x + c.test[0] + 0.5) * PIKSEL, y: GORUS.y + (s.y + c.test[1] + 0.5) * PIKSEL } }];
    }));
  }

  get alanKutulari() {
    return Object.fromEntries(Object.entries(ALANLAR).map(([a, ks]) => [a, ks.map((r) => ({ x: r.x * PIKSEL, y: GORUS.y + r.y * PIKSEL, w: r.w * PIKSEL, h: r.h * PIKSEL }))]));
  }

  get golge() { return this.surukle?.konum ? { id: this.surukle.id, tamam: this.surukle.sonuc.tamam, ...this.surukle.konum } : null; }
}
