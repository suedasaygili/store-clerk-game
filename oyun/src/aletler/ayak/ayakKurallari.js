// Ayak (tutkal kalemi) kuralları. Phaser kullanmaz; doğrudan test edilir.
// Ayak 3 kat büyütülmüş görünür; kılcal çatlak küçük parçalara bölünür, kalemin yolu yaklaştıkça parça dolar.
// Sueda: taşınca iz kalmaz, ince işçilik değil, zorlamasın.
import { catlakCizgileri } from '../incele/catlakSekli.js';
import { parcaKusurdanGeciyorMu } from '../incele/inceleKurallari.js';
import { PIKSEL } from '../incele/kureCiz.js';

export const AYAK = { buyutme: 3, kalemYaricap: 24, parcaAraligi: 10 };
/** Büyütülmüş ayağın ortasının çalışma alanındaki yeri. */
export const AYAK_MERKEZ = { x: 400, y: 300 };
const TABAN_ALT = 121; // sanat pikseli: ayağın tabanının altı (kureCiz.alaniCiz ile aynı)

/** İncele'deki ayağın gövde ortası (çalışma alanına göre): büyütmenin odağı. */
export function ayakOdagi(kure) {
  const ust = Math.round((kure.y + kure.r) / PIKSEL) - 3 - 1; // beşiğin üst çizgisi
  return { x: kure.x, y: ((ust + TABAN_ALT) / 2) * PIKSEL };
}

/** Çalışma alanındaki bir noktanın büyütülmüş görünümdeki yeri. */
export function buyut(nokta, odak) {
  return {
    x: AYAK_MERKEZ.x + (nokta.x - odak.x) * AYAK.buyutme,
    y: AYAK_MERKEZ.y + (nokta.y - odak.y) * AYAK.buyutme,
  };
}

/** Büyütülmüş görünümde çatlağın parçaları: önce merkez, sonra her kol boyunca uca kadar (uç dahil). */
export function ayakParcalari(kusur, kure) {
  const odak = ayakOdagi(kure);
  const cizgiler = catlakCizgileri(kusur, 0, kure).map(([a, b]) => [buyut(a, odak), buyut(b, odak)]);
  const parcalar = [cizgiler[0][0]];
  for (const [a, b] of cizgiler) {
    const adim = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / AYAK.parcaAraligi);
    for (let i = 1; i <= adim; i++) {
      const t = i / adim;
      parcalar.push(i === adim ? b : { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return parcalar;
}

/** Kalem onceki'den simdiki'ye sürdü (basılıyken). Yeni, sıralı dolan dizisi; girdiyi değiştirmez. */
export function tutkalSur(dolanlar, parcalar, onceki, simdiki) {
  const a = onceki ?? simdiki;
  const yeni = new Set(dolanlar);
  parcalar.forEach((p, i) => {
    if (parcaKusurdanGeciyorMu(a, simdiki, { x: p.x, y: p.y, r: AYAK.kalemYaricap })) yeni.add(i);
  });
  return [...yeni].sort((x, y) => x - y);
}

export const ayakIlerleme = (dolanlar, parcalar) => dolanlar.length / parcalar.length;
export const ayakBittiMi = (dolanlar, parcalar) => parcalar.every((_, i) => dolanlar.includes(i));
