# Yeni süs nasıl eklenir (Katalog / ekonomi tarafı)

1. `oyun/src/veri/susler.js` → `SUSLER` listesine bir satır: `{ id, ad, fiyat, yer: ['yuzey'] }`.
   - `yer`: `'duvar' | 'tavan' | 'yuzey' | 'zemin'` (birden çok olabilir; `ortak-kurallar.md`).
   - Adda "fl" harf çiftinden kaçın (Pixelify Sans bitiştiriyor: "flama" → "Aama").
2. Çizim ve yerleştirme dekorasyon konusunun dosyalarında (`susCiz.js` / `src/dekor/`). Çizimi olmayan süs Katalog'da "?" ile görünür, satın alınabilir.
3. Katalog sayfalara kendiliğinden bölünür (sayfada 3, `KATALOG_SAYFA`).
4. Fiyat önerisi: ilk dalgada ~50 sikke kazanılır (mutlu 10 / memnun 6 / üzgün 3). Küçük süs 15-30, orta 40-60, büyük 80-120, mobilya 150+.
5. Test: `npx vitest run testler/susler.test.js` (yer ve fiyat listesi testini güncelle).
