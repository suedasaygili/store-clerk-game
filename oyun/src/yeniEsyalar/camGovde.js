// Cam grubunun gövde çizimleri (Phaser yok; doğrudan test edilir). Gövdeler kristal küre gibi döner, aletler aynı;
// fark çizimdedir: her eşyanın kendi paleti, iç çizimi (ic), dönmeyen parçaları (alan: boyun, kapak, ayak) ve lekesi.
// Kancalar: kureCiz.esyaSecenegi → govdeSecenegi, alaniCiz → govde.alan, pikselSanat.kureyiBoya → govde.ic / govde.son,
// kusurTuvali → LEKELER, Doldur → govde.sivi, Işık → ISIK_KAPLARI.
import { PALET, RENK_NO, bayer, pikselCizgisi } from '../aletler/incele/pikselSanat.js';
import { kusurKonumu } from '../mekanik/dondurme.js';

const P = 4; // sanat pikseli (kureCiz.PIKSEL; döngüsel içe aktarma olmasın diye burada)
const DERECE = 180 / Math.PI;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const nokta = (ctx, renk, x, y, w = 1, h = 1) => { ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); };
export const KONTUR = '#1b1020';

// esya_cizim.py malzemeleri: [açık, ana, koyu] (+ çok koyu gölge)
export const M = {
  ahsap: ['#b07442', '#85522d', '#58341e'],
  kahve: ['#966040', '#6e442a', '#482a1c'],
  gumus: ['#e6ecf5', '#acb6c8', '#687088'],
  bronz: ['#e4a062', '#b8703c', '#784428'],
  altin: ['#ffe278', '#e8a830', '#a4621e'],
  camMor: ['#e8beff', '#aa6ee6', '#6438a0', '#3e2268'],
  camgobegi: ['#b4fff8', '#50dcdc', '#1e8ca0', '#145868'],
  camKirmizi: ['#ffa096', '#de3c46', '#8a1c34', '#560e22'],
  kirmizi: ['#ec5a5a', '#ba2c3a', '#74182a'],
  ejderha: ['#96dc8c', '#56aa6e', '#286c54', '#1a4838'],
  koyuYesil: ['#508c5a', '#306440', '#1c402c'],
  camSaydam: ['#f0f8ff', '#c4d6e8', '#8096b4', '#56688a'],
  camYesil: ['#c8f6be', '#6ec86e', '#32804c', '#1e5434'],
  sari: ['#fff696', '#ffd23c', '#d28c1e', '#9a6014'],
  lacivert: ['#54529a', '#36326e', '#201c46', '#141030'],
  siyah: ['#56506a', '#363042', '#221c2c'],
  krem: ['#fff8e6', '#ecdcbe', '#bea482'],
  kemik: ['#faf4e2', '#dcd2ba', '#a4967e'],
  pembe: ['#ffc4d6', '#ec8cac', '#b4547e'],
  mor: ['#b06ed2', '#7c40a8', '#4e2470'],
};

/**
 * Eşyanın paleti: kürenin paleti (cam tonları değiştirilebilir) + eşyaya özgü renkler (sonuna eklenir).
 * cam: 5 ton koyudan açığa; ekler: { ad: '#rrggbb' } → no[ad] palet sırası.
 */
export function paletKur({ cam, kontur, kenar, parlama, ekler = {} }) {
  const palet = PALET.map((r) => [...r]);
  if (cam) cam.forEach((h, i) => { palet[RENK_NO.cam0 + i] = hex(h); });
  if (kontur) palet[RENK_NO.kontur] = hex(kontur);
  if (kenar) palet[RENK_NO.kenarParlak] = hex(kenar);
  if (parlama) palet[RENK_NO.parlama] = hex(parlama);
  const no = {};
  for (const [ad, h] of Object.entries(ekler)) { no[ad] = palet.length; palet.push(hex(h)); }
  return { palet, no };
}
/** Malzemenin tonlarını palete eklenecek biçimde adlandırır: { mor0: koyu…, mor3: açık }. */
const tonlar = (ad, renkler) => Object.fromEntries([...renkler].reverse().map((h, i) => [`${ad}${i}`, h]));

/** Kürenin ışık tonu (0–4) → malzemenin tonu (0 koyu … n-1 açık). */
const tonaIndir = (t, n, kayma = 0) => Math.max(0, Math.min(n - 1, Math.round((t / 4) * (n - 1)) + kayma));
/** Basit, kararlı karışım sayısı (hücre çeşitliliği için). */
const karis = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 7;

/**
 * Yüzey yüzleri (faset): boylam/enlem ızgarası, her bant yarım hücre kayık. → { hucre, bant, kenar }
 * kenar: hücre sınırına yakın (ışık çizgisi). Küreyle döner.
 */
const ISIK = (() => { const v = [-0.55, -0.6, 0.58]; const u = Math.hypot(...v); return v.map((a) => a / u); })();
function faset(o, adimB, adimE) {
  const B = o.boylam * DERECE + 720;
  const E = o.enlem * DERECE + 90;
  const bant = Math.floor(E / adimE);
  const kayik = B + (bant % 2) * (adimB / 2);
  const hucre = Math.floor(kayik / adimB);
  const kenar = (kayik % adimB) < adimB * 0.08 || (E % adimE) < adimE * 0.1;
  // Yüz düz boyanır: ışık yüzün ortasındaki normalden (kesme taş görünümü)
  const bo = ((hucre + 0.5) * adimB - (bant % 2) * (adimB / 2) - 720) / DERECE + o.donme;
  const en = ((bant + 0.5) * adimE - 90) / DERECE;
  const n = [Math.cos(en) * Math.sin(bo), -Math.sin(en), Math.cos(en) * Math.cos(bo)];
  const isik = Math.max(0, n[0] * ISIK[0] + n[1] * ISIK[1] + n[2] * ISIK[2]);
  return { hucre, bant, kenar, isik };
}
/** Düz yüz tonu (0 koyu … n-1 açık), yüzün ışığından; kenar pikseli biraz kenar payı. */
const yuzTonu = (f, n) => Math.max(0, Math.min(n - 1, Math.floor((0.02 + 0.9 * f.isik ** 1.3) * n)));

