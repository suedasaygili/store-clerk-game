# Arşiv 7 — Oturum 15-16 ve MEMORY.md'den taşınanlar (2026-12-07)

### 2026-12-07 — Oturum 15: İstasyondan tezgâha direkt dönüş (dal `claude/project-thread-van95e`, PR 11)
- Sueda: istasyondan tezgâha dönmek için tüm adımları geri gitmek saçma → `AletEkrani`'ye sağ üstte "⌂ Tezgâh" (önce kırmızı test). Sueda'nın denemesinde pencereye dönüyordu → işten Tezgâh'a dönen her düğme `bakis: 'tezgah'` yapar. PR 6 sonrası main birleştirildi; yeni istasyonlar da düğmeyi aldı. Vitest 370/370, Playwright 264/264. Deneme bağlantısı (LB2y…) ana dalın tamamıyla yenilendi (56 dosya, özetler aynı).
- Sıradaki adım: Sueda'nın denemesi (düğmenin yeri/adı) ve PR 11 birleştirme.



## MEMORY.md'den taşınan (Oturum 17, dosya 25 KB'ı geçti)

- 🧪 **TEST EDİLMEDİ** (aşağıdaki 3 eşya; Sueda göz attı, sıkıntı görmedi; deneyince ✅ ONAYLANDI):
  - Büyülü yüzük + Taş yuvası: taşı yuvaya oturt, 4 tırnağı karşılıklı kapat; yan yana kapatınca taş eğri (kalıcı). Kısayol `?ekran=tas`; tezgâhta rün köşesinde kuyumcu pensesi.
  - Büyülü pelerin + Dikiş: iğneyi al, makaraya tıkla (iplik), deliklere zikzak (Sol1, Sağ1, Sol2…); delik atlamak gevşek dikiş (kalıcı). Kâğıt ve kumaş köşesi açıldı (iğne yastığı). Kısayol `?ekran=dikis`.
  - Büyülü kalkan + Çekiç: çekici al, göçüğün kenarındaki 6 noktaya basılı tut, güç yeşil bantta (%45-70) bırak; hafif düzeltmez, sert çekiç izi (kalıcı). Metal ve mekanik köşesi açıldı (örs + çekiç). Kısayol `?ekran=cekic`.

## 🌙 Sabah bakılacak (Sueda yokken Claude'un kendi önerisiyle verdiği kararlar)
**Müşteri dalı (Oturum 10)**: Sueda yokken verilen 9 karar (sabır değerleri, Orin, Grimsa/Lirael/Pip, bilinen küçükler) `docs/hafiza/arsiv-5-oturum-13-14.md` içinde.
**Eşya dalı (Oturum 13)**: Sueda 2026-12-07 göz attı, sıkıntı görmedi; 10 kararın tam listesi `docs/hafiza/arsiv-3-oturum-9c-12.md` sonunda. Pelerin yakası balon altında kalıyordu → Oturum 16'da düzeltildi.
- Birleşimden sonra bir dalga = 6 eşya; 12 dalgalık özel müşteri hikâyesi 72 teslim sürer (çok uzun olabilir; dalga başına eşya sayısı sonra ayarlanabilir).



### 2026-12-07 — Oturum 16: Dalga seç + pelerin yakası (dal `claude/project-thread-vnu10q`)
- Deneme kısayollarına ‹ Dalga N › satırı ve `?dalga=N` (önce kırmızı test); Teslim'de pelerin balonun altından başlıyor, yaka görünür (piksel testi). Vitest 377/377, Playwright 268/268.
- Sıradaki adım: Sueda deneme bağlantısında ‹ Dalga › ile Orin/Grimsa/Lirael/Pip'i ve pelerin Teslim'ini dener; PR birleştirilir.



## Müşteri denemeleri (MEMORY.md'den taşındı, Oturum 17)

- 🧪 Müşteriler: pencerede tek müşteri (2× büyük) + "+N" rozeti, Teslim'de müşterinin başı, galeri `?ekran=musteriler` (sayfa, ifade, renk).
- 🧪 Titizlik: fişte titiz/rahat sözü, Teslim'de titiz müşteri 1 izde üzülür, rahat 2 izde hâlâ mutlu.
- 🧪 Grimsa / Lirael / Pip: sırayla 2.-12. dalgalarda gelir; görünüş `kontroller/ozel-musteriler.png`, duvar `kontroller/hatiralar.png`.
- 🧪 Yaşlı Orin: oyun başında pencerede, fiş "Ben Orin…", Teslim'de kehanet, sonraki dalgada o müşteri gelir; 3. ziyarette duvarda harita (`kontroller/orin-hatira.png`).
- 🧪 Sabır: uzun bekleyen pencerede "…" yüzü, Teslim'de "Nihayet…" (görüntü `kontroller/pencere-sabirsiz.png`).
- 🧪 Ton: fişte "Hıh." / "Şey…" gibi başlar, Teslim'de tona göre mutlu/memnun/üzgün cümle.


