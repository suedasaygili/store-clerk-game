// Müşteri parçaları: türlerin başları, mesleklerin başlıkları ve aksesuarları, yüz ifadeleri.
// Şekiller Sueda'nın beğendiği Python taslağından (docs/superpowers/taslak/musteri-parcalari.py) taşındı.
// Koordinatlar 40 × 46 müşteri pikseli; baş merkezi (20, 17).

export const KONTUR = '#1a1424';
export const BALON = '#f4f0e8';

// ten, koyu (gölge/ağız), goz; sac: saç çizilir mi
export const TUR_RENK = {
  insan: { ten: '#f2c39b', koyu: '#b06a50', goz: '#2a2030', sac: true },
  elf: { ten: '#f6d2b4', koyu: '#c08068', goz: '#2a4a30', sac: true },
  cuce: { ten: '#e8b088', koyu: '#a06048', goz: '#2a2030', sac: true },
  ork: { ten: '#6fa04a', koyu: '#3e6428', goz: '#d03020', sac: true },
  goblin: { ten: '#9cb846', koyu: '#5c7224', goz: '#e8d020', sac: false },
  iskelet: { ten: '#ece6cf', koyu: '#8a8270', goz: '#2a2030', sac: false },
  kertenkele: { ten: '#c8483a', koyu: '#7a2018', goz: '#f0d040', sac: false },
  hayalet: { ten: '#b8d8e8', koyu: '#5a7a90', goz: '#2a3a50', sac: false },
  kedi: { ten: '#e0a050', koyu: '#8a5820', goz: '#2a6a30', sac: false },
};

// --- Tuval yardımcıları (t: { set(x, y, renk), get(x, y) }) ---
export const kutu = (t, c, x, y, w = 1, h = 1) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) t.set(i, j, c);
};
export const elips = (t, c, cx, cy, rx, ry = rx) => {
  for (let y = 0; y < t.h; y++) {
    for (let x = 0; x < t.w; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) t.set(x, y, c);
  }
};

// --- Gövde ---
export function govde(t, v) {
  for (let y = 30; y < t.h; y++) {
    const g = 12 + (y - 30) * 0.6;
    for (let x = 0; x < t.w; x++) {
      const d = Math.abs(x + 0.5 - 20);
      if (d < g) t.set(x, y, d > g - 2 ? v.koyu : v.giysi);
    }
  }
}

/** Kedinin iki kulağı, üst kenarı y'de (4 × 4, iç kulak pembe). */
export function kediKulaklari(t, y) {
  const ten = TUR_RENK.kedi.ten;
  kutu(t, ten, 12, y, 4, 4); kutu(t, ten, 24, y, 4, 4); kutu(t, '#f0b0a0', 13, y + 1, 2, 2); kutu(t, '#f0b0a0', 25, y + 1, 2, 2);
}
// Kapüşon ve şapkaların kulakları örttüğü meslekler: kedide kulaklar başlığın üstünden çıkar (inceleme bulgusu)
export const KULAK_USTTE = new Set(['golge', 'kapusonlu', 'gezgin', 'muhafiz', 'postaci', 'okcu']) // kedi × veba yok;

// --- Baş (tür); göz ve ağız ifadeyle çizilir ---
export function bas(t, tur) {
  const r = TUR_RENK[tur];
  if (tur === 'kedi') kediKulaklari(t, 7);
  if (tur === 'kertenkele') { for (const [x, y] of [[16, 8], [20, 7], [24, 8]]) kutu(t, r.koyu, x, y, 2, 2); }
  elips(t, r.ten, 20, 17, 8, 8.5);
  if (tur === 'elf' || tur === 'goblin') {
    const u = tur === 'goblin' ? 5 : 3;
    for (let k = 0; k < u; k++) { kutu(t, r.ten, 11 - k, 15 - k, 2, 2); kutu(t, r.ten, 27 + k, 15 - k, 2, 2); }
  }
  if (tur === 'kertenkele') { elips(t, '#e07060', 20, 21.5, 5, 3); kutu(t, r.koyu, 18, 19, 1, 1); kutu(t, r.koyu, 21, 19, 1, 1); }
  if (tur === 'iskelet') { kutu(t, r.koyu, 19, 19, 2, 1); for (let x = 17; x < 24; x += 2) kutu(t, r.koyu, x, 23, 1, 2); }
  if (tur === 'ork') { kutu(t, '#fff8e0', 16, 22, 1, 2); kutu(t, '#fff8e0', 23, 22, 1, 2); }
  if (tur === 'kedi') { kutu(t, '#f0e0c0', 10, 20, 3, 1); kutu(t, '#f0e0c0', 27, 20, 3, 1); kutu(t, '#c07a70', 19, 19, 2, 1); }
  if (tur === 'goblin') kutu(t, r.koyu, 19, 19, 2, 2); // iri burun
}

