// Onar (büyülü alev) kuralları. Phaser kullanmaz; doğrudan test edilir.
// Her çatlak, kolları boyunca küçük parçalara bölünür; alev bir parçanın üstünden geçince o parça erir.
import { KOLLAR, BOY } from '../incele/catlakSekli.js';

export const PARCA_ARALIGI = 12; // iki parça arasındaki yay boyu (px)
export const ONARILACAKLAR = ['buyuk-catlak', 'dal-catlak']; // büyü sızıntısı Parlat'ta, ayaktaki çatlak kıskaçta görünmez

/**
 * Çatlağın parçaları ({ boylam, enlem }): önce merkez, sonra her kol boyunca merkezden uca
 * PARCA_ARALIGI px'de bir nokta (uç dahil). Büyük çatlak (r büyük) daha çok parça verir.
 * Kol uçları catlakSekli.js'deki çizimle aynı yerde. Ayaktaki (boylamsız) kusur için [].
 */
export function catlakParcalari(kusur, kure) {
  if (kusur.boylam === undefined) return [];
  const boy = kusur.r * BOY;
  const derecePiksel = 180 / (Math.PI * kure.r);
  const parcalar = [{ boylam: kusur.boylam, enlem: kusur.enlem }];
  for (const k of KOLLAR) {
    const adim = Math.ceil((boy * Math.hypot(k.dx, k.dy)) / PARCA_ARALIGI);
    for (let i = 1; i <= adim; i++) {
      const t = i / adim;
      parcalar.push({
        boylam: kusur.boylam + k.dx * boy * derecePiksel * t,
        enlem: kusur.enlem - k.dy * boy * derecePiksel * t,
      });
    }
  }
  return parcalar;
}
