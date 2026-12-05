// Müşterilerin getirdiği eşyalar. Kusur konumları çalışma alanına göre (800×560).
// Konumlar yer tutucu küre çizimine göre; gerçek piksel resim gelince ayarlanacak.

export const KRISTAL_KURE = {
  id: 'kristal-kure',
  ad: 'Kristal küre',
  musteriSozu: '"Düşürdüm, artık geleceği bulanık gösteriyor."',
  kusurlar: [
    { id: 'buyuk-catlak', ad: 'Büyük çatlak (üstte)', x: 400, y: 150, r: 40 },
    { id: 'dal-catlak', ad: 'Dal çatlak (sağa)', x: 500, y: 230, r: 35 },
    { id: 'buyu-sizintisi', ad: 'Büyü sızıntısı (mor)', x: 340, y: 290, r: 35, renk: 'sizinti' },
    { id: 'kilcal-catlak', ad: 'Kılcal çatlak (ayakta)', x: 430, y: 440, r: 25 },
  ],
};
