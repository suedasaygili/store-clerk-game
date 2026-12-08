// Metal grubundaki eşyaların çizimleri (piksel sanat, 3 ton + koyu kontur; tasarım docs/esya-tasarim/esya_cizim.py).
// Her eşya: kucuk(ctx) Tezgâh küçük resmi (12 × 14), teslim(sahne, alan) Teslim çizimi; istasyon kancaları
// (bile, cekic, halka, run, sil) istasyonun kendi çizicisine eşyanın şeklini verir.
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { bileCiz } from '../aletler/bile/bileCiz.js';
import { BILE } from '../aletler/bile/bileKurallari.js';
import { cekicCiz } from '../aletler/cekic/cekicCiz.js';
import { cekicNoktaSayisi } from '../aletler/cekic/cekicKurallari.js';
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

/** Çekiç eşyalarının Teslim'i: bütün noktalar düzelmiş, sert vuruşların izleri kalır. */
function cekicTeslim(sahne, alan, cizim, cekic) {
  const esya = sahne.durum.esya;
  sahne.teslimCizimi = cekicCiz(sahne, alan, { alet: false, anahtar: `teslim-${cizim}`, ozel: { ...cekic, gocukler: esya.cekic.gocukler } });
  sahne.teslimCizimi.ciz({ duzelenler: [...Array(cekicNoktaSayisi(esya)).keys()], izler: hasarSayisi(sahne, 'cekic-izi') });
}

// ---------------------------------------------------------------- Çağırma çanı (Çekiç)
const ALTIN = { acik: '#ffe278', orta: '#e8a830', koyu: '#a4621e', cizgi: '#c8862a' };
const AHSAP = { acik: '#b0743e', orta: '#85522d', koyu: '#58341e' };
/** Çanın yarı genişliği (sanat pikseli) satıra göre: kubbe, gövde, genişleyen ağız. */
function canYariGenislik(y) {
  if (y < 15) return 0;
  if (y < 22) { const t = (22 - y) / 7.5; return 24 * Math.sqrt(Math.max(0, 1 - t * t)); }
  if (y < 84) { const t = (y - 22) / 62; return 24 + 6 * t + 16 * t ** 3; }
  return y <= 90 ? 48 : 0;
}
function canGovde(c) {
  const cx = 100;
  nokta(c, K, 93, 1, 14, 16); nokta(c, AHSAP.orta, 94, 2, 12, 14); nokta(c, AHSAP.acik, 94, 2, 2, 14); nokta(c, AHSAP.koyu, 104, 2, 2, 14); // sap
  nokta(c, K, 99, 94, 3, 1); // tokmak teli
  for (let y = 14; y <= 91; y++) {
    const hw = canYariGenislik(y);
    const hwUst = canYariGenislik(y - 1);
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw); x++) {
      const dx = x + 0.5 - cx;
      if (Math.abs(dx) > hw + 1) continue;
      let renk;
      if (Math.abs(dx) > hw || y === 91 || Math.abs(dx) > hwUst + 1 || y === 84) renk = K;
      else if (y > 84) renk = y === 85 ? ALTIN.acik : y === 90 ? ALTIN.koyu : dx < -hw * 0.5 ? ALTIN.acik : dx > hw * 0.4 ? ALTIN.koyu : ALTIN.orta;
      else if (y === 30 || y === 31 || y === 76) renk = ALTIN.cizgi; // süs çizgileri
      else renk = dx < -hw * 0.55 ? ALTIN.acik : dx > hw * 0.45 ? ALTIN.koyu : ALTIN.orta;
      nokta(c, renk, x, y);
    }
  }
  for (let y = 92; y <= 100; y++) for (let x = 95; x <= 105; x++) { // bronz tokmak
    const u = Math.hypot(x + 0.5 - 100.5, y + 0.5 - 96.5);
    if (u <= 4.6) nokta(c, u > 3.8 ? K : x + y < 194 ? '#e4a062' : '#b8703c', x, y);
  }
  nokta(c, '#fffff0', 82, 36, 2, 2); nokta(c, '#fffff0', 80, 40, 1, 3); // parıltı
}
function canKucuk(c) {
  nokta(c, K, 4, 0, 4, 3); nokta(c, AHSAP.orta, 5, 0, 2, 2);
  const hw = [2, 3, 3, 3, 3, 4, 4, 4, 5, 6];
  hw.forEach((w, i) => {
    const y = 2 + i;
    for (let x = 6 - w; x < 6 + w; x++) nokta(c, x === 6 - w || x === 5 + w ? K : x < 5 ? ALTIN.acik : x > 7 ? ALTIN.koyu : ALTIN.orta, x, y);
  });
  nokta(c, K, 0, 11, 12, 1); nokta(c, '#3a2410', 8, 7, 1, 2); nokta(c, '#3a2410', 9, 9, 1, 1); // ağız, çatlak
  nokta(c, K, 4, 12, 4, 2); nokta(c, '#e4a062', 5, 12, 2, 1);
}

export const CIZIMLER = {
  can: {
    kucuk: canKucuk,
    cekic: {
      govde: canGovde,
      renk: { gocuk: '#9a6a1c', gocukKoyu: '#5a3812', gocukIsik: '#c8862a', catlak: '#3a2410', catlakKenar: '#ffe278' },
    },
    teslim(sahne, alan) { cekicTeslim(sahne, alan, 'can', CIZIMLER.can.cekic); },
  },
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
