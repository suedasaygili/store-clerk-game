# D · Mobilya ve büyük parçalar — tasarım (taslak, 2026-12-07)

> Sueda: "önce yapıyı kur, tasarımlara başla; son hâle odaklanma." Gece kipi: kararlar Claude'un önerisi, sabah Sueda'ya.
> Ortak kurallar: proje klasörü `dekorasyon/ortak-kurallar.md` (Sueda onayladı). İlham: 1, 12, 14, 70, 74, 90, 94.

## Amaç
Dükkân ileride büyüyünce açılacak **zemin** ve duvar için büyük süsler. Oyuncu bunları kendisi dizer.
Bugünkü pencere görünümünde zemin yok; bu yüzden mobilyanın çoğu dükkân büyüyene dek **yalnız Katalog'da** durur (yerleşim mekaniği ana dekorasyon konusunda).

## İlk 7 parça (taslak)
| id | Ad | Boy | Ölçü | Yer | Tema | İlham |
|---|---|---|---|---|---|---|
| kabak-koltuk | Kabak koltuk | mobilya | 29×28 | zemin | cadilar | 1 |
| kedi-koltuk | Kara kedi koltuk | mobilya | 34×28 | zemin | — | 1 |
| hediye-koltuk | Hediye koltuk | mobilya | 29×28 | zemin | kis | 12 |
| duvar-rafi | Duvar rafı | büyük | 28×11 | duvar | — | 14, 94 |
| iksir-dolabi | İksir dolabı | mobilya | 38×46 | zemin | — | 70 |
| hazine-sandigi | Hazine sandığı | büyük | 27×24 | zemin | — | 74 |
| tasinma-kutusu | Taşınma kutusu | büyük | 26×21 | zemin | — | 90 |

Taslak görselleri: proje klasörü `dekorasyon/D-mobilya/mobilya.png` (tek tek) ve `mobilya-yerlesim.png` (büyümüş dükkânda örnek köşe).

## Yapı (kod)
- Veri: `oyun/src/veri/dekorasyon/mobilya.js` → `MOBILYA` satırları ortak kurallar 4'teki `{ id, ad, fiyat, yer: [...] }` + `kategori:'D'`, `boy`, `w`, `h`, `tema?`, `yuzeyAcar?`. `fiyat: null` (Katalog birleşiminde).
- Çizim: `oyun/src/veri/dekorasyon/mobilyaCiz.js` → `MOBILYA_CIZIM[id] = { x, y, w, h, test:[x,y], ciz(px) }`, `px(renk, x, y, w, h)`. **Elle yazılmaz**: `docs/dekorasyon/mobilya_cizim.py` çalıştırılınca üretilir (Python'daki bölge/malzeme çizimi her satırı tek px çağrısına çevirir).
- Duvar rafı `yuzeyAcar: { x, w }` ile duvarda yeni bir yüzey açar: üstüne küçük süs dizilir.
- Testler: `oyun/testler/mobilyaSusleri.test.js` (boy sınırı, yer, mobilya yalnız zemin, sözleşme alanları, çizim kutudan taşmıyor, test pikseli boyalı, duvar renkleri kullanılmaz).
- `susler.js`, `susCiz.js`, `src/dekor/` dosyalarına dokunulmadı; birleşimi ana dekorasyon konusu yapar.

## Claude'un gece kararları (sabah bakılacak)
1. Koltuklar ortak iskeletten (sırt + iki kol + minder) türetilir; tema yalnız renk ve süs (kabak dilimleri, kedi kulağı, kurdele) değiştirir. Yeni koltuk = yeni süsleme fonksiyonu.
2. Mobilya boyu (40×48'e kadar) yalnız `zemin`; duvar rafı tek "büyük" duvar parçası.
3. Kutu ilham 90'da büyük karton koli; "taşınma kutusu" adıyla dükkân büyürken eğlenceli ayrıntı olsun diye büyük boy yaptım.
4. Duvar rafının varsayılan yeri pencerenin solunda duvarda (x 76, y 60); zemin süslerinin varsayılan yeri yok (`x, y: null`), zemin açılınca verilir.
5. Hediye koltuk adı ve kış teması; kabak koltuk cadılar teması. Kedi koltuk temasız (her mevsim).

## Açık noktalar / sonraki
- Kara kedi koltuk koyu duvarda biraz kayboluyor (yerleşim örneğinde görülüyor); gerekirse kenar tonu açılır.
- Taşınma kutusundaki ok küçük ölçekte belirsiz.
- Sonraki parçalar (öneri): kitaplık, kazan, ayaklı ayna, kardan adam koltuk (12), duvar dolabı (büyük, duvar).
