// Metal grubundaki eşyaların çizimleri (piksel sanat, 3 ton + koyu kontur; tasarım docs/esya-tasarim/esya_cizim.py).
// Her eşya: kucuk(ctx) Tezgâh küçük resmi (12 × 14), teslim(sahne, alan) Teslim çizimi; istasyon kancaları
// (bile, cekic, halka, run, sil) istasyonun kendi çizicisine eşyanın şeklini verir.
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { bayer } from '../aletler/incele/pikselSanat.js';
import { halkaCiz } from '../aletler/halka/halkaCiz.js';
import { bileCiz } from '../aletler/bile/bileCiz.js';
import { BILE } from '../aletler/bile/bileKurallari.js';
import { cekicCiz } from '../aletler/cekic/cekicCiz.js';
import { cekicNoktaSayisi } from '../aletler/cekic/cekicKurallari.js';
import { cekicNoktalari } from '../aletler/cekic/cekicCiz.js';
import { BUYULU_OKLAR, IKSIR_KAZANI, BUYULU_KILIC } from '../veri/yeniEsyalar/metal.js';
import { runCiz } from '../aletler/run/runCiz.js';
import { runParcalari, esyaRunleri } from '../aletler/run/runKurallari.js';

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

// ---------------------------------------------------------------- İksir kazanı (Çekiç)
const DEMIR = { acik: '#565064', orta: '#363042', koyu: '#221c2c', parlak: '#8a8498', kulp: '#8c94a6', kulpKoyu: '#5c6276' };
const IKSIR = { acik: '#c8f6be', orta: '#6ec86e', koyu: '#32804c' };
const KAZAN = { cx: 100, cy: 62, rx: 54, ry: 34 };
/** Kazan: kulp, ağız (yeşil iksir), kara gövde, ayaklar; delik yamanana kadar altından iksir damlar. */
function kazanGovde(c, duzelenler = []) {
  const { cx, cy, rx, ry } = KAZAN;
  for (let y = 2; y < 28; y++) for (let x = cx - 40; x <= cx + 40; x++) { // kulp: yarım halka
    const u = Math.hypot(x + 0.5 - cx, y + 0.5 - 36);
    if (u <= 34 && u > 30) nokta(c, u > 33 || u <= 31 ? K : x < cx ? DEMIR.kulp : DEMIR.kulpKoyu, x, y);
  }
  for (const lx of [62, 132]) { nokta(c, K, lx, 90, 8, 11); nokta(c, DEMIR.orta, lx + 1, 91, 6, 9); nokta(c, DEMIR.acik, lx + 1, 91, 2, 9); } // ayaklar
  for (let y = cy - ry; y <= cy + ry + 1; y++) {
    for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      const u = Math.hypot(dx, dy);
      if (u > 1.03) continue;
      const isik = -dx * 0.8 - dy * 0.6;
      nokta(c, u > 1 ? K : isik > 0.55 ? DEMIR.acik : isik < -0.35 ? DEMIR.koyu : DEMIR.orta, x, y);
    }
  }
  nokta(c, DEMIR.parlak, 66, 46, 3, 1); nokta(c, DEMIR.parlak, 63, 49, 2, 3); // parıltı
  nokta(c, K, cx - 59, 25, 119, 10); nokta(c, DEMIR.kulpKoyu, cx - 58, 26, 117, 8); nokta(c, DEMIR.kulp, cx - 58, 26, 117, 2); // ağız kenarı
  for (let y = 22; y <= 30; y++) for (let x = cx - 50; x <= cx + 50; x++) { // iksir yüzeyi
    const u = Math.hypot((x + 0.5 - cx) / 48, (y + 0.5 - 26) / 4);
    if (u <= 1) nokta(c, u > 0.85 ? IKSIR.koyu : x < cx - 10 && y < 26 ? IKSIR.acik : IKSIR.orta, x, y);
  }
  nokta(c, IKSIR.acik, 112, 20, 3, 3); nokta(c, IKSIR.orta, 120, 17, 2, 2); // kabarcıklar
  const delik = IKSIR_KAZANI.cekic.gocukler.findIndex((g) => g.tur === 'delik');
  const yamali = cekicNoktalari(IKSIR_KAZANI.cekic.gocukler).every((p, i) => p.g !== delik || duzelenler.includes(i));
  if (!yamali) { // delikten sızan iksir: kazanın altında damlalar ve gölcük
    const d = IKSIR_KAZANI.cekic.gocukler[delik];
    nokta(c, IKSIR.orta, d.cx, d.cy + 3, 1, 12); nokta(c, IKSIR.koyu, d.cx + 1, d.cy + 4, 1, 10);
    nokta(c, IKSIR.orta, d.cx - 6, 99, 14, 2); nokta(c, IKSIR.acik, d.cx - 4, 99, 4, 1);
  }
}
function kazanKucuk(c) {
  for (let y = 0; y < 4; y++) for (let x = 1; x < 11; x++) { const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 4); if (u <= 5 && u > 4) nokta(c, K, x, y); }
  nokta(c, K, 0, 3, 12, 2); nokta(c, IKSIR.orta, 2, 3, 8, 1); nokta(c, DEMIR.kulp, 1, 4, 10, 1);
  for (let y = 5; y < 12; y++) {
    const w = [6, 6, 6, 6, 5, 5, 4][y - 5];
    for (let x = 6 - w; x < 6 + w; x++) nokta(c, x === 6 - w || x === 5 + w || y === 11 ? K : x < 4 ? DEMIR.acik : x > 8 ? DEMIR.koyu : DEMIR.orta, x, y);
  }
  nokta(c, '#0c0a12', 8, 9, 1, 1); nokta(c, IKSIR.orta, 8, 12, 1, 2); // delik ve damla
  nokta(c, K, 2, 12, 2, 2); nokta(c, K, 9, 12, 2, 1);
}

