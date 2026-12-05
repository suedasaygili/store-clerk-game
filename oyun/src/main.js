import Phaser from 'phaser';
import { GENISLIK, YUKSEKLIK, RENK, YAZI, SAYI } from './ayarlar.js';
import { YerTutucuSahne } from './sahneler/YerTutucuSahne.js';
import { yeniOyunDurumu } from './durum/oyunDurumu.js';
import { KRISTAL_KURE } from './veri/esyalar.js';

// Yazı tipleri yüklenmeden çizersek Phaser yedek yazı tipini kullanır; önce bekle.
async function yaziTipleriniBekle() {
  await Promise.all([
    document.fonts.load(`16px ${YAZI}`),
    document.fonts.load(`12px ${SAYI}`),
  ]);
}

// Gelen (tezgâh) ve Sabitle henüz yapılmadı. İncele de Görev 4'te gerçek sahnesiyle değişecek.
const sahneler = [
  new YerTutucuSahne({ key: 'Tezgah', adim: 1, ad: 'Tezgâh', gecilebilir: true, geri: null, ileri: { etiket: 'İncele ›', sahne: 'Incele' } }),
  new YerTutucuSahne({ key: 'Incele', adim: 2, ad: 'İncele', geri: { etiket: '‹ Tezgâha dön', sahne: 'Tezgah' }, ileri: { etiket: 'Sabitle ›', sahne: 'Sabitle' } }),
  new YerTutucuSahne({ key: 'Sabitle', adim: 3, ad: 'Sabitle', geri: { etiket: '‹ İncele', sahne: 'Incele' }, ileri: null }),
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
