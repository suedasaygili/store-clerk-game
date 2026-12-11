// Listeden kalan eşyalar, run grubu (saf veri, Phaser yok). Her eşya: esyalar.js'teki alanlar + kisayollar.
// kisayollar: { 'adres-anahtari': 'Sahne' } → ?ekran=adres-anahtari o eşyayı, o sahnede, önceki adımlar bitmiş hâlde açar.
// Rünler HER ZAMAN gerçek Elder Futhark rünleri (docs/referanslar/runler/; çizgi sırası tablodaki oklardan), her eşyada farklı.
// Konumlar çalışma alanında (800 × 560 px); alanlar: eşyanın tıklanınca "eşyada" sayılan kutuları (dışı keçe: alet bırakılır).
// runRenk: rün oyuğunun eşyaya göre rengi (ör. kâğıtta solmuş mürekkep).

const AKIS_RUN = [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }];

/** 24: Büyü parşömeni. Yazısı solmuş; üç rün (Ansuz, Othala, Jera) rün kalemiyle yeniden yazılır. */
export const BUYU_PARSOMENI = {
  id: 'buyu-parsomeni',
  ad: 'Büyü parşömeni',
  adDe: 'Büyü parşömeninde',
  kose: 'run',
  cizim: 'parsomen',
  musteriSozu: '"Yırtıldı, yazısı soldu."',
  mutluSoz: 'Yazı yine okunuyor! Büyüyü bu akşam deneyeceğim.',
  teslimSatirlari: ['✓ Söz rünü yazıldı', '✓ Miras rünü yazıldı', '✓ Hasat rünü yazıldı'],
  akis: AKIS_RUN,
  kusurlar: [],
  kisayollar: { parsomen: 'Run' },
  alanlar: [{ x: 112, y: 44, w: 576, h: 448 }],
  runRenk: { oyuk: '#bfa070', oyukGolge: '#d8c090' },
  runler: [
    { ad: 'Söz', orta: { x: 280, y: 236 }, olcek: 40, cizgiler: [[[-0.4, -1], [-0.4, 1]], [[-0.4, -1], [0.45, -0.45]], [[-0.4, -0.45], [0.45, 0.1]]] }, // Ansuz
    { ad: 'Miras', orta: { x: 400, y: 236 }, olcek: 40, cizgiler: [[[0, -1], [-0.5, -0.4], [0.55, 1]], [[0, -1], [0.5, -0.4], [-0.55, 1]]] }, // Othala
    { ad: 'Hasat', orta: { x: 520, y: 236 }, olcek: 40, cizgiler: [[[-0.1, -1], [-0.6, -0.45], [-0.1, 0.1]], [[0.1, -0.1], [0.6, 0.45], [0.1, 1]]] }, // Jera
  ],
};

/** 25: Büyülü mum. Fitili koptu; gövdedeki Kenaz (meşale) rünü yeniden çizilince alev kendiliğinden yanar. */
export const BUYULU_MUM = {
  id: 'buyulu-mum',
  ad: 'Büyülü mum',
  adDe: 'Büyülü mumda',
  kose: 'run',
  cizim: 'mum',
  musteriSozu: '"Fitili koptu, alevi yanmıyor."',
  mutluSoz: 'Alev yine dans ediyor! Odam büyüyle ışıldayacak.',
  teslimSatirlari: ['✓ Meşale rünü yandı', '✓ Alev yeniden yanıyor'],
  akis: AKIS_RUN,
  kusurlar: [],
  kisayollar: { mum: 'Run' },
  alanlar: [{ x: 224, y: 104, w: 352, h: 404 }],
  runRenk: { oyuk: '#bea482', oyukGolge: '#dccbaa' },
  runler: [{ ad: 'Meşale', orta: { x: 400, y: 348 }, olcek: 52, cizgiler: [[[0.5, -1], [-0.5, 0]], [[-0.5, 0], [0.5, 1]]] }], // Kenaz
};