// ---------------------------------------------------------------- Halka eşyalarının ortak parçaları
const KECE = { orta: '#2e5238', koyu: '#294a32', golge: '#1f3826' };
function keceBoya(c, w, h) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) nokta(c, bayer(x, y) < 0.18 ? KECE.koyu : KECE.orta, x, y);
}
/** Kontürlü, sol üstten ışık alan dikdörtgen plaka (3 ton). */
function plaka(c, x, y, w, h, t) {
  nokta(c, K, x - 1, y - 1, w + 2, h + 2);
  nokta(c, t.orta, x, y, w, h); nokta(c, t.acik, x, y, w, 1); nokta(c, t.acik, x, y, 1, h);
  nokta(c, t.koyu, x, y + h - 1, w, 1); nokta(c, t.koyu, x + w - 1, y, 1, h);
}
/** Halka eşyalarının Teslim'i: bütün halkalar oturmuş; gövde balon kuyruğunun altına kayar (pusula dersi). */
function halkaTeslim(sahne, alan, cizim, ozel, ustSinir) {
  const esya = sahne.durum.esya;
  const bk = sahne.balonKutusu;
  const ust = Math.ceil((bk.y + bk.h + 16 + 4 - alan.y) / PIKSEL);
  const altSinir = Math.max(...esya.halka.halkalar.map((h) => h.cy + h.dis + 6));
  const asagi = Math.min(alan.h / PIKSEL - 2 - altSinir, Math.max(0, ust - ustSinir));
  const n = esya.halka.halkalar.length;
  sahne.teslimCizimi = halkaCiz(sahne, alan, `teslim-${cizim}`, asagi, { ...ozel, halkalar: esya.halka.halkalar });
  sahne.teslimCizimi.ciz({
    acilar: Array(n).fill(0), kilitli: [...Array(n).keys()], bitti: true,
    cizikler: sahne.durum.hasarlar.filter((h) => h.tur === 'kasa-cizik').map((h) => h.halka),
  });
}

// ---------------------------------------------------------------- Büyü eldiveni (Halka)
const GUMUS = { acik: '#e6ecf4', orta: '#acb6c8', koyu: '#687088' };
const DEMIR2 = { acik: '#8c94a6', orta: '#5c6276', koyu: '#3a3c4e' };
/** Eldiven (üstten): bilekte demir manşet, gümüş el sırtı, üç parmak (eklem halkaları parmak dibinde), başparmak, kırmızı taş. */
function eldivenZemin(c, w, h, { bitti }) {
  keceBoya(c, w, h);
  nokta(c, KECE.golge, 52, 20, 106, 120); // gölge
  plaka(c, 64, 104, 72, 34, DEMIR2); // manşet
  for (let x = 68; x < 132; x += 8) nokta(c, DEMIR2.koyu, x, 106, 1, 30);
  plaka(c, 48, 66, 104, 40, GUMUS); // el sırtı
  for (const [x, uzun] of [[52, 46], [90, 52], [128, 46]]) { // parmaklar: dipten uca 3 boğum
    const ust = 66 - uzun;
    plaka(c, x, ust, 20, uzun, GUMUS);
    for (let k = 1; k < 3; k++) nokta(c, GUMUS.koyu, x + 1, ust + Math.round((uzun * k) / 3) - 12, 18, 1);
    nokta(c, K, x + 4, ust, 12, 1); nokta(c, GUMUS.acik, x + 5, ust + 1, 10, 1); // tırnak ucu
  }
  for (let k = 0; k <= 22; k++) { // başparmak: sağa yatık
    const x0 = 151 + Math.floor(k / 3);
    nokta(c, K, x0 - 1, 68 + k, 14, 1);
    if (k > 0 && k < 22) { nokta(c, GUMUS.orta, x0, 68 + k, 12, 1); nokta(c, GUMUS.acik, x0, 68 + k, 1, 1); nokta(c, GUMUS.koyu, x0 + 11, 68 + k, 1, 1); }
  }
  const tas = bitti ? { acik: '#ffc8c0', orta: '#ff5a5a', koyu: '#b02a3a' } : { acik: '#c87a80', orta: '#8a2a3a', koyu: '#4a1424' };
  for (let y = 80; y <= 92; y++) for (let x = 94; x <= 106; x++) { // taş
    const u = Math.hypot(x + 0.5 - 100, y + 0.5 - 86);
    if (u <= 6) nokta(c, u > 5.2 ? K : x + y < 182 ? tas.acik : u < 3 ? tas.orta : tas.koyu, x, y);
  }
  if (bitti) for (const [x, y] of [[100, 76], [110, 86], [90, 86], [100, 96]]) nokta(c, '#ffe0a0', x, y);
}
function eldivenKucuk(c) {
  for (const [x, y] of [[1, 1], [4, 0], [7, 1]]) { nokta(c, K, x, y, 4, 6); nokta(c, GUMUS.orta, x + 1, y + 1, 2, 5); }
  nokta(c, K, 0, 5, 12, 6); nokta(c, GUMUS.orta, 1, 6, 9, 4); nokta(c, GUMUS.acik, 1, 6, 9, 1);
  nokta(c, DEMIR2.orta, 2, 4, 2, 1); nokta(c, DEMIR2.orta, 5, 3, 2, 1); nokta(c, DEMIR2.orta, 8, 4, 2, 1); // eklem halkaları
  nokta(c, '#ce2c3a', 5, 7, 2, 2);
  nokta(c, K, 10, 6, 2, 3); nokta(c, K, 2, 10, 8, 4); nokta(c, DEMIR2.orta, 3, 11, 6, 2);
}

