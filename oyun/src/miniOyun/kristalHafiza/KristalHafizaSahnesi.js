// Kristal hafıza ekranı (mini oyun 3, 2026-12-09): solda 4 × 3 ters kart; iki kart çevir, eşse açık kalır, değilse
// kapanır ve bir çatlak sayılır (6 hak). Sağda panel: bulunan çiftler, kalan hak, sonuç, ödül, Tezgâha dön.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { HAFIZA, yeniMasa, kartKutusu, kartCevir, kapat, bulunanCift, masaBittiMi, masaSonucu } from './kristalHafizaKurallari.js';
import { sirtDokusu, yuzDokusu, KART_PIKSEL } from './kristalHafizaCiz.js';
import { ODUL, oduluVer } from '../ziyaretciKurallari.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const SONUC_YAZISI = { kazandi: 'Kazandın! Bütün çiftler bulundu', berabere: 'Berabere: masa çatladı, ama çiftlerin yarısını buldun', kaybetti: 'Masa çatladı' };
export const KAPANMA_SURESI = 800;

export class KristalHafizaSahnesi extends Phaser.Scene {
  constructor() { super('KristalHafiza'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.masa = yeniMasa();
    this.bekleme = null;
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    g.fillStyle(0x1a1424).fillRect(ALAN.x, ALAN.y, ALAN.w, ALAN.h);
    this.add.text(16, 32, 'KRİSTAL HAFIZA · eşleri bul', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);

    this.cerceve = this.add.graphics();
    this.kartlar = Array.from({ length: 12 }, (_, i) => {
      const k = this.kartEkranda(i);
      return this.add.image(k.x, k.y, sirtDokusu(this)).setOrigin(0).setScale(KART_PIKSEL)
        .setInteractive({ useHandCursor: true }).on('pointerup', () => this.cevir(i));
    });
    this.paneliKur();
    this.ciz();
  }

  /** i. kartın ekrandaki dikdörtgeni. */
  kartEkranda(i) { const k = kartKutusu(i); return { x: ALAN.x + k.x, y: ALAN.y + k.y, w: k.w, h: k.h }; }

  /** Masayı değiştirir (testler için). */
  masayiKur(masa) { this.masa = masa; this.ciz(); }

  cevir(i) {
    const once = this.masa;
    this.masa = kartCevir(once, i);
    if (this.masa === once) return;
    if (this.bekleme) { this.bekleme.remove(); this.bekleme = null; }
    // Yanlış çift: biraz açık kalsın, sonra kapansın
    if (this.masa.secili.length === 2) {
      this.bekleme = this.time.delayedCall(KAPANMA_SURESI, () => { this.bekleme = null; this.masa = kapat(this.masa); this.ciz(); });
    }
    this.ciz();
  }

  don() {
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 24;
    this.add.text(x, y, 'KURAL', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.add.text(x, y, `İki kart çevir: aynı renkse açık kalır. Yanlış çift masayı çatlatır; ${HAFIZA.hak} çatlakta masa kırılır.`, { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
    y += 96;
    const satir = (ad) => {
      this.add.text(x, y, ad, { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' });
      const s = this.add.text(x + 200, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: '#cfc6dc' });
      y += 32;
      return s;
    };
    this.ciftYazisi = satir('Bulunan çift:');
    this.hakYazisi = satir('Kalan hak:');
    y += 20;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '20px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 64;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    const kutu = { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 };
    const cizim = this.add.graphics();
    const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, 'Tezgâha dön ›', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0.5);
    this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.don());
    this.dugmeler = { don: { kutu, cizim, yazi } };
  }

  ciz() {
    const m = this.masa;
    const bitti = masaBittiMi(m);
    const sonuc = masaSonucu(m);
    if (bitti && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = ODUL[sonuc];
      this.registry.set('durum', oduluVer(this.durum, sonuc));
    }
    const yanlis = m.secili.length === 2;
    this.cerceve.clear();
    this.kartlar.forEach((r, i) => {
      const acik = m.bulunan[i] || m.secili.includes(i) || bitti;
      r.setTexture(acik ? yuzDokusu(this, m.kartlar[i]) : sirtDokusu(this));
      r.setAlpha(bitti && !m.bulunan[i] ? 0.55 : 1);
      const k = this.kartEkranda(i);
      if (m.bulunan[i]) this.cerceve.lineStyle(4, sayiRenk(RENK.vurgu)).strokeRect(k.x - 4, k.y - 4, k.w + 8, k.h + 8);
      else if (yanlis && m.secili.includes(i)) this.cerceve.lineStyle(4, 0xe04848).strokeRect(k.x - 4, k.y - 4, k.w + 8, k.h + 8);
    });
    this.ciftYazisi.setText(`${bulunanCift(m)} / 6`);
    this.hakYazisi.setText(String(HAFIZA.hak - m.hata));
    const d = this.dugmeler.don;
    d.cizim.clear();
    if (bitti) {
      d.cizim.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
      d.yazi.setColor(RENK.zemin).setFontStyle('bold');
    } else {
      d.cizim.lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
      d.yazi.setColor('#cfc6dc').setFontStyle('normal');
    }
    this.iletiYazisi.setText(bitti ? SONUC_YAZISI[sonuc] : yanlis ? 'Çatlak! Bu ikisi eş değil' : 'Bir kart çevir');
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`Kazanırsan +${ODUL.kazandi} sikke · kaybetmenin bedeli yok`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
