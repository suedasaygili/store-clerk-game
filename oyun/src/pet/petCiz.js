// Evcil hayvan kareleri (Görev 3, 2026-12-09): kodla piksel boyama (sprite sheet değil), 1 px koyu dış çizgi.
// Örnek görseller (proje klasörü pet-ornekler/) yalnız ilham; hiçbir piksel alınmadı. Kareler yana bakar (sağa);
// sola yürürken sahne aynalar. Kareler palet anahtarlarıyla yazılır, renk değişince çizim aynı kalır.
// Phaser içe aktarmaz (petDokusu sahneyi parametre alır).
import { izgara, izgaraCiz, KENAR } from './pikselSekil.js';
import { PET_BOY } from './petKurallari.js';

/** Renk paletleri: orta (kürk), koyu (gölge), acik (göğüs/ışık), cizgi (desen), goz, burun (+ iç kulak). */
export const PALETLER = {
  kedi: {
    tekir: { kenar: KENAR, orta: 0xa87c4c, koyu: 0x7a5432, acik: 0xd8b484, cizgi: 0x5a3a20, goz: 0x5c8c2c, burun: 0xe0909c },
    sarman: { kenar: KENAR, orta: 0xe08a3c, koyu: 0xb0602a, acik: 0xf6c890, cizgi: 0xb45a22, goz: 0x6a9a2a, burun: 0xf0a0a8 },
    kara: { kenar: KENAR, orta: 0x463c52, koyu: 0x302838, acik: 0x625872, cizgi: 0x3a3246, goz: 0xe8c040, burun: 0xb07888 },
    beyaz: { kenar: KENAR, orta: 0xf2ece0, koyu: 0xc8c0b4, acik: 0xffffff, cizgi: 0xe2dacc, goz: 0x4a88c8, burun: 0xf0a0b0 },
    ucrenkli: { kenar: KENAR, orta: 0xe8964a, koyu: 0x3c302c, acik: 0xfaf4ea, cizgi: 0x3c302c, goz: 0x8a9a2a, burun: 0xf0a0a8 }, // turuncu gövde, beyaz göğüs, kara benekler
    smokin: { kenar: KENAR, orta: 0x3c3444, koyu: 0x2a2430, acik: 0xf2ece0, cizgi: 0x3c3444, goz: 0x7ab040, burun: 0xe8a0ac },
  },
  kopek: {
    sari: { kenar: KENAR, orta: 0xe0b060, koyu: 0xa87a38, acik: 0xf6e0b0, cizgi: 0xd0a050, goz: 0x2a1c14, burun: 0xe86a80 },
    kahvebeyaz: { kenar: KENAR, orta: 0x8a5a34, koyu: 0x5e3a20, acik: 0xf4ece0, cizgi: 0x8a5a34, goz: 0x2a1c14, burun: 0xe86a80 },
    benekli: { kenar: KENAR, orta: 0xf4f0e8, koyu: 0x3a3438, acik: 0xffffff, cizgi: 0x2e2a30, goz: 0x2a1c14, burun: 0xe86a80 },
    gri: { kenar: KENAR, orta: 0x8c8c98, koyu: 0x5c5c6a, acik: 0xc8c8d0, cizgi: 0x7a7a86, goz: 0x2a1c14, burun: 0xe86a80 },
  },
  // Kurbağa (Görev 10): burun = dil; kristal ve ateş büyülü, parıltı pikseli var (yeşil/mavide parıltı yok, boyanmaz)
  kurbaga: {
    yesil: { kenar: KENAR, orta: 0x5cb048, koyu: 0x3a7a30, acik: 0xdceca0, cizgi: 0x3a7a30, goz: 0xe8c040, burun: 0xe8607c },
    mavi: { kenar: KENAR, orta: 0x4a8ad0, koyu: 0x2c5a98, acik: 0xc8e0f4, cizgi: 0x1e3e78, goz: 0xf0d050, burun: 0xe8607c },
    kristal: { kenar: KENAR, orta: 0x9ed4f0, koyu: 0x6a9ccc, acik: 0xf0faff, cizgi: 0xb89ae8, goz: 0x8a4ad0, burun: 0xf08cb8, parilti: 0xffffff },
    ates: { kenar: KENAR, orta: 0xe0582c, koyu: 0x9a2a1c, acik: 0xf8c850, cizgi: 0xf89a30, goz: 0xfff0a0, burun: 0xf06080, parilti: 0xfff8c0 },
  },
};

