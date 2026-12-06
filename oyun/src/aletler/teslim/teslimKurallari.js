// Teslim kuralları: müşteri onarılmış eşyaya bakar ve kalıcı izlere göre sözlü tepki verir (para/yıldız yok).
// Phaser kullanmaz; doğrudan test edilir.

const turu = (h) => (typeof h === 'string' ? h : h.tur);
const GOZLEMLER = [
  ['catlak-buyudu', 'Çatlak sıkılırken biraz büyümüş.'],
  ['asiri-isi', 'Camda küçük bir yanık izi var.'],
  ['cizik', 'Yüzeyde ince çizikler görüyorum.'],
  ['tasma', 'Şişenin dışı biraz yapış yapış.'],
  ['egri', 'Taş biraz eğri duruyor.'],
  ['gevsek', 'Dikişlerden biri gevşek duruyor.'],
  ['cekic-izi', 'Kalkanda çekiç izleri var.'],
];

/** hasarlar → { ruh: 'mutlu' | 'memnun' | 'uzgun', sozler: [ana cümle, ...gözlemler] } */
export function musteriTepkisi(hasarlar, esya) {
  if (hasarlar.length === 0) return { ruh: 'mutlu', sozler: [esya.mutluSoz] };
  const turler = new Set(hasarlar.map(turu));
  const gozlemler = GOZLEMLER.filter(([t]) => turler.has(t)).map(([, s]) => s);
  if (hasarlar.length <= 2) return { ruh: 'memnun', sozler: ['Güzel olmuş, teşekkürler. Ama…', ...gozlemler] };
  return { ruh: 'uzgun', sozler: ['Hmm… Berrak ama pek iç açıcı değil.', ...gozlemler] };
}

export function teslimSatirlari(hasarlar, esya) {
  return {
    adimlar: esya.teslimSatirlari,
    izSayisi: hasarlar.length,
  };
}