/** 33: Büyülü küpe. Çiftin biri sönük, biri parlak: sönüğün Fehu (servet, değerli taş) rünü yeniden çizilir, ikisi eşlenir. */
const FEHU = [[[-0.45, -1], [-0.45, 1]], [[-0.45, -0.3], [0.45, -0.9]], [[-0.45, 0.2], [0.45, -0.4]]];
export const BUYULU_KUPE = {
  id: 'buyulu-kupe',
  ad: 'Büyülü küpe',
  adDe: 'Büyülü küpede',
  kose: 'run',
  cizim: 'kupe',
  musteriSozu: '"Biri sönük, biri parlak."',
  mutluSoz: 'İkisi de aynı parlıyor! Tam bir çift oldular.',
  teslimSatirlari: ['✓ Servet rünü yandı', '✓ Küpeler eşlendi'],
  akis: AKIS_RUN,
  kusurlar: [],
  kisayollar: { kupe: 'Run' },
  alanlar: [{ x: 120, y: 48, w: 560, h: 448 }],
  runRenk: { oyuk: '#3e4844', oyukGolge: '#a4b2a8' },
  parlakKupe: { orta: { x: 256, y: 328 } }, // soldaki küpe: aynı rün, baştan ışıkta
  runler: [{ ad: 'Servet', orta: { x: 544, y: 328 }, olcek: 56, cizgiler: FEHU }], // Fehu
};

/** 36: Büyülü saç tokası. Mineli levhadaki Sowilo (güneş, parlaklık) rünü sönmüş; yeniden çizilir. */
export const BUYULU_SAC_TOKASI = {
  id: 'buyulu-sac-tokasi',
  ad: 'Büyülü saç tokası',
  adDe: 'Büyülü saç tokasında',
  kose: 'run',
  cizim: 'toka',
  musteriSozu: '"Tokanın büyüsü saçımı düzleştirmiyor."',
  mutluSoz: 'Saçlarım ipek gibi! Tek tel bile kabarmıyor.',
  teslimSatirlari: ['✓ Güneş rünü yandı', '✓ Toka yine büyülü'],
  akis: AKIS_RUN,
  kusurlar: [],
  kisayollar: { toka: 'Run' },
  alanlar: [{ x: 96, y: 104, w: 592, h: 336 }],
  runRenk: { oyuk: '#9a4a72', oyukGolge: '#f0a8c4' },
  runler: [{ ad: 'Güneş', orta: { x: 432, y: 256 }, olcek: 48, cizgiler: [[[0.35, -1], [-0.35, -0.25], [0.35, 0.25], [-0.35, 1]]] }], // Sowilo
};