// Şekil yardımcıları: renk palet anahtarı ('orta' …), boyarken çözülür
const E = (cx, cy, rx, ry, renk) => ({ elips: [cx, cy, rx, ry], renk });
const K = (x, y, w, h, renk) => ({ kutu: [x, y, w, h], renk });
const N = (x, y, renk) => ({ nokta: [x, y], renk });

/** Kedi başı (yana bakar): cx, cy merkez; uyku: gözler kapalı. Ayrı katman, gövdeden çizgiyle ayrılır. */
function kediBasi(cx, cy, { uyku = false, mutlu = false } = {}) {
  return [
    K(cx - 3, cy - 4, 2, 2, 'orta'), K(cx - 2, cy - 5, 1, 1, 'orta'), // arka kulak
    K(cx + 1, cy - 4, 2, 2, 'orta'), K(cx + 2, cy - 5, 1, 1, 'orta'), // ön kulak
    E(cx + 0.5, cy + 0.5, 4, 3.5, 'orta'),
    E(cx + 2.2, cy + 1.6, 1.8, 1.4, 'acik'), // ağız çevresi
    N(cx - 2, cy - 3, 'burun'), N(cx + 2, cy - 3, 'burun'), // iç kulak
    ...(uyku ? [N(cx, cy, KENAR), N(cx + 1, cy, KENAR)]
      : mutlu ? [N(cx, cy, KENAR), N(cx + 1, cy - 1, KENAR), N(cx + 2, cy, KENAR), N(cx + 1, cy + 1, 'burun')] // ^ göz, al yanak
        : [N(cx + 1, cy - 1, 'goz'), N(cx + 1, cy, 'goz')]),
    N(cx + 3, cy + 1, 'burun'),
    N(cx - 1, cy - 2, 'cizgi'), N(cx, cy - 2, 'cizgi'),
  ];
}

/** Yana bakan, yürüyen kedi; bacak: [arka uzak, arka yakın, ön uzak, ön yakın] kalkıklık (0 yerde, 1 kalkık). kuyruk 0/1. */
function kediYuru(bacak, kuyruk = 0) {
  return [
    ...(kuyruk ? [K(1, 3, 2, 5, 'orta'), K(2, 7, 2, 2, 'orta')] : [K(0, 6, 2, 3, 'orta'), K(1, 8, 2, 2, 'orta')]),
    K(4, 11, 3, 5 - bacak[0], 'koyu'), K(12, 11, 3, 5 - bacak[2], 'koyu'), // uzak bacaklar
    '|',
    E(9.5, 9.5, 7, 3.5, 'orta'), // gövde
    E(10, 11, 5, 1.5, 'acik'), // karın
    N(7, 7, 'cizgi'), N(9, 7, 'cizgi'), N(11, 7, 'cizgi'), N(8, 8, 'cizgi'), N(12, 8, 'cizgi'),
    '|',
    K(6, 11, 3, 5 - bacak[1], 'orta'), K(14, 11, 3, 5 - bacak[3], 'orta'), // yakın bacaklar
    '|',
    ...kediBasi(15, 6),
  ];
}