// ---------------------------------------------------------------- Minyatür büyülü şato (Halka)
const TAS = { acik: '#d8dee8', orta: '#a8b0c0', koyu: '#6a7084' };
const MAVI = { acik: '#6e96ec', orta: '#3c5cbe', koyu: '#243478' };
const KAHVE = { acik: '#966038', orta: '#6e442a', koyu: '#482a1c' };
/** Konik kule çatısı: tabanı (x0..x1, y), tepesi (tx, ty). */
function cati(c, x0, x1, y, tx, ty) {
  for (let yy = ty; yy <= y; yy++) {
    const t = (yy - ty) / (y - ty);
    const a = Math.round(tx + (x0 - tx) * t);
    const b = Math.round(tx + (x1 - tx) * t);
    nokta(c, K, a - 1, yy, b - a + 3, 1);
    if (yy > ty && yy < y) { nokta(c, MAVI.orta, a, yy, b - a + 1, 1); nokta(c, MAVI.acik, a, yy, Math.max(1, Math.round((b - a) / 3)), 1); nokta(c, MAVI.koyu, b, yy, 1, 1); }
  }
}
function pencere(c, x, y) { nokta(c, K, x - 1, y - 1, 6, 9); nokta(c, '#ffd23c', x, y, 4, 7); nokta(c, '#fff096', x, y, 2, 2); nokta(c, K, x, y + 3, 4, 1); }
/** Şato: duvar ve dişli burçlar, sol kule, sağ kule (yıkık ya da dik), ortada kapı (kapalı ya da açık). */
function satoZemin(c, w, h, { bitti, kilitli }) {
  keceBoya(c, w, h);
  nokta(c, KECE.golge, 30, 30, 150, 104);
  plaka(c, 36, 52, 128, 78, TAS); // duvar
  for (let x = 36; x < 164; x += 10) plaka(c, x, 44, 6, 7, TAS); // burçlar
  for (let y = 60; y < 128; y += 8) for (let x = 40 + ((y / 8) % 2) * 6; x < 160; x += 12) nokta(c, TAS.koyu, x, y, 5, 1); // taş sıraları
  plaka(c, 24, 26, 30, 104, TAS); cati(c, 22, 56, 26, 39, 4); pencere(c, 37, 50); // sol kule
  if (bitti) { plaka(c, 144, 26, 30, 104, TAS); cati(c, 142, 176, 26, 159, 4); pencere(c, 157, 50); }
  else { // sağ kule yıkık: kırık gövde, çatısı keçede yatıyor
    plaka(c, 144, 66, 30, 64, TAS);
    for (let x = 144; x < 174; x += 6) nokta(c, KECE.orta, x, 64, 3, 3 + ((x / 6) % 2) * 2);
    for (let k = 0; k <= 20; k++) { nokta(c, K, 176 + k, 112 - Math.round(k * 0.4), 1, 20 - k + 2); if (k > 0 && k < 20) nokta(c, MAVI.orta, 176 + k, 113 - Math.round(k * 0.4), 1, 20 - k); }
  }
  pencere(c, 62, 70); pencere(c, 134, 70);
  // Kapı: kemerli; kapalı: ahşap kanatlar, açık: karanlık geçit ve yukarı çekilmiş parmaklık
  for (let y = 102; y <= 130; y++) for (let x = 86; x <= 114; x++) {
    const ust = y < 110 && Math.hypot(x + 0.5 - 100, y + 0.5 - 110) > 14;
    if (ust) continue;
    const kenar = Math.hypot(x + 0.5 - 100, y + 0.5 - 110) > 13 && y < 110 || x === 86 || x === 114;
    let r;
    if (kenar) r = K;
    else if (kilitli.includes(0)) r = y < 106 ? (x % 4 === 0 ? '#5a6078' : '#1a1420') : '#1a1420';
    else r = x === 100 ? K : x % 5 === 0 ? KAHVE.koyu : x < 100 ? KAHVE.acik : KAHVE.orta;
    nokta(c, r, x, y);
  }
}
function satoKucuk(c) {
  nokta(c, K, 0, 4, 4, 10); nokta(c, TAS.orta, 1, 5, 2, 8); nokta(c, MAVI.orta, 0, 2, 4, 2); nokta(c, MAVI.acik, 1, 1, 2, 1);
  nokta(c, K, 8, 7, 4, 7); nokta(c, TAS.orta, 9, 8, 2, 5); // yıkık sağ kule
  nokta(c, K, 3, 6, 6, 8); nokta(c, TAS.acik, 4, 7, 4, 6); nokta(c, KAHVE.orta, 5, 10, 2, 3); nokta(c, '#ffd23c', 5, 8, 2, 1);
  nokta(c, K, 0, 13, 12, 1);
}

// ---------------------------------------------------------------- Büyülü müzik kutusu (Halka)
const KIRMIZI = { acik: '#ec5a5a', orta: '#ba2c3a', koyu: '#74182a' };
const PIRINC2 = { acik: '#ffe08a', orta: '#e0a83a', koyu: '#9a6a1c' };
const CELIK_TARAK = { acik: '#e6ecf4', orta: '#acb6c8', koyu: '#687088' };
const MUZIK_NOTA = [118, 20]; // bitince kapakta parlayan notanın başı
/** Sekizlik nota: baş (x, y), sap yukarı, bayrak. */
function notaCiz(c, x, y, renk) {
  nokta(c, K, x - 1, y - 1, 5, 4); nokta(c, renk, x, y, 3, 2);
  nokta(c, K, x + 2, y - 9, 2, 9); nokta(c, renk, x + 2, y - 8, 1, 8);
  nokta(c, K, x + 3, y - 9, 3, 2); nokta(c, renk, x + 3, y - 8, 2, 1);
}
/** Müzik kutusu (önden, kapak açık): kırmızı kapak, ahşap gövde, içinde pirinç melodi silindiri ve çelik tarak.
 *  Dişliler oturmadan pimler dağınık (melodi yanlış), oturunca pimler düzgün merdiven ve kapakta notalar. */
