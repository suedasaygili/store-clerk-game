# Dükkân genişletme 2. seviye: Çatı katı — tasarım

Tarih: 2026-12-09 · Oturum 25 (gece modu) · Sueda'nın kuralı 10 ("sormadan plandan devam") gereği kararlar **Claude'un önerisi** (🧪 Sueda'nın denemesini bekler).

## Neden
Arka oda (genişletme 1) tek görünüme sığıyor: arka duvar 250 sanat pikseli, derin zemin dolunca yeni zemin süsü (gitar, koltuklar, dolap, sandık) koyacak yer kalmıyor. Plan sırası: 12 mini oyundan sonra "odanın 2. genişletme seviyesi". MEMORY ⏸️'da "kesit kule; katlarla büyütme" fikri de duruyordu.

## Hedef / hedef değil
- ✅ Yeni bir alan: duvar (çatı üçgeni), tavan (kirişler) ve derin zemin. Sikkeyle açılır, ceza yok: yetmezse ileti.
- ✅ Ancak arka oda açıkken açılabilir (sıra: oda → çatı katı).
- ❌ Bu adımda değil: üçüncü seviye, çatı katına özel süs, pet'in çatıya çıkması, yan duvarlara süs.
- Anti-hedef: pencere/tezgâh oyununu ve arka odadaki mevcut yerleşimi bozmak.

## Yaklaşımlar
1. **Çatı katı: odanın üstünde dördüncü bakış (seçilen).** Odadan yukarı bakınca (↑, tekerlek, düğme) kamera yukarı kayar; "yukarı çıkmak" ekranda da yukarı. Dünyada odanın tam üstü boş (sanat y −130…0). Oda çizimine yalnız bir merdiven ve kapak eklenir.
2. Odayı yana genişletmek (yan duvar yıkılır, kamera sağa-sola kayar): odadaki süslerin yerleri ve perspektif yeniden hesaplanır, mevcut yerleşim bozulabilir. ❌
3. Odaya ikinci bir arka oda (kapıdan geçilir): görsel olarak ilk odanın kopyası, yeni bir şey hissettirmez. ❌

## Tasarım (Claude'un kararları)
- **Yer:** `CATI = { x: 400, y: -130, w: 330, h: 130 }` (sanat pikseli). `BAKIS.cati = { x: 1600, y: -520 }`.
- **Açma:** açık arka odada, sol yan duvara dayalı bir merdiven ve tavanda kapalı bir kapak. Merdivenin üstünde asılı küçük tabela "Çatı katı · 120". Tıklayınca 120 sikke varsa `dukkan.genisleme = 2`, yoksa "Çatı katı için N sikke daha lazım". Oda kapalıyken (genisleme 0) merdiven görünmez.
- **Gezinme:** çatı açıkken odadayken üst çubukta ikinci bir düğme "Çatı katı ▲"; çatıdayken o düğme "Arka oda ▼", ilk düğme yine "Pencere ↻". Tuşlar ve tekerlek bağlama göre: odada ↑ çatı açıksa çatıya (kapalıysa eskisi gibi pencereye); çatıda ↓ odaya, ↑ bir şey yapmaz. Açık merdivene tıklamak da çatıya çıkarır. Alt şeritteki "Tezgâha bak ▼" her yerden tezgâha iner.
- **Çatı katı çizimi:** tek kaçış noktalı, odanın üslubunda: arka duvar beşgen (dik duvar + üçgen alın), ortasında yuvarlak pencere (gece mavisi, iki yıldız); iki yanda içe eğik çatı yüzeyleri (ahşap kaplama), üstte mahya kirişi; derin tahta zemin. Kapalıyken çizilmez (oyuncu oradan bakamaz).
- **Alanlar** (`CATI_ALANLARI`, açıkken `odaAlanlari` içinde odanınkilere eklenir): tavan kirişleri, alın duvarı ve derin zemin; arka duvarın içinde, odadaki kurallarla aynı (zemin `taban`lı, önlü arkalı).
- **Katalog:** ilk boş yer araması önce pencere duvarı, sonra oda, sonra çatı (alan sırası).
- **Düzenle:** şeritteki görünüm düğmesi sırayla döner: "Arka oda ▸" → (çatı açıksa) "Çatı katı ▲" → "◂ Pencere". Derinlik sıralaması oda ve çatı zeminlerini birlikte tanır.
- **Yeni dalga:** `genisleme` zaten taşınıyor.
- **Kısayol:** `?ekran=cati` → oda açık, çatı kapalı, 300 sikke, bakış oda.

## Builder'a kalan
Çatı çiziminin piksel ayrıntısı, düğme ölçüleri, test adları.
