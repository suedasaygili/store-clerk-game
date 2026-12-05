// Üstteki iş akışı çubuğunun adımları (1 tabanlı numara).
export const ADIMLAR = ['Gelen', 'İncele', 'Sabitle', 'Onar', 'Parlat', 'Ayak', 'Hazır'];

/** Her adımın durumu: önceki adımlar 'bitti', etkin olan 'etkin', sonrakiler 'bekliyor'. */
export function adimDurumlari(etkin) {
  return ADIMLAR.map((_, i) => {
    const no = i + 1;
    if (no < etkin) return 'bitti';
    if (no === etkin) return 'etkin';
    return 'bekliyor';
  });
}
