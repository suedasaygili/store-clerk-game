// Açılış ekranı (Sueda 2026-12-17, taslağı beğendi): önce imza ("Mostly Unbroken" çatlar, amberle dikilir), sonra ana menü.
// Sağda dükkân penceresinden uzatılan çatlak küre; fare üstüne gelince çatlak parlar. Tasarım:
// docs/superpowers/specs/2026-12-17-acilis-ekrani-design.md
import Phaser from 'phaser';
import { GENISLIK, YUKSEKLIK, RENK, YAZI, SAYI } from '../ayarlar.js';
import { SURUM } from '../surum.js';
import { baslangicDurumu } from '../tezgah/dukkan.js';
import { sesAcikMi, sesiAcKapa, sesDegisinceHaberVer } from '../ses/sesMotoru.js';
import { etkinDil, diliDegistir } from '../dil/etkinDil.js';
import { IMZA, imzaEvresi, MENU, menudeGez, kureUstundeMi, surumYazisi } from './acilisKurallari.js';
import { PIKSEL, LOGO_PIKSEL, logoDokusu, arkaPlanDokusu, parmakDokusu, kureDokusu, KURE_EKRAN } from './acilisCiz.js';

const renk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const MENU_X = 108;
const MENU_Y = 262;
const MENU_ARA = 52;
const SATIR = { x: 76, w: 360, h: 48 };
const DIL_Y = MENU_Y + MENU.length * MENU_ARA + 6;
const PANEL_KUTU = { x: 360, y: 150, w: 600, h: 340 };

// Playtest sayfasında giriş kartı açıkken imza bekler (kart kapanınca başlar)
const kartAcikMi = () => { const g = globalThis.document?.getElementById('giris'); return !!g && !g.hidden; };

export class AcilisSahnesi extends Phaser.Scene {
  constructor() { super('Acilis'); }

  create(veri = {}) {
    this.sesDugmesiYeri = 'gizli'; // ses Ayarlar'da
    this.sure = 0;
    this.secili = 0;
    this.panel = null;
    this.ileti = '';
    this.kureParliyor = false;
    this.input.keyboard?.on('keydown', (o) => this.tus(o));
    this.input.on('pointermove', (p) => this.fareOynadi(p));
    const kapat = sesDegisinceHaberVer(() => { if (this.panel === 'ayarlar') this.paneliAc('ayarlar'); });
    this.events.once('shutdown', kapat);
    if (veri.asama === 'menu') this.menuyuKur();
    else this.imzayiKur();
  }

  imzayiKur() {
    this.asama = 'imza';
    this.children.removeAll(true);
    this.add.rectangle(0, 0, GENISLIK, YUKSEKLIK, renk(RENK.zemin)).setOrigin(0)
      .setInteractive().on('pointerup', () => this.menuyuKur());
    this.imzaDokulari = {};
    for (const evre of ['butun', 'catlak', 'dikili']) this.imzaDokulari[evre] = logoDokusu(this, `acilis-imza-${evre}`, { boy: 88, evre });
    const l = this.imzaDokulari.butun;
    const x = Math.round((GENISLIK - l.w) / 2 / PIKSEL) * PIKSEL;
    const y = Math.round((YUKSEKLIK - l.h) / 2 / PIKSEL) * PIKSEL - 16;
    this.logo = this.add.image(x, y, l.anahtar).setOrigin(0).setScale(LOGO_PIKSEL).setAlpha(0);
    this.altYazi = this.add.text(GENISLIK / 2, y + l.h + 24, 'büyülü bir tamir dükkânı', { fontFamily: YAZI, fontSize: '18px', color: RENK.bulunmamis })
      .setOrigin(0.5).setAlpha(0);
    this.evre = 'belir';
  }

  update(_t, dt) {
    if (this.asama !== 'imza' || kartAcikMi()) return;
    this.sure += dt;
    const evre = imzaEvresi(this.sure);
    if (evre === 'bitti') { this.menuyuKur(); return; }
    this.evre = evre;
    const doku = evre === 'catlak' ? 'catlak' : evre === 'dikili' || evre === 'kaybol' ? 'dikili' : 'butun';
    if (this.logo.texture.key !== this.imzaDokulari[doku].anahtar) {
      this.logo.setTexture(this.imzaDokulari[doku].anahtar);
      if (doku === 'catlak') this.cameras.main.shake(120, 0.004);
    }
    const alfa = evre === 'belir' ? this.sure / IMZA.butun
      : evre === 'kaybol' ? 1 - (this.sure - IMZA.kaybol) / (IMZA.bitis - IMZA.kaybol) : 1;
    this.logo.setAlpha(alfa);
    this.altYazi.setAlpha(evre === 'dikili' ? Math.min(1, (this.sure - IMZA.dik) / 400) : evre === 'kaybol' ? alfa : 0);
  }

