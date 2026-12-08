// Müşterilerin getirdiği eşyalar. Kusur konumları çalışma alanına göre (800×560).
// Konumlar yer tutucu küre çizimine göre; gerçek piksel resim gelince ayarlanacak.
// Küredeki kusur: { boylam, enlem } (derece, 0/0 = tam ön orta). Ayaktaki kusur: { x, y }.
// Bayraklar: onarilir (Onar'da alevle kapanır), eksikParca (önce maşayla parça takılır), sikincaBuyur (fazla sıkınca büyür).
// kisaAd: Onar panelindeki satır adı; onarNotu: Onar panelinde gösterilen, başka adımda yapılacak işin satırı.

export const KRISTAL_KURE = {
  id: 'kristal-kure',
  ad: 'Kristal küre',
  adDe: 'Kristal kürede', // "…-de" hâli (yönlendirme iletileri için)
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
    { id: 'buyuk-catlak', ad: 'Büyük çatlak (üstte)', kisaAd: 'Büyük çatlak', boylam: -5, enlem: 35, r: 40, onarilir: true, sikincaBuyur: true },
    { id: 'dal-catlak', ad: 'Dal çatlak (arkada)', kisaAd: 'Dal çatlak', boylam: 160, enlem: 10, r: 35, onarilir: true, eksikParca: true },
    { id: 'buyu-sizintisi', ad: 'Büyü sızıntısı (mor)', boylam: -30, enlem: -15, r: 35, renk: 'sizinti', onarNotu: '○ Büyü sızıntısı (Parlat adımında)' },
    { id: 'kilcal-catlak', ad: 'Kılcal çatlak (ayakta)', x: 430, y: 440, r: 25 }, // ayak dönmez
  ],
};

