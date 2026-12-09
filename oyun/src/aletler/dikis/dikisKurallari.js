// Dikiş kuralları (Büyülü pelerin): iğneye iplik geçir, yırtığın iki yanındaki deliklere zikzak sırayla dik.
// Hazırlık eksikse (iplik yok) ya da yön yanlışsa dikmez, ileti yönlendirir (ceza yok); karşı tarafta delik atlamak
// gevşek dikiş bırakır (beceri hatası, kalıcı iz). Phaser kullanmaz; doğrudan test edilir.

const SIRA = 5; // her yanda delik
/** Zikzak sırası: çift indeks sol, tek indeks sağ; sira üstten aşağı. */
export const DELIKLER = Array.from({ length: SIRA * 2 }, (_, i) => ({ yan: i % 2 === 0 ? 'sol' : 'sag', sira: Math.floor(i / 2) }));
export const SON_DELIK = DELIKLER.length - 1;
/** Pelerin deliklerinin yeri (sanat pikseli): yırtık x=100, iki yanında. */
export const PELERIN_YERLERI = DELIKLER.map((d) => ({ x: d.yan === 'sol' ? 93 : 107, y: 44 + d.sira * 13 }));
const PELERIN = {
  delikler: PELERIN_YERLERI, basla: 'Dikişe sol üstteki ilk delikten başla', yon: 'Dikiş karşı tarafa, bir aşağıya geçmeli',
  iplikGecti: 'İplik geçti: sol üstteki parlayan delikten başla', sira: 'sol, sağ, sol…',
};

/**
 * Eşyanın dikişi: eşya kendi deliklerini taşıyorsa (esya.dikis.delikler, zikzak sırasıyla: çift indeks bir yan, tek indeks
 * öbür yan) onlar, yoksa pelerinin 10 deliği. Yeni eşyalarda yırtık her yönde olabilir: iletiler "sol üst"/"aşağı" demez.
 */
export function esyaDikisi(esya) {
  if (!esya?.dikis?.delikler) return PELERIN;
  return {
    basla: 'Dikişe parlayan ilk delikten başla', yon: 'Dikiş karşı tarafa, sıradaki deliğe geçmeli',
    iplikGecti: 'İplik geçti: parlayan delikten başla', sira: 'bir yan, öbür yan…', ...esya.dikis,
  };
}

/** dikis: { iplik, dikilenler: delik indeksleri sırasıyla }; sekil: esyaDikisi(esya) → { dikis, hasar, ileti } */
export function dik(dikis, h, sekil = PELERIN) {
  if (!dikis.iplik) return { dikis, hasar: null, ileti: 'Önce iğneye iplik geçir' };
  const { dikilenler } = dikis;
  if (dikilenler.length === 0) {
    if (h !== 0) return { dikis, hasar: null, ileti: sekil.basla };
    return { dikis: { ...dikis, dikilenler: [0] }, hasar: null, ileti: null };
  }
  const son = dikilenler[dikilenler.length - 1];
  const fark = h - son;
  if (fark <= 0 || fark % 2 === 0) return { dikis, hasar: null, ileti: sekil.yon };
  const yeni = { ...dikis, dikilenler: [...dikilenler, h] };
  if (fark > 1) return { dikis: yeni, hasar: { tur: 'gevsek' }, ileti: 'Bir delik atlandı: dikiş gevşek kaldı' };
  return { dikis: yeni, hasar: null, ileti: null };
}

export const dikisBittiMi = ({ dikilenler }, sekil = PELERIN) => dikilenler.length > 0 && dikilenler[dikilenler.length - 1] === sekil.delikler.length - 1;
export const dikisSayisi = ({ dikilenler }) => Math.max(0, dikilenler.length - 1);
