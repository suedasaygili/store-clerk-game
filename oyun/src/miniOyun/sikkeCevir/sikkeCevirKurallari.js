// Mini oyun 8: Sikke çevir — saf kurallar (2026-12-09). Ziyaretçinin 3 sikkelik kesesi riske girer (oyuncunun sikkesi
// asla düşmez). Bilirsen kese ikiye katlanır, bilemezsen 0. "Keseyi al" ya da 3 doğru çevirmede biter.
export const SIKKE_CEVIR = { kese: 3, enCok: 3 };

export const yeniOyun = () => ({ kese: SIKKE_CEVIR.kese, cevirme: 0, hal: 'sec', son: null });

/** tahmin: 'yazi' | 'tura'. */
export function cevir(o, tahmin, rastgele = Math.random) {
  if (o.hal !== 'sec' || !['yazi', 'tura'].includes(tahmin)) return o;
  const yuz = rastgele() < 0.5 ? 'yazi' : 'tura';
  const dogru = yuz === tahmin;
  const cevirme = o.cevirme + 1;
  const kese = dogru ? o.kese * 2 : 0;
  const hal = !dogru || cevirme >= SIKKE_CEVIR.enCok ? 'bitti' : 'sec';
  return { ...o, kese, cevirme, hal, son: { tahmin, yuz, dogru } };
}

export const keseyiAl = (o) => (o.hal === 'sec' ? { ...o, hal: 'bitti' } : o);
export const oyunBittiMi = (o) => o.hal === 'bitti';
/** Bitince alınan sikke; bitmeden null. */
export const oyunOdulu = (o) => (oyunBittiMi(o) ? o.kese : null);
