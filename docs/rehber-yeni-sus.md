# Yeni süs nasıl eklenir (Katalog / ekonomi tarafı)

1. Kategorinin dosyasına (`oyun/src/veri/susler/<kategori>.js` ya da `veri/dekorasyon/`) satır `{ id, ad, fiyat, yer, boy }` + çizim `{ w, h, test, ciz(px) }`; `veri/susler.js` hepsini `SUSLER`'de birleştirir (2026-12-08). Fiyat her zaman boya göre (`BOY_FIYATI` 16/32/64/128, Sueda 2026-12-08).
   - `yer`: `'duvar' | 'tavan' | 'yuzey' | 'zemin'` (birden çok olabilir; `ortak-kurallar.md`).
   - Adda "fl" harf çiftinden kaçın (Pixelify Sans bitiştiriyor: "flama" → "Aama").
2. Her süsün çizimi olmalı (test denetler). Alınan süs ilk boş uygun yere konur (`bosYerBul`); yalnız zemine konan süs "Yakında".
3. Katalog kategori sekmelerine ve sayfalara kendiliğinden bölünür (sayfada 4, `KATALOG_SAYFA`).
4. Fiyat: boya göre 16 / 32 / 64 / 128 (ikinin kuvveti, Sueda 2026-12-08); ilk dalgada ~50 sikke kazanılır.
5. Test: `npx vitest run testler/susler.test.js testler/susKatalogu.test.js` (yer ve fiyat listesi testini güncelle).
