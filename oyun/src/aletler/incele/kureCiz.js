// Yer tutucu kristal küre çizimi (düz renkli şekiller, gradyan yok).
// Gerçek piksel resim gelince bu dosya resimle değişecek; kusur konumları esyalar.js'de.
import Phaser from 'phaser';
import { RENK } from '../../ayarlar.js';

export const CATLAK_RENGI = '#e8f4ff';
const sayi = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Keçe, ayak ve kürenin gövdesini çizer (dönmeyen parçalar). */
export function kureyiCiz(sahne, alan, kure) {
  const g = sahne.add.graphics();
  const ox = alan.x;
  const oy = alan.y;
  const cx = ox + kure.x;
  const cy = oy + kure.y;
  g.fillStyle(0x2e5238).fillRect(ox, oy, alan.w, alan.h); // yeşil keçe
  g.fillStyle(0x264530).fillRect(ox, oy + 480, alan.w, alan.h - 480); // keçenin gölgeli alt kenarı
  // Ahşap ayak
  g.fillStyle(0x6b4423).fillRect(ox + 320, oy + 410, 200, 64);
  g.fillStyle(0x8a5a2e).fillRect(ox + 332, oy + 410, 176, 16);
  g.fillStyle(0x4f3019).fillRect(ox + 300, oy + 470, 240, 20);
  // Küre: koyu kenar ve gövde
  g.fillStyle(0x3d6e86).fillCircle(cx, cy, kure.r + 8);
  g.fillStyle(0x7fb0c8).fillCircle(cx, cy, kure.r);
  return g;
}

/** Işık yansıması: ışık sabit olduğu için küreyle dönmez; en üstte çizilir. */
export function parlamayiCiz(sahne, alan, kure) {
  const g = sahne.add.graphics();
  const cx = alan.x + kure.x;
  const cy = alan.y + kure.y;
  g.fillStyle(0xa8d0e0).fillCircle(cx - 80, cy - 80, 34);
  g.fillStyle(0xd4ecf4).fillCircle(cx - 94, cy - 92, 12);
  return g;
}

/** Kürenin içindeki yıldız tozu: küreyle birlikte döner, dönüşü gözle görmeyi sağlar. */
export const YILDIZ_TOZU = Array.from({ length: 18 }, (_, i) => ({
  boylam: i * 47 % 360,
  enlem: ((i * 37) % 120) - 60,
}));

export function yildizTozunuCiz(g, alan, noktalar) {
  g.clear();
  for (const n of noktalar) {
    g.fillStyle(0xd4ecf4).fillRect(alan.x + n.x - 2, alan.y + n.y - 2, 4, 4);
  }
}

/** Tek bir kusurun izini verilen Graphics'e çizer. */
export function kusurCiz(g, alan, k) {
  const catlak = sayi(CATLAK_RENGI);
  const x = alan.x + k.x;
  const y = alan.y + k.y;
  if (k.renk === 'sizinti') {
    g.fillStyle(sayi(RENK.sizinti));
    g.fillCircle(x, y, 10).fillCircle(x + 14, y + 8, 6).fillCircle(x - 12, y + 12, 5).fillCircle(x + 4, y + 22, 4);
  } else {
    // Merkezden geçen kırık çizgiler; boyu kusurun büyüklüğüne göre.
    const boy = k.r * 0.8;
    g.lineStyle(4, catlak);
    g.lineBetween(x - boy, y - boy * 0.3, x, y);
    g.lineBetween(x, y, x + boy * 0.6, y + boy * 0.5);
    g.lineBetween(x, y, x + boy * 0.2, y - boy * 0.7);
    g.fillStyle(catlak).fillRect(x - 3, y - 3, 6, 6);
  }
}
