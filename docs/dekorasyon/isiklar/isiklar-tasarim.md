# Kategori B · Işıklar — tasarım (ilk taslak, 2026-12-07)

> Sueda: "son hâline odaklanma, önce yapıyı kur, tasarımlara başla." Gece kararları Claude'un önerisiyle verildi; sabah Sueda bakar.
> Ortak kurallar: `/mnt/project-files/store-clerk-game/dekorasyon/ortak-kurallar.md` (stil, boy, yer, veri biçimi).
> İlham: 3 (kafesli fenerler), 69 (tek mum), 73 (mum ve şamdan seti). Piksel piksel kopyalanmadı.

## Görseller
- `isiklar-taslak-1.png`: 7 süs; 1-2. satır alevin iki karesi, 3. satır parıltılı seçenek.
- `isiklar-taslak-2.png`: ek fikirler (2026-12-08): renk çeşitleri ve tema süsleri.
- `isiklar-dukkanda.png`: oyun koduyla (JS) boyanmış hâli, dükkân duvarında, iki kare.

## Süsler
| id | Ad | Boy | Ölçü | Yer | Fiyat önerisi |
|---|---|---|---|---|---|
| tek-mum | Tek mum | küçük | 10×12 | yüzey | 15 |
| mum-uclusu | Mum üçlüsü (üç boy) | küçük | 12×12 | yüzey | 20 |
| uc-kollu-samdan | Üç kollu şamdan | orta | 16×24 | yüzey | 40 |
| aplik | Duvar apliği | orta | 14×15 | duvar | 35 |
| asma-fener | Asma fener (bronz kafes, amber cam) | büyük | 15×30 | tavan | 60 |
| cicekli-fener | Çiçekli fener (altın, pembe cam, sarmaşık) | büyük | 15×27 | yüzey, tavan | 65 |
| avize | Mumlu avize (4 mum, mor kristal) | büyük | 21×23 | tavan | 80 |
| asma-fener-mavi | Mavi camlı asma fener (renk çeşidi) | büyük | 15×30 | tavan | 60 |
| asma-fener-yesil | Yeşil camlı asma fener (renk çeşidi) | büyük | 15×30 | tavan | 60 |
| kabak-fener | Kabak fener · tema `cadilar-bayrami` | orta | 15×17 | yüzey | 35 |
| kar-mumu | Karlı mum (çobanpüskülü) · tema `kis` | küçük | 12×12 | yüzey | 15 |

## Yapı (kod)
- Çizim kaynağı: `isik_cizim.py` (`esya_cizim.py`'deki `Cizim`: bölge + malzeme, 3 ton, koyu kontur). Betik hem PNG'yi hem `oyun/src/veri/susler/isiklar.js`'i üretir; JS elle değiştirilmez.
- `isiklar.js`: `ISIK_SUSLERI` (satır: `{ id, ad, fiyat, yer: [...], boy, kategori }`) + `ISIK_CIZIMLERI` (`{ x, y, w, h, test, alevler, ciz(px, kare) }`). Ortak sözleşmeye uyar; birleşimi dekorasyon ana konusu yapar (SUSLER / SUS_YERLERI'ne eklenir).
- Ek: `ciz(px, kare)` — `kare` 0/1 alevin titreme karesi; verilmezse 0 (sözleşmeyle geriye uyumlu). `alevler`: alev çekirdeklerinin yeri.
- Testler: `oyun/testler/isiklar.test.js` (biçim, boy sınırı, kutudan taşmama, titreme, varsayılan yerin pencere/raflara binmemesi).

## Gece verilen kararlar (Claude'un önerisi; sabah bakılacak)
1. Işık hissi **2 karelik alev titremesiyle** verilir (öneri: ~400 ms'de bir kare değişir). Duvara dama desenli parıltı (3. satır) zayıf okundu, ⏸️ şimdilik seçilmedi.
2. Dekor fenerleri bronz/altın + amber/pembe cam: tamir eşyası "Büyülü fener" (demir + saydam cam) ile karışmasın.
3. Bugünkü katalogdaki `samdan` (PR 15, tek mum şamdanı) ile çakışmasın diye ayrı id'ler; birleşimde `samdan` bu setin "tek mum"uyla değiştirilebilir.
4. Fiyat önerisi boya göre: küçük 15–20, orta 35–40, büyük 60–80 (ekonomi konusu kesinleştirir).
5. Yüzey süsleri alttan tezgâh çizgisine oturur (y + h = 118); ızgara x'te uygulanır.

## Sueda'nın kararı (2026-12-08)
- İlk 7 süs: "Gayet iyi" ✅. Ek fikirlere geçildi.

## Ek fikirlerde verilen kararlar (Claude'un önerisi)
6. Renk çeşidi ayrı süs satırı olur (`asma-fener-mavi`): katalogda ayrı alınır, aynı biçim, yalnız cam rengi farklı.
7. Kabak fenerin ışığı alev yerine oyuk yüzden gelir; gözler ve ağız iki karede sarı ↔ açık sarı titrer.
8. `tema` değerleri: `cadilar-bayrami`, `kis`.

## Sıradaki
- Sueda ek fikirleri dener; beğenilmeyen ❌.
