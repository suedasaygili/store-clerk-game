# Kategori F · Büyücü masası süsleri — İLK TASLAK (2026-12-07)

> Durum: ✅ Sueda ilk 15 süsü ve 7 gece kararını onayladı (2026-12-08: "harika"). 🧪 İkinci sıra 9 süs eklendi (toplam 24). Son hâl değil.
> İlham: `kategoriler/F-buyucu-masasi.png` (31 görsel). Ortak kurallar: `../ortak-kurallar.md` (Sueda onayladı).

## Dosyalar
- `f_cizim.py`: her süs bir fonksiyon (`@sus(id, ad, boy, yer)`), `esya_cizim.py`'nin `Cizim` sınıfıyla 3 ton + koyu kontur. Çıktı: `f-katalog.png`, `f-dukkanda.png`.
- `test_f_cizim.py`: her süs boy sınırına sığıyor mu, yer etiketi geçerli mi, kutu sıkı mı, yarı saydam piksel yok mu. Son durum: 24 süs, 0 hata.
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

## Sueda yokken Claude'un verdiği kararlar (✅ Sueda 2026-12-08 onayladı)
1. Önce her ilham türünden bir örnek (15 süs); renk çeşitlemeleri (ör. kırmızı/mor iksir) yapı onaylanınca eklenir.
2. Ayrı `raf` yer etiketi açılmadı: ortak kurallara göre duvar rafının üstü de `yuzey` sayılır.
3. Kuzgun siyah değil mor: koyu taş duvarda siyah kayboluyordu.
4. Kehanet küresi tamir edilen kristal küreyle karışmasın diye mor + altın altlıklı; tamir küresi mavi. Yine de karışırsa süs küresi kaldırılabilir.
5. İksir süsleri mantar tıpalı ve dolu; tamir köşesindeki iksir şişesi (boş, huni takılır) ile karışmaz diye düşünüldü.
6. Kafatası ve kuzgun Cadılar Bayramı'na yakın ama her zaman satılır; `tema` etiketi verilmedi (mevsim setleri sonra).
7. Hayvan yüzlü asa (30) ve kanatlı anahtar (66) şimdilik çizilmedi; bilinen tasarıma benzememesi için özgün sürüm sonra.

## İkinci sıra (2026-12-08) — 🧪 Sueda'nın bakması bekleniyor
| id | Ad | Boy | Yer | İlham |
|---|---|---|---|---|
| iksir-yuvarlak-kirmizi / -mor | Kırmızı / mor iksir (renk çeşidi) | küçük 8×12 | yüzey | 24, 29 |
| kum-saati | Kum saati | orta 12×18 | yüzey | 95 |
| kitap-acik | Açık büyü kitabı | orta 16×10 | yüzey | 61 |
| kitap-goz | Göz kapaklı kitap | orta 16×12 | yüzey | 22 |
| muhurlu-mektup | Mühürlü mektup | küçük 12×9 | yüzey | 24 |
| kristal-kavanoz | Kristal kavanozu | küçük 11×12 | yüzey | 95, 48 |
| anahtar-kanat | Kanatlı anahtar (özgün, gümüş) | orta 16×20 | duvar, yüzey | 66 |
| run-taslari | Rün taşları | küçük 12×7 | yüzey | 95 |
Claude'un kararları: 8. Mum ve mantar çizilmedi (B Işıklar ve A Bitkiler kategorilerinde). 9. Rün taşları koyu duvarda okunsun diye gümüş, rünler mor. 10. Renk çeşidi ayrı süs sayılır (ayrı id, ayrı fiyat).

## Sonraki adımlar
- Sueda ikinci sırayı görünce beğenmediğini ❌ işaretle. Kalan fikirler: hayvan yüzlü özgün asa (30), (şişede küçük yaratık G kategorisinde çizildi, PR 19; burada çizilmez), büyük boy süsler (dükkân büyüyünce: kitap rafı, simya masası).
- Fiyat ve Katalog'a ekleme: birleşim aşamasında (PR 15'e dokunulmaz).

## Oyun sözleşmesine dışa aktarım (2026-12-07)
- `f_disa_aktar.py` → `f-susler.js`: `SUSLER_F` satırları `{ id, ad, fiyat: null, yer, boy, kategori }` + `CIZIM_F[id] = { x, y, w, h, test:[x,y], ciz(px) }` (varsayılan yer: yüzey süsü x 70, tezgâh üstü y 118; yalnız duvar süsü x 74, y 30 — Claude kararı) (`px(0xRRGGBB, x, y, w, 1)`, aynı renkli yatay koşular).
- `node f-susler.test.mjs`: boy sınırı, yer, kutu dışı boyama, test pikseli dolu mu (bilerek bozma denendi: genişlik 1 azaltılınca kırmızı). Birleşimi dekorasyon ana konusu yapar; `src/` dosyalarına dokunulmadı.
