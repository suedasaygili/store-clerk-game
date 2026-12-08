# Arşiv 5 — Sabah bakılacak kararlar (Oturum 10, müşteri dalı)

MEMORY.md'den 2026-12-07 (Oturum 16) taşındı; dosya 25 KB'ı geçmişti.

**Müşteri dalı (Oturum 10)**
- Sabır (6. adım) bırakıp dönmeden (5.) önce yapıldı: 5. adım sürekli müşteri akışı + aynı eşyadan iki tane ister, eşya tasarımı dalı bitince.
- Sabır değerleri: kısa postacı/simyacı/soylu/tüccar, uzun bahçıvan/gezgin/büyücü/okçu; elf/iskelet/hayalet +1, goblin/ork −1; süreler 2/4/6 dk.
- Sabırsız müşteri: pencerede "…" yüz, Teslim'de "Nihayet… " + cümle; ruh/ceza değişmez, sayaç gösterilmez.
- Yaşlı Orin: oyunun 1., 3., 5. dalgasında kürenin müşterisi (3 ziyaret), asasında mavi küre; fiş sözleri, kehanet (sonraki dalganın kürecisi), son ziyarette duvarda yıldız haritası. Sayfa yenilenince hikâye baştan.
- Özel müşteriler genelleşti: Grimsa (cüce demirci, tılsım, dalga 2-4-6, nal), Lirael (elf okçu, küre, 7-9-11, gümüş tüy), Pip (goblin tüccar, tılsım, 8-10-12, bakır para); sözler `docs/superpowers/specs/2026-12-06-ozel-musteri-orin-design.md`.

## Yüzük / pelerin / kalkan (MEMORY 🧪 satırlarının tam hâli)
- 🧪 **TEST EDİLMEDİ** (Sueda göz attı, sıkıntı görmedi; deneyince ✅ ONAYLANDI) · Büyülü yüzük + Taş yuvası: taşı yuvaya oturt, 4 tırnağı karşılıklı kapat; yan yana kapatınca taş eğri (kalıcı). Kısayol `?ekran=tas`; tezgâhta rün köşesinde kuyumcu pensesi.
- 🧪 **TEST EDİLMEDİ** (Sueda göz attı, sıkıntı görmedi; deneyince ✅ ONAYLANDI) · Büyülü pelerin + Dikiş: iğneyi al, makaraya tıkla (iplik), deliklere zikzak (Sol1, Sağ1, Sol2…); delik atlamak gevşek dikiş (kalıcı). Kâğıt ve kumaş köşesi açıldı (iğne yastığı). Kısayol `?ekran=dikis`.
- 🧪 **TEST EDİLMEDİ** (Sueda göz attı, sıkıntı görmedi; deneyince ✅ ONAYLANDI) · Büyülü kalkan + Çekiç: çekici al, göçüğün kenarındaki 6 noktaya basılı tut, güç yeşil bantta (%45-70) bırak; hafif düzeltmez, sert çekiç izi (kalıcı). Metal ve mekanik köşesi açıldı (örs + çekiç). Kısayol `?ekran=cekic`.

## Test dersleri: piksel çizim
- İnce renkli işaretleri (ok, çizgi) piksellemeden **sonra** doğrudan pikselle çiz; yarı saydam gradyan kullanma.
- Bayer titremede iki rengi (x+y)%2 ile sıralamak dama tahtası yapar. Sayı içeren panel satırını yazı / sayı / yazı diye böl.
- Küre üstündeki şekli düz çizme, uçlarını da küre üzerinde yansıt. "Görünmüyor" bildirimi çizim hatası olmayabilir: kare kare görüntü al, kontrasta bak.
- Çok sayıda küçük çizimi tek katalog görüntüsünde karşılaştır. 40 px büstte tür farkını kulak, ten rengi ve başlıkla ver.
- Bir eşyanın "aleti yeniden kullanır" demeden önce aletin koduna bak: şekle (küre) bağlı mı?

## Oturum 15 günlüğü
### 2026-12-07 — Oturum 15: İstasyondan tezgâha direkt dönüş (dal `claude/project-thread-van95e`, PR 11)
- Sueda: istasyondan tezgâha dönmek için tüm adımları geri gitmek saçma → `AletEkrani`'ye sağ üstte "⌂ Tezgâh" (önce kırmızı test). Sueda'nın denemesinde pencereye dönüyordu → işten Tezgâh'a dönen her düğme `bakis: 'tezgah'` yapar. PR 6 sonrası main birleştirildi; yeni istasyonlar da düğmeyi aldı. Vitest 370/370, Playwright 264/264. Deneme bağlantısı (LB2y…) ana dalın tamamıyla yenilendi (56 dosya, özetler aynı).
- Sıradaki adım: Sueda'nın denemesi (düğmenin yeri/adı) ve PR 11 birleştirme.


## Oturum günlüğünden taşındı

