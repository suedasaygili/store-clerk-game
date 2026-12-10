// Üç şişe ekranı (mini oyun 4, 2026-12-09): masada üç şişe, birinde iksir. "Karıştır ›" ile başlık iner, şişeler
// yer değiştirir; sonra bir şişe seçilir. 3 tur. Sağda panel: tur, doğru, sonuç, ödül, Tezgâha dön.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { UC_SISE, yeniOyun, karistir, karistirmaBitti, sec, sonrakiTur, oyunBittiMi, oyunSonucu, siseYeri } from './ucSiseKurallari.js';
import { siseDokusu, masayiCiz, SISE, SISE_PIKSEL } from './ucSiseCiz.js';
import { ODUL, oduluVer } from '../ziyaretciKurallari.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const SONUC_YAZISI = { kazandi: 'Kazandın! Gözün keskin', berabere: 'Berabere: bir kez buldun', kaybetti: 'İksir hep kaçtı' };

export class UcSiseSahnesi extends Phaser.Scene {
  constructor() { super('UcSise'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.sureCarpani = 1; // testler kısaltır
    this.oyun = yeniOyun();
    this.yuvadaki = [0, 1, 2]; // yuvadaki şişe
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    this.add.text(16, 32, 'ÜÇ ŞİŞE · iksir hangisinde?', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);
    masayiCiz(this, ALAN);
    this.isaret = this.add.graphics();
    this.siseler = [0, 1, 2].map((i) => {
      const y = this.yuvaEkranda(i);
      return this.add.image(y.x, y.y, siseDokusu(this, 'bos')).setOrigin(0.5, 1).setScale(SISE_PIKSEL);
    });
    for (let i = 0; i < 3; i++) {
      const k = this.yuvaKutusu(i);
      this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.sec(i));
    }
    this.paneliKur();
    this.ciz();
  }

  yuvaEkranda(i) { const y = siseYeri(i); return { x: ALAN.x + y.x, y: ALAN.y + y.y }; }

  /** i. yuvanın tıklama kutusu (ekranda). */
  yuvaKutusu(i) {
    const y = this.yuvaEkranda(i);
    const w = SISE.w * SISE_PIKSEL + 24; const h = SISE.h * SISE_PIKSEL + 16;
    return { x: y.x - w / 2, y: y.y - h, w, h };
  }

  karistir() {
    if (this.oyun.hal !== 'goster') return;
    this.oyun = karistir(this.oyun);
    this.ciz();
    const sure = UC_SISE.sure[this.oyun.tur] * this.sureCarpani;
    const takaslar = [...this.oyun.takaslar];
    const adim = () => {
      if (!takaslar.length) { this.oyun = karistirmaBitti(this.oyun); this.ciz(); return; }
      const [a, b] = takaslar.shift();
      const sa = this.siseler[this.yuvadaki[a]]; const sb = this.siseler[this.yuvadaki[b]];
      const ya = this.yuvaEkranda(a); const yb = this.yuvaEkranda(b);
      [this.yuvadaki[a], this.yuvadaki[b]] = [this.yuvadaki[b], this.yuvadaki[a]];
      // biri yukarıdan, öbürü önden geçer
      this.tweens.add({ targets: sa, x: yb.x, duration: sure, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: sa, y: ya.y - 48, duration: sure / 2, yoyo: true, ease: 'Sine.easeOut' });
      this.tweens.add({ targets: sb, x: ya.x, duration: sure, ease: 'Sine.easeInOut', onComplete: () => { sa.y = ya.y; adim(); } });
    };
    adim();
  }

  sec(i) {
    const once = this.oyun;
    this.oyun = sec(once, i);
    if (this.oyun !== once) this.ciz();
  }

  sonrakiTur() {
    const once = this.oyun;
    this.oyun = sonrakiTur(once);
    if (this.oyun !== once) this.ciz();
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
    this.add.text(x, y, 'İksirli şişeyi gözünle izle. Karışınca seç. 3 turda 2 doğru kazandırır.', { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
    y += 76;
    const satir = (ad) => {
      this.add.text(x, y, ad, { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' });
      const s = this.add.text(x + 160, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: '#cfc6dc' });
      y += 32;
      return s;
    };
    this.turYazisi = satir('Tur:');
    this.dogruYazisi = satir('Doğru:');
    y += 12;
    this.dugmeler = {};
    const dugme = (ad, kutu, yap) => {
      const cizim = this.add.graphics();
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, '', { fontFamily: YAZI, fontSize: '18px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', yap);
      this.dugmeler[ad] = { kutu, cizim, yazi };
    };
    dugme('ileri', { x, y, w: 240, h: 52 }, () => (this.oyun.hal === 'goster' ? this.karistir() : this.sonrakiTur()));
    y += 72;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '20px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 56;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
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
    // Şişeler: gösterirken ve sonuçta açık; karışırken ve seçerken başlıklı
    const acik = o.hal === 'goster' || o.hal === 'sonuc';
    for (let yuva = 0; yuva < 3; yuva++) {
      const sise = this.siseler[this.yuvadaki[yuva]];
      sise.setTexture(siseDokusu(this, acik ? (yuva === o.yer ? 'iksir' : 'bos') : 'ortulu'));
    }
    this.isaret.clear();
    if (o.hal === 'sonuc') {
      const k = this.yuvaKutusu(o.secim);
      this.isaret.lineStyle(4, o.secim === o.yer ? sayiRenk(RENK.vurgu) : 0xe04848).strokeRoundedRect(k.x, k.y, k.w, k.h, 6);
    }
    this.turYazisi.setText(`${o.tur + 1} / ${UC_SISE.tur}`);
    this.dogruYazisi.setText(String(o.dogru));
    const ileriEtiket = o.hal === 'goster' || o.hal === 'karistir' || o.hal === 'sec' ? 'Karıştır ›' : 'Sonraki tur ›';
    this.dugmeCiz('ileri', o.hal === 'goster' || (o.hal === 'sonuc' && !bitti), ileriEtiket);
    this.dugmeCiz('don', bitti);
    const ileti = {
      goster: 'İksir şu şişede. Hazır olunca karıştır',
      karistir: 'Gözünü ayırma…',
      sec: 'Hangisinde? Bir şişe seç',
      sonuc: o.secim === o.yer ? 'Buldun!' : 'Kaçtı! İksir şurada',
    }[o.hal];
    this.iletiYazisi.setText(bitti ? `${ileti} · ${SONUC_YAZISI[sonuc]}` : ileti);
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`Kazanırsan +${ODUL.kazandi} sikke · kaybetmenin bedeli yok`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
