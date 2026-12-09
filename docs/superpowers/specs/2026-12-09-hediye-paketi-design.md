# Yeni alet: Hediye paketi — tasarım (2026-12-09)

> Plan sırası: alet yükseltmesi ✅ → **yeni alet** → mini oyunlar. Sueda'nın kuralı (Kural 10): bitince sormadan devam, kararlarda Claude'un önerisi uygulanır ve not alınır.
> Karar kartında seçenekler sunuldu (hediye paketi / büyü tozu / kendi fikri); Claude'un önerisi **hediye paketi** ile başlandı. Sueda başka seçerse bu belge değişir.

## Amaç
Sikkeyle satın alınan ilk **yeni** alet: var olan bir aleti kolaylaştırmaz, oyuna yeni bir el becerisi ekler. Bütün eşyalarda (52) işe yarar; yapmak isteğe bağlıdır (ceza yok), yapan bahşiş alır.

## Yaklaşımlar
1. **Hediye paketi** (seçilen): hazır eşyayı kutuya koyup kurdele bağlamak; müşteri bahşiş verir. Her eşyada aynı ekran, yeni bir sürükleme becerisi.
2. Büyü tozu: teslimden önce parıltı serpmek. Parlat'ın tozuna çok benzer, yeni beceri az.
3. Eşyaya özel yeni alet (ör. ayna için cila): tek eşyaya yarar; eşya akışını değiştirir.

## Kurallar (Claude'un kararları)
- Katalog › **Alet** sekmesinde dördüncü kart: **Hediye paketi**, 128 sikke (mobilya kademesi; büyük bir alet). Kartta "Yeni alet: hazır eşyayı paketle, bahşiş al".
- Alınınca tezgâhta hazır tepsisinin yanında **paket kutusu + kurdele makarası** çizilir.
- Hazır tepsisinde eşya varken pakete tıklayınca **Paketle** ekranı açılır (adım çubuğunda yok; ⌂ Tezgâh ve "Hazır tepsisine ›" ile döner). Eşya hazır değilse ileti: "Önce eşyayı bitir: paket hazır eşyaya yapılır". Satın alınmamışsa tezgâhta görünmez.
- Paketle ekranı: ortada kapalı hediye kutusu (eşyanın küçük resmi kapakta etiket gibi).
  1. Kurdele makarasına tıkla (al).
  2. Kutunun üstünde **soldan sağa ya da sağdan sola** basılı sürükle: yatay kurdele (kutunun iki yan kenarını da geçmeli).
  3. **Yukarıdan aşağı ya da aşağıdan yukarı** sürükle: dikey kurdele.
  4. Kurdelelerin kesiştiği ortaya tıkla: fiyonk. Bitti.
  - Yanlış sıra/yer bir şey bozmaz, ileti yönlendirir. Yarım bırakılan paket sayılmaz (ceza yok, bahşiş yok).
- Paketlenen eşyanın durumu `gelen.paket = true`; Tezgâh'ta hazır tepsisinde kutu olarak çizilir.
- Teslim: paketliyse müşteri **+4 sikke bahşiş** verir; panelde "Bahşiş:" satırı. Ödeme ruh hâlinden bağımsız.
- Kısayol: `?ekran=paket` → Paketle ekranı, kristal küre hazır, hediye paketi alınmış.

## Hedef olmayan
- Kâğıt rengi seçmek, fiyonk biçimi, müşteriye göre istek (ileride).
- Paketlemeyi zorunlu ya da süreli yapmak.

## Builder'a kalanlar
- Kutu/kurdele piksel çizimi; kurdele sürükleme eşiği (kutunun iki kenarını geçmek), fiyonk tıklama yarıçapı.
