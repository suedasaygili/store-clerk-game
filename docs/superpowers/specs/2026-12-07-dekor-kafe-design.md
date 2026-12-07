# Dekorasyon E · Kafe köşesi — tasarım (TASLAK, Sueda'nın sabah bakışını bekliyor)

> Ortak kurallar: proje klasörü `dekorasyon/ortak-kurallar.md` (Sueda onayladı, 2026-12-07). Katalog/satın alma kodu (PR 15) bu işte değişmez.
> İlham: 7, 8, 10, 16, 18, 26, 27, 31, 35, 45, 46, 49, 54, 65, 96 (yalnız fikir; kopya yok).

## Amaç
Dükkânı oyuncunun kendi zevkine göre "sıcak bir köşe" gibi süsleyebilmesi için küçük ve orta boy kafe süsleri. Oyuncu süsleri kendisi dizer; dükkân büyüyünce aynı süsler yeni yüzeylere/raflara konur (veri değişmez).

## Yapı (bu dalda kurulan)
- `docs/dekorasyon/kafe/kafe_cizim.py`: her süs kendi tuvalinde (boy sınıfı sınırını `assert` ile denetler), `esya_cizim.py` paleti + 3 ton + koyu kontur. Buhar/yıldız kontursuz "hava" pikseliyle.
- Çıktılar: `kafe-katalog.png` (6× büyük), `kafe-yerlesim.png` (oyun ölçeğinde 4×, yüzey çizgisinde ön izleme), `kafe-susler.json` (ortak veri biçimi: `id, ad, kategori, boy, yer, tema, fiyat`).
- `kafeSusler.js` (üretilmiş): süs sözleşmesine uygun `KAFE_SUSLER` satırları + `KAFE_CIZIMLER` { w, h, test, ciz(px) }; birleşimi ana konu yapar (src/ dosyalarına dokunulmadı).
- Kimlikler `kafe_` ile başlar; diğer kategorilerle çakışmaz.

## İlk taslak (14 süs)
| # | id | Ad | Boy | Yer | Tema |
|---|---|---|---|---|---|
| 1 | kafe_fincan | Kahve fincanı | küçük | yüzey | — |
| 2 | kafe_kis_kupasi | Kış kupası | küçük | yüzey | kis |
| 3 | kafe_cilekli_sut | Çilekli süt kutusu | küçük | yüzey | — |
| 4 | kafe_donut | Pembe donut | küçük | yüzey | — |
| 5 | kafe_kruvasan | Kruvasan | küçük | yüzey | — |
| 6 | kafe_cupcake | Cupcake | küçük | yüzey | — |
| 7 | kafe_pasta_dilimi | Çilekli pasta dilimi | küçük | yüzey | — |
| 8 | kafe_kurabiye | Damla çikolatalı kurabiye | küçük | yüzey | — |
| 9 | kafe_buyulu_kupa | Büyülü kupa (mor, yıldızlı buhar) | orta | yüzey | — |
| 10 | kafe_bubble_tea | Bubble tea (taro) | orta | yüzey | — |
| 11 | kafe_kahve_makinesi | Kahve makinesi | orta | yüzey | — |
| 12 | kafe_pankek | Yaban mersinli pankek | orta | yüzey | — |
| 13 | kafe_cekirdek_kavanozu | Kahve çekirdeği kavanozu | orta | yüzey | — |
| 14 | kafe_demlik | Demlik | orta | yüzey | — |

## Claude'un gece verdiği kararlar (sabah bak; beğenmediğini numarasıyla söyle)
1. Kafe süsleri yalnız küçük ve orta boy; büyük/mobilya yok (kafe tezgâhı/masası D kategorisine bırakıldı).
2. Yer: hepsi `yuzey` (sözleşmede duvar rafı da bir yüzey sayılıyor; D'nin rafı açılınca üstüne konabilir).
3. Pizza, taco, hamburger, sandviç (16, 31, 46, 49) ilk listeye alınmadı: büyülü tamir dükkânında "kafe" havası tatlı ve içeceklerle daha iyi okunuyor; istersen ikinci partide "atıştırmalık" olarak eklenir.
4. Şişe (35) alınmadı: ilhamdaki etiket bir markayı andırıyor; yerine ileride özgün "büyülü gazoz" düşünülebilir.
5. Dükkâna özgü tek büyülü parça: 18'den esinlenen mor yıldızlı buharlı kupa. Başka büyülü varyantlar (parlayan çay, iksir-latte) ikinci partide.
6. Kış kupası `tema: kis` aldı (10'daki yılbaşı kupaları); Cadılar Bayramı kafe süsü şimdilik yok.
7. Süt kutusunda yalnız çilekli (96'daki 12 meyveli set yerine tek parça); renk varyantları (muz, kavun, üzüm) aynı çizimin palet değişimiyle sonra çoğaltılabilir.
8. Fiyat `null`: Katalog birleşiminde belirlenir.

## Açık / ileride
- Renk varyantı sistemi (aynı süs, farklı palet) tüm kategoriler için ortak olabilir → ortak kurallara öneri.
- Oyunun JS veri dosyasına (`src/veri/…`) taşıma, Katalog birleşiminde yapılır.
