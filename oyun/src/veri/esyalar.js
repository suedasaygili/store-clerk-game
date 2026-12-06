// Müşterilerin getirdiği eşyalar. Kusur konumları çalışma alanına göre (800×560).
// Konumlar yer tutucu küre çizimine göre; gerçek piksel resim gelince ayarlanacak.
// Küredeki kusur: { boylam, enlem } (derece, 0/0 = tam ön orta). Ayaktaki kusur: { x, y }.

export const KRISTAL_KURE = {
  id: 'kristal-kure',
  ad: 'Kristal küre',
  kose: 'cam',
  musteriSozu: '"Düşürdüm, artık geleceği bulanık gösteriyor."',
  mutluSoz: 'Vay! Gelecek yine berrak görünüyor. Ellerine sağlık!',
  teslimSatirlari: ['✓ Kusurlar bulundu', '✓ Çatlaklar kapandı', '✓ Sızıntı mühürlendi', '✓ Küre pırıl pırıl', '✓ Ayak sağlam'],
  // İş akışı: adım çubuğu, Tezgâh'ın İleri'si ve Teslim'in Geri'si buradan okunur.
  akis: [
    { sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Incele', ad: 'İncele' }, { sahne: 'Sabitle', ad: 'Sabitle' },
    { sahne: 'Onar', ad: 'Onar' }, { sahne: 'Parlat', ad: 'Parlat' }, { sahne: 'Ayak', ad: 'Ayak' }, { sahne: 'Teslim', ad: 'Hazır' },
  ],
  // Kürenin merkezi ve yarıçapı (çalışma alanına göre). Kusurlar boylam/enlem ile küreye bağlı, küreyle döner.
  kure: { x: 420, y: 248, r: 164 }, // r ve x, y 4'e bölünebilir: piksel sanatıyla tam hizalı
  kusurlar: [
    { id: 'buyuk-catlak', ad: 'Büyük çatlak (üstte)', boylam: -5, enlem: 35, r: 40 },
    { id: 'dal-catlak', ad: 'Dal çatlak (arkada)', boylam: 160, enlem: 10, r: 35 },
    { id: 'buyu-sizintisi', ad: 'Büyü sızıntısı (mor)', boylam: -30, enlem: -15, r: 35, renk: 'sizinti' },
    { id: 'kilcal-catlak', ad: 'Kılcal çatlak (ayakta)', x: 430, y: 440, r: 25 }, // ayak dönmez
  ],
};

// Büyü ve rün köşesinin ilk eşyası (Sueda'nın listesinden 35: Protective talismans).
// Bronz disk, üstünde üç sönük rün; rünler sırayla yeniden çizilir (Rün ekranı).
export const KORUYUCU_TILSIM = {
  id: 'koruyucu-tilsim',
  ad: 'Koruyucu tılsım',
  kose: 'run',
  musteriSozu: '"Rünleri soldu, artık beni korumuyor."',
  mutluSoz: 'Rünler yine parlıyor! Kendimi şimdiden güvende hissediyorum.',
  teslimSatirlari: ['✓ Koruma rünü yandı', '✓ Işık rünü yandı', '✓ Bağ rünü yandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
};

/** Pencereye sırayla gelen müşterilerin eşyaları; sonuncudan sonra başa döner. */
export const MUSTERILER = [KRISTAL_KURE, KORUYUCU_TILSIM];

export function siradakiEsya(esya) {
  const i = MUSTERILER.findIndex((e) => e.id === esya.id);
  return MUSTERILER[(i + 1) % MUSTERILER.length];
}

export const esyaBul = (id) => MUSTERILER.find((e) => e.id === id) ?? null;
