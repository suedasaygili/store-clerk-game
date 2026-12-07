// Taş yuvası (kuyumcu pensesi) ekranı: Büyülü yüzüğün düşen taşı yuvasına oturtulur, 4 tırnak kapatılır.
// Taşa tıkla (al), yuvaya tıkla (oturt); tırnağa tıkla (kapat). Tırnaklar karşılıklı kapatılmalı (Sueda kartta seçti):
// ikincisi ilkine komşuysa taş eğri oturur (kalıcı iz). Taş yuvada değilken tırnak kapanmaz, ileti yönlendirir (ceza yok).
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, ALAN } from '../../ayarlar.js';
import { tasGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { PIKSEL } from '../incele/kureCiz.js';
import { TIRNAKLAR, tirnakKapat, tasBittiMi, tasAlinabilirMi } from './tasKurallari.js';
import { tasCiz, oyunda, YUVA, TAS, TIRNAK_YERI } from './tasCiz.js';

const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const ortaKutu = (o, w, h) => ({ x: o.x - w / 2, y: o.y - h / 2, w, h });

export class TasSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Tas', adim: 2, geri: 'akis', ileri: 'akis' });
  }

  get tas() { return this.durum.tas; }
  get egri() { return this.durum.hasarlar.some((h) => h.tur === 'egri'); }
  /** Taşın tıklanabilir kutusu: yuvadaysa yuvanın ortası, değilse masadaki/eldeki taş resmi. */
  get tasKutusu() {
    if (this.tas.yuvada && this.eldeki !== 'tas') return ortaKutu(this.yuvaOrtasi, TAS.w * PIKSEL * 0.6, TAS.h * PIKSEL * 0.6);
    const r = this.cizim.tasResmi;
    return ortaKutu({ x: r.x, y: r.y }, TAS.w * PIKSEL, TAS.h * PIKSEL);
  }

  calismaAlaniniKur(alan) {
    this.cizim = tasCiz(this, alan);
    this.yuvaOrtasi = oyunda(alan, YUVA.cx, YUVA.cy - 2);
    this.yuvaKutusu = ortaKutu(this.yuvaOrtasi, 112, 80);
    this.tirnakKutulari = TIRNAK_YERI.map(([dx, dy]) => ortaKutu(oyunda(alan, YUVA.cx + dx + (dx < 0 ? -1 : 2), YUVA.cy + dy + (dy < 0 ? -2 : 3)), 44, 44));
    this.masaYeri = { x: alan.x + 160, y: alan.y + 470 };
    this.tasMasada = null; // keçede bırakıldığı yer
    this.eldeki = 'bos';
    this.ileti = null;
    this.yerlestir();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Taşı yuvaya oturt · Tırnakları karşılıklı kapat', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => { if (this.eldeki === 'tas') this.cizim.tasResmi.setPosition(p.x, p.y); });
  }

  /** Taş resmini ve yuvadaki çizimi duruma göre koyar. */
  yerlestir() {
    const r = this.cizim.tasResmi;
    r.setVisible(!this.tas.yuvada || this.eldeki === 'tas');
    if (this.eldeki !== 'tas') {
      const yer = this.tasMasada ?? this.masaYeri;
      r.setPosition(yer.x, yer.y);
    }
    this.cizim.ciz({ yuvada: this.tas.yuvada && this.eldeki !== 'tas', kapali: this.tas.kapali, egri: this.egri });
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
      let d = tasGuncelle(this.durum, tas);
      if (hasar) d = hasarEkle(d, hasar);
      this.registry.set('durum', d);
      if (tas !== onceki || ileti) this.ileti = ileti; // kapalı tırnağa yeniden tıklamak iletiyi de değiştirmez
      return this.yenile();
    }
    if (kutuIcinde(p, this.tasKutusu)) {
      if (this.tas.yuvada) {
        if (!tasAlinabilirMi(this.tas)) return; // tırnak kapandı: taş kilitli
        this.registry.set('durum', tasGuncelle(this.durum, { yuvada: false }));
      }
      this.eldeki = 'tas';
      this.ileti = 'Taşı yüzüğün yuvasına tıkla';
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
    this.durumYazisi.setText(`Taş: ${yer}\nTırnaklar: ${kapali.length}/${TIRNAKLAR.length} kapalı`);
    const varsayilan = this.bittiMi() ? 'Taş yerinde: hazır tepsisine koy'
      : this.eldeki === 'tas' ? 'Taşı yüzüğün yuvasına tıkla'
      : !yuvada ? 'Taşa tıkla, sonra yüzüğün yuvasına'
      : 'Tırnaklara tıkla: karşılıklı kapat';
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() { return Boolean(this.durum?.tas) && this.eldeki !== 'tas' && tasBittiMi(this.tas); }
}