function muzikZemin(c, w, h, { bitti }) {
  keceBoya(c, w, h);
  nokta(c, KECE.golge, 26, 12, 160, 124);
  for (let y = 6; y <= 40; y++) { // açık kapak: yukarı doğru genişleyen yamuk
    const t = (40 - y) / 34;
    const a = Math.round(26 - 6 * t);
    const b = Math.round(174 + 6 * t);
    nokta(c, K, a - 1, y, b - a + 3, 1);
    if (y > 6 && y < 40) { nokta(c, KIRMIZI.orta, a, y, b - a + 1, 1); nokta(c, KIRMIZI.acik, a, y, 3, 1); nokta(c, KIRMIZI.koyu, b - 2, y, 3, 1); }
  }
  for (let x = 34; x < 168; x += 10) nokta(c, KIRMIZI.koyu, x, 22, 5, 1); // kapak süsü
  plaka(c, 20, 42, 160, 90, AHSAP); // gövde
  nokta(c, PIRINC2.koyu, 20, 100, 160, 1); nokta(c, PIRINC2.orta, 20, 101, 160, 3); nokta(c, PIRINC2.acik, 20, 101, 160, 1); // altın şerit
  plaka(c, 30, 48, 142, 48, { acik: '#3a2418', orta: '#24160e', koyu: '#160c08' }); // iç bölme
  plaka(c, 84, 54, 80, 20, PIRINC2); // melodi silindiri
  for (let y = 55; y < 73; y++) nokta(c, y < 59 ? PIRINC2.acik : y > 68 ? PIRINC2.koyu : PIRINC2.orta, 84, y, 80, 1);
  nokta(c, PIRINC2.koyu, 76, 62, 8, 4); // mil (dişliye)
  for (let k = 0; k < 16; k++) { // pimler: düzgün merdiven ya da dağınık
    const x = 87 + k * 5;
    const y = bitti ? 57 + (k % 4) * 4 : 57 + ((k * 7 + 3) % 5) * 3;
    nokta(c, bitti ? '#ffffff' : PIRINC2.acik, x, y, 2, 2); nokta(c, PIRINC2.koyu, x, y + 2, 2, 1);
  }
  plaka(c, 84, 78, 80, 4, CELIK_TARAK); // tarak sırtı
  for (let k = 0; k < 16; k++) { // tarak dişleri (bozukta bazıları eğri)
    const x = 87 + k * 5;
    const egik = !bitti && k % 5 === 2;
    nokta(c, K, x - 1, 82, 4, egik ? 7 : 10); nokta(c, CELIK_TARAK.acik, x, 82, 1, egik ? 6 : 9); nokta(c, CELIK_TARAK.orta, x + 1, 82, 1, egik ? 6 : 9);
  }
  for (const x of [26, 168]) { nokta(c, K, x, 128, 8, 6); nokta(c, AHSAP.koyu, x + 1, 129, 6, 4); } // ayaklar
  for (let y = 114; y <= 126; y++) for (let x = 92; x <= 108; x++) { // ön yüzde altın anahtar deliği plakası
    const u = Math.hypot(x + 0.5 - 100, y + 0.5 - 120);
    if (u <= 7) nokta(c, u > 6 ? K : x + y < 212 ? PIRINC2.acik : PIRINC2.orta, x, y);
  }
  nokta(c, K, 99, 117, 2, 3); nokta(c, K, 98, 120, 4, 1);
  if (bitti) {
    notaCiz(c, ...MUZIK_NOTA, '#fff096'); notaCiz(c, 92, 26, '#fff096'); notaCiz(c, 146, 18, '#ffffff');
  }
}
function muzikKucuk(c) {
  nokta(c, K, 1, 0, 10, 4); nokta(c, KIRMIZI.orta, 2, 1, 8, 2); nokta(c, KIRMIZI.acik, 2, 1, 2, 1); // kapak
  nokta(c, K, 0, 4, 12, 9); nokta(c, AHSAP.orta, 1, 5, 10, 7); nokta(c, AHSAP.acik, 1, 5, 10, 1); nokta(c, AHSAP.koyu, 1, 11, 10, 1);
  nokta(c, ALTIN.orta, 1, 7, 10, 1); nokta(c, ALTIN.acik, 5, 9, 2, 2); // şerit, anahtar deliği
  nokta(c, ALTIN.orta, 11, 6, 1, 4); nokta(c, K, 1, 13, 2, 1); nokta(c, K, 9, 13, 2, 1); // kurma kolu, ayaklar
}

// ---------------------------------------------------------------- Büyülü zırh (Çekiç › Sil)
// Göğüs zırhı (önden): esya_cizim.py'deki çokgen × 5; omuzluklar, ortada altın şerit ve mavi taş.
const ZIRH_COKGEN = [[4, 6], [11, 4], [16, 7], [21, 4], [28, 6], [28, 13], [24, 14], [24, 28], [8, 28], [8, 14], [4, 13]]
  .map(([x, y]) => [100 + (x - 16) * 5, 6 + (y - 4) * 5]);
