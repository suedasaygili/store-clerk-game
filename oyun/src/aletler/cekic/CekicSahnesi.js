// Çekiç ekranı: Büyülü kalkanın göçüğü, kenarındaki 6 noktaya doğru güçte vurarak düzeltilir.
// Çekici al; bir noktaya basılı tut: güç dolar; yeşil bantta bırak. Hafif vuruş düzeltmez (ceza yok),
// sert vuruş düzeltir ama kalıcı çekiç izi bırakır. Gerçek süre (rawDelta, en çok 100 ms) kullanılır.
import Phaser from 'phaser';
import { sesCal } from '../../ses/sesMotoru.js';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { cekicGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { PIKSEL } from '../incele/kureCiz.js';
import { CEKIC, gucHesapla, vur, cekicBittiMi } from './cekicKurallari.js';
import { cekicCiz, CEKIC_BOY, SIPERLIK_NOKTASI } from './cekicCiz.js';
import { YENI_CIZIMLER } from '../../yeniEsyalar/cizimler.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', bant: '#3f8a5a', dolgu: '#e0a83a', h: 28 };
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const ortaKutu = (o, w, h) => ({ x: o.x - w / 2, y: o.y - h / 2, w, h });
const yuzde = (v) => `%${Math.round(v * 100)}`;

