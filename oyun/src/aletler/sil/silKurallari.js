// Sil (sünger) kuralları: lanetli kolyedeki ters rün, süngerle ovularak parça parça silinir. Phaser kullanmaz.
// Sueda kartta "Sil, sonra çiz" seçti. Ceza yok, kalıcı iz yok: yalnız ovma süresi (yol uzunluğu) ister.
import { cizgiNoktalari } from '../run/runKurallari.js';

/** yaricap: süngerin değdiği uzaklık (px); aralik: lanet parçaları arası (px); ovma: bir parçayı silmek için gereken yol (px). */
export const SIL = { yaricap: 30, aralik: 16, ovma: 150 };

/** Lanet rününün parçaları (çalışma alanı koordinatı): çizgiler boyunca her SIL.aralik px'te bir nokta. */
export function lanetHucreleri(esya) {
  const l = esya?.lanet;
  if (!l) return [];
  const h = [];
  for (const cizgi of l.cizgiler) {
    const n = cizgiNoktalari(l, cizgi);
    h.push({ ...n[0] });
    for (let k = 1; k < n.length; k++) {
      const adim = Math.ceil(Math.hypot(n[k].x - n[k - 1].x, n[k].y - n[k - 1].y) / SIL.aralik);
      for (let i = 1; i <= adim; i++) h.push({ x: n[k - 1].x + ((n[k].x - n[k - 1].x) * i) / adim, y: n[k - 1].y + ((n[k].y - n[k - 1].y) * i) / adim });
    }
  }
  return h;
}

/** a–b yolunun, merkezi m, yarıçapı r olan dairenin içinde kalan uzunluğu. */
function daireIcindeki(a, b, m, r) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L2 = dx * dx + dy * dy;
  const fx = a.x - m.x;
  const fy = a.y - m.y;
  const B = 2 * (fx * dx + fy * dy);
  const C = fx * fx + fy * fy - r * r;
  const D = B * B - 4 * L2 * C;
  if (D <= 0) return 0;
  const t1 = Math.max(0, (-B - Math.sqrt(D)) / (2 * L2));
  const t2 = Math.min(1, (-B + Math.sqrt(D)) / (2 * L2));
  return t2 > t1 ? (t2 - t1) * Math.sqrt(L2) : 0;
}

/** Sünger a'dan b'ye ovdu (basılıyken): her parça, yolun süngerle ona değdiği uzunluk / SIL.ovma kadar aşınır (en çok 1).
 *  Uzun, hızlı bir çizgi de ancak parçanın çevresinden geçtiği kadar sayılır. Yeni dizi döner. */
export function silSur(asinma, hucreler, a, b, ayar = SIL) { // ayar: büyük sünger (veri/yukseltmeler.js)
  const yol = Math.hypot(b.x - a.x, b.y - a.y);
  const yeni = hucreler.map((_, i) => asinma[i] ?? 0);
  if (yol === 0) return yeni;
  hucreler.forEach((h, i) => {
    const u = daireIcindeki(a, b, h, ayar.yaricap);
    if (u > 0) yeni[i] = Math.min(1, yeni[i] + u / ayar.ovma);
  });
  return yeni;
}

export const silIlerleme = (asinma, hucreler) => (hucreler.length ? hucreler.reduce((t, _, i) => t + (asinma[i] ?? 0), 0) / hucreler.length : 1);
export const silBittiMi = (asinma, hucreler) => hucreler.every((_, i) => (asinma[i] ?? 0) >= 1);