/** Oturan kedi (yandan); kuyruk 0 yerde, 1 ucu kalkık. bas: baş seçenekleri ve aşağı kayması (sevilirken). */
function kediOtur(kuyruk, { mutlu = false, egik = 0 } = {}) {
  return [
    ...(kuyruk ? [K(2, 13, 6, 2, 'orta'), K(1, 10, 2, 4, 'orta')] : [K(1, 13, 8, 3, 'orta')]),
    '|',
    E(9, 12.5, 5, 3.5, 'orta'), // kalça
    E(11, 10, 3.8, 5, 'orta'), // gövde dik
    E(12.5, 10.5, 1.8, 3, 'acik'), // göğüs
    N(8, 11, 'cizgi'), N(7, 13, 'cizgi'), N(9, 9, 'cizgi'),
    '|',
    K(12, 12, 3, 4, 'orta'), // ön bacak
    '|',
    ...kediBasi(13, 5 + egik, { mutlu }),
  ];
}

/** Pencere pervazında müşteriye patiyle uzanan kedi; pati 0 aşağıda, 1 havada. */
function kediOyala(pati) {
  return [
    ...kediOtur(pati, { mutlu: Boolean(pati) }),
    '|',
    ...(pati ? [K(15, 6, 2, 5, 'orta'), K(15, 5, 3, 2, 'acik')] : [K(14, 9, 3, 3, 'orta')]), // uzanan ön pati
  ];
}

/** Top gibi kıvrılıp uyuyan kedi; nefes: 0 verir, 1 alır (sırt bir piksel kalkar). */
function kediUyu(nefes) {
  return [
    E(9, 12.2 - nefes * 0.5, 8, 3.8 + nefes * 0.5, 'orta'), // kıvrık gövde
    N(5, 10 - nefes, 'cizgi'), N(7, 9 - nefes, 'cizgi'), N(9, 9 - nefes, 'cizgi'), N(6, 12, 'cizgi'), N(8, 12, 'cizgi'),
    '|',
    K(3, 14, 12, 2, 'koyu'), // önüne sarılmış kuyruk
    '|',
    ...kediBasi(15, 12, { uyku: true }),
  ];
}

/** Kaba eğilmiş yiyen kedi; cene 0/1 (baş bir piksel iner). */
function kediYe(cene) {
  return [
    K(0, 5, 2, 4, 'orta'), K(1, 8, 2, 2, 'orta'),
    K(4, 11, 3, 5, 'koyu'), K(12, 11, 3, 5, 'koyu'),
    '|',
    E(9.5, 9, 7, 3.5, 'orta'),
    E(10, 10.5, 5, 1.5, 'acik'),
    N(7, 7, 'cizgi'), N(9, 6, 'cizgi'), N(11, 7, 'cizgi'),
    '|',
    K(6, 11, 3, 5, 'orta'), K(13, 12, 3, 4, 'orta'),
    '|',
    ...kediBasi(15, 10 + cene),
  ];
}


// ——— Köpek (Görev 9): sarkık kulak, uzun burun, sallanan kuyruk; benekli renkte 'cizgi' benekleri ———
/** Köpek başı (yana bakar): sarkık kulak ayrı katmanda; dil: sevinirken pembe dil. */
function kopekBasi(cx, cy, { uyku = false, mutlu = false, dil = false } = {}) {
  return [
    E(cx, cy, 3.6, 3.3, 'orta'),
    K(cx + 2, cy, 3, 2, 'acik'), // burun kemeri
    N(cx - 1, cy - 2, 'cizgi'),
    ...(uyku ? [N(cx, cy - 1, KENAR), N(cx + 1, cy - 1, KENAR)]
      : mutlu ? [N(cx, cy - 1, KENAR), N(cx + 1, cy - 2, KENAR), N(cx + 2, cy - 1, KENAR)]
        : [N(cx + 1, cy - 1, 'goz')]),
    N(cx + 4, cy, KENAR), // burun ucu
    ...(dil ? [N(cx + 3, cy + 2, 'burun'), N(cx + 3, cy + 3, 'burun')] : []),
    '|',
    K(cx - 3, cy - 3, 2, 5, 'koyu'), // sarkık kulak
  ];
}

