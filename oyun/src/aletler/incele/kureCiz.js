// Yer tutucu kristal küre çizimi (düz renkli şekiller, gradyan yok).
// Gerçek piksel resim gelince bu dosya resimle değişecek; kusur konumları esyalar.js'de.
import Phaser from 'phaser';
import { RENK } from '../../ayarlar.js';
import { kusurKonumu } from '../../mekanik/dondurme.js';
import { catlakCizgileri } from './catlakSekli.js';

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

/** Tek bir kusurun izini verilen Graphics'e çizer. Küredeki kusur kürenin yüzeyine yapışık çizilir. */
export function kusurCiz(g, alan, k, aci, kure) {
  if (k.renk === 'sizinti') {
    // Mor damlalar: merkezleri küre üzerinde yansıtılır, kenara yaklaştıkça yatayda daralır.
    const derecePiksel = 180 / (Math.PI * kure.r);
    const derinlik = Math.max(0.2, Math.cos(((k.boylam + aci) * Math.PI) / 180) * Math.cos((k.enlem * Math.PI) / 180));
    g.fillStyle(sayi(RENK.sizinti));
    for (const d of [{ dx: 0, dy: 0, r: 10 }, { dx: 14, dy: 8, r: 6 }, { dx: -12, dy: 12, r: 5 }, { dx: 4, dy: 22, r: 4 }]) {
      const p = kusurKonumu({ boylam: k.boylam + d.dx * derecePiksel, enlem: k.enlem - d.dy * derecePiksel }, aci, kure);
      g.fillEllipse(alan.x + p.x, alan.y + p.y, 2 * d.r * derinlik, 2 * d.r);
    }
    return;
  }
  const catlak = sayi(CATLAK_RENGI);
  const cizgiler = catlakCizgileri(k, aci, kure);
  g.lineStyle(4, catlak);
  for (const [bas, son] of cizgiler) g.lineBetween(alan.x + bas.x, alan.y + bas.y, alan.x + son.x, alan.y + son.y);
  const [[merkez]] = cizgiler;
  g.fillStyle(catlak).fillRect(alan.x + merkez.x - 3, alan.y + merkez.y - 3, 6, 6);
}
