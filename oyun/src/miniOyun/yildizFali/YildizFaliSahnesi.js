// Yıldız falı ekranı (mini oyun 12, 2026-12-09): solda gece göğü, 10 yıldız. Yıldıza tıkla, sonra başkasına: çizgi.
// Sağda panel: falın takımyıldızının küçük çizimi, Geri al, Tamam ›, sonuç, ödül, Tezgâha dön.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { yeniOyun, takimyildiz, gokYildizlari, yildizSec, geriAl, tamam, sayim, oyunSonucu } from './yildizFaliKurallari.js';
import { ODUL, oduluVer } from '../ziyaretciKurallari.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const SONUC_YAZISI = { kazandi: 'Kazandın! Yıldızlar sana gülümsüyor', berabere: 'Berabere: fal yarım okundu', kaybetti: 'Bulutlar falı örttü' };
const YILDIZ = ['...y...', '...y...', '..yYy..', 'yyYWYyy', '..yYy..', '...y...', '...y...'];

function yildizDokusu(sahne) {
  const anahtar = 'fal-yildiz';
  if (sahne.textures.exists(anahtar)) return anahtar;
  const R = { y: '#e8c860', Y: '#fff0a0', W: '#ffffff' };
  const t = sahne.textures.createCanvas(anahtar, 7, 7);
  YILDIZ.forEach((s, y) => [...s].forEach((h, x) => { if (R[h]) { t.context.fillStyle = R[h]; t.context.fillRect(x, y, 1, 1); } }));
  t.refresh();
  return anahtar;
}