  menuyuKur() {
    this.asama = 'menu';
    this.evre = 'bitti';
    this.panel = null;
    this.children.removeAll(true);
    this.add.image(0, 0, arkaPlanDokusu(this, 'acilis-arka')).setOrigin(0).setScale(PIKSEL);
    this.kureDokulari = { normal: kureDokusu(this, 'acilis-kure', false), parlak: kureDokusu(this, 'acilis-kure-parlak', true) };
    const k = this.kureDokulari.normal;
    this.kure = this.add.image(k.x, k.y, this.kureParliyor ? this.kureDokulari.parlak.anahtar : k.anahtar).setOrigin(0).setScale(PIKSEL);
    this.add.image(0, 0, parmakDokusu(this, 'acilis-parmak')).setOrigin(0).setScale(PIKSEL);
    const logo = logoDokusu(this, 'acilis-logo', { boy: 56, satir: 2, evre: 'dikili' });
    this.add.image(76, 50, logo.anahtar).setOrigin(0).setScale(LOGO_PIKSEL);

    this.kutular = { menu: [] };
    this.satirlar = MENU.map((m, i) => {
      const y = MENU_Y + i * MENU_ARA;
      const kutu = { x: SATIR.x, y: y - SATIR.h / 2, w: SATIR.w, h: SATIR.h };
      this.kutular.menu.push(kutu);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
        .on('pointerover', () => { if (!this.panel) this.sec(i, false); })
        .on('pointerup', () => { if (!this.panel) this.sec(i, true); });
      return this.add.text(MENU_X, y, m.ad, { fontFamily: YAZI, fontSize: '30px', color: RENK.yazi }).setOrigin(0, 0.5);
    });
    this.ok = this.add.text(84, 0, '›', { fontFamily: YAZI, fontSize: '30px', fontStyle: 'bold', color: RENK.vurgu }).setOrigin(0, 0.5);

    // TR | EN
    let x = MENU_X;
    for (const [i, d] of ['tr', 'en'].entries()) {
      if (i) { x += 12; const ayrac = this.add.text(x, DIL_Y, '|', { fontFamily: YAZI, fontSize: '22px', color: RENK.bekleyenYazi }).setOrigin(0, 0.5); x += ayrac.width + 12; }
      const secili = etkinDil() === d;
      const t = this.add.text(x, DIL_Y, d.toUpperCase(), { fontFamily: YAZI, fontSize: '22px', fontStyle: secili ? 'bold' : 'normal', color: secili ? RENK.vurgu : RENK.bekleyenYazi }).setOrigin(0, 0.5);
      const kutu = { x: x - 8, y: DIL_Y - 20, w: t.width + 16, h: 40 };
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
        .on('pointerup', () => { if (!this.panel) diliDegistir(this.game, d); });
      this.kutular[d] = kutu;
      x += t.width;
    }
    this.iletiYazisi = this.add.text(MENU_X, DIL_Y + 52, '', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu, wordWrap: { width: 380 } }).setOrigin(0, 0.5);
    const etiket = this.add.text(MENU_X, 580, 'Sürüm', { fontFamily: YAZI, fontSize: '14px', color: RENK.bulunmamis }).setOrigin(0, 0.5);
    this.add.text(MENU_X + etiket.width + 8, 581, surumYazisi(SURUM), { fontFamily: SAYI, fontSize: '12px', color: RENK.bulunmamis }).setOrigin(0, 0.5);
    this.kutular.kure = KURE_EKRAN;
    this.sec(this.secili, false);
    this.iletiyiYaz(this.ileti);
  }

  /** Dil değişince (diliDegistir) menü yeniden çizilir; imza baştan oynamaz. */
  yenidenCiz() {
    const panel = this.panel;
    if (this.asama === 'imza') { this.imzayiKur(); return; }
    this.menuyuKur();
    if (panel) this.paneliAc(panel);
  }

  sec(i, calistir) {
    this.secili = i;
    this.satirlar.forEach((t, j) => {
      const m = MENU[j];
      t.setColor(j === i ? RENK.vurgu : m.kilitli ? RENK.bekleyenYazi : RENK.yazi).setFontStyle(j === i ? 'bold' : 'normal');
    });
    this.ok.setY(MENU_Y + i * MENU_ARA);
    if (!calistir) return;
    const m = MENU[i];
    if (m.kilitli) { this.iletiyiYaz(m.ileti); return; }
    if (m.id === 'yeni') { this.registry.set('durum', baslangicDurumu()); this.scene.start('Tezgah'); return; }
    this.paneliAc(m.id);
  }

  iletiyiYaz(metin) {
    this.ileti = metin;
    this.iletiYazisi?.setText(metin);
  }

  fareOynadi(p) {
    if (this.asama !== 'menu') return;
    const ustunde = !this.panel && kureUstundeMi({ x: p.worldX, y: p.worldY }, KURE_EKRAN);
    if (ustunde === this.kureParliyor) return;
    this.kureParliyor = ustunde;
    this.kure.setTexture(ustunde ? this.kureDokulari.parlak.anahtar : this.kureDokulari.normal.anahtar);
  }

  /** Ayarlar ya da Emeği geçenler: menünün üstünde küçük panel. */
  paneliAc(tur) {
    this.paneliKapat();
    this.panel = tur;
    const k = PANEL_KUTU;
    const nesneler = [];
    const ekle = (n) => { nesneler.push(n); return n; };
    ekle(this.add.rectangle(0, 0, GENISLIK, YUKSEKLIK, 0x000000, 0.55).setOrigin(0).setInteractive());
    ekle(this.add.graphics().fillStyle(renk(RENK.panel)).fillRoundedRect(k.x, k.y, k.w, k.h, 8)
      .lineStyle(3, renk(RENK.vurgu)).strokeRoundedRect(k.x, k.y, k.w, k.h, 8));
    ekle(this.add.text(k.x + 32, k.y + 40, tur === 'ayarlar' ? 'Ayarlar' : 'Emeği geçenler', { fontFamily: YAZI, fontSize: '30px', fontStyle: 'bold', color: RENK.vurgu }).setOrigin(0, 0.5));
    this.kutular.panel = {};
    if (tur === 'ayarlar') {
      ekle(this.add.text(k.x + 32, k.y + 120, 'Ses ve müzik', { fontFamily: YAZI, fontSize: '24px', color: RENK.yazi }).setOrigin(0, 0.5));
      const acik = sesAcikMi();
      const d = { x: k.x + k.w - 32 - 140, y: k.y + 96, w: 140, h: 48 };
      ekle(this.add.graphics().fillStyle(renk(acik ? RENK.bittiZemin : RENK.cizgi)).fillRoundedRect(d.x, d.y, d.w, d.h, 6));
      ekle(this.add.text(d.x + d.w / 2, d.y + d.h / 2, acik ? 'Açık' : 'Kapalı', { fontFamily: YAZI, fontSize: '22px', fontStyle: 'bold', color: acik ? RENK.bittiYazi : RENK.bekleyenYazi }).setOrigin(0.5));
      ekle(this.add.zone(d.x, d.y, d.w, d.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => sesiAcKapa()));
      ekle(this.add.text(k.x + 32, k.y + 172, 'Oyunda M tuşu ya da üstteki hoparlör de açıp kapatır.', { fontFamily: YAZI, fontSize: '18px', color: RENK.bekleyenYazi, wordWrap: { width: k.w - 64 } }).setOrigin(0, 0.5));
      this.kutular.panel.ses = d;
    } else {
      const satirlar = ['Fikir, tasarım ve oyun: Sueda', 'Kod ve piksel çizimde yardım: Claude', 'Yazı tipleri: Pixelify Sans, Press Start 2P', 'Oyun motoru: Phaser'];
      satirlar.forEach((s, i) => ekle(this.add.text(k.x + 32, k.y + 100 + i * 40, s, { fontFamily: YAZI, fontSize: '22px', color: RENK.yazi }).setOrigin(0, 0.5)));
    }
    const kapat = { x: k.x + k.w - 32 - 140, y: k.y + k.h - 32 - 48, w: 140, h: 48 };
    ekle(this.add.graphics().fillStyle(renk(RENK.vurgu)).fillRoundedRect(kapat.x, kapat.y, kapat.w, kapat.h, 6));
    ekle(this.add.text(kapat.x + kapat.w / 2, kapat.y + kapat.h / 2, 'Kapat', { fontFamily: YAZI, fontSize: '22px', fontStyle: 'bold', color: RENK.zemin }).setOrigin(0.5));
    ekle(this.add.zone(kapat.x, kapat.y, kapat.w, kapat.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.paneliKapat()));
    this.kutular.panel.kapat = kapat;
    this.panelNesneleri = nesneler;
    if (this.kureParliyor) { this.kureParliyor = false; this.kure.setTexture(this.kureDokulari.normal.anahtar); }
  }

  paneliKapat() {
    for (const n of this.panelNesneleri ?? []) n.destroy();
    this.panelNesneleri = [];
    this.panel = null;
    if (this.kutular) delete this.kutular.panel;
  }

  tus(o) {
    if (this.asama === 'imza') { this.menuyuKur(); return; }
    if (this.panel) { if (['Escape', 'Enter', ' '].includes(o.key)) this.paneliKapat(); return; }
    if (['ArrowDown', 's', 'S'].includes(o.key)) this.sec(menudeGez(this.secili, 'asagi'), false);
    else if (['ArrowUp', 'w', 'W'].includes(o.key)) this.sec(menudeGez(this.secili, 'yukari'), false);
    else if (o.key === 'Enter' || o.key === ' ') this.sec(this.secili, true);
  }

  /** Testler için: ekranın şu anki hâli. */
  get bilgi() {
    return { asama: this.asama, evre: this.evre, secili: this.secili, panel: this.panel, ileti: this.ileti, kureParliyor: this.kureParliyor, kutular: this.kutular };
  }
}
