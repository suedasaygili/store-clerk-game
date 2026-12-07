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

## Test dersleri (aynı hatayı tekrarlama)
**Yöntem**
- Önce test, kırmızısını gör, sonra kod. Hata bildirimini önce **kırmızı yanan** testle yeniden üret; yeşil başlayan test hatayı kanıtlamaz.
- Sürekli bir değerde "bitti" bandı varsa bandın iki yanındaki her aralığın bir çıkışı olmalı; sınır değerlerini (ör. %91) tek tek test et.
- Her yeni kuralda "bilerek boz" denemesi yap; bozmadan sonra kodu geri al ve **tüm testleri yeniden çalıştır** (eski ekran görüntüsüyle yanlış alarm yaşandı). Kırılmayan bozma her zaman eksik test demek değil: davranış gerçekten değişti mi bak.
- Konumları testte elle yazma; oyunun kendi fonksiyonundan hesapla (`kusurKonumu`, sahnedeki gerçek açı). Bulunanları sıra değil küme olarak karşılaştır (fare yolu sırayı değiştirir).
- Zamana bağlı mekanikte gerçek süre (`game.loop.rawDelta`, en çok 100 ms); testte "şu kadar bekle" değil `expect.poll`. Birikimi (ısı, sürtünme) tarayıcı testinde dondur, hızı birim testte sına.
- Kısa görsel olayı tek tetikleyici hareketle test et. Hareketli kamerada "tıklama boşa gitmeli"yi aynı karede tetikle.
- Sürükleme mekaniğinde baştan sor: "fare alandan çıkınca ne olur?", "iki hücre arasındaki boşluğa denk gelirse?", "yol başlangıca değerse?".
- Kilit testinde kilidi gerçekten tetikleyen durumu kur. Bir cezanın/sonucun gerçekten oluşabildiğini sayıyla kontrol et. Planlarken sayıları elle hesaplama, testin söylediğine bak.
- Başlangıç durumu değişince testleri hazır durumla aç (`oyunuAc(page, '/?ekran=…')`); ekrana kilit eklerken ondan geçen tüm test kurulumlarını ara.
- Sahne değiştiren düğmenin testinde varılan sahneyle yetinme; **görünümü** de (ör. `bakis`, `scrollY`) sına: ⌂ Tezgâh ilk sürümde pencerede açılıyordu.
- Görünen her şeye etkileşim de çalışmalı: kuralı "bölge merkezi"ne değil oyuncunun gördüğü noktaya bağla. Çizgiler değiyorsa "yoldan geçti" ile "oradan başladı"yı ayır.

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

**Piksel çizim**: dersler `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda (çizim işinde önce oku).

**Ortam**
- Playwright bulutta: `PW_CHROMIUM=/opt/pw-browsers/chromium npm run e2e`; kendi betikte `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Sueda kendi bilgisayarında bir kez `npx playwright install chromium`.
- "Found another Vite dev process" → kendi Vite'ını kapat / `pkill -f vite`. Uzun e2e komutlarını böl ya da `timeout` ver. Arka planda `git stash` ile test çalıştırma.
- Deneme bağlantısı: paketlenmiş Phaser'ı yayınlama; kendi dosyalarını `mode: replace` ile yayınla, yeni dosyaları unutma, sha256 özetlerini karşılaştır. Artifact yüklemesi /tmp'den kabul edilmez. Aynı anda çalışan iki dal ortak bağlantıyı ezer: yayınlamadan önce `list_files` sha'larını kendi dalınla karşılaştır, çakışırsa dala ayrı bağlantı aç.
- Superdesign CLI bulutta çalışmaz (403); web arayüzü Sueda'nın tarayıcısında çalışır, her üretim kredi harcar → önce sor.
- Yeni depoda Claude GitHub App erişimi verilmeli. SVG → PNG için `pip install cairosvg`.
- **MEMORY.md'ye birden çok oturum yazıyor:** yazmadan önce `git pull`/main ile birleştir, yazdıktan sonra `git diff` ile satırların gerçekten eklendiğini kontrol et. Çakışmada iki tarafın girdilerini birlikte tut.
- Sueda'nın kısa geri bildirimini yorumlarken kartta onun cümlesini tekrar et; yanlış soruya verilen cevap yanlış işe götürür.