export class YildizFaliSahnesi extends Phaser.Scene {
  constructor() { super('YildizFali'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    for (let i = 0; i < 14; i++) g.fillStyle(Phaser.Display.Color.GetColor(14 + i, 16 + i, 40 + i * 2)).fillRect(ALAN.x, ALAN.y + i * 40, ALAN.w, 40);
    for (let i = 0; i < 90; i++) { const x = (i * 97) % ALAN.w; const y = (i * 53 + (i % 7) * 31) % ALAN.h; g.fillStyle(0x8a8ab0, 0.6).fillRect(ALAN.x + x, ALAN.y + y, 2, 2); }
    this.add.text(16, 32, 'YILDIZ FALI · takımyıldızı çiz', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);
    this.cizgiler = this.add.graphics();
    this.parlama = this.add.graphics();
    this.yildizlar = [];
    this.paneliKur();
    this.oyunuKur(yeniOyun());
  }

  /** i. yıldızın ekrandaki merkezi. */
  yildizEkranda(i) { const y = gokYildizlari(this.oyun.tak)[i]; return { x: ALAN.x + y.x, y: ALAN.y + y.y }; }

  /** Oyunu değiştirir (testler ve açılış): yıldızlar ve örnek çizim yeniden kurulur. */
  oyunuKur(o) {
    this.oyun = o;
    for (const r of this.yildizlar) r.destroy();
    this.yildizlar = gokYildizlari(o.tak).map((_, i) => {
      const p = this.yildizEkranda(i);
      return this.add.image(p.x, p.y, yildizDokusu(this)).setScale(5).setInteractive({ useHandCursor: true, hitArea: new Phaser.Geom.Circle(3.5, 3.5, 5), hitAreaCallback: Phaser.Geom.Circle.Contains })
        .on('pointerup', () => this.sec(i));
    });
    this.ornekCiz();
    this.ciz();
  }

  sec(i) { const o = this.oyun; this.oyun = yildizSec(o, i); if (this.oyun !== o) this.ciz(); }

  geriAl() { const o = this.oyun; this.oyun = geriAl(o); if (this.oyun !== o) this.ciz(); }

  tamam() { const o = this.oyun; this.oyun = tamam(o); if (this.oyun !== o) this.ciz(); }

  don() {
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  ornekCiz() {
    const t = takimyildiz(this.oyun.tak);
    const g = this.ornek;
    g.clear();
    const k = this.ornekKutusu;
    g.fillStyle(0x10102a).fillRoundedRect(k.x, k.y, k.w, k.h, 6).lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(k.x, k.y, k.w, k.h, 6);
    const xs = t.yildizlar.map((y) => y.x); const ys = t.yildizlar.map((y) => y.y);
    const minX = Math.min(...xs); const minY = Math.min(...ys);
    const olcek = Math.min((k.w - 40) / (Math.max(...xs) - minX), (k.h - 40) / (Math.max(...ys) - minY));
    const n = (y) => ({ x: k.x + 20 + (y.x - minX) * olcek, y: k.y + 20 + (y.y - minY) * olcek });
    g.lineStyle(3, 0xe8c860);
    for (const [a, b] of t.cizgiler) { const p = n(t.yildizlar[a]); const q = n(t.yildizlar[b]); g.lineBetween(p.x, p.y, q.x, q.y); }
    for (const y of t.yildizlar) { const p = n(y); g.fillStyle(0xfff0a0).fillRect(p.x - 4, p.y - 4, 8, 8); }
    this.ornekAdi.setText(`Fal: ${t.ad}`);
  }

  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 16;
    this.add.text(x, y, 'Ziyaretçinin falında bu takımyıldız var. Gökte bul ve çiz:', { fontFamily: YAZI, fontSize: '16px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 30;
    this.ornekKutusu = { x, y, w: 240, h: 170 };
    this.ornek = this.add.graphics();
    this.ornekAdi = this.add.text(x + 256, y + 8, '', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
    this.cizgiYazisi = this.add.text(x + 256, y + 44, '', { fontFamily: YAZI, fontSize: '16px', color: '#cfc6dc', wordWrap: { width: 200 }, lineSpacing: 4 });
    y += 186;
    this.dugmeler = {};
    const dugme = (ad, etiket, kutu, yap) => {
      const cizim = this.add.graphics();
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, etiket, { fontFamily: YAZI, fontSize: '18px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', yap);
      this.dugmeler[ad] = { kutu, cizim, yazi };
    };
    dugme('geri', 'Geri al', { x, y, w: 220, h: 52 }, () => this.geriAl());
    dugme('tamam', 'Tamam ›', { x: x + 236, y, w: 220, h: 52 }, () => this.tamam());
    y += 66;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 52;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    dugme('don', 'Tezgâha dön ›', { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 }, () => this.don());
  }

  ciz() {
    const o = this.oyun;
    const bitti = o.hal === 'bitti';
    const sonuc = oyunSonucu(o);
    if (bitti && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = ODUL[sonuc];
      this.registry.set('durum', oduluVer(this.durum, sonuc));
    }
    const hedef = takimyildiz(o.tak).cizgiler;
    const dogruMu = ([a, b]) => hedef.some((h) => h[0] === a && h[1] === b);
    this.cizgiler.clear();
    if (bitti) { // eksikler soluk
      for (const [a, b] of hedef) if (!o.cizilen.some((c) => c[0] === a && c[1] === b)) { const p = this.yildizEkranda(a); const q = this.yildizEkranda(b); this.cizgiler.lineStyle(3, 0x8a8ab0, 0.5).lineBetween(p.x, p.y, q.x, q.y); }
    }
    for (const c of o.cizilen) {
      const p = this.yildizEkranda(c[0]); const q = this.yildizEkranda(c[1]);
      const renk = bitti ? (dogruMu(c) ? 0x7ae07a : 0xe06060) : 0xe8c860;
      this.cizgiler.lineStyle(5, 0x10102a).lineBetween(p.x, p.y, q.x, q.y);
      this.cizgiler.lineStyle(3, renk).lineBetween(p.x, p.y, q.x, q.y);
    }
    this.parlama.clear();
    if (o.secili !== null) { const p = this.yildizEkranda(o.secili); this.parlama.lineStyle(3, 0xfff0a0).strokeCircle(p.x, p.y, 26); }
    const { dogru, yanlis, toplam } = sayim(o);
    this.cizgiYazisi.setText(bitti ? `Doğru: ${dogru} / ${toplam}\nYanlış: ${yanlis}` : `Çizgi: ${o.cizilen.length}\nFalda: ${toplam}`);
    for (const [ad, dolu] of [['geri', !bitti && o.cizilen.length > 0], ['tamam', !bitti && o.cizilen.length > 0], ['don', bitti]]) {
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
    let ileti = o.secili === null ? 'Bir yıldıza tıkla' : 'Sıradaki yıldıza tıkla (aynısı bırakır)';
    if (bitti) ileti = SONUC_YAZISI[sonuc];
    this.iletiYazisi.setText(ileti);
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`Tam fal +${ODUL.kazandi} · yarısı +${ODUL.berabere}`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
