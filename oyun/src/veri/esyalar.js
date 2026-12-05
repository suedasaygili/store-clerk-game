// Müşterilerin getirdiği eşyalar. Kusur konumları çalışma alanına göre (800×560).
// Konumlar yer tutucu küre çizimine göre; gerçek piksel resim gelince ayarlanacak.
// Küredeki kusur: { boylam, enlem } (derece, 0/0 = tam ön orta). Ayaktaki kusur: { x, y }.

export const KRISTAL_KURE = {
  id: 'kristal-kure',
  ad: 'Kristal küre',
  musteriSozu: '"Düşürdüm, artık geleceği bulanık gösteriyor."',
  // Kürenin merkezi ve yarıçapı (çalışma alanına göre). Kusurlar boylam/enlem ile küreye bağlı, küreyle döner.
  kure: { x: 420, y: 248, r: 164 }, // r ve x, y 4'e bölünebilir: piksel sanatıyla tam hizalı
  kusurlar: [
    { id: 'buyuk-catlak', ad: 'Büyük çatlak (üstte)', boylam: -5, enlem: 35, r: 40 },
    { id: 'dal-catlak', ad: 'Dal çatlak (arkada)', boylam: 160, enlem: 10, r: 35 },
    { id: 'buyu-sizintisi', ad: 'Büyü sızıntısı (mor)', boylam: -30, enlem: -15, r: 35, renk: 'sizinti' },
    { id: 'kilcal-catlak', ad: 'Kılcal çatlak (ayakta)', x: 430, y: 440, r: 25 }, // ayak dönmez
  ],
};