- Playwright `page.evaluate`'e verilen kod metni tarayıcıda çalışır: testteki sabiti `${JSON.stringify(…)}` ile içine göm (ReferenceError kırmızısı sahte kırmızıdır, gerçek kırmızıyı "bilerek boz" ile gör).
- Sahnenin `calismaAlaniniKur`'unda paneli güncelleme: yeniden girişte önceki girişin yok edilmiş yazılarına dokunur (Dikiş'te `drawImage null`); yazı alanlarını önce `null` yap. Testi: ekrandan çık, yeniden gir, konsol temiz.
- Balonla çakışan çizimin yerini sabit sayıyla değil balonun gerçek kutusundan hesapla (söz uzunluğu değişir); görünürlüğü `snapshotPixel` ile sına.
- Uzun sürükleme e2e testleri 30 sn'yi aşabilir: gereken en az hareketi hesapla, `--repeat-each 3` ile kararlılığı sına.
- Yeni eşya, pencere listesini/sırayı (+N) sabit yazan ~15 testi kırar: listeyi `MUSTERILER`'den kur, `dukkan`'ı `toMatchObject` ile karşılaştır; müşteri tonu yüzünden Teslim/fiş sözünü `toContain` ile sına.

## Kod haritası (mekanikler nerede)
Komutlar `oyun/` içinde: `npm install`, `npm run dev`, `npm test` (Vitest), `npm run e2e` (Playwright). Oyun `window.__oyun` olarak testlere açık. Ekran 1320×640, sanat pikseli 4×.
- `src/ayarlar.js` ölçü/renk/yazı · `src/main.js` sahneler · `src/durum/oyunDurumu.js` durum (her fonksiyon yeni nesne döner) · `src/durum/hazirDurumlar.js` kısayollar.
- `src/kalip/AletEkrani.js`, `adimCubugu.js` (akış), `duzen.js` · `src/veri/esyalar.js` (eşya: `akis`, `kose`, kusurlar `{boylam, enlem}`).
- `src/mekanik/dondurme.js` döndürme (`kusurKonumu`, `ekrandanKureye`, `kureUstundeMi`; 1 px = 0,8°) · `catlakSekli.js` · `pikselSanat.js` + `kureCiz.js` küre boyama.
- `src/aletler/incele|sabitle|onar|parlat|ayak|run|doldur|tas|dikis|cekic|teslim/` → her biri `…Kurallari.js` (saf, Vitest) + `…Ciz.js` + `…Sahnesi.js`. Ortak sıkma `sabitle/sikma.js`. Zorluk sabitleri: `PARLAT`, `AYAK`, `RUN`, Onar ısı eşikleri 0,40/0,70.
- `src/tezgah/` → `dukkan.js` (raf, tepsiler, `koseHedefi`, `teslimEt`), `bakis.js` (iki bakış, `BAKMA`, `tekerBakisi`), `tezgahCiz.js`, `TezgahSahnesi.js` (iki kamera: dünya + ui). `src/sahneler/kisayollar.js`.
- `src/kalip/duzen.js` `dugmeKutulari()` → geri, ileri, tezgah kutuları; Tezgâh dönüş testi `testler/e2e/tezgahaDon.spec.js`.
- Test yardımcıları: `testler/e2e/temel.js`, `yardimci.js` (`esyayiAl`, `penceredenAl`, `raftanSec`, `koseyeGir`, `musteriyeTikla`, `bakisaGec`).
- Yeni eşya eklemek: veri + akış → kendi sahne(ler)i → `main.js` → `hazirDurumlar` → Tezgâh küçük resmi → Teslim çizimi. Eşya çizimi için hızlı yöntem: `docs/esya-tasarim/esya_cizim.py` (bölge + malzeme, 3 ton, kendiliğinden gölge).
- Tasarım ve planlar: `docs/superpowers/specs/`, `docs/superpowers/plans/`. Ekran görüntüleri: proje klasörü `kontroller/`.
- `src/veri/musteriTipleri.js` (130 tip, `musteriSec`) · `src/musteri/` → `parcalar.js` (tür başı, meslek başlıkları, ifadeler), `musteriCiz.js` (saf; `musteriPikselleri`, `musteriyiBoya`), `GaleriSahnesi.js`. Eşyanın müşterisi `dukkan.musteriler`, okuma `musteriOf`. Titizlik `titizlik(tipId)` + `titizlikSozu`; fiş metni `fisSozu(durum)` (dukkan.js); eşikler `teslimKurallari.ESIKLER`. Ton `ton(tipId)` + `tonSozleri(ton)`; `musteriTepkisi(hasarlar, esya, titizlik, ton, sabirsiz)`. Sabır `sabir(tipId)`, `SABIR_SURESI`; `dukkan.gelis[esyaId]` + `sabirsizMi(durum, esyaId, simdi)`; pencere yüzü `musteriDokusu` (tezgahCiz), Tezgâh saniyede bir bakar.
- `src/veri/ozelMusteriler.js` (OZEL_MUSTERILER: dalgalar, esya, fisSozleri, teslimSozleri, hatira) · hikâye `dukkan.hikaye {dalga, kehanet, hatiralar}`, `yeniHikaye()`, `yeniDukkan(r, simdi, hikaye)`, `teslimEt` hatıra ekler, `ozelSoz(durum)` Teslim'e; aksesuar `musteriCiz.OZEL_PARCA`; hatıra çizimi `tezgahCiz.HATIRALAR` → `hatiraKutulari`.
- Özel eşya eklemek: `esyalar.OZEL_ESYALAR` + sahibinin `esya`'sı; çizim farkı `cizim` alanından (Çekiç `sekil`, Teslim, `tezgahCiz` küçük resim); gözlem cümlesi `esya.gozlemler`; eşyanın kendi rünleri `esya.runler` (`esyaRunleri`).
- `src/aletler/sil/` → `silKurallari.js` (`lanetHucreleri`, `silSur`, `SIL`), `silCiz.js` (runCiz zemini + lanet + sünger), `SilSahnesi.js`; durum `sil.asinma`.
- Özel müşteri eklemek: `ozelMusteriler.js` (veri) + `musteriCiz.OZEL_PARCA` (aksesuar) + `tezgahCiz.HATIRALAR` (duvar yeri; raf sınırı pencereden ±51 sanat pikseli, testte denetlenir).
- Dalga kısayolu: `hazirDurumlar.js` → `SON_DALGA`, `dalgaHikayesi`, `dalgaDurumu`, `adrestenDalga`; düğmeler `kisayollar.js` son satırı. Pelerin kaydırma `dikisCiz(…, { asagi })`, `YAKA`; süpürge `dikisCiz(…, { sekil:'supurge' })`, `SAP_NOKTASI`.
- Son test sayıları (Oturum 17, süpürge): Vitest 397/397, Playwright 280/280.

## Verimlilik önerileri (Sueda için)
- Ekranı denerken baştan oynama: "Deneme kısayolları ▸" ya da `?ekran=…`; belli müşteri/dalga için `?dalga=7` ya da ‹ Dalga N ›.
- Her istekte tek mekanik iste; beğenmediğini nedeniyle söyle (❌ olarak yazılır).
- Görsel işlerde ekran görüntüsü ya da kısa yorum bırak.
- Gece "sormadan ilerle" dersen sabah Claude'un kararlar listesine bak, beğenmediğini numarasıyla söyle.
- Yeni işe yeni konuda başla; konu başında okunan bu dosya kısa olduğu için token az harcanır. Ayrıntı lazımsa "arşivde X'e bak" demen yeterli.
