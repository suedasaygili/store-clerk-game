// Kazı kazan parşömen ekranı (mini oyun 2, 2026-12-09): solda parşömen, 3 × 3 tozlu kutu; fareye basılı tutup
// sürükleyince toz kazınır. Sağda panel: kural, Hepsini aç, sonuç, ödül, Tezgâha dön. Ödül kart bitince bir kez verilir.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { yeniKart, kazi, acikMi, hepsiniAc, kartBittiMi, kartSonucu, kutuKutusu } from './kaziKazanKurallari.js';
import { parsomeniCiz, tozuCiz, sembolDokusu, SEMBOL_OLCEK } from './kaziKazanCiz.js';
import { ODUL, oduluVer } from '../ziyaretciKurallari.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const SONUC_YAZISI = { kazandi: 'Kazandın! Üç aynı sembol', kaybetti: 'Bu parşömen boş çıktı' };

export class KaziKazanSahnesi extends Phaser.Scene {
  constructor() { super('KaziKazan'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.kart = yeniKart();
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    this.add.text(16, 32, 'KAZI KAZAN · parşömen', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);

    parsomeniCiz(this, ALAN);
    this.semboller = Array.from({ length: 9 }, (_, i) => {
      const k = kutuKutusu(i);
      return this.add.image(ALAN.x + k.x + k.w / 2, ALAN.y + k.y + k.h / 2, sembolDokusu(this, this.kart.semboller[i])).setScale(SEMBOL_OLCEK);
    });
    this.cerceve = this.add.graphics();
    this.toz = this.add.graphics();

    // Kazımak: alanın içinde basılı sürükleme
    this.son = null;
    const alanda = (p) => p.x >= ALAN.x && p.x < ALAN.x + ALAN.w && p.y >= ALAN.y && p.y < ALAN.y + ALAN.h;
    const yerel = (p) => ({ x: p.x - ALAN.x, y: p.y - ALAN.y });
    this.input.on('pointerdown', (p) => { if (alanda(p) && !kartBittiMi(this.kart)) { this.son = yerel(p); this.kaz(this.son, this.son); } });
    this.input.on('pointermove', (p) => { if (this.son && p.isDown) { const y = yerel(p); this.kaz(this.son, y); this.son = y; } });
    this.input.on('pointerup', () => { this.son = null; });

    this.paneliKur();
    this.ciz();
  }

  /** a→b arası kazı (çalışma alanı koordinatları). */
  kaz(a, b) {
    if (kartBittiMi(this.kart)) return;
    this.kart = kazi(this.kart, a, b);
    this.ciz();
  }

  /** i. kutunun ekrandaki dikdörtgeni (testler için). */
  kutuEkranda(i) { const k = kutuKutusu(i); return { x: ALAN.x + k.x, y: ALAN.y + k.y, w: k.w, h: k.h }; }

  /** Kartı değiştirir (testler ve yeni kart için): semboller yeniden dokulanır. */
  kartiKur(kart) {
    this.kart = kart;
    this.semboller.forEach((r, i) => r.setTexture(sembolDokusu(this, kart.semboller[i])));
    this.ciz();
  }

  hepsiniAc() { if (!kartBittiMi(this.kart)) { this.kart = hepsiniAc(this.kart); this.ciz(); } }

  /** Tezgâha döner (kart yarıda kalsa da: bedeli yok, ödül yok). */
  don() {
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 24;
    this.add.text(x, y, 'KURAL', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.add.text(x, y, 'Tozu kazı: fareye basılı tut, sürükle. Üç aynı sembol çıkarsa kazandın.', { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
    y += 84;
    this.dugmeler = {};
    const dugme = (ad, etiket, kutu, yap) => {
      const cizim = this.add.graphics();
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, etiket, { fontFamily: YAZI, fontSize: '18px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', yap);
      this.dugmeler[ad] = { kutu, cizim, yazi };
    };
    dugme('ac', 'Hepsini aç', { x, y, w: 220, h: 52 }, () => this.hepsiniAc());
    y += 76;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '20px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 64;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    dugme('don', 'Tezgâha dön ›', { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 }, () => this.don());
  }

  ciz() {
    const kart = this.kart;
    const bitti = kartBittiMi(kart);
    const sonuc = kartSonucu(kart);
    if (bitti && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = ODUL[sonuc];
      this.registry.set('durum', oduluVer(this.durum, sonuc));
    }
    tozuCiz(this.toz, kart, ALAN, acikMi);
    // Kazanınca üçlünün kutularına altın çerçeve
    this.cerceve.clear();
    if (sonuc === 'kazandi') {
      const say = {};
      for (const s of kart.semboller) say[s] = (say[s] ?? 0) + 1;
      kart.semboller.forEach((s, i) => {
        if (say[s] < 3) return;
        const k = kutuKutusu(i);
        this.cerceve.lineStyle(6, sayiRenk(RENK.vurgu)).strokeRect(ALAN.x + k.x - 2, ALAN.y + k.y - 2, k.w + 4, k.h + 4);
      });
    }
    for (const [ad, dolu] of [['ac', !bitti], ['don', bitti]]) {
      const d = this.dugmeler[ad];
      d.cizim.clear();
      if (dolu) {
        d.cizim.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
        d.yazi.setColor(RENK.zemin).setFontStyle('bold');
      } else {
        d.cizim.lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
        d.yazi.setColor(ad === 'ac' ? RENK.bekleyenYazi : '#cfc6dc').setFontStyle('normal');
      }
    }
    const acik = kart.ortu.filter((_, i) => acikMi(kart, i)).length;
    this.iletiYazisi.setText(bitti ? SONUC_YAZISI[sonuc] : `Açılan kutu: ${acik} / 9`);
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`Kazanırsan +${ODUL.kazandi} sikke · kaybetmenin bedeli yok`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