/** Keçede yumuşak gölge (dönmez). */
function golge(ctx, cx, y, yari) {
  for (let yy = y; yy < y + 3; yy++) {
    const w = yari - (yy - y) * 2;
    for (let x = cx - w; x < cx + w; x++) if (bayer(x, yy) < 0.7) nokta(ctx, '#1f3a27', x, yy);
  }
}

/** Kürenin ekran ölçüleri sanat pikselinde. */
const olcu = (kure) => ({ cx: Math.round(kure.x / P), tepe: Math.round((kure.y - kure.r) / P), dip: Math.round((kure.y + kure.r) / P), R: kure.r / P });

/** Gövdenin altına oturan küçük kadeh ayak (beşik + gövde + taban), malzeme 3 ton. */
function kadehAyak(ctx, kure, mal, { genis = 20 } = {}) {
  const { cx, dip } = olcu(kure);
  golge(ctx, cx, 117, genis + 8);
  const ust = dip - 3;
  nokta(ctx, KONTUR, cx - genis - 1, ust - 1, 2 * genis + 2, 5);
  nokta(ctx, mal[1], cx - genis, ust, 2 * genis, 3);
  nokta(ctx, mal[0], cx - genis, ust, 2 * genis, 1);
  nokta(ctx, mal[2], cx - genis, ust + 2, 2 * genis, 1);
  for (let y = ust + 4; y < 114; y++) {
    const yari = 6 + Math.round(Math.max(0, y - 108) * 1.5);
    nokta(ctx, KONTUR, cx - yari - 1, y, 2 * yari + 2, 1);
    nokta(ctx, mal[1], cx - yari, y, 2 * yari, 1);
    nokta(ctx, mal[0], cx - yari, y, 2, 1);
    nokta(ctx, mal[2], cx + yari - 2, y, 2, 1);
  }
  nokta(ctx, KONTUR, cx - genis - 5, 114, 2 * genis + 10, 4);
  nokta(ctx, mal[1], cx - genis - 4, 115, 2 * genis + 8, 2);
  nokta(ctx, mal[0], cx - genis - 4, 115, 2 * genis + 8, 1);
}

// ------------------------------------------------------------------ sıvılı şişeler (Doldur)

/**
 * Sıvı: seviye çizgisinin altı (yatay, gövde dönünce yerinde kalır); yüzey satırı açık. ad: palet adı öneki
 * (ad0…ad3 koyudan açığa, adYuzey). Sıvı yoksa null (cam görünür).
 */
function siviIc(o, secenek, no, ad) {
  const seviye = secenek.sise?.seviye ?? 0;
  const yuzey = Math.round(o.c + o.R - 2 * o.R * seviye);
  if (o.py === yuzey && o.uzaklik < o.R - 1) return no[`${ad}Yuzey`];
  if (o.py > yuzey && o.uzaklik < o.R - 0.5) return no[`${ad}${tonaIndir(o.t, 4)}`];
  return null;
}
/** Bir sıvının palet ekleri ve Doldur renkleri: renkler [açık, ana, koyu, çok koyu], yuzey: yüzey satırı. */
function siviTanimi(ad, renkler, yuzey) {
  return {
    ekler: { ...tonlar(ad, renkler), [`${ad}Yuzey`]: yuzey },
    sivi: { renk: renkler[1], acik: renkler[0], koyu: renkler[3] ?? renkler[2] },
  };
}
const siviNumaralari = (no, ad) => [0, 1, 2, 3].map((i) => no[`${ad}${i}`]);

/**
 * Şişe boynu (dönmez): kureCiz.boynuCiz ile aynı ölçüler (Doldur'un huni yeri buna göre), eşyanın camı ve kapağıyla.
 * cam: [açık, ana, koyu, kontur]; kapak(ctx, cx, boyunUst): sise.tipa === false ise (Doldur) çizilmez.
 */
function boyun(ctx, kure, sise, cam, kapak) {
  const { cx, tepe } = olcu(kure);
  const yari = 6;
  const boyunUst = tepe - 12;
  nokta(ctx, cam[3], cx - yari - 1, boyunUst, 2 * yari + 2, tepe - boyunUst + 2);
  nokta(ctx, cam[1], cx - yari, boyunUst, 2 * yari, tepe - boyunUst + 2);
  nokta(ctx, cam[0], cx - yari, boyunUst, 2, tepe - boyunUst + 2);
  nokta(ctx, cam[2], cx + yari - 2, boyunUst, 2, tepe - boyunUst + 2);
  nokta(ctx, cam[3], cx - yari - 2, boyunUst - 3, 2 * yari + 4, 4);
  nokta(ctx, cam[1], cx - yari - 1, boyunUst - 2, 2 * yari + 2, 2);
  nokta(ctx, cam[0], cx - yari - 1, boyunUst - 2, 2 * yari + 2, 1);
  if (sise?.tipa !== false && kapak) kapak(ctx, cx, boyunUst);
}
/** Masada duran şişenin altındaki gölge (dönmez; ayak yok). */
const masaGolgesi = (ctx, kure) => { const { cx, dip } = olcu(kure); golge(ctx, cx, Math.min(117, dip), Math.round(kure.r / P * 0.7)); };

// ------------------------------------------------------------------ eşyalar

// 26 Kristal parçaları: mor ve camgöbeği yüzlü kristal; bronz pençeli tutacak (İncele'de ayakta).
const KRISTAL = paletKur({
  cam: ['#2a1a48', '#3e2268', '#6438a0', '#aa6ee6', '#e8beff'], kontur: '#1b1020', kenar: '#f0dcff',
  ekler: { ...tonlar('mor', M.camMor), ...tonlar('gok', M.camgobegi) },
});

