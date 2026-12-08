# A · Bitkiler ve mantarlar — tasarım (taslak 1, 2026-12-07; ✅ onaylandı 2026-12-08)

> Ortak kurallara (`ortak-kurallar.md`) uyar: kodla piksel çizim, 3 ton + koyu kontur, ışık sol üstten, boy sınıfları, `yer` etiketi. Katalog/satın alma kodu (PR 15) bu konuda değişmez; birleşim sonra.
> İlham: görseller 4 (asma saksılar), 5 (saksı çiçekleri, kaktüs), 9 (asma sarmaşık), 39 (mantarlar), 83 (havanda lavanta). Yalnız fikir; piksel kopyası yok. 39'daki kırmızı-beyaz benekli "güç mantarı" bilinen bir oyun karakterine çok benzediği için **çizilmez**.

Çizim: `bitkiler_cizim.py` → `A-bitkiler-taslak.png` (katalog) ve `A-bitkiler-dukkanda.png` (pencere görünümünde örnek dizilim). Betik her süsün boyunu sınırla karşılaştırır (aşan varsa durur).

## Taslak 1: çizilen 8 süs
| # | id | Ad | Boy | Gerçek boy | yer |
|---|---|---|---|---|---|
| 1 | kaktus | Çiçekli kaktüs | küçük | 11×12 | yuzey |
| 2 | mantar_isik | Işıyan mantar kümesi | küçük | 12×12 | yuzey, zemin |
| 3 | havan_lavanta | Havanda lavanta | küçük | 12×12 | yuzey |
| 4 | saksi_cicek | Pembe saksı çiçeği | orta | 13×22 | yuzey |
| 5 | mantar_yildiz | Yıldızlı büyü mantarı | orta | 16×20 | yuzey, zemin |
| 6 | asma_sarmasik | Asma sarmaşık | orta | 16×24 | tavan |
| 7 | asma_sepet | Çiçekli asma sepet | orta | 16×22 | tavan |
| 8 | buyuk_saksi | Ay meyveli büyük bitki | büyük | 23×32 | zemin |

## Sonraki taslaklar için liste (dükkân büyüyünce çok süs gerekecek)
- Küçük: sukulent (taş saksı), tomurcuklu kaktüs, kristal sukulent (büyülü), kozalak mantarı, cam fanusta tek çiçek, tohum kesesi.
- Orta: ayçiçeği, lale, papatya, sarı çiçek (beyaz saksı), eğrelti otu, aloe, çizgili mantar, damalı mantar, mercan mantarı, raf mantarı (duvara yapışık → `duvar`), asma çiçek sepeti (pembe), makrome askılı sarmaşık.
- Büyük: monstera (büyük yaprak), dev mantar şemsiyesi, minik büyü ağacı.
- Mobilya boyu (yalnız zemin, dükkân büyüyünce): bitki standı (üç katlı), mantar tabure.
- `tema` örnekleri: balkabağı saksı / kara gül (`cadilar`), çam fidanı / ökseotu (`kis`).

## Veri biçimi (ortak kuraldaki öneri)
`{ id, ad, kategori: 'A', boy, yer: [...], fiyat, tema? }` — çizim fonksiyonu süsün `id`'siyle eşleşir. Fiyat Katalog birleşiminde belirlenir.

## Oyuna aktarım
`A-bitkiler-susler.js` betikten üretilir (ortak-kurallar.md 4. bölüm): `SUSLER_A` satırları `{ id, ad, fiyat: null, yer: [...], boy, kategori }` ve `SUS_CIZIM_A` kayıtları `{ x, y, w, h, test, ciz(px) }`. x, y varsayılan yer = örnek dizilim (4'lük ızgara, yan raflar dışında, çakışmasız; büyük saksı zemin süsü olduğu için bugün duvar önünde örnek). `src/` dosyalarına dokunulmadı; birleşimi ana dekorasyon konusu yapar. Denetim `node A-bitkiler-denetim.mjs`: yer dizi, çizim kutuda, test pikseli dolu, varsayılan yerler çakışmıyor (8/8 geçti).

## Sueda yokken verilen kararlar (✅ Sueda 2026-12-08: "gayet güzel")
1. İlk taslakta her alt türden en az bir süs: saksı, kaktüs, asma (2), mantar (2), havan, büyük saksı. Toplam 8.
2. Saksı rengi pişmiş toprak turuncusu; taş havan sıcak gri (duvarın mor-lacivertinden ayrışsın).
3. "Büyülü" dokunuş renkte: ışıyan camgöbeği mantar, sarı yıldızlı mor mantar, parlayan ay meyveleri. Işık parıltısı (animasyon) şimdilik yok; Işıklar (B) kategorisiyle aynı yöntem kullanılsın diye bekliyor.
4. Asma süslerin ipi tavan şeridinin tepesine (y 8) asılır; süsün üst ucu = asılma noktası. Yüzey süsleri alttan tezgâh kenarına (y 118) oturur.
5. Sarkan sarmaşıklar açık yeşil (koyu yeşil gece duvarında kayboluyordu).
