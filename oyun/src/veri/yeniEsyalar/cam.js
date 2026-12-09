// Listeden kalan eşyalar, cam grubu (saf veri, Phaser yok). Her eşya: esyalar.js'teki alanlar + kisayollar.
// kisayollar: { 'adres-anahtari': 'Sahne' } → ?ekran=adres-anahtari o eşyayı, o sahnede, önceki adımlar bitmiş hâlde açar.
// Gövdeler kristal küre gibi döner (aynı aletler); çizim farkı `cizim` → src/yeniEsyalar/camGovde.js.
// Onar kıskaç ister (pedsiz, sıkılmamış gövdede alev yanmaz): Onar'lı her akışta önünde Sabitle var.
// İncele'siz akışta kusurlar baştan görünür (oyunDurumu.yeniOyunDurumu).
// Kusur alanları esyalar.js'teki gibi: { boylam, enlem, r } + onarilir / eksikParca / sikincaBuyur;
// leke: Parlat'ta silinen (renk 'sizinti' → mühür) ya da yalnız İncele'de bulunan iz; çizimi camGovde.LEKELER.

const akis = (...adimlar) => [{ sahne: 'Tezgah', ad: 'Gelen' }, ...adimlar.map(([sahne, ad]) => ({ sahne, ad })), { sahne: 'Teslim', ad: 'Hazır' }];
const INCELE = ['Incele', 'İncele'];
const SABITLE = ['Sabitle', 'Sabitle'];
const ONAR = ['Onar', 'Onar'];

/** 26 Kristal parçaları: kırık kristal; kopan parça maşayla takılır, kırıklar alevle kaynar. */
export const KRISTAL_PARCALARI = {
  id: 'kristal-parcalari',
  ad: 'Kristal parçaları',
  adDe: 'Kristal parçalarında',
  kose: 'cam',
  cizim: 'kristal-parca',
  musteriSozu: '"Kristalim kırıldı, parçaları burada."',
  mutluSoz: 'Tek parça olmuş! Kırıldığına kimse inanmaz.',
  teslimSatirlari: ['✓ Kırıklar bulundu', '✓ Kopan parça yerinde', '✓ Kırıklar kaynadı'],
  akis: akis(INCELE, SABITLE, ONAR),
  kisayollar: { 'kristal-incele': 'Incele', 'kristal-sabitle': 'Sabitle', 'kristal-onar': 'Onar' },
  kure: { x: 420, y: 256, r: 152 },
  kusurlar: [
    { id: 'kopuk-parca', ad: 'Kopan parça (sağda)', kisaAd: 'Kopan parça', boylam: 40, enlem: 18, r: 38, onarilir: true, eksikParca: true },
    { id: 'kirik-hat', ad: 'Kırık hat (arkada)', kisaAd: 'Kırık hat', boylam: -130, enlem: -22, r: 34, onarilir: true, sikincaBuyur: true },
    { id: 'kilcal-kirik', ad: 'Kılcal kırık (tepede)', kisaAd: 'Kılcal kırık', boylam: -15, enlem: 50, r: 24, onarilir: true },
  ],
};

/** 27 Büyülü değerli taş: yüzü çizik, ışığı sönük; İncele'de çizikler bulunur, Parlat'ta tozla silinir. */
export const DEGERLI_TAS = {
  id: 'degerli-tas',
  ad: 'Büyülü değerli taş',
  adDe: 'Büyülü değerli taşta',
  kose: 'cam',
  cizim: 'deger-tas',
  musteriSozu: '"Işığı söndü."',
  mutluSoz: 'İşte o kırmızı ışık! Yine kalbim gibi parlıyor.',
  teslimSatirlari: ['✓ Çizikler bulundu', '✓ Çizikler silindi', '✓ Taş ışıl ışıl'],
  akis: akis(INCELE, ['Parlat', 'Parlat']),
  kisayollar: { 'tas-incele': 'Incele', 'tas-parlat': 'Parlat' },
  kure: { x: 420, y: 252, r: 140 },
  kusurlar: [
    { id: 'cizikler', ad: 'Yüzeyde çizikler (sol altta)', boylam: -50, enlem: -28, r: 44, renk: 'sizinti', leke: 'cizik' },
  ],
  parlatMetni: {
    onceki: '✓ Çizikler bulundu (İncele)', muhurlu: '✓ Çizikler silindi', muhurleniyor: '… Çizikler siliniyor',
    acik: 'Çizikler hâlâ duruyor: tozla ov', bitti: 'Taş ışıl ışıl: hazır tepsisine koy',
  },
};

