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

export const ESYALAR = [BUYU_PARSOMENI, BUYULU_MUM, BUYULU_KUPE, BUYULU_SAC_TOKASI];
