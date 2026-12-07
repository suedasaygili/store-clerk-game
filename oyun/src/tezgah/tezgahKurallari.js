// Tezgâh (Gelen) kuralları: dört tamir köşesi ve yönlendirme iletileri. Phaser kullanmaz.
// Sueda: eşyalar arıza türüne göre 4 köşeye ayrılır; köşeler 1-2-3-4 sırasıyla açılır.

export const KOSELER = [
  { id: 'cam', ad: 'Cam ve kristal', acik: true },
  { id: 'run', ad: 'Büyü ve rün', acik: true },
  { id: 'kagit', ad: 'Kâğıt ve kumaş', acik: true }, // Büyülü pelerinle açıldı (Dikiş)
  { id: 'mekanik', ad: 'Metal ve mekanik', acik: true }, // Büyülü kalkanla açıldı (Çekiç)
];

export const koseIletisi = (kose) => (kose.acik ? null : `${kose.ad} köşesi henüz kilitli`);