## Verimlilik önerileri (Sueda için)
- Ekranı denerken baştan oynama: "Deneme kısayolları ▸" ya da `?ekran=…`; belli müşteri/dalga için `?dalga=7` ya da ‹ Dalga N ›.
- Her istekte tek mekanik iste; beğenmediğini nedeniyle söyle (❌ olarak yazılır).
- Görsel işlerde ekran görüntüsü ya da kısa yorum bırak.
- Gece "sormadan ilerle" dersen sabah Claude'un kararlar listesine bak, beğenmediğini numarasıyla söyle.
- Yeni işe yeni konuda başla; konu başında okunan bu dosya kısa olduğu için token az harcanır. Ayrıntı lazımsa "arşivde X'e bak" demen yeterli.



## Eski günlük özetleri (Oturum 17'de taşındı)

- **Oturum 1-8 (2026-12-05/06)**: kurulum, mağaza tasarımı, Phaser altyapısı, cam köşesinin 6 ekranı (İncele, Sabitle, Onar, Parlat, Ayak, Teslim), Tezgâh, rün köşesi + tılsım, raf ve müşteriye teslim, ana ekran iki bakış. Ayrıntı: arşiv.

- **Oturum 13-15 (2026-12-06/07)**: yüzük, pelerin, kalkan (PR 6), main ile birleşim; ⌂ Tezgâh düğmesi (PR 11). Ayrıntı: `docs/hafiza/arsiv-5-oturum-13-14.md`, `arsiv-7-oturum-15-16.md`.

- **Oturum 16 (2026-12-07)**: Dalga seç (‹ Dalga N ›, `?dalga=N`) + Teslim'de pelerin yakası (PR 13). Ayrıntı: `arsiv-7-oturum-15-16.md`.



## Eski denemeler (Oturum 17'de taşındı)

