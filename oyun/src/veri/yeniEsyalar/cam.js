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
const ISIK = ['Isik', 'Işık'];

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
    acik: 'Çizikler hâlâ duruyor, tozla ov', bitti: 'Taş ışıl ışıl! Hazır tepsisine koyabilirsin.',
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
    acik: 'Sönük yüz hâlâ duruyor, tozla ov', bitti: 'Kristal ışıl ışıl! Hazır tepsisine koyabilirsin.',
  },
};

/** 23 Büyülü mürekkep şişesi: mürekkebi kurumuş; İncele'de tortu ve kabuk bulunur, Doldur'da lacivert mürekkeple dolar. */
export const MUREKKEP_SISESI = {
  id: 'murekkep-sisesi',
  ad: 'Büyülü mürekkep şişesi',
  adDe: 'Büyülü mürekkep şişesinde',
  kose: 'cam',
  cizim: 'murekkep-sise',
  musteriSozu: '"Mürekkep kurudu, kalem yazmıyor."',
  mutluSoz: 'Kalem yine kendi kendine yazıyor. Az önce senin adını yazdı!',
  teslimSatirlari: ['✓ Kuru tortu bulundu', '✓ Kuru kabuk bulundu', '✓ Mürekkep tazelendi'],
  akis: akis(INCELE, ['Doldur', 'Doldur']),
  kisayollar: { 'murekkep-incele': 'Incele', 'murekkep-doldur': 'Doldur' },
  kure: { x: 420, y: 272, r: 128 },
  seviye: 0.1, // kurumuş: dipte bir parmak
  kusurlar: [
    { id: 'kuru-tortu', ad: 'Kuru tortu (dipte, önde)', boylam: 10, enlem: -55, r: 36, leke: 'tortu' },
    { id: 'kuru-kabuk', ad: 'Kuru kabuk (üstte, arkada)', boylam: -140, enlem: 60, r: 30, leke: 'kabuk' },
  ],
};

/** 22 Simya şişesi: camın içi bulanık tortulu, karışım azalmış; Parlat'ta tortu silinir, Doldur'da yeşil karışım eklenir. */
export const SIMYA_SISESI = {
  id: 'simya-sisesi',
  ad: 'Simya şişesi',
  adDe: 'Simya şişesinde',
  kose: 'cam',
  cizim: 'simya-sise',
  musteriSozu: '"İçindeki karışım bulandı."',
  mutluSoz: 'Yemyeşil olmuş. Hadi, deneye dönüyorum!',
  teslimSatirlari: ['✓ Bulanıklık silindi', '✓ Cam berrak', '✓ Taze karışım dolduruldu'],
  akis: akis(['Parlat', 'Parlat'], ['Doldur', 'Doldur']),
  kisayollar: { 'simya-parlat': 'Parlat', 'simya-doldur': 'Doldur' },
  kure: { x: 420, y: 268, r: 132 },
  seviye: 0.35,
  kusurlar: [
    { id: 'bulanik-tortu', ad: 'Bulanık tortu (camın sağında)', boylam: 45, enlem: 20, r: 48, renk: 'sizinti', leke: 'bulanti' },
  ],
  parlatMetni: {
    onceki: null, muhurlu: '✓ Bulanıklık silindi', muhurleniyor: '… Bulanıklık siliniyor',
    acik: 'Cam hâlâ bulanık, tozla ov', bitti: 'Cam berrak! Sıra karışımda.',
  },
};

/** 45 Şişelenmiş anı: camı puslanmış, anı sıvısı azalmış; Parlat'ta pus silinir, Doldur'da anı tazelenir (toplar renklenir). */
export const SISEDE_ANI = {
  id: 'sisede-ani',
  ad: 'Şişelenmiş anı',
  adDe: 'Şişelenmiş anıda',
  kose: 'cam',
  cizim: 'ani-sise',
  musteriSozu: '"Anı bulanıklaştı, hatırlayamıyorum."',
  mutluSoz: 'Hatırladım! Denizde ilk yüzdüğüm gün… her rengiyle.',
  teslimSatirlari: ['✓ Pus silindi', '✓ Anı tazelendi', '✓ Renkler geri geldi'],
  akis: akis(['Parlat', 'Parlat'], ['Doldur', 'Doldur']),
  kisayollar: { 'ani-parlat': 'Parlat', 'ani-doldur': 'Doldur' },
  kure: { x: 420, y: 264, r: 132 },
  seviye: 0.5,
  kusurlar: [
    { id: 'pus-on', ad: 'Pus (önde, solda)', boylam: -25, enlem: -10, r: 44, renk: 'sizinti', leke: 'pus' },
    { id: 'pus-arka', ad: 'Pus (arkada, üstte)', boylam: 160, enlem: 30, r: 40, renk: 'sizinti', leke: 'pus' },
  ],
  parlatMetni: {
    onceki: null, muhurlu: '✓ Pus silindi', muhurleniyor: '… Pus siliniyor',
    acik: 'Cam hâlâ puslu, tozla ov', bitti: 'Cam berrak! Sıra anıyı tazelemekte.',
  },
};

