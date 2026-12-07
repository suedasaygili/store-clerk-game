# Arşiv 3 — Oturum 9c, 10, 11, 12 günlükleri

MEMORY.md'den taşındı (2026-12-07). Yalnız ayrıntı gerektiğinde `grep` ile ara.

### 2026-12-06 — Oturum 9c: Tezgâhta yana kayma kaldırıldı
- Sueda: tezgâhta fare sola gidince aletler kayıyor, hoş değil → tezgâh görünümünde yana kayma yok, pencerede kalır (önce kırmızı Playwright testi). Bakma + tezgah 32/32, Vitest 251/251. Deneme bağlantısında **müşteri dalının** TezgahSahnesi.js'i vardı; ana daldaki dosyayı yüklemek onu silerdi, bu yüzden yalnız o satır yerinde düzeltildi (edit_version). Ders: yayından önce yayındaki dosyanın özetini ana dalla karşılaştır.
- Sıradaki adım: Sueda'nın denemesi.


### 2026-12-06 — Oturum 10: Müşteri tipleri (dal `claude/project-thread-w2teby`, PR 8)
- Taslak (20 örnek) ve tam örnek (İnsan × Cadı) çizildi; tasarım onaylandı.
- Sueda tam örneğe "bayıldım"; kararlar: 2-3 müşteri sonra dönme, pencerede tek müşteri + "+N", 10 özel müşteri. Plan `docs/superpowers/plans/2026-12-06-musteri-gorunus.md` (7 görev). Sıradaki adım: Sueda'nın uygulama yolu seçimi → Görev 1.
- 1. adım (görünüş) yapıldı, önce test: 130 tip veri + parçalardan çizim, pencerede tek müşteri + "+N", Teslim'de müşterinin başı/ifadesi, deneme galerisi `?ekran=musteriler`. Son inceleme: kedi kulakları başlık altında kayboluyordu → düzeltildi. Deneme bağlantısı güncellendi.
- 2. adım (titizlik) yapıldı, önce test: tip→rahat/normal/titiz, fişte söz, Teslim eşikleri. main birleştirildi (PR 10), deneme bağlantısı güncellendi. 
- 3. adım (konuşma tonu) yapıldı, önce test; deneme bağlantısı güncellendi. Sueda gece için yönetimi Claude'a bıraktı (kararlar "Sabah bakılacak"ta, PR'ları sabah kendisi birleştirir). - 6. adım (sabır) yapıldı (önce test), deneme bağlantısı güncellendi. - 7. adımın ilki (Yaşlı Orin) yapıldı (önce test), deneme bağlantısı güncellendi. Ardından özel müşteri sistemi genelleşti, Grimsa / Lirael / Pip eklendi (önce test). Sıradaki adım: Sueda'nın sabah denemesi; sonra 4-5 ve kalan 6 özel müşteri (eşya dalı birleşince).

### 2026-12-06 — Oturum 11: MEMORY.md kısaltma
- Sueda: dosya çok uzadı, her konu başında token harcıyor. 109 KB'lık dosya `docs/hafiza/arsiv-1-oturum-1-9.md`'ye değiştirilmeden taşındı; burası tek satırlık özet oldu. KURAL 9 (dosya kısa kalır) eklendi; CLAUDE.md güncellendi.
- Sıradaki adım: açık dallar (970woh, w2teby) birleşirken MEMORY.md çakışmasında **bu kısa sürümü** tut, o dalın yeni satırlarını tek satır olarak ekle.

### 2026-12-06 — Oturum 12: İksir şişesi + Doldur (dal `claude/project-thread-970woh`, PR 6)
- Tasarım `docs/superpowers/specs/2026-12-06-iksir-sisesi-design.md` (Sueda onayladı), plan `docs/superpowers/plans/2026-12-06-iksir-sisesi.md`. 5 görev, her birinde önce test + bilerek boz.
- Deneme bağlantısı ayrı açıldı (ana bağlantı müşteri dalının sürümünü gösteriyordu, üstüne yazılmadı): https://claude.ai/artifact/Qw4jpxjQpPkVXp3DVC5U4T · yerelde konsol hatasız, 42 dosyanın özeti aynı.
- Sueda denedi: %91'de takıldı (ölü bölge) → `birakinca` kuralı; huni ağza girmiş görünsün → koni kırpılır (`setCrop`), boru boyunda yarı saydam. Her ikisinde önce kırmızı test.
- Sueda iki düzeltmeyi beğendi ("devam edebilirsin") → iksir ✅.
- Sıradaki adım: katalogdaki sıradaki eşya (Sueda karttan seçer) → Oturum 13.

## Sabah bakılacak — Eşya dalı kararları (Oturum 13; Sueda 2026-12-07 göz attı)
- Yüzük: alttaki yardım satırı "Tırnakları karşılıklı kapat" diye ipucu veriyor (kural bilinsin, beceri uygulamakta).
- Yüzük: ilk tırnak kapanınca taş yuvadan geri alınamaz (kilitli); hiç kapanmadıysa alınır.
- Yüzük: müşteri sözleri "Taş yerinden çıktı." / "Taş yerinde, ışıl ışıl! Tam parmağıma göre."; eğri gözlemi "Taş biraz eğri duruyor."
- Yüzük 4. müşteri (küre, tılsım, şişe, yüzük sırası).
- Yüzükten sonra **Büyülü pelerin + Dikiş** seçildi (katalog önerisi 3: kâğıt ve kumaş köşesini açar, 8 eşyaya yol). Pelerin 5. müşteri.
- Dikiş: yalnız ilk delik parlar; aynı tarafa/yukarı tık ceza değil yönlendirme; delik atlamak kalıcı "gevşek" iz.
- Dikiş: iğne elde değilken deliğe tık → "Önce iğneyi al"; iplik makaraya tıklayınca geçer, iğne elde kalır.
- Pelerinden sonra **Büyülü kalkan + Çekiç** (katalog önerisi 4); kalkan 6. müşteri. Köşe adı "Mekanik" → "Metal ve mekanik" (katalogdaki Claude önerisi). Artık dört köşe de açık.
- Çekiç: güç 1 saniyede dolar; noktalar herhangi sırayla; vururken kalkan hafifçe sarsılır (kamera titremesi).
- Teslim'de pelerinin üst yakası müşteri balonunun altında kalıyor (küçük görsel kusur, sonra bakılabilir).