// --- Saç ---
export function sac(t, renk, uzun) {
  elips(t, renk, 20, 12, 9, 5);
  if (uzun) { kutu(t, renk, 11, 12, 3, 16); kutu(t, renk, 26, 12, 3, 16); }
}
export function sakal(t, renk, boy = 10) {
  for (let y = 21; y < 21 + boy; y++) { const w = Math.max(2, 12 - Math.floor((y - 21) / 2) * 2); kutu(t, renk, 20 - w / 2, y, w, 1); }
}

// --- Yüz ifadeleri ---
export const IFADELER = ['normal', 'mutlu', 'memnun', 'uzgun', 'sabirsiz'];
export function yuz(t, tur, ifade) {
  const r = TUR_RENK[tur];
  const goz = r.goz;
  const agiz = r.koyu;
  const goz2 = (y = 17, h = 2) => { kutu(t, goz, 16, y, 2, h); kutu(t, goz, 22, y, 2, h); };
  if (ifade === 'normal') { goz2(); kutu(t, agiz, 19, 21, 2, 1); }
  if (ifade === 'mutlu') {
    for (const x0 of [15, 21]) { kutu(t, goz, x0, 18); kutu(t, goz, x0 + 1, 17, 2, 1); kutu(t, goz, x0 + 3, 18); }
    kutu(t, '#b03a3a', 18, 20); kutu(t, '#b03a3a', 21, 20); kutu(t, '#b03a3a', 19, 21, 2, 1);
    kutu(t, '#f08a8a', 14, 19, 2, 1); kutu(t, '#f08a8a', 24, 19, 2, 1);
  }
  if (ifade === 'memnun') {
    goz2(); kutu(t, '#ffffff', 16, 17); kutu(t, '#ffffff', 22, 17); // gözde parıltı
    kutu(t, agiz, 18, 20); kutu(t, agiz, 19, 21, 2, 1); kutu(t, agiz, 21, 20);
  }
  if (ifade === 'uzgun') {
    goz2(18, 1);
    kutu(t, agiz, 15, 16, 2, 1); kutu(t, agiz, 23, 16, 2, 1);
    kutu(t, agiz, 19, 21, 2, 1); kutu(t, agiz, 18, 22); kutu(t, agiz, 21, 22);
    kutu(t, '#80c0f0', 15, 19, 1, 2);
  }
  if (ifade === 'sabirsiz') {
    kutu(t, agiz, 15, 16, 3, 1); kutu(t, agiz, 22, 16, 3, 1);
    goz2(18, 1); kutu(t, agiz, 18, 21, 4, 1);
  }
}
/** Sabırsız: başın sağında "…" yazan küçük konuşma balonu (Sueda: buhar ❌, balon ✅). */
export function balon(t) {
  kutu(t, KONTUR, 27, 20, 9, 7); kutu(t, BALON, 28, 21, 7, 5); kutu(t, KONTUR, 28, 27, 2, 1);
  for (const x of [29, 31, 33]) kutu(t, KONTUR, x, 23);
}

// --- Mesleklerin başlıkları ve aksesuarları ---
const kapusonArka = (t, renk) => { elips(t, renk, 20, 17, 11, 12); };
const golgele = (t, x0, y0, x1, y1) => { // kapüşon içi gölge: renkleri yarı yarıya koyulaştır
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = t.get(x, y);
    if (c) t.set(x, y, '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.5).toString(16).padStart(2, '0')).join(''));
  }
};