// 27 Büyülü değerli taş: kırmızı kesme taş, iri yüzler; mor kadife yastıkta.
const TAS = paletKur({
  cam: ['#3a0a18', '#560e22', '#8a1c34', '#de3c46', '#ffa096'], kontur: '#1b1020', kenar: '#ffd0c8',
  ekler: { ...tonlar('kir', M.camKirmizi), oz: '#ffe0d0' },
});
/** Kadife yastık (dönmez): gövdenin altında, kenarları püsküllü. */
function yastik(ctx, kure, mal) {
  const { cx, dip } = olcu(kure);
  golge(ctx, cx, 117, 40);
  const ust = dip - 8;
  for (let y = ust; y < 117; y++) {
    const k = Math.min(1, (y - ust) / 4) * Math.min(1, (117 - y) / 3);
    const yari = Math.round(26 + 12 * k);
    nokta(ctx, KONTUR, cx - yari - 1, y, 2 * yari + 2, 1);
    nokta(ctx, y < ust + 3 ? mal[0] : y > 113 ? mal[2] : mal[1], cx - yari, y, 2 * yari, 1);
  }
  for (const dx of [-40, 39]) { nokta(ctx, KONTUR, cx + dx - 1, 112, 3, 6); nokta(ctx, M.altin[1], cx + dx, 113, 1, 4); }
}

export const GOVDELER = {
  'kristal-parca': {
    palet: KRISTAL.palet,
    ic(o) {
      const f = faset(o, 30, 22.5);
      const ad = (f.hucre + 2 * f.bant) % 3 === 0 ? 'gok' : 'mor';
      const ton = yuzTonu(f, 4);
      if (f.kenar) return KRISTAL.no[`${ad}${Math.min(3, ton + 1)}`];
      return KRISTAL.no[`${ad}${ton}`];
    },
    alan(ctx, kure, { ayak }) {
      if (!ayak) return;
      kadehAyak(ctx, kure, M.bronz, { genis: 18 });
    },
  },
};

GOVDELER['deger-tas'] = {
  palet: TAS.palet,
  ic(o) {
    const f = faset(o, 45, 36);
    const ton = yuzTonu(f, 4);
    if (f.kenar) return TAS.no[`kir${Math.min(3, ton + 1)}`];
    // Taşın kalbi: ortada sönük bir öz (ışığı sönmüş)
    if (o.nz > 0.93 && ((o.px + o.py) % 3 === 0)) return TAS.no.kir2;
    return TAS.no[`kir${ton}`];
  },
  alan(ctx, kure, { ayak }) { if (ayak) yastik(ctx, kure, M.mor); },
};

// 41 Ejderha yumurtası: yeşil pullu kabuk, koyu yeşil benekler; saman yuvada.
const YUMURTA = paletKur({
  cam: M.ejderha.slice().reverse().concat([M.ejderha[0]]), kontur: '#1b1020', kenar: '#c8f0b4',
  ekler: { ...tonlar('ej', M.ejderha), ...tonlar('ky', M.koyuYesil) },
});
const YUMURTA_BENEKLERI = [[-40, 30], [25, 10], [-20, -30], [40, -40], [110, 20], [170, -15], [-120, 0], [-160, 40]];
/** Saman yuva (dönmez): gövdenin dibini saran kâse; eğik saman çöpleri, dışa taşan birkaç çöp. */
function yuva(ctx, kure) {
  const { cx, dip } = olcu(kure);
  const ust = dip - 12;
  const alt = dip + 4;
  golge(ctx, cx, alt + 1, 30);
  for (let y = ust; y <= alt; y++) {
    const k = (y - ust) / (alt - ust);
    const yari = Math.round(38 - 14 * k * k);
    nokta(ctx, KONTUR, cx - yari - 1, y, 2 * yari + 2, 1);
    for (let x = cx - yari; x < cx + yari; x++) {
      const c = (((x + 2 * y) % 5) + 5) % 5; // eğik çöpler
      const renk = c === 0 ? M.kahve[2] : c === 1 ? M.ahsap[1] : k < 0.25 && c === 3 ? M.sari[1] : M.ahsap[0];
      nokta(ctx, renk, x, y);
    }
  }
  nokta(ctx, KONTUR, cx - 24, alt + 1, 48, 1);
  for (const [dx, dy, yon] of [[-40, 2, -1], [37, 4, 1], [-30, 9, -1], [28, 11, 1]]) { // dışa taşan çöpler
    for (let i = 0; i < 5; i++) nokta(ctx, i % 2 ? M.sari[2] : M.ahsap[0], cx + dx + yon * i, ust + dy - (i >> 1));
  }
}

GOVDELER['ejder-yumurta'] = {
  palet: YUMURTA.palet,
  ic(o) {
    const B = o.boylam * DERECE + 720;
    const E = o.enlem * DERECE + 90;
    const bant = Math.floor(E / 16);
    const u = (((B + (bant % 2) * 11) % 22) / 22) * 2 - 1; // pulun içinde -1…1
    const v = (E % 16) / 16;
    const egri = 0.12 + 0.45 * u * u;
    const pulKenari = v < egri && v > egri - 0.16;
    const ton = tonaIndir(o.t, 4);
    const benek = YUMURTA_BENEKLERI.some(([b, e]) => {
      const db = ((B - 720 - b + 540) % 360) - 180;
      return (db / 16) ** 2 + ((E - 90 - e) / 10) ** 2 < 1;
    });
    if (benek) return YUMURTA.no[`ky${Math.max(0, tonaIndir(o.t, 3) - (pulKenari ? 1 : 0))}`];
    return YUMURTA.no[`ej${Math.max(0, ton - (pulKenari ? 1 : 0))}`];
  },
  alan(ctx, kure, { ayak }) { if (ayak) yuva(ctx, kure); },
};

