// Listeden kalan eşyalar, dikis grubu (saf veri, Phaser yok). Her eşya: esyalar.js'teki alanlar + kisayollar.
// kisayollar: { 'adres-anahtari': 'Sahne' } → ?ekran=adres-anahtari o eşyayı, o sahnede, önceki adımlar bitmiş hâlde açar.
// dikis.delikler: Dikiş ekranındaki delikler (sanat pikseli, 200 × 140 çalışma alanında), zikzak sırasıyla:
// çift indeks bir yan, tek indeks öbür yan. Her eşyanın yırtığı kendi yerinde ve şeklinde (pelerinin kopyası değil).

const GELEN = { sahne: 'Tezgah', ad: 'Gelen' };
const DIKIS = { sahne: 'Dikis', ad: 'Dikiş' };
const HAZIR = { sahne: 'Teslim', ad: 'Hazır' };
const RUN = { sahne: 'Run', ad: 'Rün' };

/** İki yanın delikleri sırayla birleşir: [a0, b0, a1, b1, …]. */
const zikzak = (a, b) => a.flatMap((p, i) => [p, b[i]]);

/** 3 Büyü kitabı: açık kitabın sol sayfa destesi cilt sırtından kopmuş; sırt boyunca kaydırmalı (merdiven) dikiş. */
export const BUYU_KITABI = {
  id: 'buyu-kitabi',
  ad: 'Büyü kitabı',
  adDe: 'Büyü kitabında',
  kose: 'kagit',
  cizim: 'buyu-kitabi',
  musteriSozu: '"Sayfaları koptu, büyüler karıştı."',
  mutluSoz: 'Sayfalar yerinde! Büyüler yine sırayla okunuyor.',
  teslimSatirlari: ['✓ Sayfalar cilde dikildi', '✓ Büyüler yine sırada'],
  gozlemler: { gevsek: 'Bir sayfa hâlâ biraz oynuyor.' },
  bittiSozu: 'Sayfalar cilde dikildi! Hazır tepsisine koyabilirsin.',
  akis: [GELEN, DIKIS, HAZIR],
  kusurlar: [],
  kisayollar: { kitap: 'Dikis' },
  dikis: {
    sira: 'sayfa, sırt, sayfa…',
    delikler: zikzak(
      [0, 1, 2, 3, 4, 5].map((i) => ({ x: 89, y: 24 + i * 12 })), // kopan sayfaların kenarı
      [0, 1, 2, 3, 4, 5].map((i) => ({ x: 100, y: 30 + i * 12 })), // cilt sırtı (yarım aralık aşağıda)
    ),
  },
};

/** 28 Büyü malzemeleri kesesi: deri kesenin dibi delinmiş; deliğin iki yanından kavisli bağlanır. */
export const MALZEME_KESESI = {
  id: 'malzeme-kesesi',
  ad: 'Büyü malzemeleri kesesi',
  adDe: 'Malzeme kesesinde',
  kose: 'kagit',
  cizim: 'malzeme-kesesi',
  musteriSozu: '"Dibi delindi, malzemeler döküldü."',
  mutluSoz: 'Dibi sapasağlam! Tek bir kök bile düşmez artık.',
  teslimSatirlari: ['✓ Kesenin dibi dikildi', '✓ Malzemeler içinde kalıyor'],
  gozlemler: { gevsek: 'Dipte küçük bir aralık kalmış, toz sızıyor.' },
  bittiSozu: 'Kesenin dibi dikildi! Hazır tepsisine koyabilirsin.',
  akis: [GELEN, DIKIS, HAZIR],
  kusurlar: [],
  kisayollar: { kese: 'Dikis' },
  dikis: {
    delikler: zikzak(
      [{ x: 87, y: 88 }, { x: 84, y: 99 }, { x: 87, y: 110 }], // deliğin solu (kavisli)
      [{ x: 113, y: 88 }, { x: 116, y: 99 }, { x: 113, y: 110 }], // deliğin sağı
    ),
  },
};

