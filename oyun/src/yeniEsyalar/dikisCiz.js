// dikis grubundaki eşyaların çizimleri. Anahtar: eşyanın `cizim` alanı.
// { [cizim]: { kucuk(ctx), teslim(sahne, alan), dikisZemini(c), dikisRenk?, run?: { zemin(c, w, h) } } }
//  kucuk: Tezgâh küçük resmi (12 × 14); dikisZemini: Dikiş ekranında keçenin üstündeki büyük eşya (200 × 140 sanat pikseli,
//  delikleri istasyon çizer); run.zemin: Rün ekranında dikişi bitmiş eşya (tılsım diskinin yerine).
// Tasarım docs/esya-tasarim/esya_cizim.py'den: bölge + malzeme, 3 ton, koyu kontur (dikisPiksel.js).
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { pikselCizgisi } from '../aletler/incele/pikselSanat.js';
import { dikisCiz, delikleriBoya, dikisleriBoya } from '../aletler/dikis/dikisCiz.js';
import { esyaDikisi } from '../aletler/dikis/dikisKurallari.js';
import { cizgiNoktalari, esyaRunleri } from '../aletler/run/runKurallari.js';
import { RUN_RENK, keceBoya } from '../aletler/run/runCiz.js';
import { Bolgeler, KONTUR } from './dikisPiksel.js';
import { ESYALAR } from '../veri/yeniEsyalar/dikis.js';

const W = 200;
const H = 140;
const BALON_KUYRUK = 16;
const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };
const esyasi = (cizim) => ESYALAR.find((e) => e.cizim === cizim);

/** Küçük resim (12 × 14) için bölge haritası: kenar tonu 1 piksel. */
function kucukBoya(c, ciz) { const b = new Bolgeler(12, 14, 1); ciz(b); b.boya(c); }

/** Büyük çizim (200 × 140): kenar tonu 2 piksel. */
function buyukBoya(c, ciz) { const b = new Bolgeler(W, H, 2); ciz(b); b.boya(c); }

/** Bitmiş rünler (ışık mürekkebi), Rün ekranındaki gibi 2 piksel kalın. */
function runleriYak(c, esya) {
  for (const run of esyaRunleri(esya)) {
    for (const cizgi of run.cizgiler) {
      const n = cizgiNoktalari(run, cizgi).map((p) => ({ x: Math.floor(p.x / PIKSEL), y: Math.floor(p.y / PIKSEL) }));
      for (let k = 1; k < n.length; k++) {
        const pk = pikselCizgisi(n[k - 1], n[k]);
        for (const p of pk) nokta(c, RUN_RENK.isikKoyu, p.x + 1, p.y + 1, 2, 2);
        for (const p of pk) { nokta(c, RUN_RENK.isik, p.x, p.y, 2, 2); nokta(c, RUN_RENK.isikAcik, p.x, p.y); }
      }
    }
  }
}

/** Dikişi bitmiş eşya (Rün ekranı ve Teslim): çizim, delikler, bütün dikişler. */
function dikilmisBoya(c, cizim, gevsekler = []) {
  const esya = esyasi(cizim);
  const { delikler } = esyaDikisi(esya);
  const { dikisZemini, dikisRenk = {} } = CIZIMLER[cizim];
  dikisZemini(c);
  delikleriBoya(c, delikler, dikisRenk.delikKenar);
  dikisleriBoya(c, delikler, delikler.map((_, i) => i), gevsekler, dikisRenk.iplik);
}

/**
 * Teslim: eşya dikilmiş hâlde, balonun altında (pelerin dersi: yer balonun gerçek kutusundan). ust: eşyanın en üst satırı.
 * Gevşek iz varsa ortadaki dikiş sarkık; rünlü eşyada rünler yanıyor.
 */
function teslimCiz(cizim, ust) {
  return (sahne, alan) => {
    const esya = sahne.durum.esya;
    const b = sahne.balonKutusu;
    const asagi = Math.max(0, Math.ceil((b.y + b.h + BALON_KUYRUK + 8 - alan.y) / PIKSEL) - ust);
    sahne.esyaAsagi = asagi;
    const n = esyaDikisi(esya).delikler.length;
    const gevsek = sahne.durum.hasarlar.some((h) => h.tur === 'gevsek');
    const tanim = CIZIMLER[cizim];
    const ozel = {
      ...tanim.dikisRenk,
      yerler: esyaDikisi(esya).delikler,
      boya: (c) => { tanim.dikisZemini(c); if (esya.runler) runleriYak(c, esya); },
    };
    dikisCiz(sahne, alan, { aletler: false, anahtar: 'teslim-dikis', asagi, ozel })
      .ciz({ dikilenler: Array.from({ length: n }, (_, i) => i), iplik: true, gevsekler: gevsek ? [Math.floor(n / 2)] : [] });
  };
}