### 2026-12-07 — Oturum 16: Dalga seç + pelerin yakası (dal `claude/project-thread-vnu10q`)
- Deneme kısayollarına ‹ Dalga N › satırı ve `?dalga=N` (önce kırmızı test); Teslim'de pelerin balonun altından başlıyor, yaka görünür (piksel testi). Vitest 377/377, Playwright 268/268.
- Sıradaki adım: Sueda deneme bağlantısında ‹ Dalga › ile Orin/Grimsa/Lirael/Pip'i ve pelerin Teslim'ini dener; PR birleştirilir.

## Sabah bakılacak bölümünden taşındı (Oturum 17)

**Eşya dalı (Oturum 13)**: 10 kararın listesi `docs/hafiza/arsiv-3-oturum-9c-12.md` sonunda; Sueda onayladı.
- Birleşimden sonra bir dalga = 6 eşya; 12 dalgalık özel müşteri hikâyesi 72 teslim sürer (çok uzun olabilir; dalga başına eşya sayısı sonra ayarlanabilir).

### 2026-12-07 — Oturum 16: Kalan 6 özel müşteri (dal `claude/project-thread-vjfty8`)
- PR 6, 8, 11 main'de. 6 müşteri var olan eşyalarla eklendi (önce kırmızı test): veri, Bay Tak sonsuz sabır, 6 aksesuar, 6 duvar hatırası. Vitest 371/371, Playwright 264/264. Deneme bağlantısı yenilendi.
- Sıradaki adım: Sueda'nın denemesi (aksesuarlar, duvar, sözler) ve PR birleştirme; sonra eşya seçimi (yeni eşya mı, müşteri 5. adım mı).

## Kod haritasından taşındı (Oturum 17)

- `src/veri/musteriTipleri.js` (130 tip, `musteriSec`) · `src/musteri/` → `parcalar.js` (tür başı, meslek başlıkları, ifadeler), `musteriCiz.js` (saf; `musteriPikselleri`, `musteriyiBoya`), `GaleriSahnesi.js`. Eşyanın müşterisi `dukkan.musteriler`, okuma `musteriOf`. Titizlik `titizlik(tipId)` + `titizlikSozu`; fiş metni `fisSozu(durum)` (dukkan.js); eşikler `teslimKurallari.ESIKLER`. Ton `ton(tipId)` + `tonSozleri(ton)`; `musteriTepkisi(hasarlar, esya, titizlik, ton, sabirsiz)`. Sabır `sabir(tipId)`, `SABIR_SURESI`; `dukkan.gelis[esyaId]` + `sabirsizMi(durum, esyaId, simdi)`; pencere yüzü `musteriDokusu` (tezgahCiz), Tezgâh saniyede bir bakar.

## Test dersleri: Phaser / tarayıcı ve ortam (Oturum 17'de taşındı)

