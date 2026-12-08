// Listeden kalan eşyalar, run grubu (saf veri, Phaser yok). Her eşya: esyalar.js'teki alanlar + kisayollar.
// kisayollar: { 'adres-anahtari': 'Sahne' } → ?ekran=adres-anahtari o eşyayı, o sahnede, önceki adımlar bitmiş hâlde açar.
// Rünler HER ZAMAN gerçek Elder Futhark rünleri (docs/referanslar/runler/; çizgi sırası tablodaki oklardan), her eşyada farklı.
// Konumlar çalışma alanında (800 × 560 px); alanlar: eşyanın tıklanınca "eşyada" sayılan kutuları (dışı keçe: alet bırakılır).
// runRenk: rün oyuğunun eşyaya göre rengi (ör. kâğıtta solmuş mürekkep).

const AKIS_RUN = [{ sahne: 'Tezgah', ad: 'Gelen' }, { sahne: 'Run', ad: 'Rün' }, { sahne: 'Teslim', ad: 'Hazır' }];

/** 24: Büyü parşömeni. Yazısı solmuş; üç rün (Ansuz, Raidho, Jera) rün kalemiyle yeniden yazılır. */
export const BUYU_PARSOMENI = {
  id: 'buyu-parsomeni',
  ad: 'Büyü parşömeni',
  adDe: 'Büyü parşömeninde',
  kose: 'run',
  cizim: 'parsomen',
  musteriSozu: '"Yırtıldı, yazısı soldu."',
  mutluSoz: 'Yazı yine okunuyor! Büyüyü bu akşam deneyeceğim.',
  teslimSatirlari: ['✓ Söz rünü yazıldı', '✓ Yol rünü yazıldı', '✓ Hasat rünü yazıldı'],
  akis: AKIS_RUN,
  kusurlar: [],
  kisayollar: { parsomen: 'Run' },
  alanlar: [{ x: 112, y: 44, w: 576, h: 448 }],
  runRenk: { oyuk: '#bfa070', oyukGolge: '#d8c090' },
  runler: [
    { ad: 'Söz', orta: { x: 280, y: 236 }, olcek: 40, cizgiler: [[[-0.4, -1], [-0.4, 1]], [[-0.4, -1], [0.45, -0.45]], [[-0.4, -0.45], [0.45, 0.1]]] }, // Ansuz
    { ad: 'Yol', orta: { x: 400, y: 236 }, olcek: 40, cizgiler: [[[-0.45, -1], [-0.45, 1]], [[-0.45, -1], [0.4, -0.5], [-0.45, 0], [0.45, 1]]] }, // Raidho
    { ad: 'Hasat', orta: { x: 520, y: 236 }, olcek: 40, cizgiler: [[[-0.1, -1], [-0.6, -0.45], [-0.1, 0.1]], [[0.1, -0.1], [0.6, 0.45], [0.1, 1]]] }, // Jera
  ],
};

export const ESYALAR = [BUYU_PARSOMENI];