/** 40 Büyülü el çantası: sapın sağ ucu kulağından kopmuş; sap ucuyla çanta kulağı üst üste kaydırmalı dikilir. */
export const EL_CANTASI = {
  id: 'el-cantasi',
  ad: 'Büyülü el çantası',
  adDe: 'El çantasında',
  kose: 'kagit',
  cizim: 'el-cantasi',
  musteriSozu: '"Sapı koptu."',
  mutluSoz: 'Sapı yerinde! Yine kolumda sallanır.',
  teslimSatirlari: ['✓ Sap kulağına dikildi', '✓ Çanta yine taşınıyor'],
  gozlemler: { gevsek: 'Sap biraz oynuyor, bir dikiş gevşek.' },
  bittiSozu: 'Sap dikildi! Hazır tepsisine koyabilirsin.',
  akis: [GELEN, DIKIS, HAZIR],
  kusurlar: [],
  kisayollar: { canta: 'Dikis' },
  dikis: {
    sira: 'sap, kulak, sap…',
    delikler: zikzak(
      [116, 128, 140].map((x) => ({ x, y: 38 })), // kopan sapın ucu
      [122, 134, 146].map((x) => ({ x, y: 50 })), // çantanın sağ kulağı
    ),
  },
};

/** 38 Büyülü çizme: topuktaki kanat kopmuş, yanında duruyor; kanadın kökü topuğa çapraz dikilir. */
export const BUYULU_CIZME = {
  id: 'buyulu-cizme',
  ad: 'Büyülü çizme',
  adDe: 'Büyülü çizmede',
  kose: 'kagit',
  cizim: 'buyulu-cizme',
  musteriSozu: '"Kanadı koptu, uçamıyorum."',
  mutluSoz: 'Kanadı yerinde! Hop, yine havadayım.',
  teslimSatirlari: ['✓ Kanat topuğa dikildi', '✓ Çizme yine uçuyor'],
  gozlemler: { gevsek: 'Kanat biraz sallanıyor, bir dikiş gevşek.' },
  bittiSozu: 'Kanat dikildi! Hazır tepsisine koyabilirsin.',
  akis: [GELEN, DIKIS, HAZIR],
  kusurlar: [],
  kisayollar: { cizme: 'Dikis' },
  dikis: {
    sira: 'kanat, topuk, kanat…',
    delikler: zikzak(
      [0, 1, 2, 3].map((i) => ({ x: 60 - i * 3, y: 50 + i * 12 })), // kanadın kökü (çapraz)
      [0, 1, 2, 3].map((i) => ({ x: 76, y: 50 + i * 12 })), // topuk
    ),
  },
};

/** 39 Görünmezlik peçesi: tülde yatay bir delik; görünmez (soluk) iplikle üstü ve altı sırayla dikilir. */
export const GORUNMEZLIK_PECESI = {
  id: 'gorunmezlik-pecesi',
  ad: 'Görünmezlik peçesi',
  adDe: 'Görünmezlik peçesinde',
  kose: 'kagit',
  cizim: 'gorunmezlik-pecesi',
  musteriSozu: '"Delik var, delikten görünüyorum."',
  mutluSoz: 'Hiç görünmüyorum, değil mi? …Değil mi?',
  teslimSatirlari: ['✓ Delik görünmez iplikle dikildi', '✓ Peçe yine gizliyor'],
  gozlemler: { gevsek: 'Bir dikiş gevşek, bir parmağım görünüyor.' },
  bittiSozu: 'Delik dikildi, hiç belli olmuyor! Hazır tepsisine koyabilirsin.',
  akis: [GELEN, DIKIS, HAZIR],
  kusurlar: [],
  kisayollar: { pece: 'Dikis' },
  dikis: {
    sira: 'üst, alt, üst…',
    delikler: zikzak(
      [70, 80, 90, 100].map((x) => ({ x, y: 52 })), // deliğin üstü
      [70, 80, 90, 100].map((x) => ({ x, y: 68 })), // deliğin altı
    ),
  },
};

/** 13 Yay: kiriş ortadan kopmuş; iki ucu üst üste getirilip uçlar boyunca bağlanır (Ger istasyonu yok: Dikiş). */
export const YAY = {
  id: 'yay',
  ad: 'Yay',
  adDe: 'Yayda',
  kose: 'kagit',
  cizim: 'yay',
  musteriSozu: '"Kirişi koptu."',
  mutluSoz: 'Kiriş gergin! Okum yine hedefi bulur.',
  teslimSatirlari: ['✓ Kirişin uçları bağlandı', '✓ Yay yine geriliyor'],
  gozlemler: { gevsek: 'Kirişte bir bağ gevşek, tıngırdıyor.' },
  bittiSozu: 'Kiriş bağlandı! Hazır tepsisine koyabilirsin.',
  akis: [GELEN, DIKIS, HAZIR],
  kusurlar: [],
  kisayollar: { yay: 'Dikis' },
  dikis: {
    sira: 'üst uç, alt uç, üst uç…',
    delikler: zikzak(
      [[67, 48], [66, 59], [65, 70], [64, 81]].map(([x, y]) => ({ x, y })), // üstten sarkan uç
      [[81, 48], [80, 59], [78, 70], [77, 81]].map(([x, y]) => ({ x, y })), // alttan gelen uç
    ),
  },
};

