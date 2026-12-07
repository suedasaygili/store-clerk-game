# MEMORY.md — Store Clerk Game (geçici ad)

## KURALLAR (Sueda) — her oturumda önce bunları oku

1. Her oturum sonunda öğrenilenleri bu MEMORY.md dosyasına kaydet; her oturuma başlamadan önce bu dosyayı oku. Denenip beğenilmeyen her şeyi **KÖTÜ / YANLIŞ / KULLANILMAYACAK** olarak işaretle.
2. Adım adım ilerle: büyük bir oyun yapma, her mekaniği tek tek öğren ve uygula.
3. Her adımda test yap; test sonuçlarını bu dosyaya yaz ki aynı sorun tekrarlanmasın.
4. Sueda'nın Claude'u maksimum verimle kullanması için öneriler sun.
5. Mevcut skill'leri sorulmadan etkin kullan; eksik bir eklenti/skill gerekirse Sueda'ya öner.
6. Bu kurallar MEMORY.md'nin en başında yer alır (ve CLAUDE.md'de de anılır).
7. **Superdesign kredisini kesin ihtiyaç olmadan kullanma.** Önce canvas'ta çiz; Superdesign'a ancak gerçekten gerekirse ve Sueda'ya sorduktan sonra başvur.
8. **Çalışma şekli (Sueda, 2026-12-05):** her aşama şu sırayla ilerler: **tasarım → plan → tek tek görevler (her görevde önce test, sonra kod) → Sueda'nın denemesi (deneme bağlantısı) → düzeltmeler (her düzeltmede önce hatayı yakalayan test)**. Claude bu adımları kendisi yürütür; her aşama sonunda durup raporlar.
9. **Bu dosya kısa kalır (Sueda, 2026-12-06):** her madde **tek satır**. Uzun anlatım (testin tam hikâyesi, kod ayrıntısı) tasarım/plan belgesine ya da `docs/hafiza/` arşivine gider. Oturum günlüğünde yalnızca **son 3 oturum** durur; eskisi arşive taşınır. Dosya ~25 KB'ı geçince yeni arşiv dosyası açılıp sıkıştırılır. ❌ öğeler hiçbir zaman arşive gönderilip buradan silinmez.

**Tasarım ilkesi: ceza yok, yönlendirme var.** Hazırlık eksikse hamle kilitlenir ve ileti nedenini söyler (❌ eksik hazırlığa ceza KULLANILMAYACAK). **İstisna:** hamle yapılıp kötü yapılırsa (beceri hatası) sonuç kalıcı olabilir (ör. fazla sıkınca çatlak büyür).

Dil: Türkçe. İşaretler: ✅ İYİ/KULLANILACAK · 🧪 DENENİYOR / denemesi bekleniyor · ⏸️ İLERİDE / şimdilik seçilmedi · ❌ KÖTÜ / YANLIŞ / KULLANILMAYACAK (bir daha önerme).