// Her meslek: arka (baştan önce), saç biçimi, on (yüzden sonra)
export const MESLEK_PARCA = {
  cadi: {
    sac: 'uzun',
    on(t, v, tur, varyant) {
      kutu(t, v.baslik, 6, 10, 28, 2);
      for (let i = 0; i < 12; i++) { const w = 12 - i; kutu(t, v.baslik, 20 - Math.floor(w / 2) + Math.floor(i / 3), 9 - i, w, 1); }
      kutu(t, v.bant, 14, 8, 12, 1);
      if (varyant === 1) { kutu(t, '#202030', 31, 28, 5, 4); kutu(t, '#202030', 33, 26, 3, 3); kutu(t, '#f0c040', 36, 27, 2, 1); kutu(t, '#f0f0f0', 34, 27); } // karga
      if (varyant === 2) { kutu(t, '#e09040', 2, 30, 6, 6); kutu(t, '#e09040', 2, 28, 2, 2); kutu(t, '#e09040', 6, 28, 2, 2); kutu(t, '#202020', 3, 31); kutu(t, '#202020', 6, 31); } // kedi
    },
  },
  buyucu: {
    sac: 'kisa',
    on(t, v) {
      kutu(t, v.baslik, 8, 10, 24, 2);
      for (let i = 0; i < 14; i++) { const w = Math.max(1, 13 - i); kutu(t, v.baslik, 20 - Math.floor(w / 2) - Math.floor(i / 5), 9 - i, w, 1); }
      kutu(t, v.bant, 18, 5); kutu(t, v.bant, 21, 2);
      sakal(t, v.sac, 14);
      kutu(t, '#7a5030', 35, 14, 2, 32); elips(t, v.bant, 36, 12, 2.5);
    },
  },
  sovalye: {
    sac: null,
    on(t, v) { // yarım miğfer: alt yüz açık, tür görünür
      for (let y = 0; y < 19; y++) for (let x = 0; x < t.w; x++) if (((x + 0.5 - 20) / 9.5) ** 2 + ((y + 0.5 - 15) / 9) ** 2 <= 1) t.set(x, y, v.baslik);
      kutu(t, v.koyu, 11, 16, 18, 1); kutu(t, KONTUR, 14, 17, 12, 1);
      kutu(t, v.koyu, 19, 17, 2, 4); // burun koruyucu
      for (let i = 0; i < 8; i++) kutu(t, v.bant, 20 + Math.floor(i / 2), 6 - Math.floor(i / 3), 3, 2); // tüy
    },
  },
  okcu: {
    sac: 'kisa',
    arka(t, v) { kapusonArka(t, v.baslik); for (let i = 0; i < 6; i++) kutu(t, v.baslik, 22 + i, 6 - i, 3, 2); },
    on(t, v) { for (let i = 0; i < 14; i++) kutu(t, v.bant, 6 + Math.floor(i / 2), 28 + i, 2, 1); kutu(t, '#e8e0c0', 7, 28, 1, 14); }, // omuzda yay
  },
  soylu: {
    sac: 'uzun',
    on(t, v) {
      kutu(t, v.baslik, 14, 7, 12, 3); for (const x of [14, 18, 22, 25]) kutu(t, v.baslik, x, 5, 1, 2); kutu(t, v.bant, 19, 8, 2, 1);
      kutu(t, v.baslik, 16, 30, 8, 2); kutu(t, v.bant, 19, 31, 2, 1); // yaka
    },
  },
  bahcivan: {
    sac: 'kisa',
    on(t, v) {
      kutu(t, v.baslik, 6, 10, 28, 2); elips(t, v.baslik, 20, 9, 7, 4); kutu(t, v.bant, 13, 10, 14, 1);
      kutu(t, v.bant, 14, 30, 2, 16); kutu(t, v.bant, 24, 30, 2, 16); // tulum askıları
    },
  },
  demirci: {
    sac: 'kisa',
    on(t, v) { kutu(t, v.bant, 11, 11, 18, 1); kutu(t, v.baslik, 13, 33, 14, 13); kutu(t, v.bant, 13, 33, 14, 1); }, // alın bandı, önlük
  },
  tuccar: {
    sac: 'kisa',
    on(t, v) {
      kutu(t, v.baslik, 15, 4, 10, 6); kutu(t, v.bant, 15, 9, 10, 1); kutu(t, v.bant, 24, 2, 1, 3); // fes ve püskül
      for (let i = 0; i < 16; i++) kutu(t, v.bant, 10 + i, 30 + i, 2, 1); // çapraz çanta askısı
    },
  },
  gezgin: {
    sac: 'kisa',
    arka(t, v) { kutu(t, v.bant, 2, 30, 7, 14); kutu(t, v.koyu, 3, 32, 5, 1); }, // sırt çantası
    on(t, v) {
      kutu(t, v.baslik, 5, 10, 30, 2); elips(t, v.baslik, 20, 8, 8, 4); kutu(t, v.bant, 12, 9, 16, 1);
      kutu(t, '#5a3e24', 12, 30, 2, 16); kutu(t, '#5a3e24', 26, 30, 2, 16); // askılar
    },
  },
  golge: {
    sac: null,
    on(t, v) { kutu(t, v.baslik, 11, 7, 18, 9); kutu(t, v.baslik, 12, 20, 16, 7); kutu(t, v.bant, 11, 11, 18, 1); },
  },
  veba: {
    sac: null,
    arka(t, v) { kapusonArka(t, v.baslik); },
    on(t, v) {
      kutu(t, v.baslik, 11, 7, 18, 5); // kapüşon alnı
      for (const x of [15, 21]) { kutu(t, v.bant, x, 16, 4, 1); kutu(t, v.bant, x, 19, 4, 1); kutu(t, v.bant, x, 17, 1, 2); kutu(t, v.bant, x + 3, 17, 1, 2); } // gözlük
      kutu(t, v.bant, 23, 20, 7, 3); kutu(t, v.bant, 28, 22, 4, 2); // gaga
    },
  },
  kapusonlu: {
    sac: null,
    arka(t, v) { kapusonArka(t, v.baslik); },
    on(t, v, tur) {
      kutu(t, v.baslik, 11, 6, 18, 7);
      if (tur !== 'iskelet' && tur !== 'hayalet') golgele(t, 12, 13, 28, 26);
      kutu(t, v.bant, 16, 18, 2, 1); kutu(t, v.bant, 22, 18, 2, 1); // parlayan gözler
    },
  },
  muhafiz: {
    sac: 'kisa',
    on(t, v) {
      elips(t, v.baslik, 20, 10, 9, 5); kutu(t, v.baslik, 8, 11, 24, 2); kutu(t, v.bant, 19, 5, 2, 5);
      kutu(t, '#7a5030', 35, 4, 2, 42); kutu(t, v.bant, 34, 1, 4, 4); // mızrak
    },
  },
  postaci: {
    sac: 'kisa',
    on(t, v) {
      elips(t, v.baslik, 20, 9, 8, 4); kutu(t, v.baslik, 12, 10, 16, 2); kutu(t, KONTUR, 20, 12, 10, 1); kutu(t, v.bant, 18, 7, 4, 2); // kasket
      for (let i = 0; i < 12; i++) kutu(t, '#6a4428', 26 - i, 30 + i, 2, 1); kutu(t, '#8a5a30', 6, 38, 10, 8); kutu(t, v.bant, 9, 40, 4, 2); // çanta
    },
  },
  simyaci: {
    sac: 'kisa',
    on(t, v) {
      for (const x of [14, 21]) { kutu(t, '#a07a40', x, 16, 5, 1); kutu(t, '#a07a40', x, 19, 5, 1); kutu(t, '#a07a40', x, 17, 1, 2); kutu(t, '#a07a40', x + 4, 17, 1, 2); }
      kutu(t, '#a07a40', 19, 17, 2, 1);
      kutu(t, '#e0e8f0', 31, 32, 2, 3); kutu(t, '#e0e8f0', 29, 35, 6, 6); kutu(t, v.bant, 30, 37, 4, 3); // şişe
    },
  },
  yabanci: {
    sac: 'uzun',
    on(t, v) {
      kutu(t, v.baslik, 10, 6, 20, 1); kutu(t, v.baslik, 10, 7, 1, 7); kutu(t, v.baslik, 29, 7, 1, 7);
      kutu(t, v.bant, 9, 13, 3, 5); kutu(t, v.bant, 28, 13, 3, 5);
    },
  },
};