function cokgenIcinde(x, y, cg) {
  let ic = false;
  for (let i = 0, j = cg.length - 1; i < cg.length; j = i++) {
    const [xi, yi] = cg[i];
    const [xj, yj] = cg[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}
function zirhGovde(c) {
  for (let y = 0; y < 132; y++) for (let x = 30; x < 170; x++) {
    if (!cokgenIcinde(x + 0.5, y + 0.5, ZIRH_COKGEN)) continue;
    const kenar = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([dx, dy]) => !cokgenIcinde(x + 0.5 + dx * 0.6, y + 0.5 + dy * 0.6, ZIRH_COKGEN));
    const omuz = y < 52 && (x < 72 || x > 128);
    const dx = x - 100;
    let r;
    if (kenar) r = K;
    else if (y === 51 && omuz) r = K; // omuzluk alt kenarı
    else if (omuz) r = (x < 100 ? x < 50 : x < 150) ? GUMUS.acik : GUMUS.orta;
    else r = dx < -38 ? GUMUS.acik : dx > 26 ? GUMUS.koyu : GUMUS.orta;
    if (!kenar && !omuz && (y === 92 || y === 108) && Math.abs(dx) > 9) r = GUMUS.koyu; // plaka çizgileri
    nokta(c, r, x, y);
  }
  plaka(c, 91, 32, 18, 84, ALTIN); // altın şerit
  for (let y = 58; y <= 76; y++) for (let x = 90; x <= 110; x++) { // mavi taş
    const u = Math.hypot(x + 0.5 - 100, y + 0.5 - 67);
    if (u <= 9) nokta(c, u > 8 ? K : x + y < 163 ? '#d6f4ff' : u < 4 ? '#7ec8ec' : '#3c7cb4', x, y);
  }
  for (const [x, y] of [[48, 30], [152, 30], [66, 118], [134, 118]]) { nokta(c, K, x - 1, y - 1, 4, 4); nokta(c, GUMUS.acik, x, y, 2, 2); } // perçinler
  nokta(c, '#ffffff', 66, 58, 2, 6); nokta(c, '#ffffff', 68, 55, 2, 2); // parıltı
}
const ZIRH_SIL = {
  zemin(c, w, h) {
    keceBoya(c, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (cokgenIcinde(x - 3.5, y - 3.5, ZIRH_COKGEN)) nokta(c, KECE.golge, x, y); // gölge
    zirhGovde(c);
  },
  esyada: (a) => cokgenIcinde(a.x / PIKSEL, a.y / PIKSEL, ZIRH_COKGEN),
};
const ZIRH_KUCUK = ZIRH_COKGEN.map(([x, y]) => [((x - 40) / 120) * 12, ((y - 6) / 120) * 14]);
function zirhKucuk(c) {
  for (let y = 0; y < 14; y++) for (let x = 0; x < 12; x++) { // büyük çizimin çokgeni, küçültülmüş
    if (!cokgenIcinde(x + 0.5, y + 0.5, ZIRH_KUCUK)) continue;
    const kenar = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !cokgenIcinde(x + 0.5 + dx, y + 0.5 + dy, ZIRH_KUCUK));
    nokta(c, kenar ? K : x < 4 ? GUMUS.acik : x > 7 ? GUMUS.koyu : GUMUS.orta, x, y);
  }
  nokta(c, ALTIN.orta, 5, 4, 2, 8); nokta(c, '#7ec8ec', 5, 6, 2, 2); // şerit, taş
  nokta(c, '#3a3c4e', 3, 6, 1, 1); nokta(c, '#a0522a', 7, 9, 1, 2); // göçük, pas
}

// ---------------------------------------------------------------- Rün eşyalarının ortak parçaları
/** Rün eşyalarının Teslim'i: eşyanın gövdesi, bütün rünler yanık, kalem yok. */
function runTeslim(sahne, alan, cizim, ozel) {
  const esya = sahne.durum.esya;
  const parcalar = runParcalari(esyaRunleri(esya));
  sahne.teslimCizimi = runCiz(sahne, alan, { kalem: false, anahtar: `teslim-${cizim}`, esya, ozel });
  sahne.teslimCizimi.runleriCiz(parcalar, parcalar.map((_, i) => i));
}
const RUN_CELIK = { oyuk: '#5a6478', oyukGolge: '#3a4050' }; // metal üstünde sönük rün oyukları
/** a (çalışma alanı px) sanat pikseli dikdörtgenin içinde mi. */
const kutuda = (a, x0, y0, x1, y1) => a.x >= x0 * PIKSEL && a.x <= x1 * PIKSEL && a.y >= y0 * PIKSEL && a.y <= y1 * PIKSEL;

// ---------------------------------------------------------------- Büyülü kılıç (Bile › Rün)
const CELIK3 = { acik: '#e6ecf4', orta: '#b8c2d0', koyu: '#7a8498', kor: '#8a8a96', keskin: '#ffffff', centik: '#3a3a4a', oluk: '#9aa4b8' };
const DERI = { acik: '#c47846', orta: '#965430', koyu: '#643422' };
// Bile dokusu 100 × 16: solda topuz, kabza, balçak; sağda ağız (sırt y 4, kenar y 12), uç x 99.
const KILIC = { w: 100, h: 16, kenar: 12, agizBas: 27 };
/** Kılıcı boyar: bilenen (0–6; uçtan balçağa 6 bölüm), çentik sayısı (yerler veriden). */
function kiliciBoya(c, bilenen, centik) {
  const { w, h, kenar, agizBas } = KILIC;
  c.clearRect(0, 0, w, h);
  nokta(c, K, 0, 4, 6, 8); nokta(c, '#7ec8ec', 1, 5, 4, 6); nokta(c, '#d6f4ff', 1, 5, 2, 2); nokta(c, '#3c7cb4', 3, 9, 2, 2); // topuz taşı
  nokta(c, K, 5, 5, 17, 6); nokta(c, DERI.orta, 6, 6, 15, 4); nokta(c, DERI.acik, 6, 6, 15, 1); // kabza
  for (let x = 8; x < 21; x += 3) nokta(c, DERI.koyu, x, 6, 1, 4); // sargı
  nokta(c, K, 21, 0, 6, 16); nokta(c, ALTIN.orta, 22, 1, 4, 14); nokta(c, ALTIN.acik, 22, 1, 1, 14); nokta(c, ALTIN.koyu, 25, 1, 1, 14); // balçak
  const sivri = bilenen >= BILE.bolum;
  const son = sivri ? w - 1 : w - 5;
  for (let x = agizBas; x <= son; x++) {
    const ustY = 4 + (sivri ? Math.max(0, x - (w - 11)) * 0.8 | 0 : 0);
    nokta(c, K, x, ustY - 1, 1, kenar - ustY + 3);
    if (ustY <= kenar) nokta(c, CELIK3.acik, x, ustY, 1, 2);
    if (ustY + 2 < kenar) nokta(c, CELIK3.orta, x, ustY + 2, 1, kenar - ustY - 3);
    if (x > agizBas + 3 && x < w - 20 && ustY < 7) nokta(c, CELIK3.oluk, x, 7, 1, 1); // oluk
    nokta(c, CELIK3.koyu, x, kenar - 1, 1, 1);
    const bolum = Math.min(BILE.bolum - 1, Math.floor(((son - x) / (son - agizBas + 1)) * BILE.bolum));
    nokta(c, bolum < bilenen ? CELIK3.keskin : CELIK3.kor, x, kenar, 1, 1);
  }
  if (!sivri) nokta(c, K, son + 1, 3, 1, 11); // küt uç
  const yerler = BUYULU_KILIC.bile.centikler;
  for (let k = 0; k < centik; k++) nokta(c, CELIK3.centik, yerler[k % yerler.length], kenar - 1, 2, 2);
}
/** Rün ekranı: keçede yatan büyük kılıç; rünler ağzın ortasında. */
function kilicZemin(c, w, h) {
  keceBoya(c, w, h);
  nokta(c, KECE.golge, 14, 64, 182, 30); // gölge
  for (let y = 60; y <= 80; y++) for (let x = 4; x <= 22; x++) { // topuz taşı
    const u = Math.hypot(x + 0.5 - 13, y + 0.5 - 70);
    if (u <= 9) nokta(c, u > 8 ? K : x + y < 79 ? '#d6f4ff' : u < 4 ? '#7ec8ec' : '#3c7cb4', x, y);
  }
  plaka(c, 22, 63, 22, 14, DERI);
  for (let x = 26; x < 44; x += 5) nokta(c, DERI.koyu, x, 63, 2, 14);
  plaka(c, 45, 38, 9, 64, ALTIN); // balçak
  for (let x = 55; x <= 194; x++) { // ağız: sırt y 52, kenar y 88; uç son 22 pikselde
    const t = Math.max(0, x - 172) / 22;
    const ust = Math.round(52 + t * 18);
    const alt = Math.round(88 - t * 18);
    if (ust >= alt) { nokta(c, K, x, ust - 1, 1, 2); continue; }
    nokta(c, K, x, ust - 1, 1, alt - ust + 3);
    nokta(c, CELIK3.acik, x, ust, 1, Math.max(1, Math.round((alt - ust) * 0.3)));
    nokta(c, CELIK3.orta, x, ust + Math.round((alt - ust) * 0.3), 1, Math.round((alt - ust) * 0.5));
    nokta(c, CELIK3.koyu, x, alt - Math.round((alt - ust) * 0.2), 1, Math.round((alt - ust) * 0.2));
    nokta(c, CELIK3.keskin, x, alt, 1, 1); // bilenmiş kenar
  }
  nokta(c, '#ffffff', 62, 55, 20, 1); // parıltı
}
function kilicKucuk(c) {
  for (let k = 0; k < 9; k++) { nokta(c, K, 3 + k, 8 - k, 2, 2); nokta(c, CELIK3.orta, 3 + k, 8 - k, 1, 1); } // ağız (çapraz)
  nokta(c, K, 0, 7, 6, 2); nokta(c, ALTIN.orta, 1, 7, 4, 1); // balçak (çapraz)
  nokta(c, K, 1, 9, 3, 3); nokta(c, DERI.orta, 2, 10, 1, 1); nokta(c, '#7ec8ec', 0, 12, 2, 2); // kabza, topuz
}

// ---------------------------------------------------------------- Işınlanma kolyesi (Halka › Rün)
const KOLYE_M = { cx: 100, cy: 80 }; // madalyonun ortası (sanat pikseli)
const TAS_MOR = { parlak: '#f4dcff', acik: '#e8beff', orta: '#aa6ee6', koyu: '#6438a0', sonuk: '#4a3060', sonukKoyu: '#2e1c40' };
/** Zincir (iki çapraz, nokta nokta) ve madalyonun askı halkası. */
function kolyeZinciri(c) {
  for (let k = 0; k <= 30; k++) {
    for (const [x0, x1] of [[34, 97], [166, 103]]) {
      const x = Math.round(x0 + ((x1 - x0) * k) / 30);
      const y = Math.round((34 * k) / 30);
      nokta(c, K, x - 1, y - 1, 3, 3); nokta(c, k % 2 ? GUMUS.orta : GUMUS.acik, x, y, 1, 1);
    }
  }
  for (let y = 30; y <= 42; y++) for (let x = 94; x <= 106; x++) {
    const u = Math.hypot(x + 0.5 - 100, y + 0.5 - 37);
    if (u <= 5 && u > 2.5) nokta(c, u > 4.2 || u < 3.2 ? K : GUMUS.orta, x, y);
  }
}
/** Ortadaki mor taş: parlak (halkalar oturmuş) ya da sönük. */
function kolyeTasi(c, parlak) {
  const { cx, cy } = KOLYE_M;
  for (let y = cy - 15; y <= cy + 15; y++) for (let x = cx - 15; x <= cx + 15; x++) {
    const u = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (u > 14.5) continue;
    const isik = (-(x + 0.5 - cx) - (y + 0.5 - cy)) / 14;
    let r;
    if (u > 13.5) r = K;
    else if (parlak) r = isik > 0.6 ? TAS_MOR.acik : isik < -0.4 ? TAS_MOR.koyu : TAS_MOR.orta;
    else r = isik > 0.6 ? TAS_MOR.orta : isik < -0.2 ? TAS_MOR.sonukKoyu : TAS_MOR.sonuk;
    nokta(c, r, x, y);
  }
  if (parlak) { nokta(c, TAS_MOR.parlak, cx - 7, cy - 7, 3, 2); nokta(c, '#ffffff', cx - 6, cy - 7, 1, 1); }
}
/** Halka ekranı: zincir, koyu madalyon zemini (halkalar üstüne çizilir), taş. */
function isinlanmaZemin(c, w, h, { bitti }) {
  keceBoya(c, w, h);
  const { cx, cy } = KOLYE_M;
  for (let y = cy - 44; y <= cy + 44; y++) for (let x = cx - 44; x <= cx + 44; x++) if (Math.hypot(x + 0.5 - cx - 3, y + 0.5 - cy - 3) <= 40) nokta(c, KECE.golge, x, y);
  kolyeZinciri(c);
  for (let y = cy - 40; y <= cy + 40; y++) for (let x = cx - 40; x <= cx + 40; x++) {
    const u = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (u <= 40) nokta(c, u > 39 ? K : '#1c1830', x, y);
  }
  kolyeTasi(c, bitti);
  if (bitti) for (const [x, y] of [[100, 70], [111, 80], [89, 80], [100, 91]]) nokta(c, '#b4fff8', x, y);
}
/** Rün ekranı: halkalar oturmuş madalyon (bantlar düz), taşın üstünde Raidho oyuğu. */
function isinlanmaRunZemin(c, w, h) {
  keceBoya(c, w, h);
  const { cx, cy } = KOLYE_M;
  for (let y = cy - 44; y <= cy + 44; y++) for (let x = cx - 44; x <= cx + 44; x++) if (Math.hypot(x + 0.5 - cx - 3, y + 0.5 - cy - 3) <= 40) nokta(c, KECE.golge, x, y);
  kolyeZinciri(c);
  const bant = (u, ic, dis, t) => (u < ic + 0.6 || u > dis - 0.6 ? K : u > dis - 2 ? t.acik : u < ic + 2 ? t.koyu : t.orta);
  for (let y = cy - 40; y <= cy + 40; y++) for (let x = cx - 40; x <= cx + 40; x++) {
    const u = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (u > 40) continue;
    nokta(c, u > 39 ? K : u >= 28.5 ? bant(u, 28.5, 38.5, GUMUS) : u >= 14.5 && u <= 21.5 ? bant(u, 14.5, 21.5, { acik: '#b4fff8', orta: '#50dcdc', koyu: '#1e8ca0' }) : '#1c1830', x, y);
  }
  for (const [x, y] of [[139, 79], [100, 58]]) nokta(c, '#ffe066', x, y, 2, 2); // oturmuş çentikler
  kolyeTasi(c, true);
}
function isinlanmaKucuk(c) {
  for (let k = 0; k < 4; k++) { nokta(c, GUMUS.orta, 1 + k, k, 1, 1); nokta(c, GUMUS.orta, 10 - k, k, 1, 1); } // zincir
  for (let y = 3; y < 14; y++) for (let x = 0; x < 12; x++) {
    const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 8.5);
    if (u <= 5.5) nokta(c, u > 4.8 ? K : u > 3.6 ? GUMUS.orta : u > 2.4 ? '#50dcdc' : TAS_MOR.sonuk, x, y);
  }
}

