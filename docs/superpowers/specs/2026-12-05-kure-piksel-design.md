# Tasarım: Kristal kürenin gerçek piksel çizimi

Tarih: 2026-12-05 · Sueda: "kürenin gerçek piksel çizimini yapalım" · Durum: Claude yürütüyor (KURAL 8)

## Amaç
İncele ekranındaki yer tutucu küre (düz daireler) yerine, tasarımdaki büyülü dükkân tarzında piksel sanat küre.
Küre dönebildiği için tek bir resim yetmez: kürenin her açıdaki görünüşü **piksel piksel hesaplanır**.

## Hedefler
- Piksel boyutu 4: çalışma alanı 200×140 "sanat pikseli", 4× büyütülerek gösterilir (keskin kenar).
- Küre: koyu kontur, ışığa göre 5 tonlu cam mavisi, tonlar arası **sıralı titreme (Bayer 4×4)**, kenarda ince parlak cam halkası.
- Kürenin içinde **dönen sis** (camgöbeği, "gelecek görüntüsü"): küreyle birlikte döner; dönüşü gözle gösterir (eski yıldız tozunun yerine; yıldızlar da tek piksel olarak kalır).
- **Işık sabit** (sol üstten): parlama ve gölge dönmez.
- Ayak: oymalı koyu ahşap + pirinç halka; keçe: koyu yeşil, hafif dokulu; altta gölge.
- Çatlaklar ve sızıntı da sanat pikseliyle (1 piksel kalınlık = ekranda 4 px), çatlağın yanında koyu bir gölge pikseli (derinlik). Yüzeye yapışık şekil aynı (`catlakSekli.js`).
- Renk sınırı: küre en fazla 16 renk (piksel sanat disiplini).

## Hedef olmayanlar
- Superdesign kullanılmaz (KURAL 7). Animasyonlu ışık, ses yok.

## Yaklaşımlar
| Yaklaşım | Artı | Eksi |
|---|---|---|
| **Kodla piksel piksel boyama** ✅ seçildi | Her dönüş açısında doğru; çatlaklarla uyumlu; test edilebilir | Elle çizim kadar "el yapımı" değil |
| Hazır kare kare resim (sprite sheet, ör. 36 kare) | El yapımı görünüm | 36 resim çizmek gerekir; çatlak konumları kareye uymaz |
| Tek resim + üstüne dönen sis | Basit | Dönüşte küre değişmez, "çevirme" hissi zayıf |

## Uygulayıcıya kalanlar
Paletteki tam tonlar, sis deseninin şekli, ayağın oyma detayları.
