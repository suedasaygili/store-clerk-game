import Phaser from 'phaser';
import { GENISLIK, YUKSEKLIK, RENK, YAZI, SAYI } from './ayarlar.js';
import { YerTutucuSahne } from './sahneler/YerTutucuSahne.js';
import { InceleSahnesi } from './aletler/incele/InceleSahnesi.js';
import { SabitleSahnesi } from './aletler/sabitle/SabitleSahnesi.js';
import { OnarSahnesi } from './aletler/onar/OnarSahnesi.js';
import { ParlatSahnesi } from './aletler/parlat/ParlatSahnesi.js';
import { yeniOyunDurumu } from './durum/oyunDurumu.js';
import { KRISTAL_KURE } from './veri/esyalar.js';

// Yazı tipleri yüklenmeden çizersek Phaser yedek yazı tipini kullanır; önce bekle.
async function yaziTipleriniBekle() {
  await Promise.all([
    document.fonts.load(`16px ${YAZI}`),
    document.fonts.load(`12px ${SAYI}`),
  ]);
}

// Gelen (tezgâh) ve Teslim henüz yapılmadı; şimdilik yer tutucu.
const sahneler = [
  new YerTutucuSahne({ key: 'Tezgah', adim: 1, ad: 'Tezgâh', gecilebilir: true, geri: null, ileri: { etiket: 'İncele ›', sahne: 'Incele' } }),
  new InceleSahnesi(),
  new SabitleSahnesi(),
  new OnarSahnesi(),
  new ParlatSahnesi(),
  new YerTutucuSahne({ key: 'Teslim', adim: 6, ad: 'Teslim', geri: { etiket: '‹ Parlat', sahne: 'Parlat' }, ileri: null }),
];

await yaziTipleriniBekle();

const oyun = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'oyun',
  width: GENISLIK,
  height: YUKSEKLIK,
  backgroundColor: RENK.zemin,
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: sahneler,
  callbacks: { preBoot: (o) => o.registry.set('durum', yeniOyunDurumu(KRISTAL_KURE)) },
});

// Testlerin oyunun içine bakabilmesi için.
window.__oyun = oyun;
