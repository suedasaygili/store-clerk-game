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

/** Çağırma çanı (katalog 20): altın çanın yanında göçük, ağzından yukarı çatlak; Çekiç'le düzelir.
 *  Göçük noktaları ve çatlak yolu sanat pikseli (Çekiç çalışma alanı 200 × 140). */
export const CAGIRMA_CANI = {
  id: 'cagirma-cani',
  ad: 'Çağırma çanı',
  adDe: 'Çağırma çanında',
  kose: 'mekanik',
  cizim: 'can',
  musteriSozu: '"Sesi çatlak, kimse gelmiyor."',
  mutluSoz: 'Dınnn! Sesi vadinin öbür ucuna kadar gider.',
  teslimSatirlari: ['✓ Göçük düzeldi', '✓ Çatlak kapandı', '✓ Çan yine berrak çalıyor'],
  gozlemler: { 'cekic-izi': 'Çanda çekiç izleri var.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Cekic', ad: 'Çekiç' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { can: 'Cekic' },
  cekic: {
    gocukler: [
      { tur: 'gocuk', cx: 84, cy: 58, r: 9, nokta: 4, aci0: 45 }, // sol yanda göçük
      { tur: 'catlak', yol: [[116, 90], [120, 78], [114, 66], [120, 54]] }, // ağızdan yukarı çatlak: 3 parça
    ],
    metin: { ipucu: 'Çekici al · Göçüğün kenarına ve çatlağa basılı tut, yeşil bantta bırak', bitti: 'Çan düzeldi: hazır tepsisine koy' },
  },
};

/** İksir kazanı (katalog 29): kara demir kazanın dibinde göçük ve iksir sızan delik; delik çevresi düzelince yamalanır. */
export const IKSIR_KAZANI = {
  id: 'iksir-kazani',
  ad: 'İksir kazanı',
  adDe: 'İksir kazanında',
  kose: 'mekanik',
  cizim: 'kazan',
  musteriSozu: '"Dibi delindi."',
  mutluSoz: 'Tek damla sızmıyor! Bu akşam çorbam… pardon, iksirim hazır.',
  teslimSatirlari: ['✓ Dipteki göçük düzeldi', '✓ Delik yamandı'],
  gozlemler: { 'cekic-izi': 'Kazanın dibinde çekiç izleri var.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Cekic', ad: 'Çekiç' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { kazan: 'Cekic' },
  cekic: {
    gocukler: [
      { tur: 'gocuk', cx: 80, cy: 82, r: 8, nokta: 5, aci0: 0 }, // dipte, solda göçük
      { tur: 'delik', cx: 120, cy: 80, r: 6, nokta: 3, aci0: 60 }, // sağda delik: kenarı düzelince yama
    ],
    metin: { ipucu: 'Çekici al · Göçüğün ve deliğin kenarına basılı tut, yeşil bantta bırak', bitti: 'Dip sağlam, delik yamandı: hazır tepsisine koy' },
  },
};

export const ESYALAR = [BUYULU_OKLAR, CAGIRMA_CANI, IKSIR_KAZANI];
