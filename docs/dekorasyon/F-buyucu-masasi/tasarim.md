# Kategori F · Büyücü masası süsleri — İLK TASLAK (2026-12-07)

> Durum: 🧪 yapı kuruldu, ilk 15 süs çizildi; Sueda'nın sabah bakması bekleniyor. Son hâl değil.
> İlham: `kategoriler/F-buyucu-masasi.png` (31 görsel). Ortak kurallar: `../ortak-kurallar.md` (Sueda onayladı).

## Dosyalar
- `f_cizim.py`: her süs bir fonksiyon (`@sus(id, ad, boy, yer)`), `esya_cizim.py`'nin `Cizim` sınıfıyla 3 ton + koyu kontur. Çıktı: `f-katalog.png`, `f-dukkanda.png`.
- `test_f_cizim.py`: her süs boy sınırına sığıyor mu, yer etiketi geçerli mi, kutu sıkı mı, yarı saydam piksel yok mu. Son durum: 15 süs, 0 hata.
- Görüntüler proje klasöründe de var: `store-clerk-game/dekorasyon/F-buyucu-masasi/`.

## İlk 15 süs
| # | id | Ad | Boy (kontur dahil) | Yer | İlham |
|---|---|---|---|---|---|
| 1 | iksir-yuvarlak | Mavi iksir | küçük 8×12 | yüzey | 29, 62 |
| 2 | iksir-kalp | Kalp iksiri | küçük 12×12 | yüzey | 52 |
| 3 | iksir-uzun | Yıldız tozu şişesi | orta 8×16 | yüzey | 93 |
| 4 | iksir-uclu | Minik şişe üçlüsü | orta 16×10 | yüzey | 48, 24 |
| 5 | iksir-kazan-sise | Kocaman yeşil iksir | orta 15×16 | yüzey | 43, 44 |
| 6 | kitap-ay | Ay büyü kitabı | orta 16×11 | yüzey | 77, 22 |
| 7 | kitap-yigin | Kitap yığını | orta 16×14 | yüzey | 86, 61 |
| 8 | parsomen | Kurdeleli parşömen | küçük 12×8 | yüzey | 47, 58, 25 |
| 9 | tuy-kalem | Tüy kalem ve mürekkep | küçük 12×12 | yüzey | 50, 91 |
| 10 | kehanet-kuresi | Kehanet küresi | orta 14×16 | yüzey | 67 |
| 11 | kafatasi | Kafatası | küçük 12×10 | yüzey | 15 |
| 12 | kuzgun | Kuzgun | orta 14×15 | yüzey | 76 |
| 13 | cadi-sapkasi | Büyücü şapkası | orta 16×14 | yüzey, duvar | 17 |
| 14 | asa | Ay asası | büyük 10×30 | duvar | 30, 68 |
| 15 | anahtar-yaprak | Yapraklı anahtar | orta 12×22 | duvar, yüzey | 60, 28, 66 |

## Sueda yokken Claude'un verdiği kararlar (sabah bakılacak; beğenmediğini numarasıyla söyle)
1. Önce her ilham türünden bir örnek (15 süs); renk çeşitlemeleri (ör. kırmızı/mor iksir) yapı onaylanınca eklenir.
2. Ayrı `raf` yer etiketi açılmadı: ortak kurallara göre duvar rafının üstü de `yuzey` sayılır.
3. Kuzgun siyah değil mor: koyu taş duvarda siyah kayboluyordu.
4. Kehanet küresi tamir edilen kristal küreyle karışmasın diye mor + altın altlıklı; tamir küresi mavi. Yine de karışırsa süs küresi kaldırılabilir.
5. İksir süsleri mantar tıpalı ve dolu; tamir köşesindeki iksir şişesi (boş, huni takılır) ile karışmaz diye düşünüldü.
6. Kafatası ve kuzgun Cadılar Bayramı'na yakın ama her zaman satılır; `tema` etiketi verilmedi (mevsim setleri sonra).
7. Hayvan yüzlü asa (30) ve kanatlı anahtar (66) şimdilik çizilmedi; bilinen tasarıma benzememesi için özgün sürüm sonra.

## Sonraki adımlar
- Sabah Sueda'nın beğenmediklerini ❌ olarak işaretle, beğenilenleri çoğalt (renk çeşitleri, 2. sıra süsler: kum saati, mantar tıpalı küçük kavanozlar, açık kitap, harita rulosu).
- Fiyat ve Katalog'a ekleme: birleşim aşamasında (PR 15'e dokunulmaz).

## Oyun sözleşmesine dışa aktarım (2026-12-07)
- `f_disa_aktar.py` → `f-susler.js`: `SUSLER_F` satırları `{ id, ad, fiyat: null, yer, boy, kategori }` + `CIZIM_F[id] = { x, y, w, h, test:[x,y], ciz(px) }` (varsayılan yer: yüzey süsü x 70, tezgâh üstü y 118; yalnız duvar süsü x 74, y 30 — Claude kararı) (`px(0xRRGGBB, x, y, w, 1)`, aynı renkli yatay koşular).
- `node f-susler.test.mjs`: boy sınırı, yer, kutu dışı boyama, test pikseli dolu mu (bilerek bozma denendi: genişlik 1 azaltılınca kırmızı). Birleşimi dekorasyon ana konusu yapar; `src/` dosyalarına dokunulmadı.