/** 4 Kara kitap (grimoire): kilidi kırılınca kapak çırpınıp köşeden çapraz yırtılmış; önce yırtık dikilir, sonra
 *  kilit mührüne Thurisaz rünü (Elder Futhark 3: diken, kapı, koruma) yeniden çizilir. */
export const KARA_KITAP = {
  id: 'kara-kitap',
  ad: 'Kara kitap',
  adDe: 'Kara kitapta',
  kose: 'kagit',
  cizim: 'kara-kitap',
  musteriSozu: '"Kilidi kırıldı, kendi kendine açılıyor!"',
  mutluSoz: 'Kapağı sımsıkı kapalı. Ohh, sonunda sessizlik.',
  teslimSatirlari: ['✓ Kapaktaki yırtık dikildi', '✓ Kilit mührü yine parlıyor'],
  gozlemler: { gevsek: 'Kapağın köşesi biraz kalkık, bir dikiş gevşek.' },
  bittiSozu: 'Kapak dikildi! Sıra kilit mührünün rününde.',
  akis: [GELEN, DIKIS, RUN, HAZIR],
  kusurlar: [],
  kisayollar: { 'kara-kitap': 'Dikis', 'kara-kitap-run': 'Run' },
  dikis: {
    sira: 'alt yan, üst yan…',
    // yırtık sol üst köşeden sağa aşağı iner; yanlar yırtığın altı (sol) ve üstü (sağ)
    delikler: zikzak(
      [0, 1, 2, 3, 4].map((i) => ({ x: 59 + i * 11, y: 33 + i * 11 })),
      [0, 1, 2, 3, 4].map((i) => ({ x: 69 + i * 11, y: 23 + i * 11 })),
    ),
  },
  // Thurisaz: önce dik çizgi, sonra ortadan sağa üçgen çıkıntı (rün tablosundaki çizim sırası)
  runler: [{ ad: 'Mühür', orta: { x: 472, y: 376 }, olcek: 52, cizgiler: [[[0, -1], [0, 1]], [[0, -0.5], [0.55, 0], [0, 0.5]]] }],
};

/** 48 Konuşan bebek: sağ kolu omuzdan sökülmüş; önce kol omuz kavisi boyunca dikilir, sonra göğsündeki ses
 *  madalyonuna Ansuz rünü (Elder Futhark 4: ağız, söz) yeniden çizilir, bebek yine konuşur. */
export const KONUSAN_BEBEK = {
  id: 'konusan-bebek',
  ad: 'Konuşan bebek',
  adDe: 'Konuşan bebekte',
  kose: 'kagit',
  cizim: 'konusan-bebek',
  musteriSozu: '"Artık konuşmuyor, kolu da sökük."',
  mutluSoz: '"Merhaba!" dedi! Kolu da yerinde, sarılabiliyor.',
  teslimSatirlari: ['✓ Kol omza dikildi', '✓ Ses rünü parlıyor, bebek konuşuyor'],
  gozlemler: { gevsek: 'Kolu biraz sarkık, bir dikiş gevşek.' },
  bittiSozu: 'Kol dikildi! Sıra ses rününde.',
  akis: [GELEN, DIKIS, RUN, HAZIR],
  kusurlar: [],
  kisayollar: { bebek: 'Dikis', 'bebek-run': 'Run' },
  dikis: {
    sira: 'gövde, kol, gövde…',
    delikler: zikzak(
      [[125, 62], [128, 73], [128, 84], [125, 95]].map(([x, y]) => ({ x, y })), // omuz (kavisli)
      [[141, 62], [144, 73], [144, 84], [141, 95]].map(([x, y]) => ({ x, y })), // kolun ucu
    ),
  },
  // Ansuz: önce dik çizgi, sonra tepeden ve ortadan sağa aşağı iki paralel kol (rün tablosundaki sıra)
  runler: [{
    ad: 'Ses', orta: { x: 400, y: 364 }, olcek: 44,
    cizgiler: [[[-0.3, -1], [-0.3, 1]], [[-0.3, -1], [0.4, -0.45]], [[-0.3, -0.35], [0.4, 0.2]]],
  }],
};

export const ESYALAR = [BUYU_KITABI, MALZEME_KESESI, EL_CANTASI, BUYULU_CIZME, GORUNMEZLIK_PECESI, YAY, KARA_KITAP, KONUSAN_BEBEK];
