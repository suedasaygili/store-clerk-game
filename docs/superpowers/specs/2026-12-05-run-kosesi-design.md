# Büyü ve rün köşesi + koruyucu tılsım — tasarım

Tarih: 2026-12-05 gecesi · Sueda: "ana ekrana dönüp mağaza tasarımında ikinci istasyonu yapıp farklı bir eşyaya geçebilirsin. İlk birkaç eşyayla oluşturduğun yapılar senin temelin olacak." Sueda sabaha kadar soru sorulmamasını istedi; aşağıdaki her karar *Claude'un kararı* ve MEMORY.md'deki "Sabah bakılacak" listesinde.

## Niyet
- Mağazanın 2. köşesini (büyü ve rün) açmak ve oraya ait ilk eşyayı oynanabilir yapmak.
- Asıl kazanç **yapı**: oyun artık tek bir eşyaya (kristal küre) bağlı değil. Her eşya kendi iş akışını (adımlarını) taşır; Tezgâh, adım çubuğu ve Teslim her eşya için çalışır. Sonraki eşyalar bu yapının üstüne eklenir.
- Tek yeni mekanik: **rünleri sırayla çizmek** (çizgi sırası ve yönü).

## Eşya: Koruyucu tılsım (listeden 35. "Protective talismans")
- Müşteri: "Rünleri soldu, artık beni korumuyor."
- Neden bu: rün köşesine en doğrudan uyan eşya; kusuru tek ve anlaşılır (sönük rünler); düz bir disk olduğu için küre gibi döndürme gerekmez, yeni mekanik tek başına öğrenilir.
- Elenen adaylar: asa (uzun, dar ekran), büyü kitabı / parşömen (kâğıt köşesine ait), büyülü yüzük (çok küçük, ince işçilik olur, Sueda "aşırı zorlama yok" dedi).

## İş akışı (eşyaya özel)
Tılsım: **Gelen › Rün › Hazır** (3 adım). Kristal küre aynı kalır (7 adım).
- Bütün eşyalar akışı veride taşır: `akis: [{ sahne, ad }]`. Adım çubuğu bu listeden çizilir; Tezgâh'ın "İleri"si akıştaki 2. sahneye, Teslim'in "Geri"si sondan bir öncekine gider.
- İnceleme adımı tılsımda yok: sönük rünler gözle görülüyor, büyüteç burada yeni bir şey öğretmez (*Claude'un kararı*).

## Müşteri sırası
- `MUSTERILER = [kristal küre, koruyucu tılsım]`. Oyun kristal küreyle başlar; Teslim'deki "Yeni müşteri ›" sıradaki eşyayı getirir, sonra başa döner.
- Tezgâh'ta pencerede bekleyen müşteri o eşyayı uzatır (eşyanın küçük resmi değişir).

## Rün köşesi (Tezgâh)
- `KOSELER`'de rün köşesi **açık**. Köşede aletleri soldan sağa: rün kalemi, ışık mürekkebi şişesi, taş tabla (cam köşesiyle aynı düzen kuralı).
- Kâğıt ve mekanik köşeleri kilitli kalır.

## Rün ekranı (yakın plan, adım 2)
- Masada büyük bronz tılsım; üstünde 3 sönük rün (koruma, ışık, bağ). Her rün 1–3 çizgiden oluşur, toplam 6 çizgi.
- Masada **rün kalemi**: tıkla al, keçeye tıkla bırak (Ayak'taki kalemle aynı).
- Sıradaki çizginin başında **parlayan sarı nokta** ve küçük yön oku. Kalem eldeyken basılı tutup çizgiyi baştan sona izle; geçtiğin parçalar ışık mürekkebiyle (açık camgöbeği) yanar.
- **Sıra ve yön:** yalnızca sıradaki parça yanar. Yanlış yerden/ters yönden çizmek hiçbir şey bozmaz; ileti "Parlayan noktadan başla" der (kilitle ve yönlendir, ceza yok).
- Elini kaldırmak ilerlemeyi silmez. Kalem ucu cömert (22 px), parça aralığı 12 px: ince işçilik değil.
- Beceri hatası / kalıcı iz **yok** (Sueda: "aşırı zorlama yok").
- Panel: RÜNLER başlığı, 3 satır (✓ / …), ilerleme çubuğu + yüzde (Press Start 2P), ileti. Hepsi yanınca "Teslim et ›" açılır.

## Teslim
- Teslim ekranı eşyaya göre çizer: tılsımda bütün rünler yanan tılsım. Müşterinin mutlu sözü ve "✓" satırları eşyanın verisinden gelir.

## Deneme kısayolları
- Yeni kısayol "Rün ›" (`?ekran=run`): tılsım alınmış hâlde Rün ekranı. Tezgâh'taki kısayollar 4 sütun × 2 satır.

## Yaklaşımlar
1. **Akış veride (seçilen):** her eşya kendi adım listesini taşır; ortak ekranlar (Tezgâh, Teslim, adım çubuğu) listeden okur. Yeni eşya = veri + kendi ekranları.
2. Her eşya için ayrı Tezgâh/Teslim sahneleri: kopya kod, temel olmaz.
3. Tılsımı da 7 adımlı akışa sokmak (boş adımlar atlanır): anlamsız adımlar, çubuk yanıltıcı.

## Hedef değil
Para, müşteri animasyonu, eşya seçme menüsü, tılsımda inceleme/kıskaç, rünlerin anlamı/büyü etkisi.

## Builder'a kalan
Piksel çizimin ayrıntıları, rünlerin tam şekli (özgün, basit çizgiler), renk tonları.
