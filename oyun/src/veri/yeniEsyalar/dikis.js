// Listeden kalan eşyalar, dikis grubu (saf veri, Phaser yok). Her eşya: esyalar.js'teki alanlar + kisayollar.
// kisayollar: { 'adres-anahtari': 'Sahne' } → ?ekran=adres-anahtari o eşyayı, o sahnede, önceki adımlar bitmiş hâlde açar.
// dikis.delikler: Dikiş ekranındaki delikler (sanat pikseli, 200 × 140 çalışma alanında), zikzak sırasıyla:
// çift indeks bir yan, tek indeks öbür yan. Her eşyanın yırtığı kendi yerinde ve şeklinde (pelerinin kopyası değil).

const GELEN = { sahne: 'Tezgah', ad: 'Gelen' };
const DIKIS = { sahne: 'Dikis', ad: 'Dikiş' };
const HAZIR = { sahne: 'Teslim', ad: 'Hazır' };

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
  bittiSozu: 'Sayfalar cilde dikildi: hazır tepsisine koy',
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
  bittiSozu: 'Kesenin dibi dikildi: hazır tepsisine koy',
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

export const ESYALAR = [BUYU_KITABI, MALZEME_KESESI];
