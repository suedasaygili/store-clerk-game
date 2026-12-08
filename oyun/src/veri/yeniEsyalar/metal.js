// Listeden kalan eşyalar, metal grubu (saf veri, Phaser yok). Her eşya: esyalar.js'teki alanlar + kisayollar.
// kisayollar: { 'adres-anahtari': 'Sahne' } → ?ekran=adres-anahtari o eşyayı, o sahnede, önceki adımlar bitmiş hâlde açar.
// İstasyon ayarları eşyanın kendi alanında: bile (çentik yerleri, yazılar), cekic (göçükler), halka (halkalar), runler, lanet.

/** Büyülü oklar (katalog 14): üç ok bir arada bağlı; körelmiş uçlar taşta bilenir (uç başına 2 bölüm, alttan üste). */
export const BUYULU_OKLAR = {
  id: 'buyulu-oklar',
  ad: 'Büyülü oklar',
  adDe: 'Büyülü oklarda',
  kose: 'mekanik',
  cizim: 'oklar',
  musteriSozu: '"Uçları köreldi."',
  mutluSoz: 'Üç uç da iğne gibi! Bu oklar hedefi kendisi bulur.',
  teslimSatirlari: ['✓ Üç uç bilendi', '✓ Uçlar yine sivri'],
  gozlemler: { centik: 'Uçlarda küçük çentikler var.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Bile', ad: 'Bile' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { oklar: 'Bile' },
  bile: {
    centikler: [67, 62, 64], // dik açı çentikleri: alttaki okun ucunda (doku pikseli x)
    metin: { ipucu: 'Okları al · Taşın üstünde basılı tutup sür · Yükseklik = açı', al: 'Oklara tıkla (al)', bitti: 'Uçlar sivri: hazır tepsisine koy' },
  },
};

export const ESYALAR = [BUYULU_OKLAR];
