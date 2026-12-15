// Ses düğmesi (Oturum 34): bütün sahnelerin üstünde duran küçük sahne. Hoparlör simgesi; basınca ya da M tuşuyla
// ses ve müzik aç/kapa. Kalıcı iz (hasar) eklenince de sesini buradan çalar.
// ses ve müzik aç/kapa. Üst çubuğu dolu bir sahne `sesDugmesiYeri` ile düğmeyi taşır ({x, y}) ya da gizler ('gizli').
// Sikke artınca şıngırtıyı da buradan çalar (teslim, mini oyun, vitrin, pet: hepsi tek yerden).
import Phaser from 'phaser';
import { RENK } from '../ayarlar.js';
import { SES_DUGMESI } from '../kalip/duzen.js';
import { sesAcikMi, sesiAcKapa, sesCal, sesDegisinceHaberVer } from './sesMotoru.js';
import { sikkeArttiMi, yeniHasarSesleri } from './sesKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

export class SesSahnesi extends Phaser.Scene {
  constructor() { super({ key: 'Ses', active: true }); }

  create() {
    this.kutu = { ...SES_DUGMESI };
    this.g = this.add.graphics();
    this.alan = this.add.zone(this.kutu.x, this.kutu.y, this.kutu.w, this.kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => { if (this.gorunur) sesiAcKapa(); });
    this.gorunur = true;
    this.input.keyboard?.on('keydown-M', () => sesiAcKapa());
    const kapat = sesDegisinceHaberVer(() => this.ciz());
    this.events.once('destroy', kapat);
    this.ciz();

    let onceki = this.registry.get('durum');
    const degisti = (_p, anahtar, deger) => {
      if (anahtar !== 'durum') return;
      if (sikkeArttiMi(onceki, deger)) sesCal('sikke');
      for (const ad of yeniHasarSesleri(onceki, deger)) sesCal(ad); // kalıcı iz: çatlama, çizik, damla, tok
      onceki = deger;
    };
    this.registry.events.on('changedata', degisti);
    this.registry.events.on('setdata', degisti);
  }

  /** Alttaki oyun sahnesi değişince düğmenin yerini ona göre ayarlar. */
  update() {
    const alttaki = this.scene.manager.getScenes(true)[0];
    const yer = alttaki && alttaki !== this ? alttaki.sesDugmesiYeri : undefined;
    const gorunur = yer !== 'gizli';
    const x = yer?.x ?? SES_DUGMESI.x;
    const y = yer?.y ?? SES_DUGMESI.y;
    if (gorunur === this.gorunur && x === this.kutu.x && y === this.kutu.y) return;
    this.gorunur = gorunur;
    this.kutu = { ...this.kutu, x, y };
    this.alan.setPosition(x, y);
    if (gorunur) this.alan.setInteractive(); else this.alan.disableInteractive();
    this.ciz();
  }

  /** Hoparlör: piksel kutular (4 px). Açıkken iki dalga, kapalıyken çarpı. */
  ciz() {
    const k = this.kutu;
    const acik = sesAcikMi();
    const g = this.g.clear();
    this.dugme = { kutu: k, acik, gorunur: this.gorunur };
    if (!this.gorunur) return;
    g.fillStyle(sayiRenk(RENK.panel)).fillRoundedRect(k.x, k.y, k.w, k.h, 4);
    g.lineStyle(2, sayiRenk(acik ? RENK.vurgu : RENK.cizgi)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
    const r = sayiRenk(acik ? RENK.vurgu : RENK.bekleyenYazi);
    const x = k.x + 6; // simge 34 px: 44 px kutuda ortada (çarpı kenara değmesin)
    const y = k.y + k.h / 2;
    g.fillStyle(r);
    g.fillRect(x, y - 4, 6, 8); // hoparlörün gövdesi
    g.fillRect(x + 6, y - 8, 4, 16); // huni
    g.fillRect(x + 10, y - 12, 4, 24);
    if (acik) {
      g.fillRect(x + 18, y - 4, 4, 8); // küçük dalga
      g.fillRect(x + 24, y - 10, 4, 4).fillRect(x + 28, y - 6, 4, 12).fillRect(x + 24, y + 6, 4, 4); // büyük dalga
    } else {
      for (let i = 0; i < 4; i++) { // çarpı
        g.fillRect(x + 18 + i * 4, y - 8 + i * 4, 4, 4);
        g.fillRect(x + 18 + i * 4, y + 4 - i * 4, 4, 4);
      }
    }
  }
}