/** 1: Asa. Gövdesini kurum (lanet izi) kaplamış: önce süngerle silinir, sonra uçtaki Tiwaz ve Naudiz (ihtiyaç ateşi) yeniden çizilir. */
export const ASA = {
  id: 'asa',
  ad: 'Asa',
  adDe: 'Asada',
  kose: 'run',
  cizim: 'asa',
  musteriSozu: '"Ucundan kıvılcım çıkmıyor."',
  mutluSoz: 'Çat! Kıvılcımlar geri geldi. Kaşlarım bile ürperdi!',
  teslimSatirlari: ['✓ Kurum silindi', '✓ Zafer rünü yandı', '✓ Kıvılcım rünü yandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Sil', ad: 'Sil' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { asa: 'Sil', 'asa-run': 'Run' },
  alanlar: [{ x: 32, y: 200, w: 728, h: 184 }],
  runRenk: { oyuk: '#58341e', oyukGolge: '#b07442' },
  silBaslik: 'KURUM İZİ',
  silIpucu: 'Süngeri al, kurumun üstünde basılı tutup ov',
  silNe: 'kurumu',
  bittiSozu: 'Kurum silindi! Sıra uçtaki rünlerde.',
  lekeRenk: { lanet: '#2a2420', lanetGolge: '#16120e', soluk: '#4e443a', izi: '#6e5e4c' },
  // Kurum: gövde boyunca dalgalı is ve üstünde kısa bir leke (rünlerin üstünü örter)
  lanet: { orta: { x: 452, y: 288 }, olcek: 64, cizgiler: [[[-1.4, -0.1], [-1, 0.3], [-0.55, -0.3], [-0.1, 0.3], [0.35, -0.3], [0.8, 0.3], [1.2, -0.1]], [[-0.4, -0.55], [0.6, -0.5]]] },
  runler: [
    { ad: 'Zafer', orta: { x: 400, y: 288 }, olcek: 34, cizgiler: [[[-0.55, -0.4], [0, -1], [0.55, -0.4]], [[0, -1], [0, 1]]] }, // Tiwaz
    { ad: 'Kıvılcım', orta: { x: 512, y: 288 }, olcek: 34, cizgiler: [[[0, -1], [0, 1]], [[-0.45, -0.5], [0.45, 0.3]]] }, // Naudiz
  ],
};

/** 5: Büyülü ayna. Camına kara bir çatlak büyüsü yapışmış: süngerle silinir, sonra camın ortasına Dagaz (şafak, aydınlık) çizilir. */
export const BUYULU_AYNA = {
  id: 'buyulu-ayna',
  ad: 'Büyülü ayna',
  adDe: 'Büyülü aynada',
  kose: 'run',
  cizim: 'ayna',
  musteriSozu: '"Yansımam çatlak çıkıyor."',
  mutluSoz: 'Yansımam tek parça! Saçımı bile tarayabildim.',
  teslimSatirlari: ['✓ Kara çatlak silindi', '✓ Şafak rünü yandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Sil', ad: 'Sil' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { ayna: 'Sil', 'ayna-run': 'Run' },
  alanlar: [{ x: 136, y: 152, w: 608, h: 304 }],
  runRenk: { oyuk: '#3c7cb4', oyukGolge: '#d6f4ff' },
  silBaslik: 'KARA YANSIMA',
  silIpucu: 'Süngeri al, camdaki kara çatlağın üstünde basılı tutup ov',
  silNe: 'kara çatlağı',
  bittiSozu: 'Kara yansıma silindi! Sıra şafak rününde.',
  lekeRenk: { lanet: '#1e1a2e', lanetGolge: '#0c0a14', soluk: '#4a4a6a', izi: '#9ab8d0' },
  // Kara çatlak: camın ortasından üç kola ayrılan kırık çizgi (gerçek çatlak değil, büyü: silinince cam sağlam)
  lanet: { orta: { x: 336, y: 304 }, olcek: 100, cizgiler: [[[-0.9, -0.6], [-0.4, -0.2], [-0.1, -0.5], [0.3, 0], [0.8, -0.3]], [[-0.4, -0.2], [-0.5, 0.6]], [[0.3, 0], [0.5, 0.7]]] },
  runler: [{ ad: 'Şafak', orta: { x: 336, y: 304 }, olcek: 56, cizgiler: [[[-0.7, 1], [-0.7, -1]], [[-0.7, -1], [0.7, 1], [0.7, -1], [-0.7, 1]]] }], // Dagaz
};

/** 37: Dönüşüm maskesi. Alnında yarım kalmış mor büyü izi var (dönüşümü yarıda kesmiş): süngerle silinir, sonra Ehwaz (değişim) çizilir. */
export const DONUSUM_MASKESI = {
  id: 'donusum-maskesi',
  ad: 'Dönüşüm maskesi',
  adDe: 'Dönüşüm maskesinde',
  kose: 'run',
  cizim: 'maske',
  musteriSozu: '"Yarım dönüştüm, kulaklarım kaldı!"',
  mutluSoz: 'Baştan sona kurt oldum, sonra yine ben! Kulaklar da gitti.',
  teslimSatirlari: ['✓ Yarım büyü silindi', '✓ Dönüşüm rünü yandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Sil', ad: 'Sil' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { maske: 'Sil', 'maske-run': 'Run' },
  alanlar: [{ x: 164, y: 96, w: 472, h: 440 }],
  runRenk: { oyuk: '#bea482', oyukGolge: '#fff8e6' },
  silBaslik: 'YARIM BÜYÜ',
  silIpucu: 'Süngeri al, alındaki mor büyünün üstünde basılı tutup ov',
  silNe: 'yarım kalan büyüyü',
  bittiSozu: 'Yarım büyü silindi! Sıra dönüşüm rününde.',
  // Yarım büyü: alında dalgalı mor iz (rünün yerini örter)
  lanet: { orta: { x: 400, y: 224 }, olcek: 40, cizgiler: [[[-2.5, -0.6], [-1.5, 0.4], [-0.5, -0.6], [0.5, 0.4], [1.5, -0.6], [2.5, 0.4]], [[-1.2, 0.9], [1.2, 0.9]]] },
  runler: [{ ad: 'Dönüşüm', orta: { x: 400, y: 232 }, olcek: 40, cizgiler: [[[-0.8, 1], [-0.8, -1]], [[-0.8, -1], [0, -0.2], [0.8, -1]], [[0.8, -1], [0.8, 1]]] }], // Ehwaz
};

/** 2: Değnek. Ucundaki halkada oturan mor taş yerinden oynamış: Taş yuvasında oturtulur, sonra sapa Eihwaz (porsuk ağacı: değneklerin ağacı) çizilir. */
export const DEGNEK = {
  id: 'degnek',
  ad: 'Değnek',
  adDe: 'Değnekte',
  kose: 'run',
  cizim: 'degnek',
  musteriSozu: '"Tepedeki taş yerinden oynadı."',
  mutluSoz: 'Taş sapasağlam! Bir sallayınca mor ışık saçıyor.',
  teslimSatirlari: ['✓ Taş yuvaya oturdu', '✓ Porsuk rünü yandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Tas', ad: 'Taş yuvası' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { degnek: 'Tas', 'degnek-run': 'Run' },
  alanlar: [{ x: 32, y: 208, w: 672, h: 192 }],
  runRenk: { oyuk: '#58341e', oyukGolge: '#b07442' },
  // Taş yuvası (sanat pikseli): uçtaki halkanın ortası; tırnaklar taşın köşelerinde halkaya değer
  tasYuvasi: { yuvalar: [{ cx: 152, cy: 78 }], tas: { w: 22, h: 22, malzeme: 'camMor' }, ne: 'değneğin', bittiSozu: 'Taş yerinde! Sıra saptaki ründe.' },
  runler: [{ ad: 'Porsuk', orta: { x: 288, y: 304 }, olcek: 34, cizgiler: [[[0, -1], [0, 1]], [[0, -1], [0.45, -0.6]], [[0, 1], [-0.45, 0.6]]] }], // Eihwaz
};

/** 7: Büyülü muska. Altın baklava muskanın yeşil taşı düşmüş: Taş yuvasında oturtulur, sonra altına Berkano (şifa, koruyan büyüme) çizilir. */
export const BUYULU_MUSKA = {
  id: 'buyulu-muska',
  ad: 'Büyülü muska',
  adDe: 'Büyülü muskada',
  kose: 'run',
  cizim: 'muska',
  musteriSozu: '"Taşı düştü."',
  mutluSoz: 'Taşı yerinde, koruması geri geldi! Artık kâbus görmem.',
  teslimSatirlari: ['✓ Taş yuvaya oturdu', '✓ Şifa rünü yandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Tas', ad: 'Taş yuvası' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { muska: 'Tas', 'muska-run': 'Run' },
  alanlar: [{ x: 160, y: 88, w: 480, h: 456 }],
  runRenk: { oyuk: '#a4621e', oyukGolge: '#ffe278' },
  tasYuvasi: { yuvalar: [{ cx: 100, cy: 76 }], tas: { w: 20, h: 24, malzeme: 'camYesil' }, ne: 'muskanın', bittiSozu: 'Taş yerinde! Sıra alttaki ründe.' },
  runler: [{ ad: 'Şifa', orta: { x: 400, y: 448 }, olcek: 40, cizgiler: [[[-0.5, -1], [-0.5, 1]], [[-0.5, -1], [0.55, -0.5], [-0.5, 0]], [[-0.5, 0], [0.55, 0.5], [-0.5, 1]]] }], // Berkano
};

/** 34: Ruh bağı yüzüğü. Gümüş yüzüğün camgöbeği taşı düşünce bağ kopmuş: taş oturtulur, halkanın altına Gebo (bağ, karşılıklı armağan) çizilir. */
export const RUH_BAGI_YUZUGU = {
  id: 'ruh-bagi-yuzugu',
  ad: 'Ruh bağı yüzüğü',
  adDe: 'Ruh bağı yüzüğünde',
  kose: 'run',
  cizim: 'ruh-yuzugu',
  musteriSozu: '"Bağ koptu, artık hissetmiyorum."',
  mutluSoz: 'İşte! Kalbim yine onunla birlikte atıyor.',
  teslimSatirlari: ['✓ Taş yuvaya oturdu', '✓ Can bağı rünü yandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Tas', ad: 'Taş yuvası' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { 'ruh-yuzugu': 'Tas', 'ruh-yuzugu-run': 'Run' },
  alanlar: [{ x: 216, y: 96, w: 368, h: 424 }],
  runRenk: { oyuk: '#687088', oyukGolge: '#e6ecf5' },
  tasYuvasi: { yuvalar: [{ cx: 100, cy: 40 }], tas: { w: 18, h: 18, malzeme: 'camgobegi' }, ne: 'yüzüğün', bittiSozu: 'Taş yerinde! Sıra halkadaki ründe.' },
  runler: [{ ad: 'Can bağı', orta: { x: 400, y: 464 }, olcek: 28, cizgiler: [[[-0.6, -1], [0.6, 1]], [[0.6, -1], [-0.6, 1]]] }], // Gebo
};

/** 32: Büyülü bilezik. Gümüş bileziğin dört mavi taşından ikisi düşmüş: iki taş sırayla Taş yuvasında oturtulur (rün yok). */
export const BUYULU_BILEZIK = {
  id: 'buyulu-bilezik',
  ad: 'Büyülü bilezik',
  adDe: 'Büyülü bilezikte',
  kose: 'run',
  cizim: 'bilezik',
  musteriSozu: '"İki taşı düştü."',
  mutluSoz: 'Dört taş da yerinde, bileğimde ışıl ışıl!',
  teslimSatirlari: ['✓ İki taş yuvaya oturdu', '✓ Tırnaklar karşılıklı kapandı'],
  akis: [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Tas', ad: 'Taş yuvası' }, { sahne: 'Teslim', ad: 'Hazır' }],
  kusurlar: [],
  kisayollar: { bilezik: 'Tas' },
  alanlar: [{ x: 184, y: 64, w: 432, h: 432 }],
  // Boş iki yuva (soldaki ve alttaki) sırayla doldurulur; üstteki ve sağdaki taş sağlam (hep çizili)
  tasYuvasi: {
    yuvalar: [{ cx: 56, cy: 72 }, { cx: 100, cy: 116 }],
    saglam: [{ cx: 100, cy: 28 }, { cx: 144, cy: 72 }],
    tas: { w: 16, h: 14, malzeme: 'camMavi' },
    ne: 'bileziğin',
    bittiSozu: 'Dört taş da yerinde! Hazır tepsisine koyabilirsin.',
  },
};

export const ESYALAR = [BUYU_PARSOMENI, BUYULU_MUM, BUYULU_KUPE, BUYULU_SAC_TOKASI, ASA, BUYULU_AYNA, DONUSUM_MASKESI, DEGNEK, BUYULU_MUSKA, RUH_BAGI_YUZUGU, BUYULU_BILEZIK];