function kopekYuru(bacak, kuyruk = 0) {
  return [
    ...(kuyruk ? [K(1, 3, 2, 5, 'orta')] : [K(0, 5, 3, 2, 'orta'), K(1, 4, 2, 2, 'orta')]),
    K(4, 11, 3, 5 - bacak[0], 'koyu'), K(12, 11, 3, 5 - bacak[2], 'koyu'),
    '|',
    E(9.5, 9.5, 7, 3.8, 'orta'),
    E(10, 11.2, 5, 1.5, 'acik'),
    N(6, 8, 'cizgi'), N(9, 7, 'cizgi'), N(12, 9, 'cizgi'), N(8, 10, 'cizgi'),
    '|',
    K(6, 11, 3, 5 - bacak[1], 'orta'), K(14, 11, 3, 5 - bacak[3], 'orta'),
    '|',
    ...kopekBasi(15, 6),
  ];
}

/** Oturan köpek; kuyruk 0/1 sallanır. */
function kopekOtur(kuyruk, bas = {}, egik = 0) {
  return [
    ...(kuyruk ? [K(1, 11, 2, 4, 'orta'), K(2, 14, 4, 2, 'orta')] : [K(0, 13, 7, 3, 'orta')]),
    '|',
    E(9, 12.5, 5.2, 3.5, 'orta'),
    E(11, 10, 4, 5, 'orta'),
    E(12.5, 10.5, 1.8, 3, 'acik'),
    N(8, 11, 'cizgi'), N(10, 8, 'cizgi'), N(7, 13, 'cizgi'),
    '|',
    K(12, 12, 3, 4, 'orta'),
    '|',
    ...kopekBasi(13, 5 + egik, bas),
  ];
}

/** Yana yatıp uyuyan köpek; nefes 0/1. */
function kopekUyu(nefes) {
  return [
    E(9.5, 12.5 - nefes * 0.5, 8, 3.5 + nefes * 0.5, 'orta'),
    E(10, 14, 5, 1.2, 'acik'),
    N(6, 11 - nefes, 'cizgi'), N(9, 10 - nefes, 'cizgi'), N(12, 11, 'cizgi'),
    '|',
    K(1, 13, 3, 2, 'orta'), // uzanmış kuyruk
    '|',
    ...kopekBasi(15, 12, { uyku: true }),
  ];
}

function kopekYe(cene) {
  return [
    K(1, 4, 2, 5, 'orta'),
    K(4, 11, 3, 5, 'koyu'), K(12, 11, 3, 5, 'koyu'),
    '|',
    E(9.5, 9, 7, 3.8, 'orta'),
    E(10, 10.8, 5, 1.5, 'acik'),
    N(7, 7, 'cizgi'), N(10, 7, 'cizgi'),
    '|',
    K(6, 11, 3, 5, 'orta'), K(13, 12, 3, 4, 'orta'),
    '|',
    ...kopekBasi(15, 10 + cene),
  ];
}

function kopekOyala(pati) {
  return [
    ...kopekOtur(pati, { mutlu: Boolean(pati), dil: Boolean(pati) }),
    '|',
    ...(pati ? [K(15, 7, 2, 5, 'orta'), K(15, 6, 3, 2, 'acik')] : [K(14, 9, 3, 3, 'orta')]),
  ];
}

/**
 * Kurbağa (18×13, önden; Sueda: yandan "pek kurbağaya benzemiyor"): başın üstünde iki iri göz, geniş gülüş, yanlara
 * katlanmış arka bacaklar. Önden bakar, aynalanınca aynı kalır. o: { dy, gergin, goz, dil, bogaz, yanak }
 */