// ---------------------------------------------------------------- 3 Büyü kitabı
// Tasarım (esya-03): kırmızı deri kapak, kahverengi sırt, sayfalar, altın yıldız. Burada açık hâli: sol sayfa destesi
// sırttan kopmuş (aradaki yarıkta keçe görünür), birkaç sayfa karışmış, eğri duruyor.
function kitapKucuk(b) {
  b.rect(1, 1, 10, 12, 'kirmizi');
  b.rect(9, 2, 10, 12, 'kagit');
  b.rect(1, 1, 2, 12, 'kahve');
  b.rect(5, 0, 8, 1, 'kagit'); // kopup dışarı kayan sayfa
  b.px(6, 6, '#ffe278'); b.px(5, 6, '#e8a830'); b.px(7, 6, '#e8a830'); b.px(6, 5, '#e8a830'); b.px(6, 7, '#e8a830');
}

function kitapBuyuk(b) {
  b.rect(40, 16, 160, 108, 'kirmizi'); // kapak (açık, iki kanat)
  b.rect(96, 14, 104, 110, 'kahve'); // sırt
  b.rect(106, 18, 154, 102, 'kagit'); // sağ sayfa destesi (yerinde)
  // sol sayfa destesi: sırttan kopmuş, biraz aşağı ve sola kaymış
  b.rect(46, 21, 92, 105, 'kagit');
  b.poly([[52, 12], [84, 6], [88, 24], [56, 30]], 'kagit'); // üstten fırlamış, karışmış bir sayfa
  b.poly([[58, 98], [90, 102], [88, 118], [56, 113]], 'kagit'); // alttan kaymış bir sayfa
  b.sil(93, 18, 95, 108); // kopuk yarık: sayfa kenarıyla sırt arası
  // sayfalardaki yazı satırları (büyü)
  for (let y = 30; y < 98; y += 7) {
    for (let x = 52; x < 88; x += 1) if ((x * 7 + y * 3) % 11 > 2) b.px(x, y, '#ba9664');
    for (let x = 112; x < 150; x += 1) if ((x * 5 + y) % 9 > 1 && (y < 46 || y > 74 || x < 118 || x > 146)) b.px(x, y, '#ba9664');
  }
  // sağ sayfada altın yıldız (tasarımdaki kapak yıldızı)
  b.poly([[132, 48], [135, 56], [144, 57], [137, 62], [139, 71], [132, 66], [125, 71], [127, 62], [120, 57], [129, 56]], 'altin');
  for (let x = 64; x < 80; x++) if (x % 3) b.px(x, 16, '#ba9664'); // fırlamış sayfadaki yazı
}

// ---------------------------------------------------------------- 28 Büyü malzemeleri kesesi
// Tasarım (esya-28): deri kese, krem büzgü bağı, ağzından yeşil ot ve mor kristal görünüyor. Dibin ortasında delik
// (altından keçe görünür), delikten dökülmüş birkaç malzeme.
function keseKucuk(b) {
  b.elips(6, 9, 5, 4, 'deri');
  b.poly([[3, 2], [9, 2], [8, 5], [4, 5]], 'deri');
  b.rect(3, 5, 9, 5, 'krem');
  b.px(4, 1, '#78c864'); b.px(5, 1, '#429248'); b.px(8, 1, '#b06ed2');
  b.sil(6, 12, 6, 12); // dipteki delik
}

