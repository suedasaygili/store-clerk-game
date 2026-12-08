# G · Sevimli koleksiyon süsleri — tasarım (2026-12-07/08)

> Ortak kurallar: `/mnt/project-files/store-clerk-game/dekorasyon/ortak-kurallar.md` (onaylı). Katalog/satın alma kodu (PR 15) bu işte değişmez; birleşim sonra.
> Çizim: `g_cizim.py` (`esya_cizim.py`'nin `Cizim` sınıfını kullanır) → `G-katalog.png` (6×), `G-dukkanda.png` (gerçek ölçek, gece taş duvar + tezgâh).
> İlham: görseller 6, 11, 13, 20, 21, 23, 33, 34, 36, 37, 51, 55, 57, 59, 64, 75, 79, 80, 84, 87, 88, 92 (yalnız fikir; kopya yok, marka/karakter yok).

## Süsler (21; ilk 16 ✅ Sueda 2026-12-08 "güzel olmuş")
| kimlik | ad | boy | kutu | yer | tema | ilham |
|---|---|---|---|---|---|---|
| lastik-ordek | Lastik ördek | küçük | 12×12 | yüzey | — | 36 |
| buyucu-ordek | Büyücü ördek (mor şapkalı) | küçük | 12×12 | yüzey | — | 36 + dükkân teması |
| hediye-pembe | Hediye kutusu (pembe) | küçük | 12×12 | yüzey | kış | 13 |
| hediye-ekose | Hediye kutusu (ekose) | küçük | 12×12 | yüzey | kış | 13 |
| cep-yaratigi | Cep yaratığı yumurtası | küçük | 12×12 | yüzey, duvar | — | 23, 33, 34, 37, 84, 88 |
| kara-kedi | Kara kedi | küçük | 12×12 | yüzey | cadılar | 87 |
| minik-ufo | Minik uçan tabak (iple asılı) | küçük | 12×12 | tavan | — | 75, 79 |
| kar-kuresi-kule | Kar küresi (büyücü kulesi) | orta | 16×19 | yüzey | — | 6, 11 |
| kar-kuresi-kardan | Kar küresi (kardan adam) | orta | 16×19 | yüzey | kış | 6, 11 |
| kar-kuresi-cam | Kar küresi (çam) | orta | 16×19 | yüzey | kış | 6, 11 |
| uyuyan-ejderha | Kitaplarda uyuyan yavru ejderha | orta | 16×16 | yüzey | — | 51 |
| gezgin-cantasi | Gezgin sırt çantası (cebinde iksirler) | orta | 16×18 | duvar, zemin | — | 20, 57, 59, 80 |
| evrak-cantasi | Çıkartmalı deri çanta | orta | 16×12 | yüzey, zemin | — | 21 |
| bavul | Gezgin bavulu | orta | 16×14 | zemin, yüzey | — | 64 |
| gomlek-turkuaz | Askıda çiçekli gömlek (turkuaz) | orta | 16×20 | duvar | — | 55, 92 |
| gomlek-kirmizi | Askıda çiçekli gömlek (kırmızı) | orta | 16×20 | duvar | — | 55, 92 |
| cep-kedi-pembe | Cep yaratığı (kedi kulaklı, pembe) 🧪 | küçük | 12×12 | yüzey, duvar | — | 88 |
| cep-kedi-sari | Cep yaratığı (kedi kulaklı, sarı) 🧪 | küçük | 12×12 | yüzey, duvar | — | 88 |
| sisede-yaratik | Şişede minik yaratık 🧪 | küçük | 12×12 | yüzey | — | 40/72/97'nin özgün karşılığı |
| kar-kuresi-yumurta | Kar küresi (ejderha yumurtası) 🧪 | orta | 16×19 | yüzey | — | 6, 11, 51 |
| peri-biblosu | Kanatlı peri biblosu 🧪 | orta | 14×18 | yüzey | — | 40/72/97'nin özgün karşılığı |

**Kod biçimi (süs sözleşmesi):** `G-susler.js` (üretilir) → `G_SUSLER` satırları `{ id, ad, fiyat:null, yer, boy, kategori, tema? }` + `G_SUS_CIZIMLERI[id] = { x, y, w, h, test, ciz(px) }` (x, y varsayılan yer: duvar şeritleri x 72–118 / 212–260, 4lük ızgara; oyuncu sonra kendisi dizer); `node g_kontrol.mjs` taşma / test pikseli / boy / yer dizisi / varsayılan yerin tamir rafına taşmaması denetler (21 süs, 0 hata). `src/` dosyalarına dokunulmadı; birleşimi ana konu yapar.

Veri biçimi ortak kurallardaki gibi: `{ id, ad, kategori:'G', boy, yer:[…], fiyat (sonra), tema? }`. Kutu ölçüsü dış çizgiyi içerir; `g_cizim.py` taşmayı ve boy sınıfını `assert` ile denetler.

## Kararlar
✅ 1-8 Sueda onayladı (2026-12-08, "güzel olmuş").
1. Cep evcil hayvanı oyuncağı markasız "cep yaratığı yumurtası" oldu: lila yumurta, ekranda minik yeşil balçık yaratık.
2. Dükkân temasına uysun diye bir ördeğe mor büyücü şapkası verildi (düz ördek de duruyor).
3. Kar kürelerinin camı açık mavi (beyaz kardan adam şeffaf camda görünmüyordu).
4. Kara kedi oturur, sarı gözlü; `tema: cadılar` (Cadılar Bayramı seti). 87'deki glitch görünüşü alınmadı.
5. UFO tavana iple asılır (yüzey değil); bavul ve sırt çantası dükkân büyüyünce zemine de konabilir.
6. Gömlekler duvara askıyla asılır; "askıda gömlek" yalnız duvar.
7. Hediye kutuları ve iki kar küresi `tema: kış`; büyücü kulesi küresi temasız (yıl boyu).
8. Büyük boy (24×32) G süsü yok: koleksiyon küçük/orta kalır, raf üstünü doldurur.

🧪 Bakılacak (2026-12-08, ek süsler):
9. Kedi yavrusu çeşitleri, ekranda kedi yerine yumurtanın kendisine kedi kulağı verildi (12 px ekranda kedi yüzü okunmuyordu).
10. Şişedeki yaratık özgün: pembe yuvarlak, mantar tıpalı kavanoz; bilinen karakterlere benzemez.
11. Peri biblosu ahşap kaideli küçük heykelcik (canlı peri değil); kanatlar camgöbeği.
12. Ejderha yumurtası küresi temasız (yıl boyu); yumurta yeşil, sarı benekli, ahşap yuvada.

## Sonraki adımlar
- Sueda'nın yorumuna göre düzelt (❌ olanları MEMORY'ye yaz).
- Fiyat ve Katalog birleşimi diğer kategorilerle birlikte.
