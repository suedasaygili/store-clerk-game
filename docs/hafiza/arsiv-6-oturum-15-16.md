# Arşiv 6 — Oturum 15-16 (MEMORY.md'den taşındı, 2026-12-07)

### 2026-12-07 — Oturum 15: İstasyondan tezgâha direkt dönüş (dal `claude/project-thread-van95e`, PR 11)
- Sueda: istasyondan tezgâha dönmek için tüm adımları geri gitmek saçma → `AletEkrani`'ye sağ üstte "⌂ Tezgâh" (önce kırmızı test). Sueda'nın denemesinde pencereye dönüyordu → işten Tezgâh'a dönen her düğme `bakis: 'tezgah'` yapar. PR 6 sonrası main birleştirildi; yeni istasyonlar da düğmeyi aldı. Vitest 370/370, Playwright 264/264. Deneme bağlantısı (LB2y…) ana dalın tamamıyla yenilendi (56 dosya, özetler aynı).
- Sıradaki adım: Sueda'nın denemesi (düğmenin yeri/adı) ve PR 11 birleştirme.


### 2026-12-07 — Oturum 16: Dalga seç + pelerin yakası (dal `claude/project-thread-vnu10q`)
- Deneme kısayollarına ‹ Dalga N › satırı ve `?dalga=N` (önce kırmızı test); Teslim'de pelerin balonun altından başlıyor, yaka görünür (piksel testi). Vitest 377/377, Playwright 268/268.
- Sıradaki adım: Sueda deneme bağlantısında ‹ Dalga › ile Orin/Grimsa/Lirael/Pip'i ve pelerin Teslim'ini dener; PR birleştirilir.


## Yüzük / pelerin / kalkan denemesi (MEMORY 🧪'den taşındı)
- 🧪 **TEST EDİLMEDİ** (aşağıdaki 3 eşya; Sueda göz attı, sıkıntı görmedi; deneyince ✅ ONAYLANDI):
  - Büyülü yüzük + Taş yuvası: taşı yuvaya oturt, 4 tırnağı karşılıklı kapat; yan yana kapatınca taş eğri (kalıcı). Kısayol `?ekran=tas`; tezgâhta rün köşesinde kuyumcu pensesi.
  - Büyülü pelerin + Dikiş: iğneyi al, makaraya tıkla (iplik), deliklere zikzak (Sol1, Sağ1, Sol2…); delik atlamak gevşek dikiş (kalıcı). Kâğıt ve kumaş köşesi açıldı (iğne yastığı). Kısayol `?ekran=dikis`.
  - Büyülü kalkan + Çekiç: çekici al, göçüğün kenarındaki 6 noktaya basılı tut, güç yeşil bantta (%45-70) bırak; hafif düzeltmez, sert çekiç izi (kalıcı). Metal ve mekanik köşesi açıldı (örs + çekiç). Kısayol `?ekran=cekic`.

## Sabah bakılacak (eski hâli)
## 🌙 Sabah bakılacak (Sueda yokken Claude'un kendi önerisiyle verdiği kararlar)
**Müşteri dalı (Oturum 10)**: Sueda yokken verilen 9 karar (sabır değerleri, Orin, Grimsa/Lirael/Pip, bilinen küçükler) `docs/hafiza/arsiv-5-oturum-13-14.md` içinde.
**Eşya dalı (Oturum 13)**: Sueda 2026-12-07 göz attı, sıkıntı görmedi; 10 kararın tam listesi `docs/hafiza/arsiv-3-oturum-9c-12.md` sonunda. Pelerin yakası balon altında kalıyordu → Oturum 16'da düzeltildi.
- Pusulayla bir dalga = 7 eşya (özel hikâye 84 teslim; kısaltma işi bunu hesaba katsın). Önce: bir dalga = 6 eşya; 12 dalgalık özel müşteri hikâyesi 72 teslim sürer (çok uzun olabilir; dalga başına eşya sayısı sonra ayarlanabilir).