**Arşiv:** `docs/hafiza/arsiv-1-oturum-1-9.md` (2026-12-06'ya kadarki tam dosya), `arsiv-2-…`, `arsiv-3-oturum-9c-12.md`, `arsiv-4-oturum-13.md`. Gerekince `grep` ile ara, baştan okuma.

---

## Oyun fikri
- Oyuncunun kendi **büyülü tamir dükkânı** var. Müşteriler içeri girmez; **pencereden** tamir edilecek eşyayı uzatır, oyuncu düzeltip geri verir. ⚠️ Kasiyer oyunu DEĞİL.
- Görünüm: **A · tezgâh arkasından**, **piksel sanat**. Motor: **Phaser 4 + düz JS + Vite**, kurallar saf JS (Vitest), ekran testi Playwright.
- Tezgâh 4 tamir köşesi, sırayla açılır: cam/kristal ✅ yapıldı, büyü/rün ✅ yapıldı, kâğıt/kumaş, metal/mekanik.
- Eşyalar: kristal küre (cam: İncele › Sabitle › Onar › Parlat › Ayak › Hazır), koruyucu tılsım (rün: Gelen › Rün › Hazır), iksir şişesi (cam: İncele › Sabitle › Onar › Doldur › Hazır). 50 eşyalık liste `docs/esya-listesi.md`.
- Deneme bağlantısı: https://claude.ai/artifact/LB2yB6KRwswbyPkQxwMWdk (kodu değiştirince yeniden yayınla; Vite'sız `index.html` + `src/`, Phaser jsDelivr'den).

## ❌ Bir daha önerme (tam liste)
| Ne | Neden (Sueda) |
|---|---|
| "Store clerk" = kasiyer oyunu yorumu — YANLIŞ | Kendi tamir dükkânı, müşteri açıklıktan eşya verir |
| Claude'un GitHub'da kendi depo açması — YANLIŞ | Oturum yalnız bağlı depolara erişir; depoyu Sueda açar |
| Aletleri tezgâha rastgele serpiştirmek — KÖTÜ | "Dağınık duruyor" (iş sırasına göre dizmek ✅) |
| Aletlerin köşede tek sıra, küçük dizilmesi — KÖTÜ | "Çok boş duruyor"; büyük ve tezgâha dağınık ✅ |
| Bulunan kusurun mercek uzaklaşınca gizlenmesi — KULLANILMAYACAK | Bulunan kusur hep görünür "kalsın" |
| Küreyi ekranın her yerinden / tüm sol alandan çevirmek — KÖTÜ | Yalnız kürenin üstünden çevrilir |
| Çevirirken büyütecin açık kalması — KÖTÜ | Kusurlar kendiliğinden bulunuyordu, "aramış olmuyor" |
| Çatlağı her açıda aynı düz şekilde çizmek — KÖTÜ | Kenarda küreden taşıyordu; yüzeye yansıt |
| Onar: alevin fareyi hep izlemesi — KÖTÜ | "Isıtıcıyı elimden bırakamıyorum"; basılı tutunca ısıt ✅ |
| Çatlakları her ekranda kalın, koyu kenarlı çizmek — KULLANILMAYACAK | Yanlış anlaşılmaydı; "onarılınca belli olsun" demişti (amber dikiş ✅) |
| Parlat: bölgeye "merkezi önde mi" diye bakmak — YANLIŞ | Kenarda görünen pikseller tepki vermiyordu; görünen noktaya bak |
| Parlat: aleti hep eski yerine geri koymak — KÖTÜ | Tıkladığı yere bırakmak istedi |
| Sayılarda Pixelify Sans — KULLANILMAYACAK | 5→S, 2→Z okunuyor; sayılar Press Start 2P |
| Eksik hazırlığa ceza (hasar, puan kesme) — KULLANILMAYACAK | "Ceza istemem"; kilitle ve yönlendir |
| Müşterilerin otomatik sırayla gelmesi — KULLANILMAYACAK | Eşyalar rafa konur, raftan seçilir |
| Rün çizgisini tek yönden çizmek — KULLANILMAYACAK | "İstediğim yönde çizebileyim" |
| Deneme kısayollarının Tezgâh'ta hep açık durması — KÖTÜ | Yanlışlıkla eşya geldi; "Deneme kısayolları ▸" ile açılır |
| Tezgâh'tan işe "İleri ›" düğmesiyle geçmek — KULLANILMAYACAK | İstasyona oyunda tıklayıp girilir |
| Son iş adımından doğrudan Teslim'e geçmek — KULLANILMAYACAK | Teslim müşteriye tıklanarak yapılır |
| Müşteriye tıklayınca hazır eşyanın kendiliğinden teslimi — KULLANILMAYACAK | Hazır eşya elle alınıp müşteriye verilir |
| Ana ekranı tek karede göstermek (+ sağda panel) — KÖTÜ | "Sıkışık"; iki bakış (pencere / tezgâh) ✅ |
| Tezgâhta etiketsiz iki tepsi — KÖTÜ | Hazır tepsisini boş yer sandı; "Gelen"/"Hazır" etiketi ✅ |
| Köşeye nereden tıklanırsa tıklansın kaldığı adımı açmak — KÖTÜ | "Tıkladığım istasyona girebileyim"; her alet kendi ekranı 🧪 |
| Büyülü aynayı "dört aleti yeniden kullanır" diye ilk sıraya koymak — YANLIŞ | Aletler küre geometrisine bağlı; önce aletin koduna bak |
| Müşterilerin yalnızca görünüşte farklı olması — KULLANILMAYACAK | "Müşteriler oyunda da farklı olsun" |
| Sabırsız yüzde başın yanında beyaz "buhar" pikselleri — KÖTÜ | 40 px büstte okunmuyor; yerine "…" balonu ✅ |
| `document.fonts.check()` ile yazı tipi testi — YANLIŞ | Tanımsız yazı tipinde de `true` döner |
| Tezgâh görünümünde fareyle yana kayma — KÖTÜ | "Mouse'u sola götürünce mercek falan kayıyor, hoş değil"; tezgâhta kamera sabit, pencerede kalır |
| İstasyondan tezgâha ancak adımları tek tek geri giderek dönmek — KÖTÜ | "Saçma oluyor"; her istasyonda sağ üstte ⌂ Tezgâh ✅ |
| Phaser'da `setDepth(-1)` ile "arkaya at" — YANLIŞ | Her şeyin (panelin de) arkasına düşer; arkadakini önce ekle |
| Akışında olmayan alete tıklayınca o ekranı açmak — YANLIŞ | Şişede Parlat açılıyordu; artık "İksir şişesinde parlatma tablası kullanılmaz" |
| Doldur'da bant üstü ile taşma arasında "ölü bölge" bırakmak — YANLIŞ | Sueda %91'de takıldı; bandın üstünde bırakınca fazlası taşar (kalıcı iz), İleri açılır |
| Takılı huniyi şişe boynunun üstünde bütün olarak çizmek — KÖTÜ | Sueda: "huni şişenin içinde gözüksün"; koni ağızda, boru boyun camının ardında ✅ |

## ✅ Kesinleşen kararlar (kısa)
- **⌂ Tezgâh düğmesi** (Oturum 15): her istasyonda adım çubuğunun sağında; tek tıkla tezgâha döner, iş kaldığı yerde kalır; Teslim'de yok. Ortak kalıpta olduğu için yeni istasyonlar da kendiliğinden alır.
- **Ortak kalıp `AletEkrani`**: üstte adım çubuğu, solda çalışma alanı, sağda fiş + bilgi + Geri/İleri. Yeni alet yalnız `calismaAlaniniKur`, `bilgiPaneliniKur`, `bittiMi` yazar.
- **Yakın plan ekranları**: alete tıklayınca kendi ekranı açılır; tezgâh = genel bakış.
- **İncele**: büyüteç + maske, küre **sürükleyerek döndürülür** (yalnız üstünden), bulunan kusur hep görünür.
- **Sabitle**: çeneler kusura basmasın, ped tak, kolu yeşil alanda bırak; gevşek → kayar, fazla → çatlak kalıcı büyür.
- **Onar**: basılı tutunca ısıt, ısıyı turuncuda tut; dal çatlağa maşayla parça; arkadaki çatlak için gevşet-çevir-yeniden sık; kapanan çatlak kısa parlar + amber dikiş.
- **Parlat**: bütün küre; bez eldeyken sürükle = ov, bez masadayken = çevir; alet tıklanan yere bırakılır; kalan toz silinmeden Teslim yok (C kararı).
- **Ayak**: ayrı ekran, tutkal kalemi, iz yok, zorlamasın. **Teslim**: para/yıldız yok, müşteri kalıcı izlere göre sözlü tepki (0 mutlu, 1-2 memnun, 3+ üzgün).
- **Kristal küre çizimi**: kodla piksel piksel boyanır (sprite sheet değil); diğer eşyalar da aynı yöntemle.
- **Raf**: müşteri eşyayı uzatır → rafa → raftan seçilip gelen tepsisine. Hazır eşya elle alınıp müşteriye verilir.
- **Ana ekran iki bakış**: üstte pencere, altta tezgâh; tek sahne, kamera 400 ms kayar (↑↓/W S, düğme, fare tekerleği).
- **Deneme kısayolları** (KURAL): her yeni ekran `hazirDurumlar.js`'e (`EKRANLAR`, `hazirDurum`) eklenir, önce test; adres `?ekran=…`.
- **Yazı tipleri** (KURAL): yazı Pixelify Sans; rakamlar `class="sayi"` Press Start 2P 14 px (küçük yerde 12), `letter-spacing:1px; top:1px`.
- **Eşya çizimi** (970woh dalı): 48 eşyanın piksel çizimi + köşe/bozukluk/iş akışı kataloğu `docs/esya-tasarim/` ✅ ("eşyalar hoş olmuş").
- **İksir şişesi önce** (Sueda kartta seçti): gövdesi küre gibi, aletler aynen; yeni tek mekanik Doldur. Ayna/düz eşyalar sonra.
- ✅ İksir şişesi + Doldur (Sueda beğendi, 2026-12-06): huniyi ağza tak (koni ağızda, boru boyunda), kaba basılı tut, yeşil bantta (%80-90) bırak; bandın üstünde bırakmak/taşırmak kalıcı leke. Kısayol `?ekran=doldur`.
- **Kusur bayrakları**: `onarilir`, `eksikParca`, `sikincaBuyur`, `kisaAd`, `onarNotu` (kimliğe bağlı kod yok); İleri/Geri düğmeleri akıştan (`'akis'`), son iş adımı "Hazır tepsisine ›".
- **Müşteri tipleri** (w2teby dalı, PR 8): parçalardan kodla çizim (tür × meslek × aksesuar, 40×46 büst) ✅; her tipe özellik seti (bekleme, sabır, titizlik, eşya ailesi, konuşma tonu, nadirlik) + 10 hikâyeli özel müşteri ✅. Bırakan müşteri 2-3 müşteri sonra döner; pencerede tek müşteri, sıra varsa "+3". Tasarım `docs/superpowers/specs/2026-12-06-musteri-tipleri-design.md`.
- **Titizlik** (2. mekanik): oyuncu sözden anlar (titiz "İz istemem, lütfen dikkatli ol!", rahat "Ufak bir iz dert değil."); Teslim eşikleri rahat 2/4, normal 0/2, titiz 0/1 ✅.
- **Konuşma tonu** (3. mekanik): 6 ton meslekten (hayalet hep gizemli, ork hep huysuz); fiş başına ve Teslim cümlelerine kısa ton sözü eklenir, eşya cümlesi aynı kalır ✅. Sözler `docs/superpowers/specs/2026-12-06-musteri-ton-design.md`.

## 🧪 Sueda'nın denemesi bekleyenler / ⏸️ ileride
- 🧪 Müşteriler: pencerede tek müşteri (2× büyük) + "+N" rozeti, Teslim'de müşterinin başı, galeri `?ekran=musteriler` (sayfa, ifade, renk).
- 🧪 Titizlik: fişte titiz/rahat sözü, Teslim'de titiz müşteri 1 izde üzülür, rahat 2 izde hâlâ mutlu.
- 🧪 Grimsa / Lirael / Pip: sırayla 2.-12. dalgalarda gelir; görünüş `kontroller/ozel-musteriler.png`, duvar `kontroller/hatiralar.png`.
- 🧪 Yaşlı Orin: oyun başında pencerede, fiş "Ben Orin…", Teslim'de kehanet, sonraki dalgada o müşteri gelir; 3. ziyarette duvarda harita (`kontroller/orin-hatira.png`).
- 🧪 Sabır: uzun bekleyen pencerede "…" yüzü, Teslim'de "Nihayet…" (görüntü `kontroller/pencere-sabirsiz.png`).
- 🧪 Ton: fişte "Hıh." / "Şey…" gibi başlar, Teslim'de tona göre mutlu/memnun/üzgün cümle.
- 🧪 Her alet kendi ekranını açar (sırası gelmemişse "Sırası gelmedi: önce …").
- 🧪 Fareyle etrafa bakma A (kenara yaklaşınca en çok 64 px yana kayma) **yalnız pencere görünümünde** + tekerlekle bakış ✅ (Sueda: "iyi olmuş"). Ayar `BAKMA` (`bakis.js`).
- 🧪 Raf, rün çizgisinin iki ucu, büyük/dağınık aletler, hazır tepsisinden elle teslim.
- 🧪 **TEST EDİLMEDİ** (Sueda göz attı, sıkıntı görmedi; deneyince ✅ ONAYLANDI) · Büyülü yüzük + Taş yuvası: taşı yuvaya oturt, 4 tırnağı karşılıklı kapat; yan yana kapatınca taş eğri (kalıcı). Kısayol `?ekran=tas`; tezgâhta rün köşesinde kuyumcu pensesi.
- 🧪 **TEST EDİLMEDİ** (Sueda göz attı, sıkıntı görmedi; deneyince ✅ ONAYLANDI) · Büyülü pelerin + Dikiş: iğneyi al, makaraya tıkla (iplik), deliklere zikzak (Sol1, Sağ1, Sol2…); delik atlamak gevşek dikiş (kalıcı). Kâğıt ve kumaş köşesi açıldı (iğne yastığı). Kısayol `?ekran=dikis`.
- 🧪 **TEST EDİLMEDİ** (Sueda göz attı, sıkıntı görmedi; deneyince ✅ ONAYLANDI) · Büyülü kalkan + Çekiç: çekici al, göçüğün kenarındaki 6 noktaya basılı tut, güç yeşil bantta (%45-70) bırak; hafif düzeltmez, sert çekiç izi (kalıcı). Metal ve mekanik köşesi açıldı (örs + çekiç). Kısayol `?ekran=cekic`.
- ⏸️ Mağaza görünümü B (kesit kule; katlarla büyütme fikri), C izometrik; çizim/boyama tarzı.
- ⏸️ Depo / sandık, anahtar, para ("bi noktada hoş olabilir"; Sueda 2026-12-06: para sistemi ileride hedef olabilir).

## 🌙 Sabah bakılacak (Sueda yokken Claude'un kendi önerisiyle verdiği kararlar)
**Müşteri dalı (Oturum 10)**
- Sabır (6. adım) bırakıp dönmeden (5.) önce yapıldı: 5. adım sürekli müşteri akışı + aynı eşyadan iki tane ister, eşya tasarımı dalı bitince.
- Sabır değerleri: kısa postacı/simyacı/soylu/tüccar, uzun bahçıvan/gezgin/büyücü/okçu; elf/iskelet/hayalet +1, goblin/ork −1; süreler 2/4/6 dk.
- Sabırsız müşteri: pencerede "…" yüz, Teslim'de "Nihayet… " + cümle; ruh/ceza değişmez, sayaç gösterilmez.
- Yaşlı Orin: oyunun 1., 3., 5. dalgasında kürenin müşterisi (3 ziyaret), asasında mavi küre; fiş sözleri, kehanet (sonraki dalganın kürecisi), son ziyarette duvarda yıldız haritası. Sayfa yenilenince hikâye baştan.
- Özel müşteriler genelleşti: Grimsa (cüce demirci, tılsım, dalga 2-4-6, nal), Lirael (elf okçu, küre, 7-9-11, gümüş tüy), Pip (goblin tüccar, tılsım, 8-10-12, bakır para); sözler `docs/superpowers/specs/2026-12-06-ozel-musteri-orin-design.md`. Kalan 6'sı kendi eşyalarını bekliyor.
- Orin yüzünden oyun açılışında kürenin müşterisi artık hep Orin (rastgele değil).
- Bilinen küçükler (inceleme): kısayolla açılan oyunda hikâye yok (Orin gelmez); Teslim'de Orin'in asa küresi kırpılıyor; sıradan Ak büyücü Orin'e benziyor.
**Eşya dalı (Oturum 13)**: Sueda 2026-12-07 göz attı, sıkıntı görmedi; 10 kararın tam listesi `docs/hafiza/arsiv-3-oturum-9c-12.md` sonunda. Açık kalan: Teslim'de pelerin yakası balonun altında kalıyor.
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

**Piksel çizim**
- İnce renkli işaretleri (ok, çizgi) piksellemeden **sonra** doğrudan pikselle çiz; yarı saydam gradyan kullanma.
- Bayer titremede iki rengi (x+y)%2 ile sıralamak dama tahtası yapar. Sayı içeren panel satırını yazı / sayı / yazı diye böl.
- Küre üstündeki şekli düz çizme, uçlarını da küre üzerinde yansıt. "Görünmüyor" bildirimi çizim hatası olmayabilir: kare kare görüntü al, kontrasta bak.
- Çok sayıda küçük çizimi tek katalog görüntüsünde karşılaştır. 40 px büstte tür farkını kulak, ten rengi ve başlıkla ver.
- Bir eşyanın "aleti yeniden kullanır" demeden önce aletin koduna bak: şekle (küre) bağlı mı?

**Ortam**
- Playwright bulutta: `PW_CHROMIUM=/opt/pw-browsers/chromium npm run e2e`; kendi betikte `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Sueda kendi bilgisayarında bir kez `npx playwright install chromium`.
- "Found another Vite dev process" → kendi Vite'ını kapat / `pkill -f vite`. Uzun e2e komutlarını böl ya da `timeout` ver. Arka planda `git stash` ile test çalıştırma.
- Deneme bağlantısı: paketlenmiş Phaser'ı yayınlama; kendi dosyalarını `mode: replace` ile yayınla, yeni dosyaları unutma, sha256 özetlerini karşılaştır. Artifact yüklemesi /tmp'den kabul edilmez.
- Superdesign CLI bulutta çalışmaz (403); web arayüzü Sueda'nın tarayıcısında çalışır, her üretim kredi harcar → önce sor.
- Yeni depoda Claude GitHub App erişimi verilmeli. SVG → PNG için `pip install cairosvg`.
- **MEMORY.md'ye birden çok oturum yazıyor:** yazmadan önce `git pull`/main ile birleştir, yazdıktan sonra `git diff` ile satırların gerçekten eklendiğini kontrol et. Çakışmada iki tarafın girdilerini birlikte tut.
- Sueda'nın kısa geri bildirimini yorumlarken kartta onun cümlesini tekrar et; yanlış soruya verilen cevap yanlış işe götürür.

- Sahnenin `calismaAlaniniKur`'unda paneli güncelleme: yeniden girişte önceki girişin yok edilmiş yazılarına dokunur (Dikiş'te `drawImage null`); yazı alanlarını önce `null` yap. Testi: ekrandan çık, yeniden gir, konsol temiz.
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
- Son test sayıları (Oturum 15): Vitest 370/370, Playwright 264/264.

## Verimlilik önerileri (Sueda için)
- Ekranı denerken baştan oynama: "Deneme kısayolları ▸" ya da `?ekran=…`.
- Her istekte tek mekanik iste; beğenmediğini nedeniyle söyle (❌ olarak yazılır).
- Görsel işlerde ekran görüntüsü ya da kısa yorum bırak.
- Gece "sormadan ilerle" dersen sabah Claude'un kararlar listesine bak, beğenmediğini numarasıyla söyle.
- Yeni işe yeni konuda başla; konu başında okunan bu dosya kısa olduğu için token az harcanır. Ayrıntı lazımsa "arşivde X'e bak" demen yeterli.

## Oturum günlüğü (son oturumlar; öncekiler arşivde)
- **Oturum 1-8 (2026-12-05/06)**: kurulum, mağaza tasarımı, Phaser altyapısı, cam köşesinin 6 ekranı (İncele, Sabitle, Onar, Parlat, Ayak, Teslim), Tezgâh, rün köşesi + tılsım, raf ve müşteriye teslim, ana ekran iki bakış. Ayrıntı: arşiv.

- **Oturum 13 (2026-12-06)**: büyülü yüzük + Taş yuvası, pelerin + Dikiş, kalkan + Çekiç (PR 6). Ayrıntı: `docs/hafiza/arsiv-4-oturum-13.md`.

### 2026-12-07 — Oturum 14: PR 6 main ile birleşti (müşteri dalı + eşya dalı)
- main (PR 8, müşteriler) PR 6'ya birleştirildi; 11 dosyada çakışma çözüldü. Dalga artık 6 eşya (12 dalgalık hikâye 72 teslim sürer → sabah bakılacak). Testlerde müşteri tonu nedeniyle Teslim/fiş sözleri `toContain`.
- Sueda (sabah): "bir sıkıntı görmedim, devam edelim; ama yüzük/pelerin/kalkan **test edilmedi** olarak kalsın, deneyince onaylandıya çeviririz."
- Sıradaki adım: Sueda PR 6'yı birleştirir; yeni eşya ya da müşteri 4-5. adım (Sueda seçer). Test edilmedi olanlar denenince ✅.

### 2026-12-07 — Oturum 15: İstasyondan tezgâha direkt dönüş (dal `claude/project-thread-van95e`, PR 11)
- Sueda: istasyondan tezgâha dönmek için tüm adımları geri gitmek saçma → `AletEkrani`'ye sağ üstte "⌂ Tezgâh" (önce kırmızı test). Sueda'nın denemesinde pencereye dönüyordu → işten Tezgâh'a dönen her düğme `bakis: 'tezgah'` yapar. PR 6 sonrası main birleştirildi; yeni istasyonlar da düğmeyi aldı. Vitest 370/370, Playwright 264/264. Deneme bağlantısı (LB2y…) ana dalın tamamıyla yenilendi (56 dosya, özetler aynı).
- Sıradaki adım: Sueda'nın denemesi (düğmenin yeri/adı) ve PR 11 birleştirme.
