// Tezgâh (Gelen) kuralları: dört tamir köşesi ve yönlendirme iletileri. Phaser kullanmaz.
// Sueda: eşyalar arıza türüne göre 4 köşeye ayrılır; köşeler 1-2-3-4 sırasıyla açılır.

export const KOSELER = [
  { id: 'cam', ad: 'Cam ve kristal', acik: true },
  { id: 'run', ad: 'Büyü ve rün', acik: true },
  { id: 'kagit', ad: 'Kâğıt ve kumaş', acik: false },
  { id: 'mekanik', ad: 'Mekanik', acik: false },
];

export const koseIletisi = (kose) => (kose.acik ? null : `${kose.ad} köşesi henüz kilitli`);

const GIT = { 'İncele': 'İncele’ye geç', 'Rün': 'Rün köşesine geç' };

/** sonrakiAd: eşyanın akışındaki 2. adımın adı (İncele, Rün…). */
export const tezgahIletisi = (alindi, esyaAdi, sonrakiAd) => (alindi
  ? `${esyaAdi} gelen tepsisinde: ${GIT[sonrakiAd] ?? `${sonrakiAd} ›`}`
  : 'Müşteri pencerede bekliyor: uzattığı eşyaya tıkla');
