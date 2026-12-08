// Teslim kuralları: müşteri onarılmış eşyaya bakar ve kalıcı izlere göre sözlü tepki verir (para/yıldız yok).
// Phaser kullanmaz; doğrudan test edilir.
import { tonSozleri } from '../../veri/musteriTipleri.js';

const turu = (h) => (typeof h === 'string' ? h : h.tur);
const GOZLEMLER = [
  ['catlak-buyudu', 'Çatlak sıkılırken biraz büyümüş.'],
  ['asiri-isi', 'Camda küçük bir yanık izi var.'],
  ['cizik', 'Yüzeyde ince çizikler görüyorum.'],
  ['tasma', 'Şişenin dışı biraz yapış yapış.'],
  ['egri', 'Taş biraz eğri duruyor.'],
  ['gevsek', 'Dikişlerden biri gevşek duruyor.'],
  ['cekic-izi', 'Kalkanda çekiç izleri var.'],
  ['kasa-cizik', 'Pusulanın kasası çizilmiş.'],
  ['centik', 'Ağızda küçük çentikler var.'],
];

// Titizliğe göre eşikler (Sueda, müşteri tipleri 2. adım): en çok kaç izde mutlu, en çok kaç izde memnun
const ESIKLER = { rahat: { mutlu: 2, memnun: 4 }, normal: { mutlu: 0, memnun: 2 }, titiz: { mutlu: 0, memnun: 1 } };

/** hasarlar, titizlik ('rahat'|'normal'|'titiz'), ton (verilmezse eski cümleler)
 *  sabirsiz: ilk cümle "Nihayet…" ile başlar
 *  → { ruh: 'mutlu' | 'memnun' | 'uzgun', sozler: [ana cümle, ...gözlemler] } */
export function musteriTepkisi(hasarlar, esya, titizlik = 'normal', ton = null, sabirsiz = false) {
  const t = tepki(hasarlar, esya, titizlik, ton);
  if (sabirsiz) t.sozler[0] = `Nihayet… ${t.sozler[0]}`; // sabır (6. adım): ruh değişmez
  return t;
}

function tepki(hasarlar, esya, titizlik, ton) {
  const e = ESIKLER[titizlik] ?? ESIKLER.normal;
  const s = ton ? tonSozleri(ton) : null;
  if (hasarlar.length <= e.mutlu) return { ruh: 'mutlu', sozler: [s ? `${s.mutluBasi} ${esya.mutluSoz}` : esya.mutluSoz] };
  const turler = new Set(hasarlar.map(turu));
  const gozlemler = GOZLEMLER.filter(([t]) => turler.has(t)).map(([t, soz]) => esya?.gozlemler?.[t] ?? soz); // eşya kendi adıyla söyleyebilir
  if (hasarlar.length <= e.memnun) return { ruh: 'memnun', sozler: [s?.memnun ?? 'Güzel olmuş, teşekkürler. Ama…', ...gozlemler] };
  return { ruh: 'uzgun', sozler: [s?.uzgun ?? 'Hmm… Berrak ama pek iç açıcı değil.', ...gozlemler] };
}

export function teslimSatirlari(hasarlar, esya) {
  return {
    adimlar: esya.teslimSatirlari,
    izSayisi: hasarlar.length,
  };
}

// Altın sikke (Sueda, 2026-12-07): müşteri işin kalitesine (ruh hâline) göre öder; üzgün müşteri de öder (ceza yok)
export const ODEME = { mutlu: 10, memnun: 6, uzgun: 3 };
export const odeme = (ruh) => ODEME[ruh] ?? 0;
