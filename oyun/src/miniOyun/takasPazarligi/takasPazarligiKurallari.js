// Mini oyun 11: Takas pazarlığı — saf kurallar (2026-12-09). Ziyaretçinin gizli üst sınırı var; 3 teklifte bul.
// Sınırı aşan teklifte yüz ipucu verir (yakın / uzak). Hâller: pazarlik → anlasma | gitti.
export const TAKAS = { enAzSinir: 6, enCokSinir: 24, teklif: 3, yakin: 4, adim: 2, enAzFiyat: 2, enCokFiyat: 30, baslangic: 16 };

export function yeniOyun(rastgele = Math.random) {
  const adimSayisi = (TAKAS.enCokSinir - TAKAS.enAzSinir) / 2 + 1;
  const sinir = TAKAS.enAzSinir + 2 * Math.min(adimSayisi - 1, Math.floor(rastgele() * adimSayisi));
  return { sinir, fiyat: TAKAS.baslangic, teklifler: [], hal: 'pazarlik' };
}

/** yon: +1 | -1 */
export function fiyatDegis(o, yon) {
  if (o.hal !== 'pazarlik') return o;
  const fiyat = Math.max(TAKAS.enAzFiyat, Math.min(TAKAS.enCokFiyat, o.fiyat + yon * TAKAS.adim));
  return { ...o, fiyat };
}

export function teklifEt(o) {
  if (o.hal !== 'pazarlik') return o;
  const fark = o.fiyat - o.sinir;
  const tepki = fark <= 0 ? 'kabul' : fark <= TAKAS.yakin ? 'yakin' : 'uzak';
  const teklifler = [...o.teklifler, { fiyat: o.fiyat, tepki }];
  const hal = tepki === 'kabul' ? 'anlasma' : teklifler.length >= TAKAS.teklif ? 'gitti' : 'pazarlik';
  return { ...o, teklifler, hal };
}

export const oyunBittiMi = (o) => o.hal !== 'pazarlik';
export const oyunOdulu = (o) => (o.hal === 'anlasma' ? o.fiyat : o.hal === 'gitti' ? 0 : null);