function keseBuyuk(b) {
  b.elips(100, 18, 9, 9, 'yesil'); // ağzından taşan ot
  b.elips(116, 14, 7, 8, 'mor'); // mor kristal
  b.elips(100, 78, 48, 38, 'deri'); // gövde
  b.poly([[72, 20], [128, 20], [116, 46], [84, 46]], 'deri'); // büzgülü ağız
  b.rect(80, 42, 120, 49, 'krem'); // büzgü bağı
  b.cizgi(118, 47, 128, 60, 'krem', 3); // sarkan bağ ucu
  for (let x = 82; x < 120; x += 12) b.cizgi(x, 24, x + 2, 40, 'kahve', 1); // ağızdaki kırışıklar
  b.elips(70, 64, 5, 7, 'kahve'); // gövdede yama izi (eski)
  b.silElips(100, 99, 8, 10); // dipteki delik (altından keçe görünür)
  // dökülen malzemeler (keçede)
  b.elips(96, 124, 3, 2, 'yesil'); b.elips(108, 128, 2, 2, 'mor'); b.elips(86, 130, 2, 1, 'altin'); b.rect(114, 122, 116, 124, 'kemik');
}

// ---------------------------------------------------------------- 40 Büyülü el çantası
// Tasarım (esya-40): mor çanta, lacivert kapak, altın kilit, kahverengi halka sap. Sapın sağ ucu kulağından kopmuş,
// yana sarkıyor; ucu kulağın üstünde durur.
function cantaKucuk(b) {
  b.halka(6, 5, 4, 1, 'kahve', undefined, { ust: true });
  b.sil(9, 3, 11, 5); // sağda kopuk
  b.poly([[1, 6], [10, 6], [11, 13], [0, 13]], 'mor');
  b.rect(1, 6, 10, 8, 'lacivert');
  b.rect(5, 8, 6, 9, 'altin');
}

function cantaBuyuk(b) {
  // sap: soldaki kulaktan yukarı kavis; sağ yanı kopmuş, ucu yana sarkıp kulağın üstünde duruyor (önce sap, sonra gövde)
  const sap = b.halka(100, 60, 42, 6, 'kahve', undefined, { ust: true });
  b.sil(122, 10, 150, 57); // kavisin sağ yanı yok
  b.cizgi(116, 20, 112, 33, 'kahve', 6, sap); // sarkan sap
  b.rect(108, 33, 150, 42, 'kahve', sap); // sap ucu
  b.poly([[42, 58], [158, 58], [168, 124], [32, 124]], 'mor'); // gövde
  const kapak = b.rect(42, 58, 158, 82, 'lacivert'); // kapak
  b.poly([[42, 82], [158, 82], [100, 94]], 'lacivert', kapak); // kapağın sivri ucu
  b.rect(92, 82, 108, 96, 'altin'); // kilit
  b.px(95, 85, '#fff8e6'); b.px(96, 85, '#fff8e6');
  for (let x = 48; x < 154; x += 7) b.px(x, 106 + ((x >> 1) % 3) * 4, '#b06ed2'); // gövdede yıldız tozu
  b.rect(52, 46, 66, 58, 'kahve'); // sol kulak (sağlam)
  b.px(56, 51, '#ffe278'); b.px(62, 51, '#ffe278');
  b.rect(114, 46, 152, 56, 'kahve'); // sağ kulak (sap kopmuş)
}

// ---------------------------------------------------------------- 38 Büyülü çizme
// Tasarım (esya-38): deri çizme (sağa bakar), kahverengi ağız ve taban, topukta kemik rengi kanat. Kanat kopmuş,
// topuğun solunda yatıyor; kökü topuğa çapraz duruyor.
function cizmeKucuk(b) {
  b.poly([[4, 1], [8, 1], [8, 9], [11, 10], [11, 13], [4, 13]], 'deri');
  b.rect(4, 1, 8, 2, 'kahve');
  b.rect(4, 12, 11, 13, 'kahve');
  b.poly([[0, 5], [2, 4], [2, 8], [0, 9]], 'kemik'); // kopan kanat
}

function cizmeBuyuk(b) {
  b.poly([[72, 14], [114, 14], [114, 92], [158, 98], [162, 126], [72, 126]], 'deri'); // çizme
  b.rect(68, 10, 118, 24, 'kahve'); // ağız
  b.rect(70, 118, 164, 128, 'kahve'); // taban
  b.rect(72, 110, 92, 118, 'kahve'); // topuk
  for (let y = 34; y < 90; y += 14) { b.px(108, y, '#ffe278'); b.px(108, y + 1, '#a4621e'); } // bağcık delikleri
  b.cizgi(76, 96, 112, 96, 'kahve', 2); // ayak bileği kıvrımı
  // kopan kanat: kök şeridi + üç tüy (soldan yelpaze)
  const kok = b.poly([[56, 42], [66, 44], [60, 92], [48, 90]], 'kemik');
  b.poly([[56, 46], [18, 26], [28, 48]], 'kemik');
  b.poly([[54, 60], [12, 52], [22, 70]], 'kemik');
  b.poly([[52, 74], [14, 80], [26, 92]], 'kemik');
  b.poly([[50, 86], [24, 104], [40, 104]], 'kemik');
  b.koy(56, 43, 'kemik', kok);
}

