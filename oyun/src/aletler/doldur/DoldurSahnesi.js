// Doldur (huni + iksir kabı) ekranı: tıpası çıkarılmış şişe masada. Huniyi al, şişenin ağzına tak;
// kaba basılı tut: kap eğilir, iksir akar; bırakınca durur. Seviye yeşil banttayken iş biter.
// Hazırlık eksikse (huni yok) kap eğilmez, ileti yönlendirir; fazla dökmek taşırır (kalıcı leke, Teslim'de görülür).
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { doldurGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { alaniCiz, kureSanati, esyaSecenegi, PIKSEL } from '../incele/kureCiz.js';
import { DOLDUR, dok, doldurBittiMi, birakinca } from './doldurKurallari.js';
import { doldurAletleri, lekeCiz, HUNI, KAP, IKSIR_RENGI } from './doldurCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', bant: '#3f8a5a', h: 28 };
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const yuzde = (v) => `%${Math.round(v * 100)}`;
const ortadanKutu = (img, w, h) => ({ x: img.x - (w * PIKSEL) / 2, y: img.y - (h * PIKSEL) / 2, w: w * PIKSEL, h: h * PIKSEL });

export class DoldurSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Doldur', adim: 5, geri: 'akis', ileri: 'akis' });
  }

  get doldur() { return this.durum.doldur; }
  get huniKutusu() { return ortadanKutu(this.aletler.huni, HUNI.w, HUNI.h); }
  get kapKutusu() { return ortadanKutu(this.aletler.kap, KAP.w, KAP.h); }

  calismaAlaniniKur(alan) {
    const esya = this.durum.esya;
    // Şişe huni ve kap için biraz aşağıda durur (üstte döküm payı); masada, dönmez
    this.kure = { ...esya.kure, y: esya.kure.y + 40 };
    const { govde } = esyaSecenegi(this.durum); // cam grubu: eşyanın kendi şişesi ve sıvısı (src/yeniEsyalar/camGovde.js)
    this.secenek = { ...(govde ? { govde } : {}), sise: { seviye: this.doldur.seviye, tipa: false } };
    this.sivi = govde?.sivi ?? null;
    this.siviRengi = this.sivi?.renk ?? IKSIR_RENGI;
    alaniCiz(this, alan, this.kure, { ayak: false, ...this.secenek });
    this.kureResmi = kureSanati(this, alan, this.kure, this.secenek);
    this.kureResmi.ciz(0);
    if (this.durum.hasarlar.some((h) => h.tur === 'tasma')) this.lekeyiCiz();

    const agizX = alan.x + this.kure.x;
    const agizY = alan.y + this.kure.y - this.kure.r - 13 * PIKSEL; // boynun ağız halkası
    this.agizKutusu = { x: agizX - 48, y: agizY - 44, w: 96, h: 80 };
    // Takılıyken koni (ilk 10 satır) ağız halkasının üstüne oturur (koni altı = agizY - 8); boru boyunun içinde
    this.huniYeri = { takili: { x: agizX, y: agizY - 16 }, boru: { x: agizX, y: agizY + 8 }, masada: { x: alan.x + 110, y: alan.y + 380 } };
    this.kapYeri = { masada: { x: alan.x + 660, y: alan.y + 400 }, dokum: { x: agizX + 92, y: agizY - 64 } };

    this.aletler = doldurAletleri(this, this.sivi);
    this.eldeki = 'bos';
    this.dokuyor = false;
    this.basili = false;
    this.ileti = null;
    this.huniyiYerlestir();
    this.kabiYerlestir();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Huniyi şişenin ağzına tak, sonra kaba basılı tutup dök', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    this.input.on('pointerup', () => this.birak());
    this.input.on('pointerupoutside', () => this.birak());
    this.input.on('gameout', () => this.birak());
  }

  huniyiYerlestir(p = null) {
    const h = this.aletler.huni;
    const takili = this.doldur.huni && this.eldeki !== 'huni';
    if (takili) h.setCrop(0, 0, HUNI.w, 10); else h.setCrop();
    this.aletler.boru.setVisible(takili).setPosition(this.huniYeri.boru.x, this.huniYeri.boru.y);
    if (this.eldeki === 'huni' && p) h.setPosition(p.x, p.y);
    else if (this.doldur.huni) h.setPosition(this.huniYeri.takili.x, this.huniYeri.takili.y);
    else if (!this.huniMasada) h.setPosition(this.huniYeri.masada.x, this.huniYeri.masada.y);
  }

  kabiYerlestir() {
    const { kap } = this.aletler;
    const yer = this.dokuyor ? this.kapYeri.dokum : this.kapYeri.masada;
    kap.setPosition(yer.x, yer.y).setAngle(this.dokuyor ? -50 : 0);
    if (this.dokuyor) {
      const agiz = { x: kap.x - 10 * PIKSEL, y: kap.y - 6 * PIKSEL };
      this.aletler.dereCiz(agiz, { x: this.huniYeri.takili.x, y: this.huniYeri.takili.y - 20 });
    } else {
      this.aletler.dereCiz(null);
    }
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    this.basili = true;
    if (this.eldeki === 'huni') {
      if (kutuIcinde(p, this.agizKutusu)) { // huni şişenin ağzına takılır
        this.eldeki = 'bos';
        this.huniMasada = null;
        this.registry.set('durum', doldurGuncelle(this.durum, { huni: true }));
        this.ileti = 'Huni yerinde. Kaba basılı tut, iksiri dök.';
      } else { // keçeye tıkla: huni tıklanan yere bırakılır
        this.eldeki = 'bos';
        this.huniMasada = { x: p.x, y: p.y };
        this.aletler.huni.setPosition(p.x, p.y);
        this.ileti = null;
      }
      this.huniyiYerlestir();
      this.yenile();
      return;
    }
    if (kutuIcinde(p, this.huniKutusu)) { // huniyi al (takılıysa çıkar)
      this.eldeki = 'huni';
      if (this.doldur.huni) this.registry.set('durum', doldurGuncelle(this.durum, { huni: false }));
      this.ileti = 'Huniyi şişenin ağzına götür';
      this.huniyiYerlestir(p);
      this.yenile();
      return;
    }
    if (kutuIcinde(p, this.kapKutusu)) {
      if (!this.doldur.huni) { // hazırlık eksik: kilitle ve yönlendir (ceza yok)
        this.ileti = 'Önce huniyi şişenin ağzına tak';
        this.yenile();
        return;
      }
      this.dokuyor = true;
      this.ileti = null;
      this.kabiYerlestir();
      this.yenile();
    }
  }

  hareket(p) {
    if (!alanIcindeMi(p, ALAN)) { // alandan çıkınca döküş biter
      if (this.dokuyor) this.birak();
      return;
    }
    if (this.eldeki === 'huni') this.huniyiYerlestir(p);
  }

  birak() {
    this.basili = false;
    if (!this.dokuyor) return;
    this.dokuyor = false;
    const { seviye, tasti } = birakinca(this.doldur.seviye);
    if (tasti) { // bandın üstünde bırakıldı: fazlası taşar (beceri hatası, kalıcı iz)
      this.registry.set('durum', hasarEkle(doldurGuncelle(this.durum, { seviye }), { tur: 'tasma' }));
      this.ileti = 'Fazla doldu, biraz taştı. Şişenin dışı lekelendi.';
      this.secenek.sise.seviye = seviye;
      this.kureResmi.ciz(0);
      this.lekeyiCiz();
    }
    this.kabiYerlestir();
    this.yenile();
  }

  update() {
    if (!this.dokuyor) return;
    // Gerçek süre (Onar'daki ders: 'delta' yumuşatılmış); sekme arkadayken sıçramasın diye en çok 100 ms
    const gecen = Math.min(100, this.game.loop.rawDelta) / 1000;
    const { seviye, tasti } = dok(this.doldur.seviye, { akiyor: true, huni: this.doldur.huni }, gecen);
    let d = doldurGuncelle(this.durum, { seviye });
    if (tasti) { // beceri hatası: kalıcı leke; kap kendiliğinden doğrulur
      d = hasarEkle(d, { tur: 'tasma' });
      this.dokuyor = false;
      this.ileti = 'İksir taştı! Kabı bırak, şişenin dışı lekelendi.';
      this.kabiYerlestir();
      this.lekeyiCiz();
    }
    this.registry.set('durum', d);
    this.secenek.sise.seviye = seviye;
    this.kureResmi.ciz(0);
    this.yenile();
  }

  lekeyiCiz() {
    if (this.leke) return;
    this.leke = lekeCiz(this, { x: ALAN.x + this.kure.x, y: ALAN.y + this.kure.y }, this.kure.r, this.sivi);
  }

  yenile() {
    this.ileriyiGuncelle();
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.add.text(bolge.x, y, 'DOLDURMA', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.yuzdeYazisi = this.add.text(bolge.x + bolge.w, y + 1, '', { fontFamily: SAYI, fontSize: '14px', color: this.siviRengi })
      .setLetterSpacing(1).setOrigin(1, 0);
    y += 26;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    const { alt, ust } = DOLDUR.bant;
    g.fillStyle(sayiRenk(CUBUK.bant)).fillRect(cubuk.x + cubuk.w * alt, cubuk.y, cubuk.w * (ust - alt), cubuk.h);
    this.cubuk = cubuk;
    this.dolgu = this.add.rectangle(cubuk.x, cubuk.y + 8, 0, cubuk.h - 16, sayiRenk(this.siviRengi)).setOrigin(0);
    this.isaretci = this.add.rectangle(cubuk.x, cubuk.y - 4, 4, cubuk.h + 8, sayiRenk('#f6ead2')).setOrigin(0.5, 0);
    y += cubuk.h + 6;
    const etiket = (x, yazi, orijin) => this.add.text(x, y, yazi, { fontFamily: YAZI, fontSize: '13px', color: RENK.bekleyenYazi }).setOrigin(orijin, 0);
    etiket(cubuk.x, 'boş', 0);
    etiket(cubuk.x + cubuk.w * ((alt + ust) / 2), 'hedef', 0.5);
    etiket(cubuk.x + cubuk.w, 'taşar', 1);
    y += 40;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    if (!this.iletiYazisi) return;
    const { seviye } = this.doldur;
    this.yuzdeYazisi.setText(yuzde(seviye));
    this.dolgu.width = this.cubuk.w * seviye;
    this.isaretci.x = this.cubuk.x + this.cubuk.w * seviye;
    const varsayilan = this.bittiMi() ? 'Şişe doldu! Hazır tepsisine koyabilirsin.'
      : !this.doldur.huni ? 'Huniyi al, şişenin ağzına tak'
      : seviye > DOLDUR.bant.ust ? 'Yeşili geçti, şimdi bırakırsan fazlası taşar'
      : 'Kaba basılı tut, seviye yeşile gelince bırak';
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() { return Boolean(this.doldur) && !this.dokuyor && doldurBittiMi(this.doldur); }
}
