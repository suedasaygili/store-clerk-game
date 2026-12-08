// Metal grubundaki eşyaların çizimleri (piksel sanat, 3 ton + koyu kontur; tasarım docs/esya-tasarim/esya_cizim.py).
// Her eşya: kucuk(ctx) Tezgâh küçük resmi (12 × 14), teslim(sahne, alan) Teslim çizimi; istasyon kancaları
// (bile, cekic, halka, run, sil) istasyonun kendi çizicisine eşyanın şeklini verir.
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { bileCiz } from '../aletler/bile/bileCiz.js';
import { BILE } from '../aletler/bile/bileKurallari.js';
import { BUYULU_OKLAR } from '../veri/yeniEsyalar/metal.js';

const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };
const K = '#1b1020'; // kontur
const hasarSayisi = (sahne, tur) => sahne.durum.hasarlar.filter((h) => h.tur === tur).length;

// ---------------------------------------------------------------- Büyülü oklar (Bile)
// Doku 72 × 17: üç ok üst üste bağlı, uçlar sağda basamaklı. Alttaki okun ucunun alt kenarı taşa değer (kenar = 15).
const OKLAR = { w: 72, h: 17, kenar: 15 };
const OK_RENK = {
  sap: '#a0683a', sapKoyu: '#5a3820', tuy: '#ec5a5a', tuyKoyu: '#74182a', bag: '#e0a83a', bagKoyu: '#9a6a1c',
  kor: '#5a8a96', korKoyu: '#3a5a66', korAcik: '#8aaab4', uc: '#7fe8ff', ucKoyu: '#2a8aa8', ucAcik: '#e8ffff', keskin: '#ffffff', centik: '#3a3a4a',
};
/** k. ok (0 alttaki): ucunun alt kenar satırı ve sivri ucunun x'i. */
const okYeri = (k) => ({ alt: OKLAR.kenar - 4 * k, uc: OKLAR.w - 1 - 8 * k });
const UC_BOY = 11; // uç (ok başı) uzunluğu

function okBoya(c, k, keskinUc, keskinArka) {
  const { alt, uc } = okYeri(k);
  const taban = uc - UC_BOY;
  const sapY = alt - 3;
  // Sap ve tüyler
  nokta(c, K, 1, sapY - 1, taban, 4); nokta(c, OK_RENK.sap, 2, sapY, taban - 1, 1); nokta(c, OK_RENK.sapKoyu, 2, sapY + 1, taban - 1, 1);
  for (let i = 0; i < 4; i++) { // tüyler: yukarı ve aşağı eğik
    nokta(c, K, 2 + i * 2, sapY - 3 + i, 3, 1); nokta(c, OK_RENK.tuy, 3 + i * 2, sapY - 3 + i, 2, 1);
    nokta(c, K, 2 + i * 2, sapY + 4 - i, 3, 1); nokta(c, OK_RENK.tuyKoyu, 3 + i * 2, sapY + 4 - i, 2, 1);
  }
  // Uç: alt kenar düz (taşa değen ağız), üst kenar tabandan uca iner; kör uçta son 2 piksel kırık
  const son = keskinUc ? uc : uc - 2;
  for (let x = taban; x <= son; x++) {
    const t = (x - taban) / UC_BOY;
    const ust = Math.round(alt - 5 + t * 5);
    nokta(c, K, x, ust - 1, 1, alt - ust + 3);
    const onde = x > taban + UC_BOY / 2; // ön yarı (uca yakın) bir bölüm, arka yarı bir bölüm
    const keskin = onde ? keskinUc : keskinArka;
    if (ust < alt) {
      nokta(c, keskin ? OK_RENK.ucAcik : OK_RENK.korAcik, x, ust, 1, 1);
      if (alt - ust > 1) nokta(c, keskin ? OK_RENK.uc : OK_RENK.kor, x, ust + 1, 1, alt - ust - 1);
    }
    nokta(c, keskin ? OK_RENK.keskin : OK_RENK.korKoyu, x, alt, 1, 1);
  }
  nokta(c, K, taban - 1, alt - 6, 1, 8); // arka çıkıntı (kanca) konturu
  nokta(c, keskinArka ? OK_RENK.ucKoyu : OK_RENK.korKoyu, taban, alt - 5, 1, 1);
  if (!keskinUc) nokta(c, K, son + 1, alt - 1, 1, 3); // kırık, küt uç
}

/** Okları boyar: bilenen bölüm (0–6; uç başına 2: önce uç yarısı, sonra arka yarısı, alttan üste), çentik sayısı. */
function oklariBoya(c, bilenen, centik) {
  c.clearRect(0, 0, OKLAR.w, OKLAR.h);
  for (let k = 2; k >= 0; k--) okBoya(c, k, bilenen > 2 * k, bilenen > 2 * k + 1);
  nokta(c, K, 22, 2, 5, 13); nokta(c, OK_RENK.bag, 23, 3, 3, 11); nokta(c, OK_RENK.bagKoyu, 25, 3, 1, 11); // bağ ipi
  const yerler = BUYULU_OKLAR.bile.centikler;
  for (let k = 0; k < centik; k++) nokta(c, OK_RENK.centik, yerler[k % yerler.length], OKLAR.kenar - 1, 2, 2);
}

function oklarKucuk(c) {
  for (const dx of [0, 4]) {
    for (let k = 0; k < 8; k++) nokta(c, k < 2 ? OK_RENK.tuy : OK_RENK.sap, 1 + dx + Math.floor(k / 2), 12 - k, 1, 1); // sap (çapraz)
    nokta(c, K, 5 + dx, 1, 3, 3); nokta(c, OK_RENK.kor, 5 + dx, 2, 2, 1); nokta(c, OK_RENK.korAcik, 6 + dx, 1, 1, 1); // kör uç
  }
  nokta(c, OK_RENK.tuyKoyu, 1, 13, 2, 1); nokta(c, OK_RENK.tuy, 5, 13, 2, 1);
}

export const CIZIMLER = {
  oklar: {
    kucuk: oklarKucuk,
    bile: { ...OKLAR, boya: oklariBoya },
    teslim(sahne, alan) {
      const cizim = bileCiz(sahne, alan, 'teslim-oklar', { ...OKLAR, boya: oklariBoya });
      cizim.ciz({ bilenen: BILE.bolum, centik: hasarSayisi(sahne, 'centik') });
      cizim.hancer.setPosition((cizim.tasX[0] + cizim.tasX[1]) / 2 + 128, cizim.tasUst);
      sahne.teslimCizimi = cizim; // testler için
    },
  },
};
