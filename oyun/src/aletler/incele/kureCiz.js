// Yer tutucu kristal küre çizimi (düz renkli şekiller, gradyan yok).
// Gerçek piksel resim gelince bu dosya resimle değişecek; kusur konumları esyalar.js'de.
import Phaser from 'phaser';
import { RENK } from '../../ayarlar.js';

export const CATLAK_RENGI = '#e8f4ff';
const sayi = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Keçe, ayak ve küreyi çizer. */
export function kureyiCiz(sahne, alan) {
  const g = sahne.add.graphics();
  const ox = alan.x;
  const oy = alan.y;
  g.fillStyle(0x2e5238).fillRect(ox, oy, alan.w, alan.h); // yeşil keçe
  g.fillStyle(0x264530).fillRect(ox, oy + 480, alan.w, alan.h - 480); // keçenin gölgeli alt kenarı
  // Ahşap ayak
  g.fillStyle(0x6b4423).fillRect(ox + 320, oy + 410, 200, 64);
  g.fillStyle(0x8a5a2e).fillRect(ox + 332, oy + 410, 176, 16);
  g.fillStyle(0x4f3019).fillRect(ox + 300, oy + 470, 240, 20);
  // Küre: koyu kenar, gövde, iki parlak leke
  g.fillStyle(0x3d6e86).fillCircle(ox + 420, oy + 250, 172);
  g.fillStyle(0x7fb0c8).fillCircle(ox + 420, oy + 250, 164);
  g.fillStyle(0xa8d0e0).fillCircle(ox + 340, oy + 170, 34);
  g.fillStyle(0xd4ecf4).fillCircle(ox + 326, oy + 158, 12);
  return g;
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

/** Verilen kusurların hepsini yeni bir Graphics katmanına çizer. */
export function kusurlariCiz(sahne, alan, kusurlar) {
  const g = sahne.add.graphics();
  for (const k of kusurlar) kusurCiz(g, alan, k);
  return g;
}
