import Phaser from 'phaser';
import { GENISLIK, YUKSEKLIK, RENK, YAZI, SAYI } from './ayarlar.js';

// Yazı tipleri yüklenmeden çizersek Phaser yedek yazı tipini kullanır; önce bekle.
async function yaziTipleriniBekle() {
  await Promise.all([
    document.fonts.load(`16px ${YAZI}`),
    document.fonts.load(`12px ${SAYI}`),
  ]);
}

class BosSahne extends Phaser.Scene {
  constructor() { super('Bos'); }
}

await yaziTipleriniBekle();

const oyun = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'oyun',
  width: GENISLIK,
  height: YUKSEKLIK,
  backgroundColor: RENK.zemin,
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BosSahne],
});

// Testlerin oyunun içine bakabilmesi için.
window.__oyun = oyun;
