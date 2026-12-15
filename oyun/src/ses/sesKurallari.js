// Ses ve müzik kuralları (Oturum 34). Saf JS: ses dosyası yok, her ses Web Audio ile kodla üretilir (sesMotoru.js).
// Bir ses = "parça" listesi: { tur, frekans, bitisFrekans?, baslangic (sn), sure (sn), ses (0-1), suzgec? }.
// tur 'gurultu' = hışırtı (ovma, çekiç tozu); suzgec Hz ile gürültünün rengini verir.

export const SES_ANAHTARI = 'dukkan-ses';
const VARSAYILAN = { acik: true };

/** Ses açık mı? Tarayıcı deposundan okur; yoksa ya da bozuksa açık. */
export function sesAyariniOku(depo) {
  try {
    const ham = depo?.getItem(SES_ANAHTARI);
    if (!ham) return { ...VARSAYILAN };
    const v = JSON.parse(ham);
    return { acik: v.acik !== false };
  } catch {
    return { ...VARSAYILAN };
  }
}

export function sesAyariniYaz(depo, ayar) {
  try { depo?.setItem(SES_ANAHTARI, JSON.stringify({ acik: ayar.acik })); } catch { /* gizli sekme vb. */ }
}

export const sesiCevir = (ayar) => ({ ...ayar, acik: !ayar.acik });

// --- Alet sesleri ---
export const SESLER = {
  // Düğme: kısa tahta "tık"
  tik: () => [{ tur: 'triangle', frekans: 880, bitisFrekans: 660, baslangic: 0, sure: 0.05, ses: 0.12 }],
  // Adım bitti (İleri açıldı): iki notalı küçük çan
  tamam: () => [
    { tur: 'sine', frekans: 784, baslangic: 0, sure: 0.35, ses: 0.16 },
    { tur: 'sine', frekans: 1175, baslangic: 0.09, sure: 0.45, ses: 0.14 },
  ],
  // Çekiç: metal "tank" + kısa toz; güç arttıkça sesi yükselir
  cekic: ({ guc = 0.6 } = {}) => {
    const k = 0.4 + 0.6 * Math.min(1, Math.max(0, guc));
    return [
      { tur: 'square', frekans: 220, bitisFrekans: 140, baslangic: 0, sure: 0.08, ses: 0.18 * k },
      { tur: 'triangle', frekans: 1320, baslangic: 0, sure: 0.25, ses: 0.12 * k },
      { tur: 'gurultu', suzgec: 3000, baslangic: 0, sure: 0.06, ses: 0.15 * k },
    ];
  },
  // Sikke: iki parlak "çın"
  sikke: () => [
    { tur: 'square', frekans: 1568, baslangic: 0, sure: 0.08, ses: 0.07 },
    { tur: 'square', frekans: 2093, baslangic: 0.07, sure: 0.3, ses: 0.07 },
  ],
  // Kalıcı iz sesleri (Sueda 2026-12-15): hamle kötü yapılınca hafifçe duyulur, korkutmaz.
  // Çatlama: camda ince "çıt çıt" + kısa tını
  catlama: () => [
    { tur: 'gurultu', suzgec: 5200, baslangic: 0, sure: 0.025, ses: 0.16 },
    { tur: 'gurultu', suzgec: 4200, baslangic: 0.045, sure: 0.02, ses: 0.12 },
    { tur: 'gurultu', suzgec: 6000, baslangic: 0.08, sure: 0.03, ses: 0.1 },
    { tur: 'sine', frekans: 2600, bitisFrekans: 1900, baslangic: 0, sure: 0.12, ses: 0.04 },
  ],
  // Çizik / çentik: kısa, ince sürtünme
  cizik: () => [
    { tur: 'gurultu', suzgec: 5500, baslangic: 0, sure: 0.15, ses: 0.07 },
    { tur: 'triangle', frekans: 2200, bitisFrekans: 2700, baslangic: 0, sure: 0.12, ses: 0.025 },
  ],
  // Taşma: "şıp" damla
  damla: () => [
    { tur: 'sine', frekans: 900, bitisFrekans: 320, baslangic: 0, sure: 0.12, ses: 0.12 },
    { tur: 'gurultu', suzgec: 1200, baslangic: 0.02, sure: 0.08, ses: 0.04 },
  ],
  // Göçük, eğri, gevşek dikiş, boşa hamle: alçak, tok "tak"
  tok: () => [{ tur: 'triangle', frekans: 160, bitisFrekans: 90, baslangic: 0, sure: 0.12, ses: 0.16 }],
};

const HASAR_SESLERI = { 'catlak-buyudu': 'catlama', 'asiri-isi': 'catlama', cizik: 'cizik', 'kasa-cizik': 'cizik', centik: 'cizik', tasma: 'damla' };
/** Kalıcı iz (hasar: 'catlak-buyudu' ya da { tur }) hangi sesi çalar. */
export const hasarSesi = (hasar) => HASAR_SESLERI[typeof hasar === 'string' ? hasar : hasar?.tur] ?? 'tok';