**Phaser / tarayıcı**
- Phaser 4'te maske WebGL'de filtre: `katman.enableFilters(); katman.filters.external.addMask(daire)`. Phaser belgeleri `node_modules/phaser/skills/`.
- `scene.start(key)` veri vermeden çağrılınca eski `restart({…})` verisi kalır: tek seferlik veriyi okuyunca sıfırla.
- Sınıfta aynı adlı iki yöntem: sonraki öncekini sessizce ezer; yenisini eklerken eskisini sil.
- Bir aleti "fareyle hep elde" yapma; basılı tutma = kullan, bırakma = el boş.
- Tekerlek: `input.on('wheel', (p, nesneler, dx, dy) => …)`, dy > 0 aşağı.
- Görsel hatalar için `renderer.snapshotPixel(x,y)` ile renk testi; işaretlerin test pikselini kod dışarı versin. Piksel sanatında renk testleri sınıra duyarlı, ortak noktaları (ipucu altı) seçme.
- Fareye bağlı kamera tüm testleri bozar: `testler/e2e/temel.js` bakmayı kapatır, yalnız bakma testlerinde `bakmayiAc`. Yeni spec `test`'i `./temel.js`'den alır.
- Vitest'te test edilecek yardımcıyı Phaser içe aktaran dosyaya koyma ("window is not defined").
- Boş favicon koy (`<link rel="icon" href="data:,">`), yoksa "konsol temiz" testi kırılır. Yazı tipi yüklü mü: `[...document.fonts].some(f => f.family===… && f.status==='loaded')`.
- Ortak ekranlar sabit adım yerine eşyanın `akis` listesinden okur; yeni eşya = veri + kendi ekranları.
- Eşya verisindeki bir alan yeni bir hasar türüyle karşılaşınca çizen her yeri ara (Teslim, taşma `{tur:'tasma'}`'yı küre izi sanıp çöktü).
- Superdesign CLI bulutta çalışmaz (403); web arayüzü Sueda'nın tarayıcısında çalışır, her üretim kredi harcar → önce sor.
- Yeni depoda Claude GitHub App erişimi verilmeli. SVG → PNG için `pip install cairosvg`.

- **Oturum 13-15 (2026-12-06/07)**: yüzük, pelerin, kalkan (PR 6), main ile birleşim; ⌂ Tezgâh düğmesi (PR 11). Ayrıntı: `docs/hafiza/arsiv-5-oturum-13-14.md`, `arsiv-7-oturum-15-16.md`.
- **Oturum 16 (2026-12-07)**: Dalga seç (‹ Dalga N ›, `?dalga=N`) + Teslim'de pelerin yakası (PR 13). Ayrıntı: `arsiv-7-oturum-15-16.md`.
- Soluk Hanım bir kez gelir (dalga 6); Bay Tak sonsuz sabırlı (`sonsuzSabir`); Morla'nın kedisi sol omuzda (sağda "…" balonu örtüyordu).

## Oturum 17 günlüğünün uzun hâli

### 2026-12-07 — Oturum 17: Özel müşterilerin kendi eşyaları (aynı dal, PR 12)
- Sueda: "önce eşyaları ekleyelim"; kartlarda "yalnız sahibiyle gelsin" ve kolye için "Sil, sonra çiz". **Büyülü miğfer** (Bay Tak, Çekiç) ve **lanetli kolye** (Soluk Hanım, yeni Sil + Huzur rünü) eklendi, önce kırmızı test. PR 13 (Dalga seç) main'den birleştirildi. Sueda dünden beri eklenen her şeyi denedi ve onayladı.
- **Uçan süpürge** (Morla, Dikiş ekranı `sekil:'supurge'`, sap + çalı demeti; Teslim'de de süpürge) eklendi, önce kırmızı test.
- **Büyülü fener** (Mırnav, yeni Işık ekranı, ateşböceği yakala; Sueda kartta seçti). Gece modu: main (sikke + katalog) birleştirildi.
- **Tuhaf telefon** (Yabancı, Sil ekranı `cizim:'telefon'`, `lekeRenk`, `silBaslik`). 5 özel eşya tamam.
- Sıradaki adım: Sueda süpürge, fener, telefonu dener; sonra fenerde camı onarma ya da PR 12 birleştirme.

- ✅ **Sueda denedi, onaylandı (2026-12-07, "hepsini denedim gayet iyi olmuş")**: iksir/Doldur, yüzük/Taş yuvası, pelerin/Dikiş, kalkan/Çekiç, miğfer, 130 müşteri + galeri, titizlik, ton, sabır, Orin ve özel müşteriler + hatıralar, fareyle/tekerlekle bakış, ⌂ Tezgâh, her aletin kendi ekranı, raf, Dalga seç, pelerin yakası.
- Kendi eşyaları yokken her biri en yakın var olan eşyayı getirdi; şimdi sırayla gerçek eşyalarına geçiyor (miğfer ✓, kolye ✓, süpürge ✓, fener ✓, telefon ✓). Tablo: özel müşteri tasarımı "Ek 2".

### 2026-12-07 — Oturum 17: Altın sikke (dal `claude/project-thread-wuftog`)
- Sueda: para teslim kalitesine göre, altın sikke; harcama alet + dekorasyon (sonra), pet ileride, ceza yok. Kartta 10/6/3 seçti. Önce kırmızı testler; teslimde sikke eklenir, Teslim panelinde ödeme, Tezgâh'ta sayaç. Vitest 382/382, Playwright 272/272.
- Para 2. adım: Sueda kartta dekorasyonu seçti; Katalog + satın alma + süslerin çizimi (yer tutucu), önce testler. Vitest 389/389, Playwright 277/277. Deneme bağlantısı PR 12/14 dosyalarıyla birleştirilip yerelde denendi.
- Gece: PR 15 birleşti; Katalog sayfaları + `yer` alanı + rehber (yeni PR). Dekorasyon konusuyla sözleşme yapıldı.
- Sıradaki adım: Sueda Katalog'u dener; gerçek süsler "dekorasyon" konusundan gelince `SUSLER`/`SUS_YERLERI`'ne birleştirilir.

## Test dersleri: yöntem (taşındı)
- Konumları testte elle yazma; oyunun kendi fonksiyonundan hesapla (`kusurKonumu`, sahnedeki gerçek açı). Bulunanları sıra değil küme olarak karşılaştır (fare yolu sırayı değiştirir).
- Zamana bağlı mekanikte gerçek süre (`game.loop.rawDelta`, en çok 100 ms); testte "şu kadar bekle" değil `expect.poll`. Birikimi (ısı, sürtünme) tarayıcı testinde dondur, hızı birim testte sına.
- Kilit testinde kilidi gerçekten tetikleyen durumu kur. Bir cezanın/sonucun gerçekten oluşabildiğini sayıyla kontrol et. Planlarken sayıları elle hesaplama, testin söylediğine bak.
- Sahne değiştiren düğmenin testinde varılan sahneyle yetinme; **görünümü** de (ör. `bakis`, `scrollY`) sına: ⌂ Tezgâh ilk sürümde pencerede açılıyordu.
- Görünen her şeye etkileşim de çalışmalı: kuralı "bölge merkezi"ne değil oyuncunun gördüğü noktaya bağla. Çizgiler değiyorsa "yoldan geçti" ile "oradan başladı"yı ayır.
