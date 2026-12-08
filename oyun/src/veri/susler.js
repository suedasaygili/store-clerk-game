// Dükkân süsleri (sikke harcama, 2. adım; Sueda 2026-12-07): sikkeyle Katalog'dan alınır.
// Sözleşme (dekorasyon konusuyla, ortak-kurallar.md): her süs { id, ad, fiyat, yer: [...] }; yer = konabileceği alanlar (YERLER).
// Yerleştirme ve süs çizimleri "Dükkân dekorasyonlarını tasarla" konusunun; fiyat, satın alma ve Katalog ekonomi konusunun.
export const YERLER = ['duvar', 'tavan', 'yuzey', 'zemin'];

export const SUSLER = [ // şimdilik 3 yer tutucu (gerçek süsler dekorasyon konusundan gelecek)
  { id: 'saksi', ad: 'Saksı bitkisi', fiyat: 20, yer: ['yuzey'] },
  { id: 'samdan', ad: 'Mum şamdanı', fiyat: 40, yer: ['yuzey'] },
  { id: 'flama', ad: 'Yıldız bayrakları', fiyat: 60, yer: ['tavan'] },
];

export const susBul = (id) => SUSLER.find((s) => s.id === id);

export const KATALOG_SAYFA = 3;

/** Katalog sayfası: listeden `sayfa`. sayfanın öğeleri (sayfa sınırlara çekilir). */
export function katalogSayfasi(liste, sayfa, boyut = KATALOG_SAYFA) {
  const sayfaSayisi = Math.max(1, Math.ceil(liste.length / boyut));
  const s = Math.min(sayfaSayisi - 1, Math.max(0, sayfa));
  return { ogeler: liste.slice(s * boyut, (s + 1) * boyut), sayfa: s, sayfaSayisi };
}
