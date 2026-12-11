// Sandık ekranı (2026-12-11): Tezgâh'ta açık sandığa tıklayınca açılır. Solda açık sandık ve 3 eşya yuvası,
// sağda malzemeler. 1. adımda yuvalar ve malzemeler boş; saklama (2. adım) ve malzeme (3. adım) sonra gelir.
// Sağ üstte ⌂ Tezgâh: tezgâh görünümüne döner, tepsideki iş olduğu gibi kalır.
import Phaser from 'phaser';
import { ALAN, PANEL, RENK, YAZI } from '../ayarlar.js';
import { dugmeKutulari, PANEL_IC } from '../kalip/duzen.js';
import { bakisaGec } from '../tezgah/dukkan.js';
import { acikSandikBoya } from './sandikCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
export const SANDIK_YUVA_SAYISI = 3;
const OLCEK = 4;
const SANDIK = { w: 150, h: 96 }; // sanat pikseli; ekranda ×4 = 600 × 384
const SANDIK_X = ALAN.x + (ALAN.w - SANDIK.w * OLCEK) / 2;
const SANDIK_Y = ALAN.y + 70;

/** Yuvaların ekran kutuları: açık sandığın iç boşluğunda yan yana. */
export function yuvaKutulari() {
  const w = 150; const h = 110; const ara = 24;
  const x0 = SANDIK_X + (SANDIK.w * OLCEK - (SANDIK_YUVA_SAYISI * w + (SANDIK_YUVA_SAYISI - 1) * ara)) / 2;
  const y = SANDIK_Y + Math.floor(SANDIK.h * 0.35) * OLCEK + 18;
  return Array.from({ length: SANDIK_YUVA_SAYISI }, (_, i) => ({ x: x0 + i * (w + ara), y, w, h }));
}

export class SandikSahnesi extends Phaser.Scene {
  constructor() { super('Sandik'); }

  create() {
    this.durum = this.registry.get('durum');
    this.cameras.main.setBackgroundColor(RENK.zemin);
    this.add.text(20, 22, 'SANDIK', { fontFamily: YAZI, fontSize: '22px', color: RENK.vurgu }).setLetterSpacing(2);

    const anahtar = 'sandik-acik';
    if (this.textures.exists(anahtar)) this.textures.remove(anahtar);
    const t = this.textures.createCanvas(anahtar, SANDIK.w, SANDIK.h);
    acikSandikBoya(t.context, 0, 0, SANDIK.w, SANDIK.h);
    t.refresh();
    this.add.image(SANDIK_X, SANDIK_Y, anahtar).setOrigin(0).setScale(OLCEK);

    this.yuvalar = yuvaKutulari();
    this.yuvaYazilari = this.yuvalar.map((k) => {
      this.add.graphics().lineStyle(2, sayiRenk('#6a4a32')).strokeRoundedRect(k.x, k.y, k.w, k.h, 6);
      return this.add.text(k.x + k.w / 2, k.y + k.h / 2, 'Boş', { fontFamily: YAZI, fontSize: '17px', color: '#8a7060' }).setOrigin(0.5);
    });
    this.add.text(ALAN.x + ALAN.w / 2, SANDIK_Y + SANDIK.h * OLCEK + 18, 'Yarım kalan işleri burada saklayabilirsin.', {
      fontFamily: YAZI, fontSize: '17px', color: RENK.bekleyenYazi,
    }).setOrigin(0.5, 0);

    // Sağ panel: malzemeler
    this.add.graphics().fillStyle(sayiRenk(RENK.panel)).fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
    this.add.text(PANEL_IC.x, PANEL_IC.y, 'MALZEMELER', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.malzemeYazisi = this.add.text(PANEL_IC.x, PANEL_IC.y + 34, 'Henüz malzeme yok. Tamirden sonra ara sıra bir şey artar, buraya gelir.', {
      fontFamily: YAZI, fontSize: '17px', color: RENK.bittiYazi, wordWrap: { width: PANEL_IC.w },
    });

    // ⌂ Tezgâh (istasyonlardaki düğmeyle aynı yer)
    const k = dugmeKutulari().tezgah;
    this.dugmeKutulari = { tezgah: k };
    this.add.graphics().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(k.x, k.y, k.w, k.h, 4)
      .lineStyle(3, sayiRenk(RENK.vurgu)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
    this.add.text(k.x + k.w / 2, k.y + k.h / 2, '⌂ Tezgâh', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.tezgahaDon());
  }

  tezgahaDon() {
    this.registry.set('durum', bakisaGec(this.registry.get('durum'), 'tezgah'));
    this.input.setDefaultCursor('default');
    this.scene.start('Tezgah');
  }
}
