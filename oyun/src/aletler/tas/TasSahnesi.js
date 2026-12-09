// Taş yuvası (kuyumcu pensesi) ekranı: Büyülü yüzüğün düşen taşı yuvasına oturtulur, 4 tırnak kapatılır.
// Taşa tıkla (al), yuvaya tıkla (oturt); tırnağa tıkla (kapat). Tırnaklar karşılıklı kapatılmalı (Sueda kartta seçti):
// ikincisi ilkine komşuysa taş eğri oturur (kalıcı iz). Taş yuvada değilken tırnak kapanmaz, ileti yönlendirir (ceza yok).
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, ALAN } from '../../ayarlar.js';
import { tasGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { PIKSEL } from '../incele/kureCiz.js';
import { TIRNAKLAR, tirnakKapat, tasAlinabilirMi, siradakiTas, hepsiYerindeMi } from './tasKurallari.js';
import { tasCiz, oyunda } from './tasCiz.js';

const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const ortaKutu = (o, w, h) => ({ x: o.x - w / 2, y: o.y - h / 2, w, h });

export class TasSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Tas', adim: 2, geri: 'akis', ileri: 'akis' });
  }

  get tas() { return this.durum.tas; }
  get egri() { return this.tekTas ? this.durum.hasarlar.some((h) => h.tur === 'egri') : (this.tas.egriler ?? []).includes(this.siradaki); }
  get duzen() { return this.cizim.duzen; }
  get tekTas() { return this.duzen.yuvalar.length === 1; }
  /** O anki (doldurulan) yuvanın sırası. */
  get siradaki() { return this.tas.biten?.length ?? 0; }
  /** Eşyanın adı -in hâlinde (ileti için): rün grubu eşyası verir, yoksa yüzük. */
  get yerAdi() { return this.durum.esya.tasYuvasi?.ne ?? 'yüzüğün'; }
  /** Taşın tıklanabilir kutusu: yuvadaysa yuvanın ortası, değilse masadaki/eldeki taş resmi. */
  get tasKutusu() {
    const { w, h } = this.duzen.tas;
    if (this.tas.yuvada && this.eldeki !== 'tas') return ortaKutu(this.yuvaOrtasi, w * PIKSEL * 0.6, h * PIKSEL * 0.6);
    const r = this.cizim.tasResmi;
    return ortaKutu({ x: r.x, y: r.y }, w * PIKSEL, h * PIKSEL);
  }

  calismaAlaniniKur(alan) {
    this.alan = alan;
    this.cizim = tasCiz(this, alan, undefined, this.durum.esya);
    this.yuvayiKur();
    const masa = this.duzen.masa ?? { x: 160, y: 470 }; // taşın keçedeki yeri (px), eşyanın dışında
    this.masaYeri = { x: alan.x + masa.x, y: alan.y + masa.y };
    this.tasMasada = null; // keçede bırakıldığı yer
    this.eldeki = 'bos';
    this.ileti = null;
    this.yerlestir();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, this.tekTas ? 'Taşı yuvaya oturt · Tırnakları karşılıklı kapat' : 'Taşları sırayla yuvalarına oturt · Tırnakları karşılıklı kapat', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => { if (this.eldeki === 'tas') this.cizim.tasResmi.setPosition(p.x, p.y); });
  }

  /** O anki yuvanın kutularını kurar (çok taşlı eşyada her taş bitince sıradakine geçer). */
  yuvayiKur() {
    const alan = this.alan;
    const yuva = this.duzen.yuvalar[Math.min(this.siradaki, this.duzen.yuvalar.length - 1)];
    const { w, h } = this.duzen.tas;
    this.yuvaOrtasi = oyunda(alan, yuva.cx, yuva.cy - 2);
    this.yuvaKutusu = ortaKutu(this.yuvaOrtasi, (w + 8) * PIKSEL, (h + 6) * PIKSEL);
    this.tirnakKutulari = this.duzen.tirnaklar.map(([dx, dy]) => ortaKutu(oyunda(alan, yuva.cx + dx + (dx < 0 ? -1 : 2), yuva.cy + dy + (dy < 0 ? -2 : 3)), 44, 44));
  }

  /** Taş resmini ve yuvadaki çizimi duruma göre koyar. */
  yerlestir() {
    const r = this.cizim.tasResmi;
    r.setVisible(!this.tas.yuvada || this.eldeki === 'tas');
    if (this.eldeki !== 'tas') {
      const yer = this.tasMasada ?? this.masaYeri;
      r.setPosition(yer.x, yer.y);
    }
    this.cizim.ciz({ yuvada: this.tas.yuvada && this.eldeki !== 'tas', kapali: this.tas.kapali, egri: this.egri, biten: this.tas.biten, egriler: this.tas.egriler });
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    if (this.eldeki === 'tas') {
      this.eldeki = 'bos';
      if (kutuIcinde(p, this.yuvaKutusu)) { // taş yuvaya oturur
        this.tasMasada = null;
        this.registry.set('durum', tasGuncelle(this.durum, { yuvada: true }));
        this.ileti = 'Taş yuvada: tırnaklara tıkla, karşılıklı kapat';
      } else { // keçeye tıkla: taş oraya bırakılır
        this.tasMasada = { x: p.x, y: p.y };
        this.ileti = null;
      }
      return this.yenile();
    }
    const i = this.tirnakKutulari.findIndex((k) => kutuIcinde(p, k));
    if (i >= 0) {
      const { tas, hasar, ileti } = tirnakKapat(this.tas, i);
      const onceki = this.tas;
      let yeni = tas;
      if (hasar && !this.tekTas) yeni = { ...yeni, egriler: [...(yeni.egriler ?? []), this.siradaki] };
      const sonraki = this.tekTas ? yeni : siradakiTas(yeni, this.duzen.yuvalar.length);
      let d = tasGuncelle(this.durum, sonraki);
      if (hasar) d = hasarEkle(d, hasar);
      this.registry.set('durum', d);
      if (tas !== onceki || ileti) this.ileti = ileti; // kapalı tırnağa yeniden tıklamak iletiyi de değiştirmez
      if (sonraki !== yeni) { // bir taş yerinde: sıradaki taş masaya gelir
        this.tasMasada = null;
        this.yuvayiKur();
        this.ileti = ileti ?? `Bir taş yerinde: sıradaki taşı al (${sonraki.biten.length}/${this.duzen.yuvalar.length})`;
      }
      return this.yenile();
    }
    if (kutuIcinde(p, this.tasKutusu)) {
      if (this.tas.yuvada) {
        if (!tasAlinabilirMi(this.tas)) return; // tırnak kapandı: taş kilitli
        this.registry.set('durum', tasGuncelle(this.durum, { yuvada: false }));
      }
      this.eldeki = 'tas';
      this.ileti = `Taşı ${this.yerAdi} yuvasına tıkla`;
      this.cizim.tasResmi.setPosition(p.x, p.y);
      this.yenile();
    }
  }

  yenile() {
    this.yerlestir();
    this.ileriyiGuncelle();
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.add.text(bolge.x, y, 'TAŞ YUVASI', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.durumYazisi = this.add.text(bolge.x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi, lineSpacing: 6 });
    y += 64;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    if (!this.iletiYazisi) return;
    const { yuvada, kapali } = this.tas;
    const yer = this.eldeki === 'tas' ? 'elinde' : yuvada ? 'yuvada' : 'masada';
    const n = this.duzen.yuvalar.length;
    const sira = n > 1 ? ` (${Math.min(this.siradaki + 1, n)}/${n})` : '';
    this.durumYazisi.setText(`Taş${sira}: ${yer}\nTırnaklar: ${kapali.length}/${TIRNAKLAR.length} kapalı`);
    const varsayilan = this.bittiMi() ? (this.durum.esya.tasYuvasi?.bittiSozu ?? 'Taş yerinde: hazır tepsisine koy')
      : this.eldeki === 'tas' ? `Taşı ${this.yerAdi} yuvasına tıkla`
      : !yuvada ? `Taşa tıkla, sonra ${this.yerAdi} yuvasına`
      : 'Tırnaklara tıkla: karşılıklı kapat';
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() { return Boolean(this.durum?.tas) && Boolean(this.cizim) && this.eldeki !== 'tas' && hepsiYerindeMi(this.tas, this.duzen.yuvalar.length); }
}