// ---------------------------------------------------------------- Cep boyutu (Halka › Rün)
const KESE = { acik: '#5452a0', orta: '#36326e', koyu: '#201c46' };
/** Kese gövdesi: büzgülü boyun, altın bağcık, elips gövde (sol üstten ışık). */
function keseGovde(c, cx, cy, rx, ry) {
  for (let y = cy - ry - 1; y <= cy + ry + 1; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
    const dx = (x + 0.5 - cx) / rx;
    const dy = (y + 0.5 - cy) / ry;
    const u = Math.hypot(dx, dy);
    if (u > 1.03) continue;
    const isik = -dx * 0.7 - dy * 0.7;
    nokta(c, u > 1 ? K : isik > 0.5 ? KESE.acik : isik < -0.4 ? KESE.koyu : KESE.orta, x, y);
  }
  for (let y = 18; y <= cy - ry + 6; y++) { // büzgülü boyun
    const yari = 14 + Math.round((y - 18) * 0.5);
    nokta(c, K, 100 - yari - 1, y, 2 * yari + 3, 1);
    for (let x = 100 - yari; x <= 100 + yari; x++) nokta(c, (x - y) % 6 < 2 ? KESE.koyu : (x - y) % 6 < 4 ? KESE.orta : KESE.acik, x, y);
  }
  nokta(c, K, 82, 28, 37, 5); nokta(c, ALTIN.orta, 83, 29, 35, 3); nokta(c, ALTIN.acik, 83, 29, 35, 1); // bağcık
  for (const [x, y] of [[118, 32], [121, 36], [123, 41]]) { nokta(c, K, x - 1, y - 1, 4, 4); nokta(c, ALTIN.orta, x, y, 2, 2); } // sarkan uç
}
/** Halka ekranı: kese, ağzında girdap boşluğu (halkalar üstüne çizilir); kararsızken mor kıvılcımlar saçılır. */
function cepZemin(c, w, h, { bitti }) {
  keceBoya(c, w, h);
  for (let y = 40; y <= 136; y++) for (let x = 40; x <= 164; x++) if (Math.hypot((x + 0.5 - 103) / 60, (y + 0.5 - 89) / 47) <= 1) nokta(c, KECE.golge, x, y);
  keseGovde(c, 100, 88, 60, 46);
  for (let y = 40; y <= 128; y++) for (let x = 56; x <= 144; x++) { // girdap boşluğu
    const u = Math.hypot(x + 0.5 - 100, y + 0.5 - 84);
    if (u <= 40) nokta(c, u > 39 ? K : '#0c0818', x, y);
  }
  if (bitti) {
    for (const [x, y] of [[100, 84], [94, 99], [109, 72], [128, 90], [72, 80]]) nokta(c, '#ffffff', x, y);
  } else { // kararsız: keçeye mor kıvılcımlar ve yutulmuş eşyaların gölgeleri
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4;
      const r = 50 + ((k * 13) % 30);
      const x = Math.round(100 + Math.cos(a) * r * 1.2);
      const y = Math.round(80 + Math.sin(a) * r * 0.8);
      if (x < 2 || x > 196 || y < 2 || y > 136) continue;
      nokta(c, K, x - 1, y - 1, 4, 4); nokta(c, k % 2 ? MOR_K.acik : MOR_K.orta, x, y, 2, 2);
    }
  }
}
const MOR_K = { acik: '#e8beff', orta: '#aa6ee6' };
/** Rün ekranı: girdap sakin, kese kapalı; önüne Perthro işlenir. */
function cepRunZemin(c, w, h) {
  keceBoya(c, w, h);
  for (let y = 40; y <= 136; y++) for (let x = 40; x <= 164; x++) if (Math.hypot((x + 0.5 - 103) / 60, (y + 0.5 - 89) / 47) <= 1) nokta(c, KECE.golge, x, y);
  keseGovde(c, 100, 88, 60, 46);
  for (const [x, y] of [[70, 60], [132, 70], [76, 118], [128, 116]]) nokta(c, MOR_K.acik, x, y); // kumaşta yıldız nakışı
}
function cepKucuk(c) {
  nokta(c, K, 3, 0, 6, 4); nokta(c, KESE.orta, 4, 1, 4, 2); nokta(c, ALTIN.orta, 3, 3, 6, 1);
  for (let y = 4; y < 14; y++) for (let x = 0; x < 12; x++) {
    const u = Math.hypot((x + 0.5 - 6) / 6, (y + 0.5 - 9) / 5);
    if (u <= 1) nokta(c, u > 0.85 ? K : x < 5 && y < 9 ? KESE.acik : KESE.orta, x, y);
  }
  nokta(c, MOR_K.orta, 4, 7, 4, 4); nokta(c, '#0c0818', 5, 8, 2, 2); // girdap
}