/** Durum değişince yeni eklenen hasarların sesleri (liste kısaldıysa yeni eşyadır: ses yok). */
export function yeniHasarSesleri(onceki, simdiki) {
  const a = onceki?.hasarlar;
  const b = simdiki?.hasarlar;
  if (!a || !b || b.length <= a.length) return [];
  return b.slice(a.length).map(hasarSesi);
}

// Sürekli sesler (Sueda 2026-12-15: ovma "taramalı" geliyordu): kısa patlama değil, tek kesintisiz hışırtı.
// Her hareket sesi `tutma` sn uzatır; hareket kesilince `sonme` sn'de yumuşakça söner. suzgec Hz, q genişlik.
export const SUREKLI_SESLER = {
  ovma: { suzgec: 1100, q: 0.6, ses: 0.07, tutma: 0.18, sonme: 0.12 }, // bez: yumuşak, boğuk
  bileme: { suzgec: 3800, q: 1.2, ses: 0.05, tutma: 0.2, sonme: 0.1 }, // taşta çelik: ince, keskin
};

export const sesTarifi = (ad, secenek) => (SESLER[ad] ? SESLER[ad](secenek) : []);

// Sürekli hareketlerde (ovma) her fare hareketinde çalmasın: en az bu kadar ms ara.
const EN_AZ_ARA = { ovma: 110, bileme: 130 };
export function calinsinMi(ad, simdi, son) {
  if (son === undefined) return true;
  return simdi - son >= (EN_AZ_ARA[ad] ?? 25);
}

/** Sikke sesi: durum değişince sikke arttıysa (harcamada ve oyun açılışında çalmaz). */
export function sikkeArttiMi(onceki, simdiki) {
  if (!onceki?.dukkan || !simdiki?.dukkan) return false;
  return (simdiki.dukkan.sikke ?? 0) > (onceki.dukkan.sikke ?? 0);
}

// --- Arka plan müziği: sakin, müzik kutusu gibi döngü (La minör pentatonik) ---
const NOTA_SIRASI = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
export function notaFrekansi(nota) {
  const [, harf, oktav] = nota.match(/^([A-G])(\d)$/);
  return 440 * 2 ** ((NOTA_SIRASI[harf] + (Number(oktav) - 4) * 12) / 12);
}

export const MUZIK = { tempo: 66, olcu: 4, olcuSayisi: 4, dongu: 16 }; // zaman birimi: vuruş

// Akorlar: Am7 – Fmaj7 – C – G (her ölçü bir akor, yumuşak "pad")
const AKORLAR = [
  ['A2', 'E3', 'G3', 'C4'],
  ['F2', 'C3', 'E3', 'A3'],
  ['C3', 'G3', 'C4', 'E4'],
  ['G2', 'D3', 'G3', 'B3'],
];
// Melodi (müzik kutusu): [vuruş, nota, süre]; yalnız A C D E G
const MELODI = [
  [0, 'E5', 1.5], [1.5, 'D5', 0.5], [2, 'C5', 1], [3, 'A4', 1],
  [4, 'C5', 1], [5, 'D5', 1], [6, 'E5', 2],
  [8, 'G5', 1.5], [9.5, 'E5', 0.5], [10, 'D5', 1], [11, 'C5', 1],
  [12, 'D5', 1], [13, 'E5', 0.5], [13.5, 'D5', 0.5], [14, 'A4', 2],
];

export function muzikNotalari() {
  const notalar = [];
  AKORLAR.forEach((akor, i) => {
    const zaman = i * MUZIK.olcu;
    // Bas: ölçünün başında
    notalar.push({ parca: 'bas', nota: akor[0], frekans: notaFrekansi(akor[0]), zaman, sure: MUZIK.olcu, ses: 0.09, tur: 'sine' });
    // Pad: akorun üst sesleri, tüm ölçü boyunca, çok sessiz
    for (const nota of akor.slice(1)) {
      notalar.push({ parca: 'pad', nota, frekans: notaFrekansi(nota), zaman, sure: MUZIK.olcu, ses: 0.035, tur: 'triangle' });
    }
    // Arpej: her vuruşta akorun bir notası, bir oktav yukarıda (hafif tıngırtı)
    for (let v = 0; v < MUZIK.olcu; v++) {
      const nota = akor[1 + (v % 3)].replace(/\d/, (o) => String(Number(o) + 1));
      notalar.push({ parca: 'arpej', nota, frekans: notaFrekansi(nota), zaman: zaman + v + 0.5, sure: 0.5, ses: 0.025, tur: 'sine' });
    }
  });
  for (const [zaman, nota, sure] of MELODI) {
    notalar.push({ parca: 'melodi', nota, frekans: notaFrekansi(nota), zaman, sure, ses: 0.06, tur: 'sine' });
  }
  return notalar;
}
