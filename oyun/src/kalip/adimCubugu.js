// Üstteki iş akışı çubuğunun adımları (1 tabanlı numara). Her eşya kendi akışını taşır (esya.akis).
export const ADIMLAR = ['Gelen', 'İncele', 'Sabitle', 'Onar', 'Parlat', 'Ayak', 'Hazır'];

/** Her adımın durumu: önceki adımlar 'bitti', etkin olan 'etkin', sonrakiler 'bekliyor'. */
export function adimDurumlari(etkin, adet = ADIMLAR.length) {
  return Array.from({ length: adet }, (_, i) => {
    const no = i + 1;
    if (no < etkin) return 'bitti';
    if (no === etkin) return 'etkin';
    return 'bekliyor';
  });
}

export const akisAdlari = (esya) => (esya.akis ?? []).map((a) => a.ad);

/** Sahne eşyanın akışındaysa { adim, onceki, sonraki } (komşular {sahne, ad} ya da null); değilse null. */
export function akisKomsulari(esya, sahne) {
  const akis = esya.akis ?? [];
  const i = akis.findIndex((a) => a.sahne === sahne);
  if (i < 0) return null;
  return { adim: i + 1, onceki: akis[i - 1] ?? null, sonraki: akis[i + 1] ?? null };
}
