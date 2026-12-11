// Rün çarkı ekranı (mini oyun 9, 2026-12-09): solda 8 dilimli çark, tepede ok. "Çevir ›" ile döner, "Durdur" ile
// 540° daha dönüp yavaşça durur. Ödül dilimdeki sikke; "Tekrar" bir çevirme daha. Sağda panel.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { CARK, yeniOyun, cevirmeyeBasla, durdur, oyunBittiMi, oyunOdulu } from './runCarkiKurallari.js';
import { sikkeEkle } from '../ziyaretciKurallari.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const DILIM_RENK = [0x5a2a8a, 0x8a5a18, 0x3a2a6a, 0xb8801c, 0x5a2a8a, 0x8a5a18, 0x3a2a6a, 0x2a6a5a];
const YARICAP = 220;
export const YAVASLAMA_SURESI = 1600;

export class RunCarkiSahnesi extends Phaser.Scene {
  constructor() { super('RunCarki'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.sureCarpani = 1;
    this.aci = 0;
    this.yavasliyor = false;
    this.oyun = yeniOyun();
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    g.fillStyle(0x1a1424).fillRect(ALAN.x, ALAN.y, ALAN.w, ALAN.h);
    this.add.text(16, 32, 'RÜN ÇARKI · zamanla durdur', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);
    this.merkez = { x: ALAN.x + ALAN.w / 2, y: ALAN.y + 300 };
    // ayak
    g.fillStyle(0x3a2410).fillRect(this.merkez.x - 30, this.merkez.y, 60, 250);
    g.fillStyle(0x5a3a1a).fillRect(this.merkez.x - 120, ALAN.y + ALAN.h - 24, 240, 24);
    this.cark = this.add.container(this.merkez.x, this.merkez.y);
    this.etiketler = []; // sayılar dik kalır (pikselli yazı dönünce okunmuyor)
    const c = this.add.graphics();
    c.fillStyle(0x0e0b16).fillCircle(0, 0, YARICAP + 18);
    c.fillStyle(0xe8b030).fillCircle(0, 0, YARICAP + 10);
    CARK.dilimler.forEach((d, i) => {
      const bas = Phaser.Math.DegToRad(-90 + i * 45); const son = Phaser.Math.DegToRad(-90 + (i + 1) * 45);
      c.fillStyle(DILIM_RENK[i]).slice(0, 0, YARICAP, bas, son, false).fillPath();
      c.lineStyle(4, 0x0e0b16).beginPath().moveTo(0, 0).lineTo(Math.cos(bas) * YARICAP, Math.sin(bas) * YARICAP).strokePath();
      const orta = -90 + i * 45 + 22.5; const r = Phaser.Math.DegToRad(orta);
      const etiket = d === 'tekrar' ? '↻' : String(d);
      const t = this.add.text(Math.cos(r) * 150, Math.sin(r) * 150, etiket, { fontFamily: d === 'tekrar' ? YAZI : SAYI, fontSize: d === 'tekrar' ? '34px' : '24px', color: '#fff4b0' }).setOrigin(0.5);
      this.etiketler.push(t);
      this.cark.add(t);
    });
    for (let i = 0; i < 16; i++) { const r = Phaser.Math.DegToRad(i * 22.5); c.fillStyle(0xfff4b0).fillRect(Math.cos(r) * (YARICAP + 10) - 4, Math.sin(r) * (YARICAP + 10) - 4, 8, 8); }
    c.fillStyle(0x0e0b16).fillCircle(0, 0, 44);
    c.fillStyle(0x7a48b0).fillCircle(0, 0, 36);
    c.fillStyle(0xe8b030).fillRect(-4, -22, 8, 44).fillRect(-16, -14, 12, 6).fillRect(4, 4, 12, 6);
    this.cark.addAt(c, 0);
    // ok
    const ok = this.add.graphics();
    const oy = this.merkez.y - YARICAP - 30;
    ok.fillStyle(0x0e0b16).fillTriangle(this.merkez.x - 26, oy - 8, this.merkez.x + 26, oy - 8, this.merkez.x, oy + 44);
    ok.fillStyle(0xe04848).fillTriangle(this.merkez.x - 18, oy - 2, this.merkez.x + 18, oy - 2, this.merkez.x, oy + 32);
    this.paneliKur();
    this.ciz();
  }

  update(_z, delta) {
    if (this.oyun.hal === 'donuyor' && !this.yavasliyor) {
      this.aci += (CARK.hiz * delta) / 1000;
      this.carkAcisi(this.aci);
    }
  }

  /** Çarkı döndürür; sayılar dik kalır. */
  carkAcisi(a) { this.cark.setAngle(a); for (const t of this.etiketler) t.setAngle(-a); }

  /** Oyunu ve çarkın açısını değiştirir (testler için). */
  oyunuKur(o, aci = this.aci) { this.oyun = o; this.aci = aci; this.carkAcisi(aci); this.ciz(); }

  cevir() { if (this.yavasliyor) return; const o = this.oyun; this.oyun = cevirmeyeBasla(o); if (this.oyun !== o) this.ciz(); }

  durdur() {
    if (this.yavasliyor || this.oyun.hal !== 'donuyor') return;
    const sonra = durdur(this.oyun, this.aci);
    this.yavasliyor = true;
    this.ciz();
    const tasiyici = { a: this.aci };
    this.tweens.add({
      targets: tasiyici, a: sonra.son.aci, duration: YAVASLAMA_SURESI * this.sureCarpani, ease: 'Cubic.easeOut',
      onUpdate: () => this.carkAcisi(tasiyici.a),
      onComplete: () => { this.aci = sonra.son.aci; this.carkAcisi(this.aci); this.oyun = sonra; this.yavasliyor = false; this.ciz(); },
    });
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
    this.add.text(x, y, 'Çevir, sonra Durdur. Çark bir buçuk tur daha dönüp durur, okun gösterdiği sikke senin. ↻ bir çevirme daha verir.', { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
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
    dugme('cevir', 'Çevir ›', { x, y, w: 220, h: 52 }, () => this.cevir());
    dugme('durdur', 'Durdur', { x: x + 236, y, w: 220, h: 52 }, () => this.durdur());
    y += 72;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '19px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 40;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    dugme('don', 'Tezgâha dön ›', { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 }, () => this.don());
  }

  ciz() {
    const o = this.oyun;
    const bitti = oyunBittiMi(o);
    if (bitti && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = oyunOdulu(o);
      this.registry.set('durum', sikkeEkle(this.durum, this.odul));
    }
    this.cevirmeYazisi.setText(`Çevirme: ${o.cevirme} / ${CARK.enCok}`);
    const serbest = !this.yavasliyor;
    for (const [ad, dolu] of [['cevir', serbest && o.hal === 'hazir'], ['durdur', serbest && o.hal === 'donuyor'], ['don', bitti]]) {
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
    const deger = o.son ? CARK.dilimler[o.son.dilim] : null;
    let ileti;
    if (this.yavasliyor) ileti = 'Yavaşlıyor…';
    else if (o.hal === 'donuyor') ileti = 'Dönüyor… doğru anda Durdur';
    else if (bitti) ileti = deger === 'tekrar' ? '↻ geldi ama çevirme hakkın bitti' : `${deger} sikke!`;
    else if (deger === 'tekrar') ileti = '↻ Bir kez daha çevir!';
    else ileti = 'Çarkı çevir';
    this.iletiYazisi.setText(ileti);
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText('En büyük dilim 24 sikke · bedeli yok'); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
