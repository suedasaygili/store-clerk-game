// Rün 21 ekranı (mini oyun 1, 2026-12-09): ziyaretçiyle bir el. Solda masa (üstte ziyaretçi ve taşları, altta senin
// taşların), sağda panel: toplamlar, Taş çek, Dur, sonuç, ödül, Tezgâha dön. Ödül el bitince bir kez verilir.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { yeniEl, tasCek, dur, toplam, elBittiMi } from './run21Kurallari.js';
import { masayiCiz, tasDokusu, TAS } from './run21Ciz.js';
import { ODUL, oduluVer } from '../ziyaretciKurallari.js';
import { musteriDokusu } from '../../tezgah/tezgahCiz.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { PIKSEL } from '../../aletler/incele/kureCiz.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const SONUC_YAZISI = { kazandi: 'Kazandın!', berabere: 'Berabere', kaybetti: 'Bu el ziyaretçinin' };

export class Run21Sahnesi extends Phaser.Scene {
  constructor() { super('Run21'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.el = yeniEl();
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    this.add.text(16, 32, 'RÜN 21 · ziyaretçiyle bir el', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);

    const masa = masayiCiz(this, ALAN);
    this.masa = masa;
    // Ziyaretçi: masanın üst ortasında büst (dalganın ziyaretçisi; yoksa sıradan biri)
    const tip = this.durum.dukkan?.ziyaretci?.tip ?? { tip: 'insan-cadi', varyant: 0 };
    this.add.image(masa.x + masa.w / 2, masa.y + 4, musteriDokusu(this, tip, 'normal')).setOrigin(0.5, 0).setScale(PIKSEL * 0.75);
    this.taslar = this.add.container(0, 0);

    this.paneliKur();
    this.ciz();
  }

  /** Sağ panel: başlık, toplamlar, iki düğme, ileti, ödül, Tezgâha dön. */
  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 24;
    this.add.text(x, y, 'TOPLAM', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    const satir = (ad) => {
      const t = this.add.text(x, y, ad, { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' });
      const s = this.add.text(x + 160, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: '#cfc6dc' });
      y += 32;
      return s;
    };
    this.ziyaretciToplami = satir('Ziyaretçi:');
    this.oyuncuToplami = satir('Sen:');
    y += 16;
    this.dugmeler = {};
    const dugme = (ad, etiket, dx, yap) => {
      const kutu = { x: x + dx, y, w: 220, h: 52 };
      const cizim = this.add.graphics();
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, etiket, { fontFamily: YAZI, fontSize: '18px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', yap);
      this.dugmeler[ad] = { kutu, cizim, yazi };
    };
    dugme('cek', 'Taş çek', 0, () => this.cek());
    dugme('dur', 'Dur', 236, () => this.durdur());
    y += 76;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '20px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 64;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    const kutu = { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 };
    const cizim = this.add.graphics();
    const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, 'Tezgâha dön ›', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0.5);
    this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.don());
    this.dugmeler.don = { kutu, cizim, yazi };
  }

  cek() { if (!elBittiMi(this.el)) { this.el = tasCek(this.el); this.ciz(); } }

  durdur() { if (!elBittiMi(this.el)) { this.el = dur(this.el); this.ciz(); } }

  /** Tezgâha döner (el yarıda kalsa da: bedeli yok, ödül yok). */
  don() {
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  ciz() {
    const el = this.el;
    // El bitince ödül bir kez
    if (elBittiMi(el) && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = ODUL[el.sonuc];
      this.registry.set('durum', oduluVer(this.durum, el.sonuc));
    }
    // Taşlar: ziyaretçi üst sırada (mor; kapalı ikinci taş), oyuncu alt sırada (altın)
    this.taslar.removeAll(true);
    const sira = (taslar, takim, y, kapali) => {
      const ara = 12;
      const w = TAS.w * PIKSEL;
      const bas = this.masa.x + (this.masa.w - (taslar.length * (w + ara) - ara)) / 2;
      taslar.forEach((v, i) => {
        const x = bas + i * (w + ara);
        const kapaliMi = kapali && i === 1;
        this.taslar.add(this.add.image(x, y, tasDokusu(this, kapaliMi ? 'kapali' : takim)).setOrigin(0).setScale(PIKSEL));
        const renk = kapaliMi ? '#cfc6dc' : takim === 'altin' ? '#4a2a08' : '#f0d0ff';
        this.taslar.add(this.add.text(x + w / 2, y + (TAS.h * PIKSEL) / 2 + 2, kapaliMi ? '?' : String(v), { fontFamily: SAYI, fontSize: '20px', color: renk }).setOrigin(0.5));
      });
    };
    sira(el.ziyaretci, 'mor', this.masa.y + 156, !el.kapaliAcik); // ziyaretçinin büstünün altında
    sira(el.oyuncu, 'altin', this.masa.y + this.masa.h - 24 - TAS.h * PIKSEL, false);

    this.ziyaretciToplami.setText(el.kapaliAcik ? String(toplam(el.ziyaretci)) : `${el.ziyaretci[0]} + ?`);
    this.oyuncuToplami.setText(String(toplam(el.oyuncu)));
    const bitti = elBittiMi(el);
    for (const [ad, acik] of [['cek', !bitti], ['dur', !bitti], ['don', true]]) {
      const d = this.dugmeler[ad];
      d.cizim.clear();
      if (acik && (ad !== 'don' || bitti)) {
        d.cizim.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
        d.yazi.setColor(RENK.zemin).setFontStyle('bold');
      } else {
        d.cizim.lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
        d.yazi.setColor(acik ? '#cfc6dc' : RENK.bekleyenYazi).setFontStyle('normal');
      }
    }
    const ileti = bitti ? `${SONUC_YAZISI[el.sonuc]} · ${el.ileti}` : el.ileti ?? 'Taş çek ya da dur: 21\'e yaklaş, geçme';
    this.iletiYazisi.setText(ileti);
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`Kazanırsan +${ODUL.kazandi} sikke · kaybetmenin bedeli yok`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