// 50 Tanıdık bağlama kristali: camgöbeği yüzlü kristal, üst yüzler açık mavi; ortada sarı bağ özü; bronz kaide.
const BAG = paletKur({
  cam: ['#145868', '#1e8ca0', '#50dcdc', '#7ec8ec', '#b4fff8'], kontur: '#1b1020', kenar: '#e0fffc',
  ekler: { ...tonlar('gok', M.camgobegi), mavi0: '#3c7cb4', mavi1: '#7ec8ec', mavi2: '#d6f4ff', oz0: M.sari[2], oz1: M.sari[1], oz2: M.sari[0], beyaz: '#fffff0' },
});

GOVDELER['bag-kristal'] = {
  palet: BAG.palet,
  ic(o) {
    const f = faset(o, 40, 30);
    const ust = o.enlem * DERECE > 25; // üst yüzler açık mavi (taslaktaki gibi)
    const ton = yuzTonu(f, ust ? 3 : 4);
    if (ust) return BAG.no[`mavi${Math.min(2, ton + (f.kenar ? 1 : 0))}`];
    return BAG.no[`gok${Math.min(3, ton + (f.kenar ? 1 : 0))}`];
  },
  /** Bağ özü: ortada, dönmeyen sarı ışık (kedinin bağı). */
  son(d, boyut, c) {
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        const u = Math.hypot(x, y);
        if (u > 4.3) continue;
        d[(c + y) * boyut + c + x] = u < 0.5 ? BAG.no.oz1 : u < 1.5 ? BAG.no.beyaz : u < 2.6 ? BAG.no.oz2 : u < 3.5 ? BAG.no.oz1 : BAG.no.oz0;
      }
    }
  },
  alan(ctx, kure, { ayak }) { if (ayak) kaide(ctx, kure, M.bronz); },
};

/** Alçak, basamaklı kaide (dönmez): üstte dar beşik, ortada sarı bağ şeridi, altta geniş taban. */
function kaide(ctx, kure, mal) {
  const { cx, dip } = olcu(kure);
  golge(ctx, cx, 117, 40);
  const ust = dip - 4;
  for (let y = ust; y < 117; y++) {
    const yari = y < ust + 4 ? 20 : y > 111 ? 32 : 26;
    const sinir = y === ust || y === ust + 4 || y === 112;
    nokta(ctx, KONTUR, cx - yari - 1, y, 2 * yari + 2, 1);
    nokta(ctx, sinir ? mal[0] : y > 113 ? mal[2] : mal[1], cx - yari, y, 2 * yari, 1);
    if (!sinir) { nokta(ctx, mal[0], cx - yari, y, 2, 1); nokta(ctx, mal[2], cx + yari - 3, y, 3, 1); }
  }
  const bant = ust + 9;
  nokta(ctx, M.sari[2], cx - 24, bant, 48, 2);
  nokta(ctx, M.sari[0], cx - 24, bant, 48, 1);
  for (const dx of [-16, 0, 16]) { nokta(ctx, KONTUR, cx + dx - 2, bant - 1, 5, 4); nokta(ctx, M.camgobegi[1], cx + dx - 1, bant, 3, 2); nokta(ctx, M.camgobegi[0], cx + dx - 1, bant, 1, 1); }
  nokta(ctx, KONTUR, cx - 33, 117, 66, 1);
}

// 23 Büyülü mürekkep şişesi: saydam cam, lacivert mürekkep; siyah kapak ve kemik tüy kalem (Doldur'da çıkarılır).
const MUREKKEP_SIVI = siviTanimi('mur', ['#54529a', '#36326e', '#201c46', '#141030'], '#8a88d0');
const MUREKKEP = paletKur({
  cam: ['#2a3450', '#46587a', '#6a80a4', '#94aac8', '#c4d6e8'], kontur: '#1b1020', kenar: '#f0f8ff',
  ekler: { ...MUREKKEP_SIVI.ekler },
});
const SAYDAM_CAM = ['#f0f8ff', '#c4d6e8', '#8096b4', KONTUR];

GOVDELER['murekkep-sise'] = {
  palet: MUREKKEP.palet,
  sivi: MUREKKEP_SIVI.sivi,
  siviNo: siviNumaralari(MUREKKEP.no, 'mur'),
  ic(o, secenek) {
    return siviIc(o, secenek, MUREKKEP.no, 'mur');
  },
  alan(ctx, kure, { sise }) {
    masaGolgesi(ctx, kure);
    boyun(ctx, kure, sise, SAYDAM_CAM, (c, cx, ust) => {
      // Siyah vidalı kapak
      nokta(c, KONTUR, cx - 8, ust - 9, 16, 8);
      nokta(c, M.siyah[1], cx - 7, ust - 8, 14, 6);
      nokta(c, M.siyah[0], cx - 7, ust - 8, 14, 1);
      for (let x = cx - 5; x < cx + 6; x += 3) nokta(c, M.siyah[2], x, ust - 7, 1, 5);
      // Kapaktan çıkan tüy kalem (kemik), sağa yatık: iki sağa, bir yukarı
      const kalem = Array.from({ length: 16 }, (_, i) => ({ x: cx + 3 + i, y: ust - 9 - (i >> 1) }));
      for (const n of kalem) nokta(c, KONTUR, n.x - 1, n.y - 1, 3, 3);
      kalem.forEach((n, i) => { nokta(c, i > 3 ? M.kemik[1] : M.kemik[2], n.x, n.y); if (i > 5 && i % 2) nokta(c, M.kemik[0], n.x, n.y - 1); });
    });
  },
};

