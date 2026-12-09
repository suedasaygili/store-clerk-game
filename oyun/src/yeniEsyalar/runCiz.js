// run grubundaki eşyaların Tezgâh küçük resmi ve Teslim çizimi. Anahtar: eşyanın `cizim` alanı.
// { [cizim]: { kucuk(ctx) { /* ESYA boyutunda canvas'a çiz */ }, teslim(sahne, alan) { /* Teslim'de çiz; balonu sahne kurar */ } } }
// Küçük resimler esya_cizim.py'deki 32 × 32 tasarımın kendisi, 12 × 14'e küçültülmüş (bölge çizimiyle aynı gölge ve kontur).
import { bolgeCizim } from './bolgeCiz.js';
import { runCiz } from '../aletler/run/runCiz.js';
import { esyaRunleri, runParcalari } from '../aletler/run/runKurallari.js';

const KUCUK_OLCEK = 12 / 32;

/** 32 × 32 tasarımı 12 × 12'ye küçültüp ESYA tuvaline (12 × 14) bir satır aşağıdan boyar. */
const kucuk = (ops) => (ctx) => {
  const b = bolgeCizim(32, 32, KUCUK_OLCEK);
  ops(b);
  b.boya(ctx, 0, 1);
};

/** Teslim: eşya Rün ekranındaki gibi, bütün rünleri yanmış. Akışında Rün olmayan eşya (bilezik) rünsüz, taşları yerinde çizilir. */
function runTeslim(sahne, alan) {
  const ham = sahne.durum.esya;
  const esya = ham.akis.some((a) => a.sahne === 'Run') ? ham : { ...ham, runler: [] };
  const parcalar = runParcalari(esyaRunleri(esya));
  runCiz(sahne, alan, { kalem: false, anahtar: 'teslim-run', esya }).runleriCiz(parcalar, parcalar.map((_, i) => i));
}

// Tasarımlar: docs/esya-tasarim/esya_cizim.py (aynı koordinatlar)
const KUCUKLER = {
  parsomen: (c) => {
    c.rect(7, 6, 25, 26, 'kagit');
    c.rect(5, 3, 27, 6, 'ahsap');
    c.rect(5, 26, 27, 29, 'ahsap');
    for (const y of [11, 17]) c.cizgi(10, y, 22, y, 'kahve');
    c.elips(19, 22, 2, 2, 'kirmizi');
  },
  mum: (c) => { // fitili kopuk: alevsiz
    c.elips(16, 28, 10, 2, 'bronz');
    c.rect(11, 12, 21, 27, 'krem');
    c.rect(15, 9, 16, 11, 'siyah');
  },
  kupe: (c) => { // biri parlak yeşil, biri sönük (küçük resimde taşlar okunsun diye iri)
    for (const dx of [0, 16]) {
      c.halka(7 + dx, 3, 2, 1, 'altin');
      c.cizgi(7 + dx, 5, 7 + dx, 8, 'altin');
      c.poly([[7 + dx, 8], [14 + dx, 19], [7 + dx, 31], [0 + dx, 19]], dx ? 'camSonuk' : 'camYesil');
    }
    c.ust(5, 15, 5, 15, '#ffffff');
  },
  toka: (c) => {
    c.cizgi(5, 28, 22, 11, 'altin', 2);
    c.elips(23, 8, 6, 5, 'pembe');
    c.elips(23, 8, 2, 2, 'camMor');
    c.elips(17, 5, 2, 2, 'pembe');
  },
  asa: (c) => {
    c.cizgi(6, 26, 21, 11, 'ahsap', 2);
    c.cizgi(5, 27, 8, 24, 'kahve', 2);
    c.poly([[24, 3], [26, 8], [31, 9], [27, 12], [28, 17], [24, 14], [20, 17], [21, 12], [17, 9], [22, 8]], 'sari');
  },
  ayna: (c) => {
    c.rect(14, 22, 17, 30, 'altin');
    c.elips(16, 12, 9, 11, 'altin');
    c.elips(16, 12, 6, 8, 'camMavi');
    c.cizgi(12, 9, 19, 15, 'siyah'); // kara çatlak
  },
  maske: (c) => {
    c.poly([[3, 6], [8, 1], [10, 7]], 'mor');
    c.poly([[29, 6], [24, 1], [22, 7]], 'mor');
    c.poly([[4, 8], [16, 5], [28, 8], [27, 20], [21, 28], [11, 28], [5, 20]], 'krem');
    c.poly([[8, 12], [14, 12], [14, 16], [8, 16]], 'siyah');
    c.poly([[18, 12], [24, 12], [24, 16], [18, 16]], 'siyah');
    c.cizgi(10, 22, 22, 22, 'kirmizi');
  },
  degnek: (c) => { // taşı yerinden oynamış: halkadan biraz kaymış
    c.cizgi(8, 30, 19, 11, 'ahsap', 2);
    c.halka(21, 8, 6, 2, 'kahve');
    c.elips(23, 6, 3, 3, 'camMor');
  },
  muska: (c) => { // taşı düşmüş: ortası boş
    c.cizgi(8, 2, 16, 12, 'altin');
    c.cizgi(24, 2, 16, 12, 'altin');
    c.poly([[16, 11], [24, 19], [16, 29], [8, 19]], 'altin');
    c.poly([[16, 15], [20, 19], [16, 24], [12, 19]], 'siyah');
  },
  'ruh-yuzugu': (c) => { // taşı düşmüş: tabla boş
    c.halka(16, 17, 10, 3, 'gumus');
    c.elips(16, 6, 4, 4, 'gumus');
    c.elips(16, 6, 2, 2, 'siyah');
  },
  bilezik: (c) => { // dört taştan ikisi (sol, alt) düşmüş
    c.halka(16, 16, 13, 4, 'gumus');
    for (const [x, y] of [[16, 4], [27, 16]]) c.elips(x, y, 2, 2, 'camMavi');
    for (const [x, y] of [[5, 16], [16, 28]]) c.elips(x, y, 1, 1, 'siyah');
  },
};

export const CIZIMLER = Object.fromEntries(Object.entries(KUCUKLER).map(([ad, ops]) => [ad, { kucuk: kucuk(ops), teslim: runTeslim }]));
