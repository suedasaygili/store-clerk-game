// Yüksek mi alçak mı ekranı (mini oyun 6, 2026-12-09): ortada açık fal kartı, yanında deste. "Yüksek ▲" / "Alçak ▼":
// sıradaki kart açılır. Üstte açılmış kartlar ve ✓/✗. 6 tahmin. Sağda panel: doğru sayısı, sonuç, ödül, Tezgâha dön.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { YA, yeniOyun, acikKart, tahminEt, dogruSayisi, oyunBittiMi, oyunSonucu } from './yuksekAlcakKurallari.js';
import { KART, kartSembolu, kartYuzuDokusu, kartSirtiDokusu } from './yuksekAlcakCiz.js';
import { sembolDokusu } from '../kaziKazan/kaziKazanCiz.js';
import { ODUL, oduluVer } from '../ziyaretciKurallari.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const SONUC_YAZISI = { kazandi: 'Kazandın! Hepsini bildin.', berabere: 'Berabere', kaybetti: 'Olmadı, kartlar ters düştü' };
const BUYUK = 4; const KUCUK = 2;

export class YuksekAlcakSahnesi extends Phaser.Scene {
  constructor() { super('YuksekAlcak'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.oyun = yeniOyun();
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    g.fillStyle(0x1a1424).fillRect(ALAN.x, ALAN.y, ALAN.w, ALAN.h);
    g.fillStyle(0x2a1e3a).fillEllipse(ALAN.x + ALAN.w / 2, ALAN.y + 360, 640, 260);
    this.add.text(16, 32, 'YÜKSEK Mİ ALÇAK MI · fal kartları', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);
    this.gecmis = this.add.container(0, 0);
    // büyük açık kart ve deste
    const bx = ALAN.x + ALAN.w / 2 - (KART.w * BUYUK) / 2 - 70; const by = ALAN.y + 200;
    this.buyukKart = this.kartKur(bx, by, BUYUK);
    this.add.image(bx + KART.w * BUYUK + 60, by + 8, kartSirtiDokusu(this)).setOrigin(0).setScale(BUYUK * 0.9);
    this.add.image(bx + KART.w * BUYUK + 64, by + 4, kartSirtiDokusu(this)).setOrigin(0).setScale(BUYUK * 0.9);
    this.paneliKur();
    this.ciz();
  }

  /** Kart: yüz, sayı ve sembol (bir kap). -> { kap, ciz(sayi) } */
  kartKur(x, y, olcek) {
    const kap = this.add.container(x, y);
    const yuz = this.add.image(0, 0, kartYuzuDokusu(this)).setOrigin(0).setScale(olcek);
    const w = KART.w * olcek; const h = KART.h * olcek;
    const sembol = this.add.image(w / 2, h / 2 + olcek * 2, sembolDokusu(this, 'run')).setScale(olcek * 0.8);
    const sayi = this.add.text(w / 2, olcek * 8, '', { fontFamily: SAYI, fontSize: `${olcek * 5}px`, color: '#2a1440' }).setOrigin(0.5);
    kap.add([yuz, sembol, sayi]);
    return { kap, sayi, ciz: (n) => { sayi.setText(String(n)); sembol.setTexture(sembolDokusu(this, kartSembolu(n))); } };
  }

  /** Oyunu değiştirir (testler için). */
  oyunuKur(o) { this.oyun = o; this.ciz(); }

  tahmin(secim) { const o = this.oyun; this.oyun = tahminEt(o, secim); if (this.oyun !== o) this.ciz(); }

  don() {
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 24;
    this.add.text(x, y, 'KURAL', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.add.text(x, y, `Kartlar 0-21. Sıradaki kart açıktakinden yüksek mi alçak mı? ${YA.tahmin} tahminde ${YA.kazan} doğru kazandırır.`, { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
    y += 88;
    const satir = (ad) => {
      this.add.text(x, y, ad, { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' });
      const s = this.add.text(x + 160, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: '#cfc6dc' });
      y += 32;
      return s;
    };
    this.tahminYazisi = satir('Tahmin:');
    this.dogruYazisi = satir('Doğru:');
    y += 8;
    this.dugmeler = {};
    const dugme = (ad, etiket, kutu, yap) => {
      const cizim = this.add.graphics();
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, etiket, { fontFamily: YAZI, fontSize: '18px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', yap);
      this.dugmeler[ad] = { kutu, cizim, yazi };
    };
    dugme('yuksek', 'Yüksek ▲', { x, y, w: 220, h: 52 }, () => this.tahmin('yuksek'));
    dugme('alcak', 'Alçak ▼', { x: x + 236, y, w: 220, h: 52 }, () => this.tahmin('alcak'));
    y += 72;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '20px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 56;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    dugme('don', 'Tezgâha dön ›', { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 }, () => this.don());
  }

  ciz() {
    const o = this.oyun;
    const bitti = oyunBittiMi(o);
    const sonuc = oyunSonucu(o);
    if (bitti && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = ODUL[sonuc];
      this.registry.set('durum', oduluVer(this.durum, sonuc));
    }
    this.buyukKart.ciz(acikKart(o));
    // Geçmiş: açılmış kartlar küçük, aralarında ✓/✗
    this.gecmis.removeAll(true);
    const acilan = o.deste.slice(0, o.sira + 1);
    const w = KART.w * KUCUK; const ara = 36;
    const bas = ALAN.x + (ALAN.w - (YA.tahmin + 1) * w - YA.tahmin * ara) / 2;
    acilan.forEach((n, i) => {
      const k = this.kartKur(bas + i * (w + ara), ALAN.y + 32, KUCUK);
      k.ciz(n);
      this.gecmis.add(k.kap);
      const t = o.tahminler[i - 1];
      if (t) this.gecmis.add(this.add.text(bas + i * (w + ara) - ara / 2, ALAN.y + 32 + (KART.h * KUCUK) / 2, t.dogru ? '✓' : '✗', { fontFamily: YAZI, fontSize: '22px', color: t.dogru ? '#7ae07a' : '#e06060' }).setOrigin(0.5));
    });
    this.tahminYazisi.setText(`${o.tahminler.length} / ${YA.tahmin}`);
    this.dogruYazisi.setText(String(dogruSayisi(o)));
    for (const [ad, dolu] of [['yuksek', !bitti], ['alcak', !bitti], ['don', bitti]]) {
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
    const son = o.tahminler[o.tahminler.length - 1];
    const ileti = son ? `${son.gelen} geldi: ${son.dogru ? 'bildin!' : 'olmadı'}` : `Açık kart ${acikKart(o)}. Sıradaki?`;
    this.iletiYazisi.setText(bitti ? `${ileti} · ${SONUC_YAZISI[sonuc]}` : ileti);
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`Kazanırsan +${ODUL.kazandi} · ${YA.berabere} doğru +${ODUL.berabere}`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
