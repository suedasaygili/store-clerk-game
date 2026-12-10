# Arşiv 15: Oturum 25 ayrıntıları (2026-12-09)

MEMORY.md'den taşındı (dosya 25 KB'ı geçti).

- Kural 10 eklendi (sormadan plandan devam). Tasarım + plan Claude'un kararlarıyla: Katalog'da "Alet" sekmesi; altın rün kalemi 64 (uç 22→30), büyük sünger 32 (42 px, 100 px ovma), ipek bez 64 (sürtünme 0,0015); `dukkan.yukseltmeler` taşınır.
- 6 görev bitti (önce test): Vitest 813/813; e2e yukseltme 7/7, katalog, run, sil, telefon, parlat, kisayol, sikke, duzenle, yeniRun geçti. Mini oyunlar listesi `docs/mini-oyunlar-listesi.md` (plan, kod yok).
- Yeni alet = hediye paketi (Sueda kartta seçti): 4 görev; Vitest 825/825, e2e paket 6/6 + tezgah/teslim/sikke/katalog/kisayol/yukseltme/tezgahaDon 86/86. Aynı dal/PR 39.
- Mini oyunlar 1. adım (gece modu): ziyaretçi + teklif kartı + Rün 21; Vitest 839/839, e2e ziyaretci 4/4, run21 3/3, ilgili 144 test geçti (2 eski "pencere boş" testi ziyaretçiye göre güncellendi).

## Test dersleri (MEMORY.md'den taşındı)
- Deneme bağlantısı: paketli Phaser'ı yayınlama, /tmp'den yükleme; yalnız patch ile kendi dosyalarını yayınla, önce `list_files` sha'larını dalınla karşılaştır (diğer dallar aynı bağlantıyı kullanır). Ayrıntı arşivde.
- Sahnenin `calismaAlaniniKur`'unda paneli güncelleme: yeniden girişte önceki girişin yok edilmiş yazılarına dokunur (Dikiş'te `drawImage null`); yazı alanlarını önce `null` yap. Testi: ekrandan çık, yeniden gir, konsol temiz.
- Yeni alan türünde alanı okuyan her yeri ara (`ALANLAR.duvar` sabitti); `filter(satilirMi)` 2. argümana sıra geçirir.
- Tezgâh'ta `seridiKur` paneli günceller: sonradan kurulan düğmeyi (`odaDugmesi`) `calismaAlaniniKur` başında `null` yap (Düzenle › Bitti'de drawImage null).


## MEMORY.md günlük girdisi (2026-12-10 arşive taşındı)
### 2026-12-09 — Oturum 25: Alet yükseltmesi (dal `claude/project-thread-puxnal`)
- Kural 10 (sormadan plandan devam); alet yükseltmesi, hediye paketi (PR 39), mini oyunlar 1. adım (ziyaretçi + Rün 21). Ayrıntı `arsiv-15-oturum-25.md`.
- Gece modu: mini oyun 2-12 bitti (Kazı kazan … Takas pazarlığı, Yıldız falı); Vitest 878/878. Kısayol paneli "undefined"/taşma hatası düzeldi. Çatı katı (genişletme 2) yapıldı; Vitest 890/890.
- Sıradaki adım: Sueda `?ekran=cati`, `paket`, `ziyaretci`, `kazi-kazan`, `kristal-hafiza`, `uc-sise`, `buyulu-zar`, `yuksek-alcak`, `iksir-karistir`, `sikke-cevir`, `run-carki`, `kedi-kupasi`, `takas-pazarligi`, `yildiz-fali` dener; plan bitti, sıradaki işi Sueda seçer.