// 22 Simya şişesi: saydam cam, yeşil karışım (kabarcıklı), krem tıpa; bronz üçayak üstünde.
const SIMYA_SIVI = siviTanimi('sim', M.camYesil, '#e8ffd8');
const SIMYA = paletKur({
  cam: ['#2e3e4c', '#4a6070', '#708a9a', '#9cb4c0', '#d0e4ea'], kontur: '#1b1020', kenar: '#f0f8ff',
  ekler: { ...SIMYA_SIVI.ekler, kabarcik: '#f4fff0', ...siviTanimi('bul', ['#9a9a6a', '#6e7046', '#4a4c30', '#30321e'], '#b4b488').ekler },
});
const SIMYA_KABARCIKLARI = [[-8, 6], [5, 10], [-3, 16], [10, 20], [-12, 22], [2, 26]];

GOVDELER['simya-sise'] = {
  palet: SIMYA.palet,
  sivi: SIMYA_SIVI.sivi,
  siviNo: siviNumaralari(SIMYA.no, 'sim'),
  ic(o, secenek) {
    // Az kalmış karışım bulanık (zeytin); taze karışım (hedef banda gelince) yemyeşil ve kabarcıklı
    if ((secenek.sise?.seviye ?? 0) < 0.8 - 1e-9) return siviIc(o, secenek, SIMYA.no, 'bul');
    const s = siviIc(o, secenek, SIMYA.no, 'sim');
    if (s !== null && s !== SIMYA.no.simYuzey && SIMYA_KABARCIKLARI.some(([x, y]) => Math.hypot(o.dx - x, o.dy - y) < 1.2)) return SIMYA.no.kabarcik;
    return s;
  },
  alan(ctx, kure, { ayak, sise }) {
    if (ayak) ucayak(ctx, kure); else masaGolgesi(ctx, kure);
    boyun(ctx, kure, sise, SAYDAM_CAM, (c, cx, ust) => {
      // Krem tıpa: üstü geniş, boyna girer
      nokta(c, KONTUR, cx - 6, ust - 9, 12, 8);
      nokta(c, M.krem[1], cx - 5, ust - 8, 10, 6);
      nokta(c, M.krem[0], cx - 5, ust - 8, 10, 1);
      nokta(c, M.krem[2], cx + 2, ust - 7, 3, 5);
    });
  },
};
/** Bronz üçayak (dönmez): gövdenin altında halka, üç ince bacak. */
function ucayak(ctx, kure) {
  const { cx, dip } = olcu(kure);
  golge(ctx, cx, 117, 30);
  const ust = dip - 4;
  nokta(ctx, KONTUR, cx - 22, ust - 1, 44, 4);
  nokta(ctx, M.bronz[1], cx - 21, ust, 42, 2);
  nokta(ctx, M.bronz[0], cx - 21, ust, 42, 1);
  for (const [x0, x1] of [[-18, -26], [0, 0], [18, 26]]) {
    for (const n of pikselCizgisi({ x: cx + x0, y: ust + 3 }, { x: cx + x1, y: 117 })) {
      nokta(ctx, KONTUR, n.x - 1, n.y, 3, 1);
      nokta(ctx, M.bronz[x0 < 0 ? 0 : 2], n.x, n.y);
    }
  }
}

// 45 Şişelenmiş anı: saydam cam, pembe anı sıvısı; içinde anı topları (pembe, camgöbeği, sarı); kahve mantar, ahşap altlık.
const ANI_SIVI = siviTanimi('ani', ['#ffc4d6', '#ec8cac', '#b4547e', '#7a3458'], '#ffe4ee');
const ANI = paletKur({
  cam: ['#3a3450', '#5a5274', '#82789c', '#aca2c4', '#dcd6ec'], kontur: '#1b1020', kenar: '#fff4fa',
  ekler: { ...ANI_SIVI.ekler, topPembe: '#ff5c8c', topGok: '#50dcdc', topSari: '#ffd23c', topIsik: '#fffff0', soluk: '#c8a8b8' },
});
const ANI_TOPLARI = [{ dx: -9, dy: 12, r: 4.2, ad: 'topPembe' }, { dx: 8, dy: 16, r: 3.4, ad: 'topGok' }, { dx: 1, dy: 3, r: 2.8, ad: 'topSari' }];

GOVDELER['ani-sise'] = {
  palet: ANI.palet,
  sivi: ANI_SIVI.sivi,
  siviNo: siviNumaralari(ANI.no, 'ani'),
  topNo: ['topPembe', 'topGok', 'topSari'].map((a) => ANI.no[a]),
  ic(o, secenek) {
    const s = siviIc(o, secenek, ANI.no, 'ani');
    if (s === null || s === ANI.no.aniYuzey) return s;
    const taze = (secenek.sise?.seviye ?? 0) >= 0.8 - 1e-9; // anı tazelenince toplar renklenir, yoksa soluk
    for (const t of ANI_TOPLARI) {
      const u = Math.hypot(o.dx - t.dx, o.dy - t.dy);
      if (u > t.r) continue;
      if (!taze) return (o.px + o.py) % 2 ? ANI.no.soluk : s;
      return u < 1.2 && o.dx < t.dx && o.dy < t.dy ? ANI.no.topIsik : ANI.no[t.ad];
    }
    return s;
  },
  alan(ctx, kure, { ayak, sise }) {
    if (ayak) altlik(ctx, kure); else masaGolgesi(ctx, kure);
    boyun(ctx, kure, sise, SAYDAM_CAM, (c, cx, ust) => {
      nokta(c, KONTUR, cx - 6, ust - 10, 12, 9); // mantar tıpa
      nokta(c, M.kahve[1], cx - 5, ust - 9, 10, 7);
      nokta(c, M.kahve[0], cx - 5, ust - 9, 10, 1);
      nokta(c, M.kahve[2], cx + 2, ust - 8, 3, 6);
      nokta(c, M.kahve[2], cx - 3, ust - 6);
      nokta(c, M.pembe[1], cx - 7, ust - 4, 14, 1); // tıpaya bağlı pembe kurdele
      nokta(c, M.pembe[1], cx + 6, ust - 4, 2, 5);
      nokta(c, M.pembe[2], cx + 7, ust - 1, 1, 3);
    });
  },
};
/** Ahşap anı kutusu (dönmez): kapak, menteşe çizgisi, önünde pembe etiket ve küçük kalp. */
function altlik(ctx, kure) {
  const { cx, dip } = olcu(kure);
  golge(ctx, cx, 117, 36);
  const ust = dip - 3;
  for (let y = ust; y < 117; y++) {
    const yari = y < ust + 4 ? 35 : 33;
    nokta(ctx, KONTUR, cx - yari - 1, y, 2 * yari + 2, 1);
    const renk = y === ust ? M.ahsap[0] : y < ust + 4 ? M.ahsap[1] : y === ust + 4 ? KONTUR : y > 114 ? M.ahsap[2] : M.kahve[1];
    nokta(ctx, renk, cx - yari, y, 2 * yari, 1);
    if (y > ust + 4) { nokta(ctx, M.kahve[0], cx - yari, y, 2, 1); nokta(ctx, M.kahve[2], cx + yari - 2, y, 2, 1); }
  }
  const ey = ust + 7;
  nokta(ctx, KONTUR, cx - 9, ey, 18, 8);
  nokta(ctx, M.krem[0], cx - 8, ey + 1, 16, 6);
  for (const [x, y] of [[-2, 2], [-1, 2], [1, 2], [2, 2], [-2, 3], [-1, 3], [0, 3], [1, 3], [2, 3], [-1, 4], [0, 4], [1, 4], [0, 5]]) nokta(ctx, M.pembe[1], cx + x, ey + y);
  nokta(ctx, KONTUR, cx - 36, 117, 72, 1);
}