// Büyü ve rün köşesinin ilk eşyası (Sueda'nın listesinden 35: Protective talismans).
// Bronz disk, üstünde üç sönük rün; rünler sırayla yeniden çizilir (Rün ekranı).
export const KORUYUCU_TILSIM = {
  id: 'koruyucu-tilsim',
  ad: 'Koruyucu tılsım',
  adDe: 'Koruyucu tılsımda',
  kose: 'run',
  musteriSozu: '"Rünleri soldu, artık beni korumuyor."',
  mutluSoz: 'Rünler yine parlıyor! Kendimi şimdiden güvende hissediyorum.',
  teslimSatirlari: ['✓ Koruma rünü yandı', '✓ Işık rünü yandı', '✓ Bağ rünü yandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
};

// Cam köşesinin ikinci eşyası (listeden 21: Potion bottles). Gövde küre gibi döner (aynı aletler);
// ayak yerine boyun + mantar tıpa, içinde seviyeye kadar kırmızı iksir (seviye: gövde yüksekliğinin dolu oranı).
export const IKSIR_SISESI = {
  id: 'iksir-sisesi',
  ad: 'İksir şişesi',
  adDe: 'İksir şişesinde',
  kose: 'cam',
  cizim: 'sise',
  seviye: 0.5,
  musteriSozu: '"Sızdırıyor, yarısı gitti."',
  mutluSoz: 'Tek damla kaçmıyor, üstelik ağzına kadar dolu!',
  teslimSatirlari: ['✓ Çatlaklar bulundu', '✓ Çatlaklar kapandı', '✓ Şişe dolduruldu'],
  akis: [
    { sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Incele', ad: 'İncele' }, { sahne: 'Sabitle', ad: 'Sabitle' },
    { sahne: 'Onar', ad: 'Onar' }, { sahne: 'Doldur', ad: 'Doldur' }, { sahne: 'Teslim', ad: 'Hazır' },
  ],
  kure: { x: 420, y: 280, r: 148 }, // boyun için küreden biraz aşağıda ve küçük
  kusurlar: [
    { id: 'boyun-catlak', ad: 'Boyun dibinde çatlak', kisaAd: 'Boyun çatlağı', boylam: 10, enlem: 50, r: 36, onarilir: true, sikincaBuyur: true },
    { id: 'arka-catlak', ad: 'Küçük çatlak (arkada)', kisaAd: 'Arka çatlak', boylam: 170, enlem: -10, r: 30, onarilir: true },
  ],
};

/** Pencereye sırayla gelen müşterilerin eşyaları; sonuncudan sonra başa döner. */
// Rün köşesinin ikinci eşyası (listeden 9: Enchanted rings). Tek adımı Taş yuvası: taşı oturt, tırnakları karşılıklı kapat.
export const BUYULU_YUZUK = {
  id: 'buyulu-yuzuk',
  ad: 'Büyülü yüzük',
  adDe: 'Büyülü yüzükte',
  kose: 'run',
  cizim: 'yuzuk',
  musteriSozu: '"Taş yerinden çıktı."',
  mutluSoz: 'Taş yerinde, ışıl ışıl! Tam parmağıma göre.',
  teslimSatirlari: ['✓ Taş yuvaya oturdu', '✓ Tırnaklar karşılıklı kapandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Tas', ad: 'Taş yuvası' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
};

// Kâğıt ve kumaş köşesinin ilk eşyası (listeden 19: Cloaks). Tek adımı Dikiş: iğneye iplik geçir, yırtığı zikzak dik.
export const BUYULU_PELERIN = {
  id: 'buyulu-pelerin',
  ad: 'Büyülü pelerin',
  adDe: 'Büyülü pelerinde',
  kose: 'kagit',
  cizim: 'pelerin',
  musteriSozu: '"Yırtıldı, görünmezlik yarım çalışıyor."',
  mutluSoz: 'Dikiş izi bile görünmüyor… ben de görünmüyorum!',
  teslimSatirlari: ['✓ İğneye iplik geçti', '✓ Yırtık zikzak dikildi'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Dikis', ad: 'Dikiş' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
};

// Metal ve mekanik köşesinin ilk eşyası (listeden 15: Shields). Tek adımı Çekiç: göçüğün kenarındaki noktalara doğru güçte vur.
export const BUYULU_KALKAN = {
  id: 'buyulu-kalkan',
  ad: 'Büyülü kalkan',
  adDe: 'Büyülü kalkanda',
  kose: 'mekanik',
  cizim: 'kalkan',
  musteriSozu: '"Ortası göçtü."',
  mutluSoz: 'Pürüzsüz! Ejderha nefesine bile hazırım.',
  teslimSatirlari: ['✓ Göçük düzeldi', '✓ Kalkan yine yuvarlak'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Cekic', ad: 'Çekiç' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
};

// Metal ve mekanik köşesinin ikinci eşyası (katalog 49; Sueda kartta seçti, 2026-12-07). Tek adımı Halka hizala:
// iki halkayı sürükleyip çevir, işaretleri kuzey çentiğine getir.
export const BUYULU_PUSULA = {
  id: 'buyulu-pusula',
  ad: 'Büyülü pusula',
  adDe: 'Büyülü pusulada',
  kose: 'mekanik',
  cizim: 'pusula',
  musteriSozu: '"Hep yanlış yönü gösteriyor."',
  mutluSoz: 'Kuzey yine kuzeyde! Artık kaybolmam.',
  teslimSatirlari: ['✓ Dış halka hizalandı', '✓ İç halka hizalandı', '✓ İğne kuzeyi gösteriyor'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Halka', ad: 'Halka' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
};

// Metal ve mekanik köşesinin üçüncü eşyası (katalog 12; Sueda kartta seçti, 2026-12-07). Tek adımı Bile:
// hançeri taşta doğru açıyla sürterek ağzı ve ucu yeniden bile.
export const BUYULU_HANCER = {
  id: 'buyulu-hancer',
  ad: 'Büyülü hançer',
  adDe: 'Büyülü hançerde',
  kose: 'mekanik',
  cizim: 'hancer',
  musteriSozu: '"Ucu kırıldı."',
  mutluSoz: 'Jilet gibi! Ay ışığını bile keser.',
  teslimSatirlari: ['✓ Ağız bilendi', '✓ Uç yeniden sivri'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Bile', ad: 'Bile' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
};

export const MUSTERILER = [KRISTAL_KURE, KORUYUCU_TILSIM, IKSIR_SISESI, BUYULU_YUZUK, BUYULU_PELERIN, BUYULU_KALKAN, BUYULU_PUSULA, BUYULU_HANCER];

// Özel müşterilerin kendi eşyaları (Sueda: "yalnız sahibiyle gelsin"): sıradan dalgada yok, sahibi gelince dalgaya eklenir.
/** Kemikçi Bay Tak'ın armalı miğferi: tepesi göçük; kalkanla aynı Çekiç adımı, çizimi miğfer. */
export const BUYULU_MIGFER = {
  id: 'buyulu-migfer',
  ad: 'Büyülü miğfer',
  adDe: 'Büyülü miğferde',
  kose: 'mekanik',
  cizim: 'migfer',
  musteriSozu: '"Tepesi göçtü."',
  mutluSoz: 'Tepesi yine yuvarlak. Kafatasım rahatladı.',
  teslimSatirlari: ['✓ Göçük düzeldi', '✓ Miğfer yine yuvarlak'],
  gozlemler: { 'cekic-izi': 'Miğferde çekiç izleri var.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Cekic', ad: 'Çekiç' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
};
/** Soluk Hanım'ın lanetli kolyesi: gümüş madalyon; ters (lanet) rün silinir, yerine Huzur rünü çizilir. */
export const LANETLI_KOLYE = {
  id: 'lanetli-kolye',
  ad: 'Lanetli kolye',
  adDe: 'Lanetli kolyede',
  kose: 'run',
  cizim: 'kolye',
  musteriSozu: '"Üstüne lanet düştü."',
  mutluSoz: 'Lanet gitti… içim ilk kez hafifledi.',
  teslimSatirlari: ['✓ Lanet rünü silindi', '✓ Huzur rünü parlıyor'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Sil', ad: 'Sil' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  // Huzur: Wunjo rünü (neşe, uyum; Sueda'nın rün tablosundan — A harfi gibi olan ilk sürüm beğenilmedi).
  // Lanet: aynı rünün 180° ters çevrilmişi (ters Wunjo), silinecek.
  runler: [{ ad: 'Huzur', orta: { x: 368, y: 300 }, olcek: 110, cizgiler: [[[0, 1], [0, -1]], [[0, -1], [0.6, -0.45], [0, 0.1]]] }],
  lanet: { orta: { x: 432, y: 300 }, olcek: 110, cizgiler: [[[0, -1], [0, 1]], [[0, 1], [-0.6, 0.45], [0, -0.1]]] },
};
export const OZEL_ESYALAR = [BUYULU_MIGFER, LANETLI_KOLYE];

export function siradakiEsya(esya) {
  const i = MUSTERILER.findIndex((e) => e.id === esya.id);
  return MUSTERILER[(i + 1) % MUSTERILER.length];
}

export const esyaBul = (id) => [...MUSTERILER, ...OZEL_ESYALAR].find((e) => e.id === id) ?? null;
