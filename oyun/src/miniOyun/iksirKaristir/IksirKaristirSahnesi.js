// İksir karıştır ekranı (mini oyun 7, 2026-12-09): üstte tarif parşömeni (damlalar kısa süre görünür), ortada kazan,
// altta raf: 5 renkli şişe. Şişeye tıkla: kazana dök. 3 tur. Sağda panel: tur, başarılı, sonuç, ödül, Tezgâha dön.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { IKSIR, yeniOyun, gizle, dok, sonrakiTur, turBasariliMi, oyunBittiMi, oyunSonucu } from './iksirKaristirKurallari.js';
import { sisecikDokusu, kazanCiz, SISECIK, RENK_KODU } from './iksirKaristirCiz.js';
import { ODUL, oduluVer } from '../ziyaretciKurallari.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const SONUC_YAZISI = { kazandi: 'Kazandın! Üç iksir de oldu.', berabere: 'Berabere, bir iksir tuttu', kaybetti: 'Olmadı, kazan köpürüp taştı' };
const BOS_SIVI = 0x3a6a5a;

export class IksirKaristirSahnesi extends Phaser.Scene {
  constructor() { super('IksirKaristir'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.sureCarpani = 1; // testler kısaltır
    this.zamanlayici = null;
    this.oyun = yeniOyun();
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    g.fillStyle(0x1a1424).fillRect(ALAN.x, ALAN.y, ALAN.w, ALAN.h);
    this.add.text(16, 32, 'İKSİR KARIŞTIR · tarifi ezberle', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);
    // parşömen
    this.parsomen = { x: ALAN.x + 130, y: ALAN.y + 24, w: 540, h: 84 };
    g.fillStyle(0x8a6a3a).fillRect(this.parsomen.x - 12, this.parsomen.y - 6, this.parsomen.w + 24, 12).fillRect(this.parsomen.x - 12, this.parsomen.y + this.parsomen.h - 6, this.parsomen.w + 24, 12);
    g.fillStyle(0xe8d8a8).fillRect(this.parsomen.x, this.parsomen.y + 6, this.parsomen.w, this.parsomen.h - 12);
    this.damlalar = this.add.graphics();
    this.damlaYazilari = this.add.container(0, 0);
    this.kazan = kazanCiz(this, ALAN.x + ALAN.w / 2, ALAN.y + 250);
    this.efekt = this.add.graphics();
    // raf ve şişeler
    const rafY = ALAN.y + 500;
    g.fillStyle(0x5a3a1a).fillRect(ALAN.x + 60, rafY, ALAN.w - 120, 14);
    g.fillStyle(0x8a5a30).fillRect(ALAN.x + 60, rafY, ALAN.w - 120, 4);
    this.siseler = IKSIR.renkler.map((renk, i) => {
      const k = this.siseKutusu(i);
      const r = this.add.image(k.x + k.w / 2, rafY, sisecikDokusu(this, renk)).setOrigin(0.5, 1).setScale(SISECIK.olcek)
        .setInteractive({ useHandCursor: true }).on('pointerup', () => this.dok(renk));
      return r;
    });
    this.paneliKur();
    this.turaBasla();
  }

  /** i. şişenin ekrandaki tıklama kutusu. */
  siseKutusu(i) {
    const w = SISECIK.w * SISECIK.olcek; const h = SISECIK.h * SISECIK.olcek; const ara = 64;
    const x = ALAN.x + (ALAN.w - (5 * w + 4 * ara)) / 2 + i * (w + ara);
    return { x, y: ALAN.y + 500 - h, w, h };
  }

  /** Oyunu değiştirir (testler için). */
  oyunuKur(o) { if (this.zamanlayici) { this.zamanlayici.remove(); this.zamanlayici = null; } this.oyun = o; this.ciz(); }

  turaBasla() {
    if (this.zamanlayici) this.zamanlayici.remove();
    this.zamanlayici = this.time.delayedCall(IKSIR.gosterim[this.oyun.tur] * this.sureCarpani, () => { this.zamanlayici = null; this.gizle(); });
    this.ciz();
  }

  gizle() { const o = this.oyun; this.oyun = gizle(o); if (this.oyun !== o) { if (this.zamanlayici) { this.zamanlayici.remove(); this.zamanlayici = null; } this.ciz(); } }

  dok(renk) { const o = this.oyun; this.oyun = dok(o, renk); if (this.oyun !== o) this.ciz(); }

  ileri() {
    if (this.oyun.hal === 'goster') { this.gizle(); return; }
    const o = this.oyun; this.oyun = sonrakiTur(o);
    if (this.oyun !== o) this.turaBasla();
  }

  don() {
    if (this.zamanlayici) this.zamanlayici.remove();
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 24;
    this.add.text(x, y, 'KURAL', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.add.text(x, y, 'Tarifteki damlaları ezberle. Parşömen kapanınca şişelere sırayla tıklayıp kazana dök. 3 turda 2 iksir kazandırır.', { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
    y += 100;
    const satir = (ad) => {
      this.add.text(x, y, ad, { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' });
      const s = this.add.text(x + 160, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: '#cfc6dc' });
      y += 32;
      return s;
    };
    this.turYazisi = satir('Tur:');
    this.basariYazisi = satir('İksir:');
    y += 6;
    this.dugmeler = {};
    const dugme = (ad, kutu, yap) => {
      const cizim = this.add.graphics();
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, '', { fontFamily: YAZI, fontSize: '18px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', yap);
      this.dugmeler[ad] = { kutu, cizim, yazi };
    };
    dugme('ileri', { x, y, w: 240, h: 52 }, () => this.ileri());
    y += 68;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '19px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 52;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    dugme('don', { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 }, () => this.don());
    this.dugmeler.don.yazi.setText('Tezgâha dön ›');
  }

  dugmeCiz(ad, dolu, etiket) {
    const d = this.dugmeler[ad];
    if (etiket !== undefined) d.yazi.setText(etiket);
    d.cizim.clear();
    if (dolu) {
      d.cizim.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
      d.yazi.setColor(RENK.zemin).setFontStyle('bold');
    } else {
      d.cizim.lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
      d.yazi.setColor(ad === 'don' ? '#cfc6dc' : RENK.bekleyenYazi).setFontStyle('normal');
    }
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
    // Parşömendeki damlalar: gösterirken ve sonuçta tarif; dökerken dökülenler ve ? yuvaları
    this.damlalar.clear();
    this.damlaYazilari.removeAll(true);
    const n = o.tarif.length; const ara = 76;
    const bas = this.parsomen.x + this.parsomen.w / 2 - ((n - 1) * ara) / 2;
    const cy = this.parsomen.y + this.parsomen.h / 2;
    o.tarif.forEach((r, i) => {
      const x = bas + i * ara;
      const dokulen = o.dokulen[i];
      const goster = o.hal === 'goster' || o.hal === 'sonuc';
      const renk = goster ? r : dokulen;
      if (renk) {
        this.damlalar.fillStyle(0x2a1a10).fillCircle(x, cy, 22);
        this.damlalar.fillStyle(RENK_KODU[renk].o).fillCircle(x, cy, 18);
        this.damlalar.fillStyle(RENK_KODU[renk].a).fillCircle(x - 6, cy - 6, 5);
      } else {
        this.damlalar.lineStyle(3, 0x8a6a3a).strokeCircle(x, cy, 18);
        this.damlaYazilari.add(this.add.text(x, cy, '?', { fontFamily: YAZI, fontSize: '20px', color: '#8a6a3a' }).setOrigin(0.5));
      }
      if (o.hal === 'sonuc' && dokulen && dokulen !== r) this.damlalar.lineStyle(4, 0xe04848).strokeCircle(x, cy, 24);
    });
    // Kazan: son dökülen renk; sonuçta başarıysa parıltı, değilse duman
    const son = o.dokulen[o.dokulen.length - 1];
    this.kazan.sivi(son ? RENK_KODU[son].o : BOS_SIVI);
    this.efekt.clear();
    const basarili = turBasariliMi(o);
    if (o.hal === 'sonuc') {
      const { x, y } = this.kazan;
      if (basarili) for (const [dx, dy] of [[-60, -60], [0, -90], [60, -60], [-30, -120], [40, -130]]) this.efekt.fillStyle(0xfff4b0).fillRect(x + dx - 4, y + dy - 4, 8, 8).fillStyle(0xe8b030).fillRect(x + dx - 2, y + dy - 12, 4, 24).fillRect(x + dx - 12, y + dy - 2, 24, 4);
      else for (const [dx, dy, r] of [[-40, -60, 28], [20, -80, 32], [60, -54, 22], [-10, -104, 22]]) this.efekt.fillStyle(0x6a6478, 0.8).fillCircle(x + dx, y + dy, r);
    }
    this.turYazisi.setText(`${o.tur + 1} / ${IKSIR.tur}`);
    this.basariYazisi.setText(String(o.basarili));
    const etiket = o.hal === 'sonuc' ? 'Sonraki tur ›' : 'Ezberledim ›';
    this.dugmeCiz('ileri', o.hal === 'goster' || (o.hal === 'sonuc' && !bitti), etiket);
    this.dugmeCiz('don', bitti);
    const ileti = { goster: 'Tarifi ezberle…', dok: `Sırayla dök (${o.dokulen.length} / ${o.tarif.length})`, sonuc: basarili ? 'İksir oldu!' : 'Pıf! Yanlış damla' }[o.hal];
    this.iletiYazisi.setText(bitti ? `${ileti} · ${SONUC_YAZISI[sonuc]}` : ileti);
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`Kazanırsan +${ODUL.kazandi} · bir iksir +${ODUL.berabere}`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
