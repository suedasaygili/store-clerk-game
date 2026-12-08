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

/** Teslim: eşya Rün ekranındaki gibi, bütün rünleri yanmış (rünü olmayan eşya kendi teslim'ini verir). */
function runTeslim(sahne, alan) {
  const esya = sahne.durum.esya;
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
  kupe: (c) => { // biri parlak yeşil, biri sönük
    for (const dx of [0, 14]) {
      c.halka(8 + dx, 6, 3, 1, 'altin');
      c.cizgi(8 + dx, 10, 8 + dx, 14, 'altin');
      c.poly([[8 + dx, 14], [12 + dx, 21], [8 + dx, 28], [4 + dx, 21]], dx ? 'camSonuk' : 'camYesil');
    }
    c.ust(7, 19, 7, 19, '#ffffff');
  },
};

export const CIZIMLER = Object.fromEntries(Object.entries(KUCUKLER).map(([ad, ops]) => [ad, { kucuk: kucuk(ops), teslim: runTeslim }]));
