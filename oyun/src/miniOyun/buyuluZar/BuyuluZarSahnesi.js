// Büyülü zar ekranı (mini oyun 5, 2026-12-09): ziyaretçiye karşı 5 zar. Zara tıkla: tut; "At ›": tutulmayanları at
// (en çok 3 atış); "Dur": bitir. Sonra ziyaretçi oynar, eller karşılaştırılır. Sağda panel: atış, eller, sonuç, ödül.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { ZAR, EL_ADI, elBul, yeniTur, tut, at, dur, turSonucu } from './buyuluZarKurallari.js';
import { zarDokusu, zarMasasiCiz, ZAR_BOY } from './buyuluZarCiz.js';
import { ODUL, oduluVer } from '../ziyaretciKurallari.js';
import { musteriDokusu } from '../../tezgah/tezgahCiz.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { PIKSEL } from '../../aletler/incele/kureCiz.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const SONUC_YAZISI = { kazandi: 'Kazandın!', berabere: 'Berabere', kaybetti: 'Bu el ziyaretçinin' };
const OYUNCU_OLCEK = 5; const ZIYARETCI_OLCEK = 4;

export class BuyuluZarSahnesi extends Phaser.Scene {
  constructor() { super('BuyuluZar'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.tur = yeniTur();
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    this.add.text(16, 32, 'BÜYÜLÜ ZAR · ziyaretçiyle bir el', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);
    const masa = zarMasasiCiz(this, ALAN);
    this.masa = masa;
    const tip = this.durum.dukkan?.ziyaretci?.tip ?? { tip: 'insan-cadi', varyant: 0 };
    this.add.image(masa.x + masa.w / 2, masa.y + 4, musteriDokusu(this, tip, 'normal')).setOrigin(0.5, 0).setScale(PIKSEL * 0.75);
    this.cerceve = this.add.graphics();
    this.oyuncuZarlari = Array.from({ length: ZAR.adet }, (_, i) => {
      const k = this.zarEkranda(i);
      return this.add.image(k.x, k.y, zarDokusu(this, 'kemik', 1)).setOrigin(0).setScale(OYUNCU_OLCEK)
        .setInteractive({ useHandCursor: true }).on('pointerup', () => this.tut(i));
    });
    this.ziyaretciZarlari = Array.from({ length: ZAR.adet }, (_, i) => {
      const w = ZAR_BOY * ZIYARETCI_OLCEK; const ara = 24;
      const x = masa.x + (masa.w - (ZAR.adet * w + (ZAR.adet - 1) * ara)) / 2 + i * (w + ara);
      return this.add.image(x, masa.y + 172, zarDokusu(this, 'mor', 1)).setOrigin(0).setScale(ZIYARETCI_OLCEK);
    });
    this.tutYazisi = this.add.text(masa.x + masa.w / 2, masa.y + masa.h - 28, 'Tutmak istediğin zara tıkla', { fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc' }).setOrigin(0.5).setAlpha(0.85);
    this.paneliKur();
    this.ciz();
  }

  /** i. oyuncu zarının ekrandaki dikdörtgeni. */
  zarEkranda(i) {
    const w = ZAR_BOY * OYUNCU_OLCEK; const ara = 36;
    const x = this.masa.x + (this.masa.w - (ZAR.adet * w + (ZAR.adet - 1) * ara)) / 2 + i * (w + ara);
    return { x, y: this.masa.y + 340, w, h: w };
  }

  /** Turu değiştirir (testler için). */
  turuKur(t) { this.tur = t; this.ciz(); }

  tut(i) { const o = this.tur; this.tur = tut(o, i); if (this.tur !== o) this.ciz(); }

  at() { const o = this.tur; this.tur = at(o); if (this.tur !== o) this.ciz(); }

  dur() { const o = this.tur; this.tur = dur(o); if (this.tur !== o) this.ciz(); }

  don() {
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 24;
    this.add.text(x, y, 'KURAL', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.add.text(x, y, 'En çok 3 atış. Zara tıklayınca tutulur. Elin ziyaretçininkinden yüksekse kazanırsın.', { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
    y += 70;
    this.add.text(x, y, 'Beşli › Dörtlü › Full › Seri › Üçlü › İki çift › Çift', { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi, wordWrap: { width: PANEL.w - 48 } });
    y += 32;
    const satir = (ad) => {
      this.add.text(x, y, ad, { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' });
      const s = this.add.text(x + 150, y, '', { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' });
      y += 30;
      return s;
    };
    this.atisYazisi = satir('Atış:');
    this.atisYazisi.setFontFamily(SAYI).setFontSize(14).setY(this.atisYazisi.y + 3);
    this.elYazisi = satir('Senin elin:');
    this.ziyaretciElYazisi = satir('Ziyaretçi:');
    y += 8;
    this.dugmeler = {};
    const dugme = (ad, etiket, kutu, yap) => {
      const cizim = this.add.graphics();
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, etiket, { fontFamily: YAZI, fontSize: '18px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', yap);
      this.dugmeler[ad] = { kutu, cizim, yazi };
    };
    dugme('at', 'At ›', { x, y, w: 220, h: 52 }, () => this.at());
    dugme('dur', 'Dur', { x: x + 236, y, w: 220, h: 52 }, () => this.dur());
    y += 64;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '19px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 32;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    dugme('don', 'Tezgâha dön ›', { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 }, () => this.don());
  }

  ciz() {
    const t = this.tur;
    const bitti = t.hal === 'bitti';
    const sonuc = turSonucu(t);
    if (bitti && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = ODUL[sonuc];
      this.registry.set('durum', oduluVer(this.durum, sonuc));
    }
    this.cerceve.clear();
    t.zarlar.forEach((z, i) => {
      this.oyuncuZarlari[i].setTexture(zarDokusu(this, 'kemik', z));
      if (t.tutulan[i] && !bitti) {
        const k = this.zarEkranda(i);
        this.cerceve.lineStyle(5, sayiRenk(RENK.vurgu)).strokeRoundedRect(k.x - 7, k.y - 7, k.w + 14, k.h + 14, 6);
      }
    });
    this.ziyaretciZarlari.forEach((r, i) => { r.setVisible(bitti); if (bitti) r.setTexture(zarDokusu(this, 'mor', t.ziyaretci[i])); });
    this.tutYazisi.setVisible(!bitti && t.atis < ZAR.atis);
    this.atisYazisi.setText(`${t.atis} / ${ZAR.atis}`);
    this.elYazisi.setText(EL_ADI[elBul(t.zarlar)]);
    this.ziyaretciElYazisi.setText(bitti ? EL_ADI[elBul(t.ziyaretci)] : 'bekliyor…');
    for (const [ad, dolu] of [['at', !bitti && t.atis < ZAR.atis], ['dur', !bitti], ['don', bitti]]) {
      const d = this.dugmeler[ad];
      d.cizim.clear();
      if (dolu) {
        d.cizim.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
        d.yazi.setColor(RENK.zemin).setFontStyle('bold');
      } else {
        d.cizim.lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
        d.yazi.setColor(ad === 'don' ? '#cfc6dc' : RENK.bekleyenYazi).setFontStyle('normal');
      }
    }
    this.iletiYazisi.setText(bitti ? `${SONUC_YAZISI[sonuc]} · ${EL_ADI[elBul(t.zarlar)]} – ${EL_ADI[elBul(t.ziyaretci)]}` : 'Tut, at ya da dur');
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`Kazanırsan +${ODUL.kazandi} · berabere +${ODUL.berabere}`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
