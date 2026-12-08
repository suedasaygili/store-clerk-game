# Büyülü pusula + Halka hizala — uygulama planı

> Claude kendisi yürütür (KURAL 8), her görevde önce test.

**Amaç:** Metal ve mekanik köşesine Büyülü pusulayı (Gelen › Halka › Hazır) ve yeni Halka hizala mekaniğini eklemek.
**Mimari:** Diğer aletlerle aynı üçlü: `halkaKurallari.js` (saf, Vitest) + `halkaCiz.js` (piksel, ImageData) + `HalkaSahnesi.js` (`AletEkrani`).
**Tasarım:** `docs/superpowers/specs/2026-12-07-buyulu-pusula-design.md`

## Sabitler (tasarımdan)
- Tolerans ±6°, hız sınırı 540°/s, iki halka (0 = dış, 1 = iç), başlangıç açıları [130, -100], işaretin hedefi 0° (kuzey).
- Hasar `{ tur: 'kasa-cizik', halka: i }`, halka başına en çok bir; Teslim gözlemi "Pusulanın kasası çizilmiş."
- İletiler: "Önce dış halkayı hizala", "Biraz daha: işaret çentiğe gelmeli", "Çok hızlı çevirdin: halka kasayı çizdi", "Bu halka yerine oturdu".

## Görevler
1. **Kurallar** `src/aletler/halka/halkaKurallari.js`: `HALKA`, `farkAci(a,b)`, `hizaliMi(aci)`, `dondur(halka,i,aci,hiz,hasarlar)→{halka,hasar,ileti}`, `birak(halka,i)→{halka,ileti}`, `halkaBittiMi`. Test `testler/halkaKurallari.test.js` (sınırlar: 6° içeri, 6,1° dışarı; 359° ↔ -1°; ikinci çizik yok; kilitli halka dönmez).
2. **Veri + durum + kısayol**: `BUYULU_PUSULA` (esyalar.js, MUSTERILER sonuna), `durum.halka`, `halkaGuncelle`, `EKRANLAR.halka`, `BITMIS.Halka`, `ALET_ADI.Halka`, kısayol adı. Test `testler/buyuluPusula.test.js`; MUSTERILER'i sabit yazan testler güncellenir.
3. **Ekran** `HalkaSahnesi` + `halkaCiz`: sürükleyerek döndür (merkez çevresinde açı farkı), bırakınca kilit; panel. e2e `testler/e2e/halka.spec.js` (kısayol, sıra iletisi, yavaş çevir + kilit, hızlı çevir = çizik, bitince İleri, yeniden giriş konsol temiz).
4. **Tezgâh + Teslim**: tezgâhta halka anahtarı (alet kutusu) ve küçük pusula; Teslim'de hizalı pusula + çizik. e2e Teslim testi.
5. **Doğrulama**: tüm Vitest + Playwright, ekran görüntüsü `kontroller/pusula-*.png`, MEMORY.md, PR, deneme bağlantısı (patch).

## Dikkat
- Fare merkeze çok yakınken açı sıçrar: göbekte (r < 8 sanat pikseli) basış halka tutmaz.
- Fare alandan çıkınca bırakma = normal bırak (kilit denemesi) değil, iptal: halka olduğu yerde kalır.
- PR 12 ile aynı satırlar (MUSTERILER, tezgâh çizim zinciri, main.js) çakışabilir; birleşimde ikisi de tutulur.
