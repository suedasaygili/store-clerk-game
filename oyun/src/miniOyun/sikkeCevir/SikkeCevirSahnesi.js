// Sikke çevir ekranı (mini oyun 8, 2026-12-09): ortada büyük sikke, yanında ziyaretçinin kesesi. "Yazı" / "Tura":
// sikke döner; bilirsen kese katlanır, bilemezsen boşalır. "Keseyi al ›" ile bitir. Oyuncunun kendi sikkesi düşmez.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { SIKKE_CEVIR, yeniOyun, cevir, keseyiAl, oyunBittiMi, oyunOdulu } from './sikkeCevirKurallari.js';
import { buyukSikkeDokusu, BUYUK_SIKKE } from './sikkeCevirCiz.js';
import { sikkeEkle } from '../ziyaretciKurallari.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const YUZ_ADI = { yazi: 'Yazı', tura: 'Tura' };
export const DONME_SURESI = 900;

export class SikkeCevirSahnesi extends Phaser.Scene {
  constructor() { super('SikkeCevir'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.sureCarpani = 1;
    this.donuyor = false;
    this.oyun = yeniOyun();
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    g.fillStyle(0x1a1424).fillRect(ALAN.x, ALAN.y, ALAN.w, ALAN.h);
    g.fillStyle(0x2a1e3a).fillEllipse(ALAN.x + 300, ALAN.y + 300, 420, 420);
    this.add.text(16, 32, 'SİKKE ÇEVİR · yazı mı tura mı?', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);
    this.sikke = this.add.image(ALAN.x + 300, ALAN.y + 290, buyukSikkeDokusu(this, 'yazi')).setScale(BUYUK_SIKKE.olcek);
    this.yuzYazisi = this.add.text(ALAN.x + 300, ALAN.y + 430, '', { fontFamily: YAZI, fontSize: '22px', color: '#cfc6dc' }).setOrigin(0.5);
    // kese
    const kx = ALAN.x + 640; const ky = ALAN.y + 300;
    g.fillStyle(0x3a2410).fillEllipse(kx, ky + 30, 130, 120);
    g.fillStyle(0x6a4420).fillEllipse(kx, ky + 26, 120, 110);
    g.fillStyle(0x8a5a30).fillEllipse(kx - 20, ky + 10, 40, 30);
    g.fillStyle(0x3a2410).fillRect(kx - 30, ky - 36, 60, 12);
    g.fillStyle(0x6a4420).fillTriangle(kx - 34, ky - 70, kx, ky - 30, kx + 34, ky - 70);
    g.fillStyle(0xe8b030).fillRect(kx - 32, ky - 34, 64, 6);
    this.add.text(kx, ky - 110, 'ZİYARETÇİNİN KESESİ', { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi }).setOrigin(0.5);
    this.keseYazisi = this.add.text(kx, ky + 30, '', { fontFamily: SAYI, fontSize: '22px', color: '#ffd860' }).setOrigin(0.5);
    this.paneliKur();
    this.ciz();
  }

  /** Oyunu değiştirir (testler için). */
  oyunuKur(o) { this.oyun = o; this.ciz(); }

  /** Seçim: kural hemen işler, sikke döner; dönme bitince sonuç görünür. */
  sec(tahmin, rastgele = Math.random) {
    if (this.donuyor) return;
    const o = this.oyun; this.oyun = cevir(o, tahmin, rastgele);
    if (this.oyun === o) return;
    this.donuyor = true;
    this.ciz();
    const yarim = (DONME_SURESI * this.sureCarpani) / 8;
    let adim = 0;
    const don = () => {
      this.tweens.add({ targets: this.sikke, scaleX: 0, duration: yarim, ease: 'Sine.easeIn', onComplete: () => {
        adim++;
        const son = adim >= 4;
        this.sikke.setTexture(buyukSikkeDokusu(this, son ? this.oyun.son.yuz : adim % 2 ? 'tura' : 'yazi'));
        this.tweens.add({ targets: this.sikke, scaleX: BUYUK_SIKKE.olcek, duration: yarim, ease: 'Sine.easeOut', onComplete: () => { if (son) { this.donuyor = false; this.ciz(); } else don(); } });
      } });
    };
    don();
  }

  keseyiAl() { if (this.donuyor) return; const o = this.oyun; this.oyun = keseyiAl(o); if (this.oyun !== o) this.ciz(); }

  don() {
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 24;
    this.add.text(x, y, 'KURAL', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.add.text(x, y, `Ziyaretçi ${SIKKE_CEVIR.kese} sikkelik kesesini koydu. Bilirsen kese katlanır, bilemezsen kese ona döner. Senin sikkene dokunulmaz.`, { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
    y += 100;
    this.cevirmeYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' });
    y += 40;
    this.dugmeler = {};
    const dugme = (ad, etiket, kutu, yap) => {
      const cizim = this.add.graphics();
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, etiket, { fontFamily: YAZI, fontSize: '18px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', yap);
      this.dugmeler[ad] = { kutu, cizim, yazi };
    };
    dugme('yazi', 'Yazı', { x, y, w: 220, h: 52 }, () => this.sec('yazi'));
    dugme('tura', 'Tura', { x: x + 236, y, w: 220, h: 52 }, () => this.sec('tura'));
    y += 64;
    dugme('al', 'Keseyi al ›', { x, y, w: 456, h: 52 }, () => this.keseyiAl());
    y += 70;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '19px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 36;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    dugme('don', 'Tezgâha dön ›', { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 }, () => this.don());
  }

  ciz() {
    const o = this.oyun;
    const bitti = oyunBittiMi(o) && !this.donuyor;
    if (bitti && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = oyunOdulu(o);
      this.registry.set('durum', sikkeEkle(this.durum, this.odul));
    }
    // dönerken eski kese görünsün; sonuç dönme bitince
    const kese = this.donuyor ? (o.son.dogru ? o.kese / 2 : null) : o.kese;
    this.keseYazisi.setText(kese === null ? '?' : String(kese));
    if (!this.donuyor && o.son) this.sikke.setTexture(buyukSikkeDokusu(this, o.son.yuz));
    this.yuzYazisi.setText(!this.donuyor && o.son ? YUZ_ADI[o.son.yuz] : '');
    this.cevirmeYazisi.setText(`Çevirme: ${o.cevirme} / ${SIKKE_CEVIR.enCok}`);
    const acik = o.hal === 'sec' && !this.donuyor;
    for (const [ad, dolu] of [['yazi', acik], ['tura', acik], ['al', acik], ['don', bitti]]) {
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
    this.dugmeler.al.yazi.setText(`Keseyi al (${o.kese}) ›`);
    let ileti;
    if (this.donuyor) ileti = 'Sikke dönüyor…';
    else if (!o.son) ileti = 'Yazı mı tura mı?';
    else if (!o.son.dogru) ileti = `${YUZ_ADI[o.son.yuz]} geldi: kese ziyaretçiye döndü`;
    else if (o.hal === 'bitti' && o.cevirme >= SIKKE_CEVIR.enCok) ileti = `${YUZ_ADI[o.son.yuz]} geldi! Kese doldu`;
    else if (o.hal === 'bitti') ileti = 'Keseyi aldın';
    else ileti = `${YUZ_ADI[o.son.yuz]} geldi! Kese ${o.kese}: devam mı, al mı?`;
    this.iletiYazisi.setText(ileti);
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`En çok ${SIKKE_CEVIR.kese * 2 ** SIKKE_CEVIR.enCok} sikke · kendi sikken riske girmez`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