// ---------------------------------------------------------------- 39 Görünmezlik peçesi
// Tasarım (esya-39): soluk tül, gümüş üst şerit, iki krem kıvrım, alt kenarı dalgalı. Saydamlık yarı saydam renk yerine
// seyrek "keçe görünen" piksellerle; solda yatay delik (altından keçe görünür).
const TUL_ARASI = '#7c98a4'; // tül ile keçe arası (saydam görünsün)
function peceKucuk(b) {
  b.poly([[2, 1], [10, 1], [11, 12], [8, 11], [6, 13], [4, 11], [1, 12]], 'camSaydam');
  b.rect(2, 1, 10, 2, 'gumus');
  b.sil(4, 6, 6, 6); // delik
}

function peceBuyuk(b) {
  const tul = b.poly([[52, 16], [148, 16], [162, 124], [134, 110], [100, 130], [66, 110], [38, 124]], 'camSaydam');
  b.rect(50, 12, 150, 22, 'gumus'); // üst şerit
  for (let x = 56; x < 148; x += 12) b.px(x, 17, '#e6ecf5');
  b.cizgi(72, 28, 62, 110, 'krem', 2); // kıvrımlar
  b.cizgi(128, 28, 138, 110, 'krem', 2);
  b.silElips(85, 60, 16, 4); // delik
  // saydamlık: tülün içinde seyrek "arkası görünen" pikseller
  for (let y = 24; y < 126; y += 3) for (let x = 40 + (y % 6); x < 160; x += 6) {
    if (b.mat[y * b.w + x] === 'camSaydam' && b.bol[y * b.w + x] === tul) b.px(x, y, TUL_ARASI);
  }
}

// ---------------------------------------------------------------- 13 Yay
// Tasarım (esya-13): ahşap yay kolları, ortada deri kabza, krem kiriş. Kiriş kopmuş: üst ucu yukarıdan sarkıyor,
// alt ucu aşağıdan çıkıyor; iki uç ortada yan yana.
function yayKucuk(b) {
  const kol = b.cizgi(2, 0, 7, 2, 'ahsap', 2);
  b.cizgi(7, 2, 9, 6, 'ahsap', 2, kol);
  b.cizgi(9, 6, 7, 11, 'ahsap', 2, kol);
  b.cizgi(7, 11, 2, 13, 'ahsap', 2, kol);
  b.rect(9, 5, 10, 8, 'deri');
  b.cizgi(2, 1, 2, 5, 'krem'); b.cizgi(3, 9, 3, 12, 'krem'); // kopuk kiriş
}

function yayBuyuk(b) {
  const kol = b.cizgi(68, 8, 108, 26, 'ahsap', 7);
  b.cizgi(108, 26, 130, 66, 'ahsap', 7, kol);
  b.cizgi(130, 66, 108, 108, 'ahsap', 7, kol);
  b.cizgi(108, 108, 68, 126, 'ahsap', 7, kol);
  b.rect(124, 56, 140, 82, 'deri'); // kabza
  for (let y = 60; y < 80; y += 4) b.cizgi(125, y, 139, y + 2, 'kahve'); // kabza sargısı
  b.rect(64, 6, 72, 12, 'kahve'); b.rect(64, 124, 72, 130, 'kahve'); // kiriş çentikleri
  b.cizgi(68, 12, 63, 88, 'krem', 3); // kirişin üstten sarkan ucu
  b.cizgi(70, 124, 81, 42, 'krem', 3); // alttan gelen ucu
  b.px(62, 89, '#ecdcbe'); b.px(60, 90, '#ecdcbe'); b.px(64, 90, '#bea482'); // püskül gibi açılmış uçlar
  b.px(82, 40, '#ecdcbe'); b.px(84, 39, '#ecdcbe'); b.px(81, 38, '#bea482');
}

