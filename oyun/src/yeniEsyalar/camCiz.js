// cam grubundaki eşyaların Tezgâh küçük resmi ve Teslim çizimi. Anahtar: eşyanın `cizim` alanı.
// { [cizim]: { kucuk(ctx) { /* ESYA boyutunda canvas'a çiz */ }, teslim(sahne, alan) { /* Teslim'de çiz; balonu sahne kurar */ } } }
import { alaniCiz, kureSanati, esyaSecenegi, kusurTuvali } from '../aletler/incele/kureCiz.js';
import { gorunenKusurlar } from '../mekanik/dondurme.js';
import { buyumusKusurlar } from '../aletler/sabitle/sabitleKurallari.js';
import { lekeCiz } from '../aletler/doldur/doldurCiz.js';
import { M, KONTUR } from './camGovde.js';

const IZ_YARICAP = 14; // Onar'daki aşırı ısı izi (TeslimSahnesi ile aynı)
const ESYA = { w: 12, h: 14 };

/**
 * Küçük resim: renk(x, y) her piksel için renk ya da null döner; dolu piksellerin boş komşuları koyu kontur olur
 * (esya_cizim.py'deki gibi kendiliğinden kontur).
 */
function kucukBoya(c, renk) {
  const dolu = [];
  for (let y = 0; y < ESYA.h; y++) for (let x = 0; x < ESYA.w; x++) dolu.push(renk(x, y));
  const al = (x, y) => (x >= 0 && y >= 0 && x < ESYA.w && y < ESYA.h ? dolu[y * ESYA.w + x] : null);
  for (let y = 0; y < ESYA.h; y++) {
    for (let x = 0; x < ESYA.w; x++) {
      const r = al(x, y);
      c.fillStyle = r ?? KONTUR;
      if (r || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => al(x + dx, y + dy))) c.fillRect(x, y, 1, 1);
    }
  }
}
/** Üç tonlu dolgu: sol üst kenar açık, sağ alt kenar koyu (içerde mi? fonksiyonuna göre). */
const uctonlu = (ici, [acik, ana, koyu]) => (x, y) => {
  if (!ici(x, y)) return null;
  if (!ici(x + 1, y) || !ici(x, y + 1)) return koyu;
  if (!ici(x - 1, y) || !ici(x, y - 1)) return acik;
  return ana;
};
const birlestir = (...katmanlar) => (x, y) => { for (const k of katmanlar) { const r = k(x, y); if (r) return r; } return null; };
const ucgenIcinde = (x, y, [a, b, c]) => {
  const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  const n = [x + 0.5, y + 0.5];
  const d1 = s(n, a, b); const d2 = s(n, b, c); const d3 = s(n, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};
const dortgenIcinde = (x, y, a, b, c, d) => ucgenIcinde(x, y, [a, b, c]) || ucgenIcinde(x, y, [a, c, d]);

/**
 * Teslim: gövde masada (ya da ayağında), kırıklar amber dikişle kapalı, lekeler gitmiş; kalıcı izler (aşırı ısı, çizik,
 * taşma) görünür. sahne.teslimGovdesi testler için.
 */
export function govdeTeslim(sahne, alan) {
  const { durum } = sahne;
  const kure = durum.esya.kure;
  const secenek = esyaSecenegi(durum);
  alaniCiz(sahne, alan, kure, secenek);
  const resim = kureSanati(sahne, alan, kure, secenek);
  const aci = sahne.aci ?? 0;
  resim.ciz(aci);
  const kusurlar = buyumusKusurlar(durum.esya.kusurlar, durum.hasarlar)
    .filter((k) => k.onarilir)
    .map((k) => ({ ...k, renk: 'onarildi' }));
  const izler = durum.hasarlar
    .filter((h) => typeof h === 'object' && h.boylam !== undefined)
    .map((h, i) => ({ id: `iz-${i}`, boylam: h.boylam, enlem: h.enlem, r: IZ_YARICAP, ...(h.tur === 'cizik' ? { renk: 'cizik' } : {}) }));
  kusurTuvali(sahne, alan, 'teslim-kusurlar').ciz(gorunenKusurlar([...kusurlar, ...izler], aci, kure), aci, kure);
  if (durum.hasarlar.some((h) => h.tur === 'tasma')) lekeCiz(sahne, { x: alan.x + kure.x, y: alan.y + kure.y }, kure.r, secenek.govde?.sivi);
  sahne.teslimGovdesi = { kure, aci };
}

export const CIZIMLER = {
  'kristal-parca': {
    kucuk(c) { // üç kristal kıymığı: mor, camgöbeği, mor
      kucukBoya(c, birlestir(
        (x, y) => (x === 5 && y === 3 ? '#fffff0' : null),
        uctonlu((x, y) => dortgenIcinde(x, y, [4, 13], [5, 2], [7, 1], [8, 13]), M.camgobegi),
        uctonlu((x, y) => dortgenIcinde(x, y, [1, 13], [2, 6], [4, 4], [4, 13]), M.camMor),
        uctonlu((x, y) => dortgenIcinde(x, y, [8, 13], [9, 7], [11, 8], [11, 13]), M.camMor),
      ));
    },
    teslim: govdeTeslim,
  },
  'deger-tas': {
    kucuk(c) { // kırmızı kesme taş: üstte koyu tabla, iki parıltı
      const ici = (x, y) => dortgenIcinde(x, y, [3, 2], [9, 2], [12, 6], [6, 13]) || ucgenIcinde(x, y, [[0, 6], [3, 2], [6, 13]]);
      kucukBoya(c, birlestir(
        (x, y) => ((x === 4 && y === 3) || (x === 5 && y === 4) ? '#fffff0' : null),
        uctonlu((x, y) => ici(x, y) && y <= 5 && x >= 3 && x <= 8, M.kirmizi),
        uctonlu(ici, M.camKirmizi),
      ));
    },
    teslim: govdeTeslim,
  },
  'ejder-yumurta': {
    kucuk(c) { // yeşil yumurta, koyu benekler, parıltı
      const ici = (x, y) => ((x + 0.5 - 6) / 5.6) ** 2 + ((y + 0.5 - 7.6) / 6.6) ** 2 <= 1 - (y < 7 ? ((7 - y) / 7) ** 2 * 0.25 * ((x + 0.5 - 6) / 5.6) ** 2 * 4 : 0);
      const benek = (x, y) => [[4, 4], [7, 6], [4, 9], [8, 10]].some(([bx, by]) => (x === bx || x === bx + 1) && y === by);
      kucukBoya(c, birlestir(
        (x, y) => (x === 3 && y === 3 ? '#fffff0' : null),
        (x, y) => (ici(x, y) && benek(x, y) ? M.koyuYesil[1] : null),
        uctonlu(ici, M.ejderha),
      ));
    },
    teslim: govdeTeslim,
  },
  'bag-kristal': {
    kucuk(c) { // camgöbeği baklava kristal, üstü açık mavi, sarı öz, bronz kaide
      const ici = (x, y) => dortgenIcinde(x, y, [6, 0], [10, 5], [6, 12], [2, 5]);
      kucukBoya(c, birlestir(
        (x, y) => (x === 6 && y === 6 ? '#fffff0' : (x === 5 || x === 6) && (y === 6 || y === 7) ? M.sari[1] : null),
        uctonlu((x, y) => y >= 12 && x >= 2 && x <= 9, M.bronz),
        uctonlu((x, y) => ici(x, y) && y <= 5, ['#d6f4ff', '#7ec8ec', '#3c7cb4']),
        uctonlu(ici, M.camgobegi),
      ));
    },
    teslim: govdeTeslim,
  },
  'murekkep-sise': {
    kucuk(c) { // kare cam şişe, lacivert mürekkep, siyah kapak, kemik tüy kalem
      kucukBoya(c, birlestir(
        (x, y) => (x === 3 && y === 6 ? '#fffff0' : null),
        (x, y) => ((x === 8 && y === 2) || (x === 9 && y === 1) || (x === 10 && y === 0) ? M.kemik[0] : null),
        uctonlu((x, y) => x >= 3 && x <= 8 && y >= 3 && y <= 4, M.siyah),
        uctonlu((x, y) => x >= 2 && x <= 9 && y >= 8 && y <= 12, M.lacivert),
        uctonlu((x, y) => x >= 1 && x <= 10 && y >= 5 && y <= 13, M.camSaydam),
      ));
    },
    teslim: govdeTeslim,
  },
  'simya-sise': {
    kucuk(c) { // konik simya şişesi: krem tıpa, dar boyun, altta yeşil karışım, iki kabarcık
      const govde = (x, y) => y >= 5 && y <= 13 && Math.abs(x + 0.5 - 6) <= 1.5 + (y - 5) * 0.6;
      kucukBoya(c, birlestir(
        (x, y) => ((x === 4 && y === 11) || (x === 7 && y === 12) ? '#fffff0' : null),
        uctonlu((x, y) => x >= 4 && x <= 7 && y >= 0 && y <= 1, M.krem),
        uctonlu((x, y) => govde(x, y) && y >= 9, M.camYesil),
        uctonlu((x, y) => govde(x, y) || (x >= 5 && x <= 6 && y >= 2 && y <= 4), M.camSaydam),
      ));
    },
    teslim: govdeTeslim,
  },
  'ani-sise': {
    kucuk(c) { // omuzlu şişe: kahve mantar, içinde pembe, camgöbeği ve sarı anı topları
      const govde = (x, y) => (y >= 5 && y <= 13 && x >= 1 && x <= 10 && !(y === 5 && (x < 3 || x > 8)));
      kucukBoya(c, birlestir(
        (x, y) => ((x === 3 || x === 4) && (y === 9 || y === 10) ? M.pembe[1] : null),
        (x, y) => (x === 7 && (y === 10 || y === 11) ? M.camgobegi[1] : (x === 6 || x === 7) && y === 7 ? M.sari[1] : null),
        uctonlu((x, y) => x >= 4 && x <= 7 && y >= 0 && y <= 1, M.kahve),
        uctonlu((x, y) => govde(x, y) || (x >= 5 && x <= 6 && y >= 2 && y <= 4), M.camSaydam),
      ));
    },
    teslim: govdeTeslim,
  },
  'kum-saat': {
    kucuk(c) { // ahşap tablalar, kahve direkler, saydam iki hazne, sarı kum
      const cam = (x, y) => y >= 3 && y <= 10 && Math.abs(x + 0.5 - 6) <= 0.6 + Math.abs(y - 6.5) * 0.75;
      kucukBoya(c, birlestir(
        uctonlu((x, y) => x >= 1 && x <= 10 && (y <= 1 || y >= 12), M.ahsap),
        uctonlu((x, y) => (x === 1 || x === 10) && y >= 2 && y <= 11, M.kahve),
        uctonlu((x, y) => cam(x, y) && (y >= 9 || (y <= 4 && y >= 3)), M.sari),
        uctonlu(cam, M.camSaydam),
      ));
    },
    teslim: govdeTeslim,
  },
  'peri-kavanoz': {
    kucuk(c) { // ahşap kapaklı cam kavanoz, içinde pembe ve mor kanatlar
      kucukBoya(c, birlestir(
        (x, y) => (x === 2 && y === 4 ? '#fffff0' : null),
        (x, y) => ((y === 5 || y === 6) && (x === 3 || x === 4 || x === 7 || x === 8) ? M.pembe[1] : null),
        (x, y) => ((y === 8 || y === 9) && (x === 4 || x === 7) ? M.camMor[1] : null),
        uctonlu((x, y) => x >= 2 && x <= 9 && y >= 0 && y <= 1, M.ahsap),
        uctonlu((x, y) => x >= 1 && x <= 10 && y >= 2 && y <= 13, M.camSaydam),
      ));
    },
    teslim: govdeTeslim,
  },
  'yildiz-kure': {
    kucuk(c) { // gümüş kapaklı cam küre, içinde sarı yıldız
      const kure = (x, y) => ((x + 0.5 - 6) / 5.6) ** 2 + ((y + 0.5 - 8) / 5.6) ** 2 <= 1;
      const yildiz = (x, y) => (x === 5 || x === 6) ? y >= 5 && y <= 10 : (y === 7 && x >= 3 && x <= 8) || (y === 9 && (x === 4 || x === 7)) || (y === 10 && (x === 3 || x === 8));
      kucukBoya(c, birlestir(
        (x, y) => (x === 3 && y === 4 ? '#fffff0' : null),
        (x, y) => (kure(x, y) && yildiz(x, y) ? M.sari[1] : null),
        uctonlu((x, y) => x >= 3 && x <= 8 && y >= 0 && y <= 1, M.gumus),
        uctonlu(kure, M.lacivert),
      ));
    },
    teslim: govdeTeslim,
  },
};
