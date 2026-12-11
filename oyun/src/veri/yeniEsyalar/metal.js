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
    metin: { ipucu: 'Okları al, taşın üstünde sürt. Ne kadar yukarıda tutarsan o kadar dik.', al: 'Okları al', bitti: 'Uçlar sivri! Hazır tepsisine koyabilirsin.' },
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
    metin: { ipucu: 'Çekici al, göçüğün kenarına ve çatlağa basılı tut, güç yeşile gelince bırak', bitti: 'Çan düzeldi! Hazır tepsisine koyabilirsin.' },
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
    metin: { ipucu: 'Çekici al, göçüğün ve deliğin kenarına basılı tut, güç yeşile gelince bırak', bitti: 'Dip sağlam, delik yamandı! Hazır tepsisine koyabilirsin.' },
  },
};

// Halka hizala eşyaları: halkalar sanat pikseli (çalışma alanı 200 × 140); açı = halkanın kendi çentiğine (hedef) göre,
// hedef: çentiğin yönü (0 = yukarı, saat yönünde derece). Halkalar sırayla hizalanır (önce 0.).
const CELIK = { acik: '#9aa4b8', orta: '#6e6684', koyu: '#4a4460' };

/** Büyü eldiveni (katalog 16): üç parmağın eklem halkası kaymış; soldan sağa, parmak yönündeki çentiğe çevrilir. */
export const BUYU_ELDIVENI = {
  id: 'buyu-eldiveni',
  ad: 'Büyü eldiveni',
  adDe: 'Büyü eldiveninde',
  kose: 'mekanik',
  cizim: 'eldiven',
  musteriSozu: '"Parmak eklemi tutukluk yapıyor."',
  mutluSoz: 'Parmaklarım tıkır tıkır! Şimdi bir büyü yapsam ateş mi çıkar, kelebek mi?',
  teslimSatirlari: ['✓ Üç eklem halkası hizalandı', '✓ Parmaklar rahat oynuyor'],
  gozlemler: { 'kasa-cizik': 'Eklemlerin yanı çizilmiş.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Halka', ad: 'Halka' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { eldiven: 'Halka' },
  halka: {
    halkalar: [
      { ad: 'İşaret eklemi', cx: 62, cy: 62, ic: 7, dis: 13, baslangic: 75, hedef: 0, renk: CELIK },
      { ad: 'Orta eklem', cx: 100, cy: 58, ic: 7, dis: 13, baslangic: -140, hedef: 0, renk: CELIK },
      { ad: 'Yüzük eklemi', cx: 138, cy: 62, ic: 7, dis: 13, baslangic: 110, hedef: 0, renk: CELIK },
    ],
    metin: {
      ipucu: 'Eklem halkasını sürükleyip çevir, işaret çentiğe gelince bırak', bitti: 'Eklemler tıkır tıkır! Hazır tepsisine koyabilirsin.',
      ilk: 'Soldaki eklem halkasını tut, işaretini parmak yönündeki çentiğe çevir', sonra: 'Sıradaki eklemi çevir', sira: 'Eklemler sırayla, önce soldakini hizala',
    },
  },
};

const PIRINC = { acik: '#ffe08a', orta: '#e0a83a', koyu: '#9a6a1c' };

/** Minyatür büyülü şato (katalog 43): kapı dişlisi kaymış (kapı açılmıyor), kule dişlisi kaymış (kule yıkık).
 *  Önce kapı dişlisi (çentik yukarıda), sonra kule dişlisi (çentik sağda). */
export const MINYATUR_SATO = {
  id: 'minyatur-sato',
  ad: 'Minyatür büyülü şato',
  adDe: 'Minyatür şatoda',
  kose: 'mekanik',
  cizim: 'sato',
  musteriSozu: '"Kapısı açılmıyor, kulesi düştü."',
  mutluSoz: 'Kapı gıcırdamadan açılıyor, kule dimdik! Minik şövalyelerim çok sevinecek.',
  teslimSatirlari: ['✓ Kapı dişlisi oturdu', '✓ Kule dişlisi oturdu', '✓ Kapı açılıyor, kule dik'],
  gozlemler: { 'kasa-cizik': 'Şatonun duvarı çizilmiş.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Halka', ad: 'Halka' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { sato: 'Halka' },
  halka: {
    halkalar: [
      { ad: 'Kapı dişlisi', cx: 100, cy: 82, ic: 6, dis: 14, disli: 12, baslangic: -120, hedef: 0, renk: PIRINC },
      { ad: 'Kule dişlisi', cx: 159, cy: 80, ic: 4, dis: 9, disli: 8, baslangic: 150, hedef: 90, renk: CELIK },
    ],
    metin: {
      ipucu: 'Dişliyi sürükleyip çevir, işaret çentiğe gelince bırak', bitti: 'Kapı açık, kule dik! Hazır tepsisine koyabilirsin.',
      ilk: 'Kapı dişlisini tut, işaretini üstteki çentiğe çevir', sonra: 'Şimdi kule dişlisini sağdaki çentiğe çevir', sira: 'Önce kapı dişlisini hizala',
    },
  },
};

/** Büyülü müzik kutusu (katalog 47): melodi silindirinin dişlisi, ara dişli ve yay çarkı kaymış; pimler tarağa yanlış
 *  değiyor. Silindir dişlisi (çentik sağda), ara dişli (çentik solda), yay çarkı (çentik aşağıda) sırayla. */
export const MUZIK_KUTUSU = {
  id: 'muzik-kutusu',
  ad: 'Büyülü müzik kutusu',
  adDe: 'Müzik kutusunda',
  kose: 'mekanik',
  cizim: 'muzik',
  musteriSozu: '"Melodisi yanlış çalıyor."',
  mutluSoz: 'Tın tın tıın… İşte babaannemin ninnisi! Gözlerim doldu.',
  teslimSatirlari: ['✓ Silindir dişlisi oturdu', '✓ Ara dişli ve yay çarkı oturdu', '✓ Melodi doğru çalıyor'],
  gozlemler: { 'kasa-cizik': 'Kutunun içi çizilmiş.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Halka', ad: 'Halka' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { muzik: 'Halka' },
  halka: {
    halkalar: [
      { ad: 'Silindir dişlisi', cx: 56, cy: 66, ic: 5, dis: 12, disli: 12, baslangic: 100, hedef: 90, renk: PIRINC },
      { ad: 'Ara dişli', cx: 56, cy: 106, ic: 4, dis: 8, disli: 8, baslangic: -70, hedef: 270, renk: CELIK },
      { ad: 'Yay çarkı', cx: 150, cy: 110, ic: 5, dis: 10, disli: 10, baslangic: 135, hedef: 180, renk: PIRINC },
    ],
    metin: {
      ipucu: 'Dişliyi sürükleyip çevir, işaret çentiğe gelince bırak', bitti: 'Melodi doğru çalıyor! Hazır tepsisine koyabilirsin.',
      ilk: 'Silindir dişlisini tut, işaretini sağdaki çentiğe çevir', sonra: 'Sıradaki dişliyi kendi çentiğine çevir', sira: 'Dişliler sırayla, önce silindir dişlisi',
    },
  },
};

/** Büyülü zırh (katalog 17): göğüs zırhının sol göğsünde büyük, sağ omzunda küçük göçük (Çekiç); göçükler düzelince
 *  sağ alttaki pas lekesi süngerle silinir (Sil; lanet alanı = leke, çalışma alanı px). */
export const BUYULU_ZIRH = {
  id: 'buyulu-zirh',
  ad: 'Büyülü zırh',
  adDe: 'Büyülü zırhta',
  kose: 'mekanik',
  cizim: 'zirh',
  musteriSozu: '"Göğsünde göçük var."',
  mutluSoz: 'Pırıl pırıl, dimdik! Ejderha bile bu göğse çarpınca geri sekecek.',
  teslimSatirlari: ['✓ Göğüs göçüğü düzeldi', '✓ Omuz göçüğü düzeldi', '✓ Pas silindi'],
  gozlemler: { 'cekic-izi': 'Zırhta çekiç izleri var.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Cekic', ad: 'Çekiç' }, { sahne: 'Sil', ad: 'Sil' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { zirh: 'Cekic', 'zirh-pas': 'Sil' },
  cekic: {
    gocukler: [
      { tur: 'gocuk', cx: 72, cy: 66, r: 10, nokta: 5, aci0: 30 }, // sol göğüs: büyük göçük
      { tur: 'gocuk', cx: 142, cy: 30, r: 6, nokta: 3, aci0: 90 }, // sağ omuz: küçük göçük
    ],
    metin: { ipucu: 'Çekici al, göçüklerin kenarına basılı tut, güç yeşile gelince bırak', bitti: 'Göçükler düzeldi! Sıra pas lekesinde.' },
  },
  bittiSozu: 'Pas silindi! Hazır tepsisine koyabilirsin.',
  silBaslik: 'PAS LEKESİ',
  silIpucu: 'Süngeri al, pasın üstünde basılı tutup ov',
  lekeRenk: { lanet: '#a0522a', lanetGolge: '#5a2a14', soluk: '#c88a5a', izi: '#d8c0a8' },
  // Pas: zırhın sağ alt yanında iki kollu leke (Sil kuralları aynı; lanet alanını kullanır)
  lanet: { orta: { x: 500, y: 380 }, olcek: 44, cizgiler: [[[-0.8, -1.4], [0.9, -1.1]], [[-0.6, -0.2], [1, 0.2], [0.1, 1.3], [-0.8, 1.6]]] },
};

// Rün eşyaları: rünler gerçek Elder Futhark biçimleri (docs/referanslar/runler/), ortaları çalışma alanı px.

/** Büyülü kılıç (katalog 11): ağız körelmiş (Bile, uç başına 6 bölüm), ağızdaki iki rün sönmüş (Rün: Tiwaz + Kenaz). */
export const BUYULU_KILIC = {
  id: 'buyulu-kilic',
  ad: 'Büyülü kılıç',
  adDe: 'Büyülü kılıçta',
  kose: 'mekanik',
  cizim: 'kilic',
  musteriSozu: '"Ağzı köreldi, büyüsü söndü."',
  mutluSoz: 'Ağzı jilet gibi, rünleri pırıl pırıl! Kınından çekince ortalık aydınlanıyor.',
  teslimSatirlari: ['✓ Ağız bilendi', '✓ Tiwaz ve Kenaz rünleri yandı'],
  gozlemler: { centik: 'Kılıcın ağzında küçük çentikler var.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Bile', ad: 'Bile' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { kilic: 'Bile', 'kilic-run': 'Run' },
  bile: {
    centikler: [58, 76, 44], // dik açı çentikleri (doku pikseli x)
    metin: { ipucu: 'Kılıcı al, taşın üstünde sürt. Ne kadar yukarıda tutarsan o kadar dik.', al: 'Kılıcı al', bitti: 'Ağız keskin! Sıra rünlerde.' },
  },
  // Tiwaz (17, savaşçı, "ok doğruyu gösterir") ve Kenaz (6, ışık): ağzın ortasında yan yana
  runler: [
    { ad: 'Tiwaz', orta: { x: 420, y: 280 }, olcek: 44, cizgiler: [[[0, -1], [0, 1]], [[0, -1], [-0.6, -0.4]], [[0, -1], [0.6, -0.4]]] },
    { ad: 'Kenaz', orta: { x: 556, y: 280 }, olcek: 44, cizgiler: [[[0.4, -0.8], [-0.4, 0]], [[-0.4, 0], [0.4, 0.8]]] },
  ],
};

const GOK = { acik: '#b4fff8', orta: '#50dcdc', koyu: '#1e8ca0' };
const MOR = { acik: '#e8beff', orta: '#aa6ee6', koyu: '#6438a0' };
const LACI = { acik: '#6e96ec', orta: '#3c5cbe', koyu: '#243478' };

/** Işınlanma kolyesi (katalog 31): madalyonun iç içe iki halkası kaymış (önce dış gümüş, sonra iç camgöbeği);
 *  halkalar oturunca ortadaki taşa yolculuk rünü Raidho (5) yeniden çizilir. */
export const ISINLANMA_KOLYESI = {
  id: 'isinlanma-kolyesi',
  ad: 'Işınlanma kolyesi',
  adDe: 'Işınlanma kolyesinde',
  kose: 'mekanik',
  cizim: 'isinlanma',
  musteriSozu: '"Yarı yolda kaldım!"',
  mutluSoz: 'Fıııt! Bir göz kırpışta evdeyim… yani, birazdan olacağım. Teşekkürler!',
  teslimSatirlari: ['✓ Dış ve iç halka hizalandı', '✓ Raidho rünü yandı', '✓ Yolculuk yarıda kalmaz'],
  gozlemler: { 'kasa-cizik': 'Madalyonun kenarı çizilmiş.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Halka', ad: 'Halka' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { isinlanma: 'Halka', 'isinlanma-run': 'Run' },
  halka: {
    halkalar: [
      { ad: 'Dış halka', cx: 100, cy: 80, ic: 29, dis: 38, baslangic: 145, hedef: 90, renk: CELIK },
      { ad: 'İç halka', cx: 100, cy: 80, ic: 15, dis: 21, baslangic: -95, hedef: 0, renk: GOK },
    ],
    metin: {
      ipucu: 'Halkayı sürükleyip çevir, işaret çentiğe gelince bırak', bitti: 'Halkalar oturdu! Sıra Raidho rününde.',
      ilk: 'Dış halkayı tut, işaretini sağdaki çentiğe çevir', sonra: 'Şimdi iç halkayı üstteki çentiğe çevir', sira: 'Önce dış halkayı hizala',
    },
  },
  // Raidho (5, yolculuk): dikey, üstte kese, alttan çıkan bacak; taşın ortasında
  runler: [{ ad: 'Raidho', orta: { x: 404, y: 320 }, olcek: 32, cizgiler: [[[-0.5, -1], [-0.5, 1]], [[-0.5, -1], [0.4, -0.5], [-0.5, 0]], [[-0.5, 0], [0.5, 1]]] }],
};

/** Cep boyutu (katalog 44): kesenin ağzındaki girdabın iç içe üç halkası kararsız (dıştan içe hizalanır);
 *  sonra kesenin önüne saklı şeyler rünü Perthro (14) işlenir. */
export const CEP_BOYUTU = {
  id: 'cep-boyutu',
  ad: 'Cep boyutu',
  adDe: 'Cep boyutunda',
  kose: 'mekanik',
  cizim: 'cep',
  musteriSozu: '"Kese yutuyor ama geri vermiyor."',
  mutluSoz: 'Elimi soktum, şemsiyem, kedimin topu ve geçen yılki kurabiye geri geldi! Kurabiyeyi sen al.',
  teslimSatirlari: ['✓ Girdabın üç halkası hizalandı', '✓ Perthro rünü yandı', '✓ Kese geri veriyor'],
  gozlemler: { 'kasa-cizik': 'Kesenin ağzı yıpranmış.' },
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Halka', ad: 'Halka' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { cep: 'Halka', 'cep-run': 'Run' },
  halka: {
    halkalar: [
      { ad: 'Dış girdap', cx: 100, cy: 84, ic: 32, dis: 38, baslangic: 70, hedef: 240, renk: LACI },
      { ad: 'Orta girdap', cx: 100, cy: 84, ic: 19, dis: 24, baslangic: -120, hedef: 120, renk: MOR },
      { ad: 'İç girdap', cx: 100, cy: 84, ic: 5, dis: 11, baslangic: 160, hedef: 0, renk: MOR },
    ],
    metin: {
      ipucu: 'Girdap halkasını sürükleyip çevir, işaret çentiğe gelince bırak', bitti: 'Girdap sakinledi! Sıra Perthro rününde.',
      ilk: 'Dış girdap halkasını tut, işaretini sol alttaki çentiğe çevir', sonra: 'Sıradaki (daha içteki) halkayı çevir', sira: 'Girdap dıştan içe, önce dış halkayı hizala',
    },
  },
  // Perthro (14, saklı şeyler, "kupadaki sır"): kesenin önüne işlenir
  runler: [{ ad: 'Perthro', orta: { x: 412, y: 352 }, olcek: 52, cizgiler: [[[-0.5, -1], [-0.5, 1]], [[-0.5, -1], [0, -0.45], [0.5, -0.95]], [[-0.5, 1], [0, 0.45], [0.5, 0.95]]] }],
};

export const ESYALAR = [BUYULU_OKLAR, CAGIRMA_CANI, IKSIR_KAZANI, BUYU_ELDIVENI, MINYATUR_SATO, MUZIK_KUTUSU, BUYULU_ZIRH, BUYULU_KILIC, ISINLANMA_KOLYESI, CEP_BOYUTU];