// ---------------------------------------------------------------- 4 Kara kitap (grimoire)
// Tasarım (esya-04): siyah kapak, üstte ve altta demir şerit, krem göz süsü (kırmızı bebek), sağda sayfa kenarı ve altın
// kilit. Burada kilit, kapağın sağ altında bronz bir mühür (rün onun üstüne); kırık altın dil yana sarkıyor.
// Yırtık sol üst köşeden çapraz iner (altından keçe görünür).
const MUHUR = { x: 118, y: 94, r: 19 };
function karaKitapKucuk(b) {
  b.rect(1, 1, 10, 13, 'siyah');
  b.rect(10, 2, 11, 13, 'kagit');
  b.rect(1, 1, 10, 2, 'demir'); b.rect(1, 12, 10, 13, 'demir');
  b.px(5, 6, '#fff8e6'); b.px(6, 6, '#de3c46'); b.px(7, 6, '#fff8e6');
  b.px(8, 10, '#e8a830');
  b.sil(2, 3, 2, 3); b.sil(3, 4, 3, 4); // köşedeki yırtık
}

function karaKitapBuyuk(b) {
  b.rect(148, 16, 156, 124, 'kagit'); // sayfa kenarı (arkada)
  b.rect(48, 10, 150, 124, 'siyah'); // kapak
  b.rect(48, 10, 150, 20, 'demir'); b.rect(48, 114, 150, 124, 'demir'); // demir şeritler
  for (let x = 54; x < 148; x += 10) { b.px(x, 15, '#8c94a6'); b.px(x, 119, '#8c94a6'); } // perçinler
  b.elips(124, 44, 14, 8, 'krem'); b.elips(124, 44, 5, 5, 'camKirmizi'); // göz süsü
  b.px(124, 44, '#1e0a14'); b.px(125, 44, '#1e0a14'); b.px(121, 42, '#ffffff');
  b.elips(MUHUR.x, MUHUR.y, MUHUR.r, MUHUR.r, 'bronz'); // kilit mührü
  b.halka(MUHUR.x, MUHUR.y, MUHUR.r - 3, 1, 'bronz');
  b.poly([[136, 90], [152, 92], [160, 108], [154, 110], [146, 98], [136, 98]], 'altin'); // kırık kilit dili
  // çapraz yırtık: sol üst köşeden sağa aşağı (2 piksel genişliğinde, keçe görünür)
  for (let i = 0; i <= 52; i++) b.sil(60 + i, 24 + i, 61 + i, 25 + i);
}

// ---------------------------------------------------------------- 48 Konuşan bebek
// Tasarım (esya-48): ten rengi yüz, turuncu saç, mavi elbise, iki yanda kollar, siyah göz, kırmızı ağız. Sağ kolu omuzdan
// sökük, yanında duruyor; göğsünde bronz ses madalyonu (rün onun üstüne).
function bebekKucuk(b) {
  b.poly([[2, 0], [10, 0], [10, 5], [2, 5]], 'turuncu');
  b.elips(6, 4, 3, 3, 'ten');
  b.poly([[3, 7], [9, 7], [10, 13], [2, 13]], 'mavi');
  b.rect(0, 8, 1, 10, 'ten');
  b.rect(11, 9, 11, 12, 'ten'); // sökük kol
  b.px(5, 4, '#1e141e'); b.px(7, 4, '#1e141e'); b.px(6, 6, '#c83c46');
}

function bebekBuyuk(b) {
  const sac = b.elips(100, 30, 34, 24, 'turuncu'); // saç (yuvarlak), iki yanda omza iner
  b.poly([[66, 30], [84, 30], [82, 58], [64, 56]], 'turuncu', sac);
  b.poly([[116, 30], [134, 30], [136, 56], [118, 58]], 'turuncu', sac);
  b.elips(100, 36, 21, 19, 'ten'); // yüz
  b.poly([[80, 18], [120, 18], [116, 26], [100, 22], [84, 26]], 'turuncu', sac); // perçem
  b.rect(90, 52, 110, 60, 'ten'); // boyun
  b.poly([[72, 60], [128, 60], [138, 124], [62, 124]], 'mavi'); // elbise
  b.rect(72, 60, 128, 66, 'krem'); // yaka
  for (let x = 66; x < 136; x += 8) b.px(x, 118, '#fff8e6'); // etek dantel
  b.poly([[56, 64], [72, 64], [70, 104], [54, 104]], 'mavi'); // sol kol (yerinde)
  b.elips(62, 108, 7, 6, 'ten');
  b.poly([[138, 60], [154, 60], [156, 100], [140, 100]], 'mavi'); // sağ kol (sökük)
  b.elips(148, 104, 7, 6, 'ten');
  b.elips(100, 91, 14, 14, 'bronz'); // ses madalyonu
  b.halka(100, 91, 11, 1, 'bronz');
  // yüz: gözler, yanaklar, ağız (sessiz)
  b.rect(90, 32, 93, 36, 'siyah'); b.rect(107, 32, 110, 36, 'siyah');
  b.px(91, 33, '#ffffff'); b.px(108, 33, '#ffffff');
  b.elips(85, 42, 3, 2, 'pembe'); b.elips(115, 42, 3, 2, 'pembe');
  b.rect(96, 45, 104, 46, 'kirmizi');
}

