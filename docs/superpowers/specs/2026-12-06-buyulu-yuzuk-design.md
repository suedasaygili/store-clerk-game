# Büyülü yüzük + Taş yuvası (kısa tasarım)

Tarih: 2026-12-06 · Durum: ✅ Sueda onayladı ("gayet iyi devam edebilirsin") · Boyut: küçük değişiklik (tek yeni mekanik).

## Neden
Katalogdaki sıradaki eşya (Sueda kartta seçti). Taş yuvası mekaniği sonra değnek, muska, bilezik ve ruh bağı yüzüğünde de kullanılacak; şimdi tek taşlı en sade hâli öğrenilir.

## Yaklaşımlar (Sueda kartta seçti: 1)
1. **Tırnakları çapraz sırayla kapat** ✅: taşı yuvaya oturt, 4 tırnağı karşılıklı sırayla kapat; yan yana kapatırsan taş eğri kalır. Tek kural, gerçek kuyumculuktan; bilezikte aynen işler.
2. Taşı çevirerek oturt + basılı tutarak bük (fazlası çizer): iki yeni kural birden, daha ağır.
3. Doğru taşı seç + kapat: beceri değil gözlem; İncele'ye benziyor.

## Oynanış
- **Müşteri:** Büyülü yüzük, rün köşesi. Söz: "Taş yerinden çıktı." Akış: Gelen › Taş yuvası › Hazır.
- **Ekran (Taş yuvası):** ortada büyük piksel yüzük, yuvası yukarıda, 4 tırnak açık (sol üst, sağ üst, sağ alt, sol alt). Masada müşterinin taşı (mor, oval).
- **1. Taşı oturt:** taşa tıkla (eline alırsın, fareyle gelir), yuvaya tıkla (oturur). Keçeye tıklamak taşı oraya bırakır (huni gibi). Hiç tırnak kapanmadıysa taş yuvadan geri alınabilir.
- **2. Tırnakları kapat:** tırnağa tıklayınca kapanır (kısa bükülme). İlk tırnak serbest. **İkincisi ilkinin karşısındaki olmalı.** Son iki tırnak zaten karşılıklıdır.
- **Beceri hatası (kalıcı):** ikinci tırnak ilkine komşuysa taş eğri oturur: kalıcı iz `{ tur: 'egri' }`, ileti "Taş eğri oturdu: tırnaklar karşılıklı kapatılmalıydı". Oyun devam eder, tırnaklar yine kapanır. Teslimde müşteri: "Taş biraz eğri duruyor."
- **Hazırlık eksik (ceza yok):** taş yuvada değilken tırnağa tıklamak hiçbir şeyi kapatmaz, ileti "Önce taşı yuvaya oturt".
- **İpucu:** alttaki yardım satırı "Taşı yuvaya oturt · Tırnakları karşılıklı kapat" der (Claude'un kararı: kural öğrenilebilir olsun, beceri onu uygulamakta).
- **Bitti:** taş yuvada ve 4 tırnak kapalı → İleri "Hazır tepsisine ›". Panelde: Taş (yuvada/değil), Tırnaklar (0/4).

## Tezgâh
- Rün köşesine yeni alet: **kuyumcu pensesi**. Yüzükte Taş yuvası ekranını açar; tılsımda "Koruyucu tılsımda kuyumcu pensesi kullanılmaz" (mevcut kural).
- 4. müşteri olarak sıraya eklenir. Kısayol `?ekran=tas`.

## Builder'a kalanlar (Claude'un kararları)
- Sahne anahtarı `Tas`, kurallar `src/aletler/tas/tasKurallari.js` (saf: `tirnakKapat(durum, i)`, `tasBittiMi`), çizim `tasCiz.js`, sahne `TasSahnesi.js`.
- Durum: `tas: { yuvada: false, kapali: [] }` (kapanma sırası tutulur).
- Her görevde önce kırmızı test (Vitest kural, Playwright ekran), sonra kod, sonra bilerek boz.

## Kapsam dışı
Birden çok taş (bilezik), rün adımı (değnek/muska), taş seçimi.