- 🧪 Her alet kendi ekranını açar (sırası gelmemişse "Sırası gelmedi: önce …").
- 🧪 Fareyle etrafa bakma A (kenara yaklaşınca en çok 64 px yana kayma) **yalnız pencere görünümünde** + tekerlekle bakış ✅ (Sueda: "iyi olmuş"). Ayar `BAKMA` (`bakis.js`).
- 🧪 Raf, rün çizgisinin iki ucu, büyük/dağınık aletler, hazır tepsisinden elle teslim.
- 🧪 Dalga seç (Oturum 16): kısayollarda alt satır ‹ Dalga N › (ortası o dalgayı açar) ya da `?dalga=N`; önceki dalgalar iyi geçmiş sayılır (hatıralar duvarda, Orin'in kehaneti). Görüntü `kontroller/dalga-sec.png`.
- 🧪 Teslim'de pelerin balon kuyruğunun altından başlar, yaka ve toka görünür (etek alttan kesilir). Görüntü `kontroller/teslim-pelerin-yaka.png`.
### 2026-12-07 — Oturum 17: Altın sikke (dal `claude/project-thread-wuftog`)
- Sueda: para teslim kalitesine göre, altın sikke; harcama alet + dekorasyon (sonra), pet ileride, ceza yok. Kartta 10/6/3 seçti. Önce kırmızı testler; teslimde sikke eklenir, Teslim panelinde ödeme, Tezgâh'ta sayaç. Vitest 382/382, Playwright 272/272.
- Para 2. adım: Sueda kartta dekorasyonu seçti; Katalog + satın alma + süslerin çizimi (yer tutucu), önce testler. Vitest 389/389, Playwright 277/277. Deneme bağlantısı PR 12/14 dosyalarıyla birleştirilip yerelde denendi.
- Sıradaki adım: Sueda Katalog'u dener; gerçek süsler "dekorasyon" konusundan gelince `SUSLER`/`SUS_YERLERI`'ne birleştirilir.


## Kod haritası: müşteriler (tam satır, MEMORY'den taşındı 2026-12-08)
- `src/veri/musteriTipleri.js` (130 tip, `musteriSec`) · `src/musteri/` → `parcalar.js` (tür başı, meslek başlıkları, ifadeler), `musteriCiz.js` (saf; `musteriPikselleri`, `musteriyiBoya`), `GaleriSahnesi.js`. Eşyanın müşterisi `dukkan.musteriler`, okuma `musteriOf`. Titizlik `titizlik(tipId)` + `titizlikSozu`; fiş metni `fisSozu(durum)` (dukkan.js); eşikler `teslimKurallari.ESIKLER`. Ton `ton(tipId)` + `tonSozleri(ton)`; `musteriTepkisi(hasarlar, esya, titizlik, ton, sabirsiz)`. Sabır `sabir(tipId)`, `SABIR_SURESI`; `dukkan.gelis[esyaId]` + `sabirsizMi(durum, esyaId, simdi)`; pencere yüzü `musteriDokusu` (tezgahCiz), Tezgâh saniyede bir bakar.


## MEMORY'den taşınan ayrıntılar (2026-12-08, Oturum 18)
- **Müşteri tipleri** (w2teby dalı, PR 8): parçalardan kodla çizim (tür × meslek × aksesuar, 40×46 büst) ✅; her tipe özellik seti (bekleme, sabır, titizlik, eşya ailesi, konuşma tonu, nadirlik) + 10 hikâyeli özel müşteri ✅. Bırakan müşteri 2-3 müşteri sonra döner; pencerede tek müşteri, sıra varsa "+3". Tasarım `docs/superpowers/specs/2026-12-06-musteri-tipleri-design.md`.
- 🧪 Katalog (para 2. adım, Sueda kartta dekorasyonu seçti): alt şeritte Katalog, 3 süs (saksı 20, şamdan 40, yıldız bayrakları 60), yetmezse "N sikke daha lazım"; süs pencere görünümünde. Çizimler **yer tutucu**: gerçek süsleri Sueda ayrı konuda tasarlatıyor (`decoration_design` klasörü), sonra `SUSLER` + `SUS_YERLERI`'ne birleştirilecek. Görüntü `kontroller/katalog.png`, `susler-dukkanda.png`.
- **Dekorasyon yapısı (2026-12-07 gece, Claude'un kararları):** (1) Katalog sayfada 3 süs, ‹ 1/2 › okları; tek sayfada gizli. (2) `yer` dizi, 4 alan (`duvar/tavan/yuzey/zemin`, ortak-kurallar.md). (3) Çizimi olmayan süs Katalog'da "?" ile görünür, alınabilir. (4) Dosya sahipliği: dekorasyon konusu yerleştirme + çizim (`susCiz.js`, `src/dekor/`, `dukkan.yerlesim`); ekonomi konusu `susler.js`, `satinAl`, Katalog. (5) Fiyat önerisi küçük 15-30, orta 40-60, büyük 80-120, mobilya 150+ (`docs/rehber-yeni-sus.md`). Denemek için: `kontroller/katalog-sayfa.png`.
- `src/veri/ozelMusteriler.js` (OZEL_MUSTERILER: dalgalar, esya, fisSozleri, teslimSozleri, hatira) · hikâye `dukkan.hikaye {dalga, kehanet, hatiralar}`, `yeniHikaye()`, `yeniDukkan(r, simdi, hikaye)`, `teslimEt` hatıra ekler, `ozelSoz(durum)` Teslim'e; aksesuar `musteriCiz.OZEL_PARCA`; hatıra çizimi `tezgahCiz.HATIRALAR` → `hatiraKutulari`.

## Oturum 17 günlüğü (MEMORY'den taşındı, 2026-12-08)
### 2026-12-07/08 — Oturum 17: Özel müşterilerin kendi eşyaları (aynı dal, PR 12)
- Miğfer (Çekiç), kolye (yeni Sil + Wunjo), süpürge (Dikiş), fener (yeni Işık), telefon (Sil) eklendi, her biri önce kırmızı test; main (Dalga seç, sikke, katalog) birleştirildi. Ayrıntı arşivde.
- Sıradaki adım: Sueda süpürge, fener, telefonu dener; sonra fenerde camı onarma ya da PR 12 birleştirme.

- **Oturum 17 sikke (wuftog)**: altın sikke 10/6/3, Katalog + sayfalar + `yer` alanı + süs rehberi (PR 15, 23). Sıradaki: gerçek süsler dekorasyon konusundan gelince `SUSLER`'e. Ayrıntı arşiv 6 sonu.


## MEMORY'den taşınan tam satırlar (2026-12-08)
- **Dekorasyon** (Oturum 19): ortak kurallar ✅ (proje klasörü `dekorasyon/ortak-kurallar.md`: 3 ton + koyu çizgi, boy küçük 12×12 / orta 16×24 / büyük 24×32 / mobilya 40×48, alan duvar/tavan/yüzey/zemin, yan raflar süse kapalı); 7 kategori ayrı konularda; süs = `SUSLER {id, ad, fiyat, yer: [...]}` + `SUS_YERLERI` çizimi; oyuncu kendisi dizer → `dukkan.yerlesim`.
- Deneme bağlantısı: paketlenmiş Phaser'ı yayınlama; kendi dosyalarını `mode: replace` ile yayınla, yeni dosyaları unutma, sha256 özetlerini karşılaştır. Artifact yüklemesi /tmp'den kabul edilmez. Aynı anda çalışan iki dal ortak bağlantıyı ezer: yayınlamadan önce `list_files` sha'larını kendi dalınla karşılaştır, çakışırsa dala ayrı bağlantı aç.
