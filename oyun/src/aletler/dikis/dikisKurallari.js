// Dikiş kuralları (Büyülü pelerin): iğneye iplik geçir, yırtığın iki yanındaki deliklere zikzak sırayla dik.
// Hazırlık eksikse (iplik yok) ya da yön yanlışsa dikmez, ileti yönlendirir (ceza yok); karşı tarafta delik atlamak
// gevşek dikiş bırakır (beceri hatası, kalıcı iz). Phaser kullanmaz; doğrudan test edilir.

const SIRA = 5; // her yanda delik
/** Zikzak sırası: çift indeks sol, tek indeks sağ; sira üstten aşağı. */
export const DELIKLER = Array.from({ length: SIRA * 2 }, (_, i) => ({ yan: i % 2 === 0 ? 'sol' : 'sag', sira: Math.floor(i / 2) }));
export const SON_DELIK = DELIKLER.length - 1;

/** dikis: { iplik, dikilenler: delik indeksleri sırasıyla } → { dikis, hasar, ileti } */
export function dik(dikis, h) {
  if (!dikis.iplik) return { dikis, hasar: null, ileti: 'Önce iğneye iplik geçir' };
  const { dikilenler } = dikis;
  if (dikilenler.length === 0) {
    if (h !== 0) return { dikis, hasar: null, ileti: 'Dikişe sol üstteki ilk delikten başla' };
    return { dikis: { ...dikis, dikilenler: [0] }, hasar: null, ileti: null };
  }
  const son = dikilenler[dikilenler.length - 1];
  const fark = h - son;
  if (fark <= 0 || fark % 2 === 0) return { dikis, hasar: null, ileti: 'Dikiş karşı tarafa, bir aşağıya geçmeli' };
  const yeni = { ...dikis, dikilenler: [...dikilenler, h] };
  if (fark > 1) return { dikis: yeni, hasar: { tur: 'gevsek' }, ileti: 'Bir delik atlandı: dikiş gevşek kaldı' };
  return { dikis: yeni, hasar: null, ileti: null };
}

export const dikisBittiMi = ({ dikilenler }) => dikilenler[dikilenler.length - 1] === SON_DELIK;
export const dikisSayisi = ({ dikilenler }) => Math.max(0, dikilenler.length - 1);