// 10 Büyülü kum saati: saydam cam küre, belinde pirinç bilezik (iki hazne), altta sarı kum; ahşap çerçeve.
const KUM_SIVI = siviTanimi('kum', M.sari, '#fffbd0');
const KUM = paletKur({
  cam: ['#3a4a5a', '#5a6e80', '#8096b4', '#a8bcd4', '#dce8f4'], kontur: '#1b1020', kenar: '#f0f8ff',
  ekler: { ...KUM_SIVI.ekler, pirinc0: M.altin[2], pirinc1: M.altin[1], pirinc2: M.altin[0] },
});

GOVDELER['kum-saat'] = {
  palet: KUM.palet,
  sivi: KUM_SIVI.sivi,
  siviNo: siviNumaralari(KUM.no, 'kum'),
  ic(o, secenek) {
    const s = siviIc(o, secenek, KUM.no, 'kum');
    if (s !== null && s !== KUM.no.kumYuzey && bayer(o.px * 3, o.py * 5) < 0.12) return KUM.no.kum0; // kum taneleri
    return s;
  },
  /** Bel bileziği: ortada, dönmeyen pirinç bant (iki haznenin birleştiği yer). */
  son(d, boyut, c, R) {
    for (let y = -1; y <= 1; y++) {
      for (let x = -R; x <= R; x++) {
        if (Math.hypot(x, y) > R - 0.5) continue;
        d[(c + y) * boyut + c + x] = KUM.no[`pirinc${y === -1 ? 2 : y === 0 ? 1 : 0}`];
      }
    }
  },
  alan(ctx, kure, { ayak, sise }) {
    const { cx, dip, tepe, R } = olcu(kure);
    if (ayak) { // ahşap çerçeve: alt tabla ve iki direk (Sabitle/Onar'da kıskaç yerinde, çerçeve yok)
      golge(ctx, cx, 117, 40);
      for (const dx of [-R - 5, R + 2]) {
        nokta(ctx, KONTUR, Math.round(cx + dx) - 1, tepe - 6, 5, 117 - tepe + 6);
        nokta(ctx, M.kahve[1], Math.round(cx + dx), tepe - 6, 3, 117 - tepe + 6);
        nokta(ctx, M.kahve[0], Math.round(cx + dx), tepe - 6, 1, 117 - tepe + 6);
      }
      const ust = dip - 2;
      nokta(ctx, KONTUR, cx - R - 9, ust - 1, 2 * R + 18, 117 - ust + 2);
      nokta(ctx, M.ahsap[1], cx - R - 8, ust, 2 * R + 16, 117 - ust);
      nokta(ctx, M.ahsap[0], cx - R - 8, ust, 2 * R + 16, 1);
      nokta(ctx, M.ahsap[2], cx - R - 8, 116, 2 * R + 16, 1);
    } else masaGolgesi(ctx, kure);
    boyun(ctx, kure, sise, SAYDAM_CAM, (c, x, boyunUst) => {
      // Üst tabla: boynun üstünde ahşap kapak, çerçevenin direklerine oturur
      const yari = ayak ? Math.round(R) + 9 : 10;
      nokta(c, KONTUR, x - yari - 1, boyunUst - 6, 2 * yari + 2, 7);
      nokta(c, M.ahsap[1], x - yari, boyunUst - 5, 2 * yari, 5);
      nokta(c, M.ahsap[0], x - yari, boyunUst - 5, 2 * yari, 1);
      nokta(c, M.ahsap[2], x - yari, boyunUst - 1, 2 * yari, 1);
    });
  },
};