function kurbaga({ dy = 0, gergin = false, goz = 'acik', dil = false, bogaz = false, yanak = false } = {}) {
  const y = (v) => v + dy;
  const gozler = goz === 'uyku' ? [K(3, y(3), 4, 1, KENAR), K(11, y(3), 4, 1, KENAR)]
    : goz === 'mutlu' ? [N(4, y(3), KENAR), N(5, y(2), KENAR), N(6, y(3), KENAR), N(11, y(3), KENAR), N(12, y(2), KENAR), N(13, y(3), KENAR)]
      : [K(4, y(2), 3, 2, 'goz'), K(5, y(2), 2, 2, KENAR), N(5, y(2), 0xffffff), K(11, y(2), 3, 2, 'goz'), K(11, y(2), 2, 2, KENAR), N(11, y(2), 0xffffff)];
  return [
    ...(gergin // havada: arka bacaklar aşağı gerilir
      ? [K(3, y(8), 3, 13 - y(8), 'orta'), K(12, y(8), 3, 13 - y(8), 'orta'), K(2, 12, 4, 1, 'koyu'), K(12, 12, 4, 1, 'koyu')]
      : [E(3.5, 10.5, 3.5, 2.5, 'orta'), E(14.5, 10.5, 3.5, 2.5, 'orta'), K(0, 12, 5, 1, 'koyu'), K(13, 12, 5, 1, 'koyu')]),
    E(9, y(8.5), 6.3, 4.3, 'orta'), // gövde
    E(9, y(5.5), 7, 3.4, 'orta'), // baş
    E(5, y(3), 2.8, 2.8, 'orta'), E(13, y(3), 2.8, 2.8, 'orta'), // göz tümsekleri
    E(9, y(9.8), bogaz ? 4.4 : 3.8, bogaz ? 2.6 : 2.2, 'acik'), // karın
    N(8, y(4), 'cizgi'), N(10, y(5), 'cizgi'), N(4, y(8), 'cizgi'), N(14, y(8), 'cizgi'), N(15, 10, 'cizgi'), N(2, 10, 'cizgi'),
    N(7, y(5), 'parilti'), N(11, y(10), 'parilti'), N(3, 11, 'parilti'), // yalnız büyülü renklerde
    ...gozler,
    K(6, y(7), 6, 1, KENAR), N(5, y(6), KENAR), N(12, y(6), KENAR), // gülüş
    ...(yanak || goz === 'mutlu' ? [N(4, y(6), 'burun'), N(13, y(6), 'burun')] : []),
    ...(dil ? [K(8, y(8), 2, 3, 'burun')] : []),
    K(6, Math.min(11, y(11)), 2, 13 - Math.min(11, y(11)), 'orta'), K(10, Math.min(11, y(11)), 2, 13 - Math.min(11, y(11)), 'orta'), // ön ayaklar
    N(6, 12, 'koyu'), N(11, 12, 'koyu'),
  ];
}
const kurbagaOtur = (bogaz = 0, o = {}) => kurbaga({ bogaz: Boolean(bogaz), ...o });
const kurbagaHavada = () => kurbaga({ dy: -1, gergin: true });
const kurbagaUyu = (nefes = 0) => kurbaga({ dy: 1, goz: 'uyku', bogaz: Boolean(nefes) });
const kurbagaYe = (n) => (n ? kurbagaOtur(1) : kurbagaOtur(0, { dil: true }));

