// Alet yükseltmeleri (2026-12-09, Claude'un önerisi; tasarım docs/superpowers/specs/2026-12-09-alet-yukseltmesi-design.md).
// Katalog'un "Alet" sekmesinden sikkeyle bir kez alınır, kalıcıdır; aleti kolaylaştırır, almayan oyuncu oyunu aynen bitirir.
// Her satır: { id, ad, alet ('run' | 'sil' | 'parlat'), aciklama, fiyat, ayar (aletin sabitinin değişen alanları) }.
export const YUKSELTMELER = [
  { id: 'altin-kalem', ad: 'Altın rün kalemi', alet: 'run', aciklama: 'Ucu geniş, çizgiye kolay değer', fiyat: 64, ayar: { kalemYaricap: 30 } },
  { id: 'buyuk-sunger', ad: 'Büyük sünger', alet: 'sil', aciklama: 'Daha geniş, daha çabuk siler', fiyat: 32, ayar: { yaricap: 42, ovma: 100 } },
  { id: 'ipek-bez', ad: 'İpek bez', alet: 'parlat', aciklama: 'Yumuşacık, küreyi kolay kolay çizmez', fiyat: 64, ayar: { surtunmeArtis: 0.0015 } },
  // Yeni alet (aletin yükseltmesi değil): tezgâhta Paketle aleti açılır (aletler/paket/)
  { id: 'hediye-paketi', ad: 'Hediye paketi', alet: 'paket', aciklama: 'Yeni alet! Biten eşyayı paketle, bahşişi kap.', fiyat: 128, ayar: {} },
];

export const yukseltmeBul = (id) => YUKSELTMELER.find((y) => y.id === id) ?? null;

/** Aletin sabiti (temel), dükkânda alınmış yükseltmesinin değerleriyle birleşmiş hâli. Yükseltme yoksa temel aynen. */
export function aletAyari(dukkan, alet, temel) {
  const alinan = dukkan?.yukseltmeler ?? [];
  const y = YUKSELTMELER.find((u) => u.alet === alet && alinan.includes(u.id));
  return y ? { ...temel, ...y.ayar } : temel;
}