export const CIZIMLER = {
  'buyu-kitabi': {
    kucuk: (c) => kucukBoya(c, kitapKucuk),
    dikisZemini: (c) => buyukBoya(c, kitapBuyuk),
    dikisRenk: { delikKenar: KONTUR, iplik: '#d84a4a' }, // ciltçi ipliği (kırmızı, sayfada okunur)
    teslim: teslimCiz('buyu-kitabi', 6),
  },
  'malzeme-kesesi': {
    kucuk: (c) => kucukBoya(c, keseKucuk),
    dikisZemini: (c) => buyukBoya(c, keseBuyuk),
    dikisRenk: { delikKenar: KONTUR, iplik: '#ecdcbe' }, // krem bağ ipi
    teslim: teslimCiz('malzeme-kesesi', 5),
  },
  'el-cantasi': {
    kucuk: (c) => kucukBoya(c, cantaKucuk),
    dikisZemini: (c) => buyukBoya(c, cantaBuyuk),
    dikisRenk: { delikKenar: KONTUR, iplik: '#ffe278' }, // altın iplik
    teslim: teslimCiz('el-cantasi', 16),
  },
  'buyulu-cizme': {
    kucuk: (c) => kucukBoya(c, cizmeKucuk),
    dikisZemini: (c) => buyukBoya(c, cizmeBuyuk),
    dikisRenk: { delikKenar: KONTUR, iplik: '#e6ecf5' }, // gümüş iplik
    teslim: teslimCiz('buyulu-cizme', 10),
  },
  'gorunmezlik-pecesi': {
    kucuk: (c) => kucukBoya(c, peceKucuk),
    dikisZemini: (c) => buyukBoya(c, peceBuyuk),
    dikisRenk: { delikKenar: '#8096b4', iplik: '#f0f8ff' }, // görünmez iplik: soluk, neredeyse beyaz
    teslim: teslimCiz('gorunmezlik-pecesi', 12),
  },
  yay: {
    kucuk: (c) => kucukBoya(c, yayKucuk),
    dikisZemini: (c) => buyukBoya(c, yayBuyuk),
    dikisRenk: { delikKenar: KONTUR, iplik: '#e8a830' }, // bal mumlu sarı bağ ipi
    teslim: teslimCiz('yay', 6),
  },
  'kara-kitap': {
    kucuk: (c) => kucukBoya(c, karaKitapKucuk),
    dikisZemini: (c) => buyukBoya(c, karaKitapBuyuk),
    dikisRenk: { delikKenar: '#8c94a6', iplik: '#de3c46' }, // kırmızı iplik (siyah kapakta okunur)
    teslim: teslimCiz('kara-kitap', 10),
  },
  'konusan-bebek': {
    kucuk: (c) => kucukBoya(c, bebekKucuk),
    dikisZemini: (c) => buyukBoya(c, bebekBuyuk),
    dikisRenk: { delikKenar: KONTUR, iplik: '#fff8e6' }, // krem iplik
    teslim: teslimCiz('konusan-bebek', 8),
  },
};

// Rün ekranı zemini: dikişi bitmiş eşya (yalnız rünlü eşyalarda)
for (const [cizim, tanim] of Object.entries(CIZIMLER)) {
  if (esyasi(cizim)?.runler) tanim.run = { zemin: (c, w, h) => { keceBoya(c, w, h); dikilmisBoya(c, cizim); } };
}