/** 10 Büyülü kum saati: camı çatlak, belinde kum tıkanmış, kum azalmış; çatlaklar kaynar, Doldur'da taze kum eklenir. */
export const KUM_SAATI = {
  id: 'kum-saati',
  ad: 'Büyülü kum saati',
  adDe: 'Büyülü kum saatinde',
  kose: 'cam',
  cizim: 'kum-saat',
  musteriSozu: '"Kum akmıyor, zaman durdu."',
  mutluSoz: 'Tıkır tıkır akıyor! Zaman yine yürüyor.',
  teslimSatirlari: ['✓ Çatlaklar ve tıkaç bulundu', '✓ Çatlaklar kaynadı', '✓ Taze kum dolduruldu'],
  akis: akis(INCELE, SABITLE, ONAR, ['Doldur', 'Doldur']),
  kisayollar: { 'kum-incele': 'Incele', 'kum-sabitle': 'Sabitle', 'kum-onar': 'Onar', 'kum-doldur': 'Doldur' },
  kure: { x: 420, y: 260, r: 128 },
  seviye: 0.3,
  kusurlar: [
    { id: 'ust-catlak', ad: 'Üst haznede çatlak (önde)', kisaAd: 'Üst çatlak', boylam: 25, enlem: 42, r: 30, onarilir: true },
    { id: 'alt-catlak', ad: 'Alt haznede çatlak (arkada)', kisaAd: 'Alt çatlak', boylam: -150, enlem: -38, r: 32, onarilir: true },
    { id: 'kum-tikaci', ad: 'Kum tıkacı (belde)', boylam: -5, enlem: 0, r: 26, leke: 'tikac' },
  ],
};

/** 42 Kavanozda peri kanadı: kavanoz iki yerden sızdırıyor, kanat solmuş; çatlaklar kaynar, Işık'ta ateşböcekleriyle renklenir. */
export const PERI_KANADI = {
  id: 'peri-kanadi',
  ad: 'Kavanozda peri kanadı',
  adDe: 'Peri kanadı kavanozunda',
  kose: 'cam',
  cizim: 'peri-kavanoz',
  musteriSozu: '"Kanat soldu, kavanoz sızdırıyor."',
  mutluSoz: 'Kanatlar yine pembe pembe! Kavanoz da kupkuru.',
  teslimSatirlari: ['✓ Sızıntılar kaynadı', '✓ Kanat ışık topladı', '✓ Renkler geri geldi'],
  bittiSozu: 'Kanat ışıl ışıl! Hazır tepsisine koyabilirsin.',
  akis: akis(SABITLE, ONAR, ISIK),
  kisayollar: { 'peri-sabitle': 'Sabitle', 'peri-onar': 'Onar', 'peri-isik': 'Isik' },
  kure: { x: 420, y: 264, r: 140 },
  kusurlar: [
    { id: 'kapak-sizintisi', ad: 'Kapak altında sızıntı', kisaAd: 'Kapak sızıntısı', boylam: -20, enlem: 55, r: 30, onarilir: true },
    { id: 'dip-sizintisi', ad: 'Dipte sızıntı çatlağı', kisaAd: 'Dip sızıntısı', boylam: 50, enlem: -48, r: 34, onarilir: true },
  ],
};

/** 46 Yakalanmış yıldız: gece mavisi cam kürede sönmekte olan yıldız; ışık kaçıran çatlaklar kaynar, Işık'ta yıldız beslenir. */
export const YAKALANMIS_YILDIZ = {
  id: 'yakalanmis-yildiz',
  ad: 'Yakalanmış yıldız',
  adDe: 'Yakalanmış yıldızda',
  kose: 'cam',
  cizim: 'yildiz-kure',
  musteriSozu: '"Yıldız sönüyor."',
  mutluSoz: 'Gözümü kamaştırıyor! Geceleri lamba bile yakmam.',
  teslimSatirlari: ['✓ Işık kaçıran çatlaklar kaynadı', '✓ Yıldız ışıkla beslendi', '✓ Yıldız parlıyor'],
  bittiSozu: 'Yıldız parlıyor! Hazır tepsisine koyabilirsin.',
  akis: akis(SABITLE, ONAR, ISIK),
  kisayollar: { 'yildiz-sabitle': 'Sabitle', 'yildiz-onar': 'Onar', 'yildiz-isik': 'Isik' },
  kure: { x: 420, y: 252, r: 136 },
  kusurlar: [
    { id: 'isik-catlagi', ad: 'Işık kaçıran çatlak (sağda)', kisaAd: 'Işık çatlağı', boylam: 65, enlem: 12, r: 36, onarilir: true },
    { id: 'kilcal-arka', ad: 'Kılcal çatlak (arkada, altta)', kisaAd: 'Kılcal çatlak', boylam: -105, enlem: -25, r: 22, onarilir: true, sikincaBuyur: true },
  ],
};

export const ESYALAR = [KRISTAL_PARCALARI, DEGERLI_TAS, EJDERHA_YUMURTASI, BAGLAMA_KRISTALI, MUREKKEP_SISESI, SIMYA_SISESI, SISEDE_ANI, KUM_SAATI, PERI_KANADI, YAKALANMIS_YILDIZ];