export const CIZIMLER = {
  isinlanma: {
    kucuk: isinlanmaKucuk,
    halka: { zemin: isinlanmaZemin },
    run: { zemin: isinlanmaRunZemin, esyada: (a) => Math.hypot(a.x / PIKSEL - KOLYE_M.cx, a.y / PIKSEL - KOLYE_M.cy) <= 44, renk: { oyuk: '#4e2470', oyukGolge: '#2a1040' } },
    teslim(sahne, alan) { runTeslim(sahne, alan, 'isinlanma', CIZIMLER.isinlanma.run); },
  },
  cep: {
    kucuk: cepKucuk,
    halka: { zemin: cepZemin },
    run: { zemin: cepRunZemin, esyada: (a) => Math.hypot((a.x / PIKSEL - 100) / 64, (a.y / PIKSEL - 86) / 52) <= 1, renk: { oyuk: '#8a6a2a', oyukGolge: '#16123a' } },
    teslim(sahne, alan) { runTeslim(sahne, alan, 'cep', CIZIMLER.cep.run); },
  },
  kilic: {
    kucuk: kilicKucuk,
    bile: { ...KILIC, boya: kiliciBoya },
    run: { zemin: kilicZemin, esyada: (a) => kutuda(a, 40, 34, 196, 106), renk: RUN_CELIK },
    teslim(sahne, alan) { runTeslim(sahne, alan, 'kilic', CIZIMLER.kilic.run); },
  },
  zirh: {
    kucuk: zirhKucuk,
    cekic: { govde: zirhGovde, renk: { gocuk: '#5a6276', gocukKoyu: '#3a3c4e', gocukIsik: '#d0d8e6' } },
    sil: ZIRH_SIL,
    teslim(sahne, alan) { cekicTeslim(sahne, alan, 'zirh', CIZIMLER.zirh.cekic); },
  },
  muzik: {
    kucuk: muzikKucuk,
    nota: MUZIK_NOTA,
    halka: { zemin: muzikZemin },
    teslim(sahne, alan) { halkaTeslim(sahne, alan, 'muzik', CIZIMLER.muzik.halka, 6); },
  },
  sato: {
    kucuk: satoKucuk,
    halka: { zemin: satoZemin },
    teslim(sahne, alan) { halkaTeslim(sahne, alan, 'sato', CIZIMLER.sato.halka, 4); },
  },
  eldiven: {
    kucuk: eldivenKucuk,
    halka: { zemin: eldivenZemin },
    teslim(sahne, alan) { halkaTeslim(sahne, alan, 'eldiven', CIZIMLER.eldiven.halka, 20); },
  },
  kazan: {
    kucuk: kazanKucuk,
    cekic: { govde: kazanGovde, renk: { gocuk: '#1c1824', gocukKoyu: '#0e0c14', gocukIsik: '#6a6478' } },
    teslim(sahne, alan) { cekicTeslim(sahne, alan, 'kazan', CIZIMLER.kazan.cekic); },
  },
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