// 42 Kavanozda peri kanadı: saydam cam kavanoz, ortada dört kanat (ışık toplayınca renklenir); geniş ahşap kapak.
const PERI = paletKur({
  cam: ['#2e3448', '#4a5470', '#7080a0', '#9cacc8', '#d4e0f0'], kontur: '#1b1020', kenar: '#f8f0ff',
  ekler: { kanatPembe: M.pembe[1], kanatPembeAcik: M.pembe[0], kanatMor: M.camMor[1], kanatMorAcik: M.camMor[0], solukPembe: '#8a7a84', solukMor: '#5e586c', govdecik: '#3a2a40' },
});
/** Kanat üçgenleri (gövde merkezine göre sanat pikseli). */
const PERI_KANATLARI = [
  { ad: 'Pembe', u: [[0, -2], [-15, -18], [-13, -1]] }, { ad: 'Pembe', u: [[0, -2], [15, -18], [13, -1]] },
  { ad: 'Mor', u: [[0, 0], [-9, 11], [-3, 12]] }, { ad: 'Mor', u: [[0, 0], [9, 11], [3, 12]] },
];
const ucgende = (x, y, [a, b, c]) => {
  const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  const n = [x, y];
  const d1 = s(n, a, b); const d2 = s(n, b, c); const d3 = s(n, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

GOVDELER['peri-kavanoz'] = {
  palet: PERI.palet,
  no: PERI.no,
  ic: () => null, // düz saydam cam (kürenin cam tonları, paletten)
  /** Kanatlar ortada, dönmez (kavanozda asılı); ışık yoksa soluk, varsa renkli ve kenarı açık. */
  son(d, boyut, c, R, aci, secenek) {
    const isik = secenek.isik ?? 0;
    for (let y = -20; y <= 14; y++) {
      for (let x = -17; x <= 17; x++) {
        const kanat = PERI_KANATLARI.find((k) => ucgende(x, y, k.u));
        if (!kanat) continue;
        const kenar = PERI_KANATLARI.filter((k) => k === kanat).some((k) => !ucgende(x + 1, y, k.u) || !ucgende(x, y - 1, k.u));
        const ad = isik > 0 ? `kanat${kanat.ad}${kenar ? 'Acik' : ''}` : `soluk${kanat.ad}`;
        d[(c + y) * boyut + c + x] = PERI.no[ad];
      }
    }
    for (let y = -6; y <= 4; y++) d[(c + y) * boyut + c] = PERI.no.govdecik;
  },
  alan(ctx, kure, { ayak }) {
    const { cx, tepe } = olcu(kure);
    if (ayak) masaGolgesi(ctx, kure);
    // Geniş ahşap kapak, kavanozun ağzında
    nokta(ctx, KONTUR, cx - 19, tepe - 6, 38, 9);
    nokta(ctx, M.ahsap[1], cx - 18, tepe - 5, 36, 7);
    nokta(ctx, M.ahsap[0], cx - 18, tepe - 5, 36, 1);
    nokta(ctx, M.ahsap[2], cx - 18, tepe + 1, 36, 1);
    for (let x = cx - 15; x < cx + 16; x += 5) nokta(ctx, M.ahsap[2], x, tepe - 3, 1, 3);
  },
};

// 46 Yakalanmış yıldız: gece mavisi cam küre, ortada beş köşeli yıldız (ışık topladıkça parlar); gümüş kapak ve ayak.
const YILDIZ = paletKur({
  cam: ['#141030', '#201c46', '#36326e', '#54529a', '#8a88d0'], kontur: '#0c0a1c', kenar: '#c8c8f0',
  ekler: { yildiz0: '#7a6a3a', yildiz1: M.sari[2], yildiz2: M.sari[1], yildizOz: '#fffbe0', hale: '#6a64b0' },
});
/** Beş köşeli yıldızın içinde mi (merkeze göre, dış yarıçap r, iç r*0.42; tepe yukarıda). */
function yildizda(x, y, r) {
  const a = Math.atan2(x, -y);
  const u = Math.hypot(x, y);
  const dilim = (2 * Math.PI) / 5;
  const t = Math.abs((((a % dilim) + dilim) % dilim) / dilim - 0.5) * 2; // köşede 1, arada 0
  return u <= r * (0.42 + 0.58 * t ** 2);
}

GOVDELER['yildiz-kure'] = {
  palet: YILDIZ.palet,
  no: YILDIZ.no,
  ic: () => null, // gece mavisi cam (palet)
  /** Yıldız ortada, dönmez; ışık yoksa sönük, ışık arttıkça parlar ve çevresine hâle yayılır. */
  son(d, boyut, c, R, aci, secenek) {
    const isik = secenek.isik ?? 0;
    const r = 12;
    for (let y = -r - 5; y <= r + 5; y++) {
      for (let x = -r - 5; x <= r + 5; x++) {
        const i = (c + y) * boyut + c + x;
        if (yildizda(x, y, r)) {
          const u = Math.hypot(x, y);
          d[i] = YILDIZ.no[isik === 0 ? 'yildiz0' : u < 2.5 ? 'yildizOz' : isik >= 3 || u < 5 ? 'yildiz2' : 'yildiz1'];
        } else if (isik >= 4 && Math.hypot(x, y) < r + 4 && bayer(x + c, y + c) < 0.35) d[i] = YILDIZ.no.hale;
      }
    }
  },
  alan(ctx, kure, { ayak }) {
    const { cx, tepe } = olcu(kure);
    if (ayak) kadehAyak(ctx, kure, M.gumus, { genis: 16 });
    // Gümüş kapak: kürenin tepesinde küçük taç
    nokta(ctx, KONTUR, cx - 9, tepe - 5, 18, 7);
    nokta(ctx, M.gumus[1], cx - 8, tepe - 4, 16, 5);
    nokta(ctx, M.gumus[0], cx - 8, tepe - 4, 16, 1);
    nokta(ctx, M.gumus[2], cx - 8, tepe, 16, 1);
    nokta(ctx, KONTUR, cx - 3, tepe - 9, 6, 5);
    nokta(ctx, M.gumus[0], cx - 2, tepe - 8, 4, 3);
  },
};

/** esyaSecenegi'nin cam grubu dalı: { govde } (+ sıvılılarda sise.seviye: Doldur'dan, yoksa eşyanın kendi seviyesi). */
export function govdeSecenegi(govde, durum) {
  const { esya } = durum;
  return {
    govde,
    ...(govde.sivi ? { sise: { seviye: durum.doldur?.seviye ?? esya.seviye } } : {}),
    isik: durum.isik?.fenerde?.length ?? 0, // Işık'lılar: içerideki ışık (0–5)
  };
}

// ------------------------------------------------------------------ lekeler (Parlat'ta silinen / İncele'de bulunan)

/** Kusurun çevresinde küreye yapışık bir benek: (dx, dy) px kayık, yarıçap r sanat pikseli; renk(u) ya da null. */
function benek(ctx, k, aci, kure, sp, { dx = 0, dy = 0, r }, renk) {
  const derecePiksel = 180 / (Math.PI * kure.r);
  const derinlik = Math.max(0.3, Math.cos(((k.boylam + aci) * Math.PI) / 180) * Math.cos((k.enlem * Math.PI) / 180));
  const p = sp(kusurKonumu({ boylam: k.boylam + dx * derecePiksel, enlem: k.enlem - dy * derecePiksel }, aci, kure));
  const rx = Math.max(0.5, r * derinlik);
  for (let y = -Math.ceil(r); y <= Math.ceil(r); y++) {
    for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
      const u = (x / (rx + 0.3)) ** 2 + (y / (r + 0.3)) ** 2;
      if (u > 1) continue;
      if (k.muhur && bayer(p.x + x, p.y + y) < k.muhur) continue; // Parlat: silindikçe seyrelir
      const c = renk(u, p.x + x, p.y + y);
      if (c) nokta(ctx, c, p.x + x, p.y + y);
    }
  }
}

export const LEKELER = {
  /** Kum tıkacı: belde topaklanmış koyu kum yığını (yalnız İncele'de bulunur). */
  tikac(ctx, k, aci, kure, sp) {
    const r = Math.max(3, Math.round(k.r / P / 1.8));
    benek(ctx, k, aci, kure, sp, { r }, (u, x, y) => (u > 0.85 ? '#5a3a14' : bayer(x, y) < 0.3 ? '#fff696' : (x + y) % 3 ? '#d28c1e' : '#9a6014'));
  },
  /** Pus: camın içinde beyazımsı pembe bulut, kıvrık kenarlı; silindikçe (mühür) seyrelir. */
  pus(ctx, k, aci, kure, sp) {
    const r = Math.max(3, Math.round(k.r / P / 1.8));
    const renk = (u, x, y) => (bayer(x, y) < 0.75 - u * 0.4 ? (u < 0.45 ? '#f4e8f0' : '#c8b4c8') : null);
    benek(ctx, k, aci, kure, sp, { dx: -10, r }, renk);
    benek(ctx, k, aci, kure, sp, { dx: 14, dy: -6, r: r - 1 }, renk);
  },
  /** Bulanık tortu: camın içine sıvanmış kirli yeşil-kahve lekeler; silindikçe (mühür) seyrelir. */
  bulanti(ctx, k, aci, kure, sp) {
    const r = Math.max(3, Math.round(k.r / P / 1.7));
    const renk = (esik) => (u, x, y) => (bayer(x, y) < esik - u * 0.35 ? (u < 0.5 ? '#6a6a3a' : '#4a5030') : null);
    benek(ctx, k, aci, kure, sp, { r }, renk(0.7));
    benek(ctx, k, aci, kure, sp, { dx: -26, dy: 20, r: r - 3 }, renk(0.6));
    benek(ctx, k, aci, kure, sp, { dx: 14, dy: -26, r: r - 4 }, renk(0.55));
  },
  /** Kuru mürekkep tortusu: koyu lacivert, kenarı çatlak çatlak pul. */
  tortu(ctx, k, aci, kure, sp) {
    const r = Math.max(3, Math.round(k.r / P / 1.5));
    benek(ctx, k, aci, kure, sp, { r }, (u, x, y) => (u > 0.8 ? ((x + y) % 2 ? '#141030' : null) : (x * 3 + y) % 5 === 0 ? '#54529a' : '#201c46'));
  },
  /** Kuru kabuk: camın içine yapışmış ince, kırık lacivert halka. */
  kabuk(ctx, k, aci, kure, sp) {
    const r = Math.max(3, Math.round(k.r / P / 1.6));
    benek(ctx, k, aci, kure, sp, { r }, (u, x, y) => (u > 0.55 && (x + 2 * y) % 4 !== 0 ? '#201c46' : null));
  },
  /** Sönük yüz: kusurun çevresinde gri-mavi, titremeli sis; silindikçe (mühür) seyrelir. */
  sis(ctx, k, aci, kure, sp) {
    const r = Math.max(3, Math.round(k.r / P / 1.6));
    benek(ctx, k, aci, kure, sp, { r }, (u, x, y) => (bayer(x, y) < 0.55 - u * 0.3 ? (u < 0.4 ? '#8a9aa8' : '#5e6c7c') : null));
    benek(ctx, k, aci, kure, sp, { dx: 22, dy: 18, r: r - 2 }, (u, x, y) => (bayer(x, y) < 0.45 - u * 0.3 ? '#6e7c8c' : null));
  },
  /** Taş yüzündeki ince çizikler: kusurun çevresinde eğik kısa çizgiler; silindikçe (mühür) seyrelir. */
  cizik(ctx, k, aci, kure, sp) {
    const derecePiksel = 180 / (Math.PI * kure.r);
    const yer = (dx, dy) => sp(kusurKonumu({ boylam: k.boylam + dx * derecePiksel, enlem: k.enlem - dy * derecePiksel }, aci, kure));
    for (const [x0, y0, x1, y1] of [[-30, -14, 10, -30], [-22, 6, 26, -12], [-8, 22, 30, 6], [-34, 18, -14, 10]]) {
      for (const n of pikselCizgisi(yer(x0, y0), yer(x1, y1))) {
        if (k.muhur && bayer(n.x, n.y) < k.muhur) continue;
        nokta(ctx, '#3a0a18', n.x, n.y + 1);
        nokta(ctx, '#fff0e8', n.x, n.y);
      }
    }
  },
};
export { benek, pikselCizgisi };