export class CekicSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Cekic', adim: 2, geri: 'akis', ileri: 'akis' });
  }

  get cekicDurumu() { return this.durum.cekic; }
  get izler() { return this.durum.hasarlar.filter((h) => h.tur === 'cekic-izi').length; }
  /** Eşyanın kendi yazıları (yeni eşyalar `esya.cekic.metin`'de verir; yoksa kalkanınkiler). */
  get metin() {
    return { ipucu: 'Çekici al, sarı noktaya basılı tut, güç yeşile gelince bırak', bitti: 'Göçük düzeldi! Hazır tepsisine koyabilirsin.', ...this.durum.esya.cekic?.metin };
  }
  get cekicKutusu() { return ortaKutu(this.cizim.cekic, CEKIC_BOY.w * PIKSEL, CEKIC_BOY.h * PIKSEL + 16); }

  /** Miğferde siperliğin ekrandaki bir pikseli (test için); kalkanda null. */
  get siperlikNoktasi() {
    if (this.durum.esya.cizim !== 'migfer') return null;
    return { x: this.alan.x + (SIPERLIK_NOKTASI.x + 0.5) * PIKSEL, y: this.alan.y + (SIPERLIK_NOKTASI.y + 0.5) * PIKSEL };
  }

  calismaAlaniniKur(alan) {
    this.iletiYazisi = null; // panel sonra kurulur (yeniden girişte eski yazılara dokunma)
    this.alan = alan;
    const ozel = YENI_CIZIMLER[this.durum.esya.cizim]?.cekic; // yeni eşyanın gövdesi; göçükleri veriden
    this.cizim = cekicCiz(this, alan, {
      sekil: this.durum.esya.cizim === 'migfer' ? 'migfer' : 'kalkan',
      ozel: ozel && { ...ozel, gocukler: this.durum.esya.cekic.gocukler },
    });
    this.noktaKutulari = this.cizim.noktalar.map(({ x, y }) => ortaKutu({ x: alan.x + (x + 0.5) * PIKSEL, y: alan.y + (y + 0.5) * PIKSEL }, 44, 44));
    this.cizim.cekic.setPosition(alan.x + 140, alan.y + 470);
    this.eldeki = 'bos';
    this.ileti = null;
    this.guc = 0;
    this.hedef = null; // basılı tutulan nokta
    this.yenile();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, this.metin.ipucu, {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    this.input.on('pointerup', () => this.birak());
    this.input.on('pointerupoutside', () => this.birak(true));
    this.input.on('gameout', () => this.birak(true));
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    const i = this.noktaKutulari.findIndex((k) => kutuIcinde(p, k));
    if (i >= 0) {
      if (this.eldeki !== 'cekic') { this.ileti = 'Önce çekici al'; return this.yenile(); }
      this.hedef = i; // güç dolmaya başlar (update)
      this.guc = 0;
      this.ileti = null;
      this.cizim.cekic.setPosition(p.x + 40, p.y - 30).setAngle(-30);
      return this.yenile();
    }
    if (this.eldeki === 'cekic') { // keçeye tıkla: çekiç oraya bırakılır
      this.eldeki = 'bos';
      this.cizim.cekic.setPosition(p.x, p.y).setAngle(0);
      this.ileti = null;
      return this.yenile();
    }
    if (kutuIcinde(p, this.cekicKutusu)) {
      this.eldeki = 'cekic';
      this.ileti = 'Göçüğün kenarındaki sarı noktaya basılı tut';
      this.cizim.cekic.setPosition(p.x + 40, p.y);
      this.yenile();
    }
  }

  hareket(p) {
    if (this.hedef !== null) {
      if (!alanIcindeMi(p, ALAN)) this.birak(true);
      return;
    }
    if (this.eldeki === 'cekic') this.cizim.cekic.setPosition(p.x + 40, p.y);
  }

  /** iptal: fare alandan çıktı ya da oyunun dışında bırakıldı (vuruş yok). */
  birak(iptal = false) {
    if (this.hedef === null) return;
    const i = this.hedef;
    this.hedef = null;
    this.cizim.cekic.setAngle(0);
    if (!iptal) {
      const { cekic, hasar, ileti } = vur(this.cekicDurumu, i, this.guc);
      let d = cekicGuncelle(this.durum, cekic);
      if (hasar) d = hasarEkle(d, hasar);
      this.registry.set('durum', d);
      this.ileti = ileti;
      this.cameras.main.shake(80, 0.004);
      sesCal('cekic', { guc: this.guc }); // güçlü vuruş daha yüksek sesli
    }
    this.guc = 0;
    this.yenile();
  }

  update() {
    if (this.hedef === null) return;
    this.sure = (this.guc * CEKIC.dolma) + Math.min(100, this.game.loop.rawDelta) / 1000;
    this.guc = gucHesapla(this.sure);
    this.paneliGuncelle();
  }

  yenile() {
    this.cizim.ciz({ duzelenler: this.cekicDurumu.duzelenler, izler: this.izler, secili: this.hedef });
    this.ileriyiGuncelle();
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.add.text(bolge.x, y, 'VURUŞ GÜCÜ', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.yuzdeYazisi = this.add.text(bolge.x + bolge.w, y + 1, '', { fontFamily: SAYI, fontSize: '14px', color: CUBUK.dolgu })
      .setLetterSpacing(1).setOrigin(1, 0);
    y += 26;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    const { alt, ust } = CEKIC.bant;
    g.fillStyle(sayiRenk(CUBUK.bant)).fillRect(cubuk.x + cubuk.w * alt, cubuk.y, cubuk.w * (ust - alt), cubuk.h);
    this.cubuk = cubuk;
    this.dolgu = this.add.rectangle(cubuk.x, cubuk.y + 8, 0, cubuk.h - 16, sayiRenk(CUBUK.dolgu)).setOrigin(0);
    y += cubuk.h + 6;
    const etiket = (x, yazi, orijin) => this.add.text(x, y, yazi, { fontFamily: YAZI, fontSize: '13px', color: RENK.bekleyenYazi }).setOrigin(orijin, 0);
    etiket(cubuk.x, 'hafif', 0);
    etiket(cubuk.x + cubuk.w * ((alt + ust) / 2), 'doğru', 0.5);
    etiket(cubuk.x + cubuk.w, 'sert', 1);
    y += 34;
    this.durumYazisi = this.add.text(bolge.x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi });
    y += 34;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    if (!this.iletiYazisi) return;
    this.yuzdeYazisi.setText(yuzde(this.guc));
    this.dolgu.width = this.cubuk.w * this.guc;
    this.durumYazisi.setText(`Düzelen nokta: ${this.cekicDurumu.duzelenler.length}/${this.noktaKutulari.length}`);
    const varsayilan = this.bittiMi() ? this.metin.bitti
      : this.hedef !== null ? 'Güç doluyor, yeşile gelince bırak'
      : this.eldeki !== 'cekic' ? 'Çekici al'
      : 'Sarı noktaya basılı tut, yeşile gelince bırak';
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() { return Boolean(this.durum?.cekic) && this.hedef === null && cekicBittiMi(this.cekicDurumu, this.noktaKutulari?.length); }
}