/** Tür → hâl → kare şekil listeleri (palet anahtarlarıyla). */
export const PET_KARELERI = {
  kedi: {
    dolas: [kediYuru([0, 1, 1, 0], 0), kediYuru([0, 0, 0, 0], 1), kediYuru([1, 0, 0, 1], 0), kediYuru([0, 0, 0, 0], 1)],
    otur: [kediOtur(0), kediOtur(1)],
    uyu: [kediUyu(0), kediUyu(1)],
    ye: [kediYe(0), kediYe(1)],
    sevil: [kediOtur(1, { mutlu: true }), kediOtur(0, { mutlu: true, egik: 1 })],
    oyala: [kediOyala(0), kediOyala(1)],
  },
  kopek: {
    dolas: [kopekYuru([0, 1, 1, 0], 0), kopekYuru([0, 0, 0, 0], 1), kopekYuru([1, 0, 0, 1], 0), kopekYuru([0, 0, 0, 0], 1)],
    otur: [kopekOtur(0), kopekOtur(1)],
    uyu: [kopekUyu(0), kopekUyu(1)],
    ye: [kopekYe(0), kopekYe(1)],
    sevil: [kopekOtur(1, { mutlu: true, dil: true }), kopekOtur(0, { mutlu: true, dil: true }, 1)],
    oyala: [kopekOyala(0), kopekOyala(1)],
  },
  kurbaga: { // dolaş = zıplama: 0 yerde çömel, 1 havada (kareSec yüksekliğe göre seçer)
    dolas: [kurbagaOtur(0), kurbagaHavada()],
    otur: [kurbagaOtur(0), kurbagaOtur(1)],
    uyu: [kurbagaUyu(0), kurbagaUyu(1)],
    ye: [kurbagaYe(0), kurbagaYe(1)],
    sevil: [kurbagaOtur(1, { mutlu: true }), kurbagaOtur(0, { mutlu: true })],
    oyala: [kurbagaOtur(0, { dil: true }), kurbagaOtur(1)],
  },
};

/** Kaç adımda bir kare değişir (PET.KARE_MS birimi): yürüyüş her adım, oturma/uyku yavaş. */
const BOLEN = { dolas: 1, otur: 6, uyu: 5, ye: 2, sevil: 2, oyala: 3 };

/** Anlık hâlin kare sayacından çizilecek karenin sırası. */
export function kareSec(tur, hal, kare, { yuk = 0 } = {}) {
  if (tur === 'kurbaga' && hal === 'dolas') return yuk > 0 ? 1 : 0;
  const n = PET_KARELERI[tur][hal].length;
  return Math.floor(kare / (BOLEN[hal] ?? 1)) % n;
}

const onbellek = new Map();
/** Kareyi px(renk, x, y, w, h) ile boyar (türün kutusunda). */
export function kareBoya(tur, renk, hal, i, px) {
  const anahtar = `${tur}-${renk}-${hal}-${i}`;
  if (!onbellek.has(anahtar)) {
    const p = PALETLER[tur][renk];
    // Not: '|' katman ayırıcısı burada düz nesneye döner (katman yok); Sueda bu görünümü onayladı, düzeltmek kedi/köpeği bozar
    const sekiller = PET_KARELERI[tur][hal][i].map((s) => ({ ...s, renk: typeof s.renk === 'string' ? p[s.renk] : s.renk })).filter((s) => s.renk !== undefined); // paletinde olmayan renk (ör. parıltı) boyanmaz
    onbellek.set(anahtar, izgara(PET_BOY[tur].w, PET_BOY[tur].h, sekiller));
  }
  izgaraCiz(onbellek.get(anahtar), px);
}

const hex = (r) => `#${r.toString(16).padStart(6, '0')}`;
/** Phaser dokusu (bir kez oluşturulur): 1 sanat pikseli = 1 doku pikseli; sprite PIKSEL kadar büyütülür. -> anahtar */
export function petDokusu(sahne, tur, renk, hal, i) {
  const anahtar = `pet-${tur}-${renk}-${hal}-${i}`;
  if (!sahne.textures.exists(anahtar)) {
    const { w, h } = PET_BOY[tur];
    const t = sahne.textures.createCanvas(anahtar, w, h);
    const c = t.context;
    kareBoya(tur, renk, hal, i, (r, x, y, pw = 1, ph = 1) => { c.fillStyle = hex(r); c.fillRect(x, y, pw, ph); });
    t.refresh();
  }
  return anahtar;
}