/** 41 Ejderha yumurtası: pullu kabukta iki çatlak; kıskaçta tutulur, alevle kaynatılır (yumurta ısınır). */
export const EJDERHA_YUMURTASI = {
  id: 'ejderha-yumurtasi',
  ad: 'Ejderha yumurtası',
  adDe: 'Ejderha yumurtasında',
  kose: 'cam',
  cizim: 'ejder-yumurta',
  musteriSozu: '"Kabuğunda çatlak var, üşüyor."',
  mutluSoz: 'Sıcacık oldu! İçinden mırıltı geliyor.',
  teslimSatirlari: ['✓ Çatlaklar bulundu', '✓ Kabuk kaynadı', '✓ Yumurta ısındı'],
  akis: akis(INCELE, SABITLE, ONAR),
  kisayollar: { 'yumurta-incele': 'Incele', 'yumurta-sabitle': 'Sabitle', 'yumurta-onar': 'Onar' },
  kure: { x: 420, y: 248, r: 144 },
  kusurlar: [
    { id: 'uzun-catlak', ad: 'Uzun çatlak (solda, aşağı iner)', kisaAd: 'Uzun çatlak', boylam: -35, enlem: -10, r: 40, onarilir: true, sikincaBuyur: true },
    { id: 'kucuk-catlak', ad: 'Küçük çatlak (arkada, üstte)', kisaAd: 'Küçük çatlak', boylam: 150, enlem: 35, r: 26, onarilir: true },
  ],
};

/** 50 Tanıdık bağlama kristali: kediyle bağı kopmuş; bağ çatlağı alevle kaynar, sönük yüzü tozla silinir. */
export const BAGLAMA_KRISTALI = {
  id: 'baglama-kristali',
  ad: 'Tanıdık bağlama kristali',
  adDe: 'Tanıdık bağlama kristalinde',
  kose: 'cam',
  cizim: 'bag-kristal',
  musteriSozu: '"Kedim kaçtı, kristal sönük."',
  mutluSoz: 'Bak, ışıdı! Kedim pencerede miyavlıyor bile.',
  teslimSatirlari: ['✓ Bağ çatlağı kaynadı', '✓ Sönük yüz silindi', '✓ Bağ yeniden kuruldu'],
  akis: akis(SABITLE, ONAR, ['Parlat', 'Parlat']),
  kisayollar: { 'bag-sabitle': 'Sabitle', 'bag-onar': 'Onar', 'bag-parlat': 'Parlat' },
  kure: { x: 420, y: 244, r: 136 },
  kusurlar: [
    { id: 'bag-catlagi', ad: 'Bağ çatlağı (sağda)', kisaAd: 'Bağ çatlağı', boylam: 30, enlem: 5, r: 32, onarilir: true },
    { id: 'sonuk-yuz', ad: 'Sönük yüz (sol üstte)', boylam: -60, enlem: 40, r: 40, renk: 'sizinti', leke: 'sis' },
  ],
  parlatMetni: {
    onceki: '✓ Bağ çatlağı kaynadı (Onar)', muhurlu: '✓ Sönük yüz silindi', muhurleniyor: '… Sönük yüz siliniyor',
    acik: 'Sönük yüz hâlâ duruyor: tozla ov', bitti: 'Kristal ışıl ışıl: hazır tepsisine koy',
  },
};

export const ESYALAR = [KRISTAL_PARCALARI, DEGERLI_TAS, EJDERHA_YUMURTASI, BAGLAMA_KRISTALI];
