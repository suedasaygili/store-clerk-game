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

**Arşiv:** `docs/hafiza/arsiv-1-oturum-1-9.md` (2026-12-06'ya kadarki tam dosya), `arsiv-2-…`, `arsiv-3-oturum-9c-12.md`, `arsiv-4-oturum-13.md`, `arsiv-5-oturum-13-14.md`, `arsiv-6-sabah-kararlari.md` (PR 12), `arsiv-7-oturum-15-16.md`. Gerekince `grep` ile ara, baştan okuma.

---

## Oyun fikri
- Oyuncunun kendi **büyülü tamir dükkânı** var. Müşteriler içeri girmez; **pencereden** tamir edilecek eşyayı uzatır, oyuncu düzeltip geri verir. ⚠️ Kasiyer oyunu DEĞİL.
- Görünüm: **A · tezgâh arkasından**, **piksel sanat**. Motor: **Phaser 4 + düz JS + Vite**, kurallar saf JS (Vitest), ekran testi Playwright.
- Tezgâh 4 tamir köşesi, sırayla açılır: cam/kristal ✅ yapıldı, büyü/rün ✅ yapıldı, kâğıt/kumaş, metal/mekanik.
- Eşyalar: kristal küre (cam: İncele › Sabitle › Onar › Parlat › Ayak › Hazır), koruyucu tılsım (rün: Gelen › Rün › Hazır), iksir şişesi (cam: İncele › Sabitle › Onar › Doldur › Hazır). 50 eşyalık liste `docs/esya-listesi.md`.
- Deneme bağlantısı: https://claude.ai/artifact/LB2yB6KRwswbyPkQxwMWdk (kodu değiştirince yeniden yayınla; Vite'sız `index.html` + `src/`, Phaser jsDelivr'den). Özel eşyalar dalı (PR 12) kendi bağlantısında: https://claude.ai/artifact/QWUqEwkcj3VvvxsguRaGmV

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
| Rünü harfe benzeyen uydurma şekille çizmek (kolyede "A") — KÖTÜ | "A harfi olması hoşuma gitmedi"; gerçek rün kullan (`docs/referanslar/runler/`) |
| Takılı huniyi şişe boynunun üstünde bütün olarak çizmek — KÖTÜ | Sueda: "huni şişenin içinde gözüksün"; koni ağızda, boru boyun camının ardında ✅ |

## ✅ Kesinleşen kararlar (kısa)
- **⌂ Tezgâh düğmesi** (Oturum 15): her istasyonda adım çubuğunun sağında; tek tıkla tezgâha döner, iş kaldığı yerde kalır; Teslim'de yok. Ortak kalıpta olduğu için yeni istasyonlar da kendiliğinden alır.
- **Ortak kalıp `AletEkrani`**: üstte adım çubuğu, solda çalışma alanı, sağda fiş + bilgi + Geri/İleri. Yeni alet yalnız `calismaAlaniniKur`, `bilgiPaneliniKur`, `bittiMi` yazar.
- **Yakın plan ekranları**: alete tıklayınca kendi ekranı açılır; tezgâh = genel bakış.
- **İncele**: büyüteç + maske, küre **sürükleyerek döndürülür** (yalnız üstünden), bulunan kusur hep görünür.
- **Sabitle**: çeneler kusura basmasın, ped tak, kolu yeşil alanda bırak; gevşek → kayar, fazla → çatlak kalıcı büyür.
- **Onar**: basılı tutunca ısıt, ısıyı turuncuda tut; dal çatlağa maşayla parça; arkadaki çatlak için gevşet-çevir-yeniden sık; kapanan çatlak kısa parlar + amber dikiş.
- **Parlat**: bütün küre; bez eldeyken sürükle = ov, bez masadayken = çevir; alet tıklanan yere bırakılır; kalan toz silinmeden Teslim yok (C kararı).
- **Ayak**: ayrı ekran, tutkal kalemi, iz yok, zorlamasın. **Teslim**: yıldız yok, müşteri kalıcı izlere göre sözlü tepki (0 mutlu, 1-2 memnun, 3+ üzgün) ve altın sikke öder.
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
- **Altın sikke** (para 1. adım, Sueda kartta seçti 2026-12-07): ödeme ruh hâlinden mutlu 10 / memnun 6 / üzgün 3 (kayıp yok); Teslim panelinde "Ödeme: +N", Tezgâh'ta sağ üstte sayaç. Tasarım `docs/superpowers/specs/2026-12-07-altin-sikke-design.md`.
- **Konuşma tonu** (3. mekanik): 6 ton meslekten (hayalet hep gizemli, ork hep huysuz); fiş başına ve Teslim cümlelerine kısa ton sözü eklenir, eşya cümlesi aynı kalır ✅. Sözler `docs/superpowers/specs/2026-12-06-musteri-ton-design.md`.
- **Dekorasyon** (Oturum 19): ortak kurallar ✅ (proje klasörü `dekorasyon/ortak-kurallar.md`: 3 ton + koyu çizgi, boy küçük 12×12 / orta 16×24 / büyük 24×32 / mobilya 40×48, alan duvar/tavan/yüzey/zemin, yan raflar süse kapalı); 7 kategori ayrı konularda; süs = `SUSLER {id, ad, fiyat, yer: [...]}` + `SUS_YERLERI` çizimi; oyuncu kendisi dizer → `dukkan.yerlesim`.
- ✅ Dükkânı düzenle + gece kararları (Sueda 2026-12-08: "çok tatlı olmuş, kararlar gayet iyi"): ayrı ekran, 4 px ızgara, tavan asılır / yüzey tezgâhta / duvar serbest, pencere-rozet-hatıra örtülmez, yeşil/kırmızı gölge (`dekorasyon/sabah-yapi-kararlari.md`).

## 🧪 Sueda'nın denemesi bekleyenler / ⏸️ ileride
- ✅ 2026-12-07'ye kadarki her şey Sueda'nın denemesinden geçti (liste `arsiv-6-sabah-kararlari.md` sonunda).
- ✅ Lanetli kolye (Sil › Huzur/Wunjo): Sueda "kolye güzel olmuş".
- 🧪 Tuhaf telefon (Yabancı): Sil ekranında ekrandaki kahverengi leke; kısayol `?ekran=telefon`; görüntüler `kontroller/telefon-*.png`.
- 🧪 Büyülü fener (Mırnav): yeni **Işık** ekranı; ağı al, uçan ateşböceğine tıkla, fenere bırak (5 böcek); kısayol `?ekran=fener`; görüntüler `kontroller/fener-*.png`.
- 🧪 Uçan süpürge (Morla Teyze): Dikiş ekranında çalı demetinin yarığı zikzak bağlanır; kısayol `?ekran=supurge`; görüntüler `kontroller/supurge-*.png`.
- ✅ Büyülü pusula + Halka hizala (Sueda: "güzel olmuş"): halkaları çevir, çentikte ±6° bırak; önce dış; 540°/s üstü kasa çiziği. `?ekran=halka`.
- 🧪 Dekor E · Kafe köşesi (gece taslağı): 14 süs, `dekorasyon/kafe/kafe-katalog.png`; Claude'un 8 kararı `docs/superpowers/specs/2026-12-07-dekor-kafe-design.md` → sabah bak.
- ⏸️ Mağaza görünümü B (kesit kule; katlarla büyütme fikri), C izometrik; çizim/boyama tarzı.
- 🧪 Altın sikke: Teslim'de "Ödeme: +10", Pencereye dön › sonrası sağ üstte sayaç (`kontroller/sikke-teslim.png`, `sikke-sayac.png`).
- 🧪 Katalog (para 2. adım, Sueda kartta dekorasyonu seçti): alt şeritte Katalog, 3 süs (saksı 20, şamdan 40, yıldız bayrakları 60), yetmezse "N sikke daha lazım"; süs pencere görünümünde. Çizimler **yer tutucu**: gerçek süsleri Sueda ayrı konuda tasarlatıyor (`decoration_design` klasörü), sonra `SUSLER` + `SUS_YERLERI`'ne birleştirilecek. Görüntü `kontroller/katalog.png`, `susler-dukkanda.png`.
- ⏸️ Sonra: alet yükseltmesi, yeni alet. Çok ileride: pet/companion sistemi, sikkeyle alınır (Sueda 2026-12-07).
- ⏸️ Depo / sandık, anahtar ("bi noktada hoş olabilir").

## 🌙 Sabah bakılacak
- **Dekorasyon yapısı (2026-12-07 gece, Claude'un kararları):** (1) Katalog sayfada 3 süs, ‹ 1/2 › okları; tek sayfada gizli. (2) `yer` dizi, 4 alan (`duvar/tavan/yuzey/zemin`, ortak-kurallar.md). (3) Çizimi olmayan süs Katalog'da "?" ile görünür, alınabilir. (4) Dosya sahipliği: dekorasyon konusu yerleştirme + çizim (`susCiz.js`, `src/dekor/`, `dukkan.yerlesim`); ekonomi konusu `susler.js`, `satinAl`, Katalog. (5) Fiyat önerisi küçük 15-30, orta 40-60, büyük 80-120, mobilya 150+ (`docs/rehber-yeni-sus.md`). Denemek için: `kontroller/katalog-sayfa.png`.
Sueda yokken verilen kararlar (müşteri dalı Oturum 10, eşya dalı Oturum 13) ve dalga uzunluğu notu: `docs/hafiza/arsiv-7-oturum-15-16.md` sonunda.
**Kalan 6 özel müşteri (Oturum 16)**
- ✅ Özel müşterinin kendi eşyası **yalnız sahibiyle gelir** (Sueda kartta seçti): `OZEL_ESYALAR`, dalgada 6 eşyanın sonuna eklenir; sıra miğfer → kolye → süpürge → fener → telefon.
- ✅ Rünler gerçek rün tablolarından (Elder Futhark, bağ rünleri) seçilir; Sueda'nın tabloları `docs/referanslar/runler/`. Kolyede Huzur = Wunjo, lanet = ters Wunjo.
- ✅ Fener: **Ateşböceği yakala** (Sueda kartta seçti). Claude'un sayıları: 5 böcek, ağ 36 px, ağ tek böcek alır, ıskada ceza yok; camı onarma adımı sonraya.
- 🌙 Telefon (gece, Claude'un önerisi): `tuhaf-telefon`, Sil ekranında ekran lekesi silinir, telefon yine açılmaz (hikâye: tamir edilemez, son ziyarette hatıra); yeni mekanik yok. Sueda beğenmezse değiştir.
- ✅ Kolye: **Sil, sonra çiz** (Sueda kartta seçti). Sil sayıları Claude'un: sünger 30 px, parça 16 px, parça başına 150 px ovma; uzun hızlı çizgi yalnız süngerin içinden geçtiği kadar sayılır.
- Pusulayla bir dalga = 7 eşya, hançerle 8 (özel hikâye uzar; kısaltma işi bunu hesaba katsın).

## Test dersleri (aynı hatayı tekrarlama)
**Yöntem** (konum, zaman, kilit, görünürlük, sahne geçişi dersleri: `arsiv-6-sabah-kararlari.md` sonunda)
- Önce test, kırmızısını gör, sonra kod. Hata bildirimini önce **kırmızı yanan** testle yeniden üret; yeşil başlayan test hatayı kanıtlamaz.
- Sürekli bir değerde "bitti" bandı varsa bandın iki yanındaki her aralığın bir çıkışı olmalı; sınır değerlerini (ör. %91) tek tek test et.
- Her yeni kuralda "bilerek boz" denemesi yap; bozmadan sonra kodu geri al ve **tüm testleri yeniden çalıştır** (eski ekran görüntüsüyle yanlış alarm yaşandı). Kırılmayan bozma her zaman eksik test demek değil: davranış gerçekten değişti mi bak.
- Kısa görsel olayı tek tetikleyici hareketle test et. Hareketli kamerada "tıklama boşa gitmeli"yi aynı karede tetikle.
- Sürükleme mekaniğinde baştan sor: "fare alandan çıkınca ne olur?", "iki hücre arasındaki boşluğa denk gelirse?", "yol başlangıca değerse?".
- Başlangıç durumu değişince testleri hazır durumla aç (`oyunuAc(page, '/?ekran=…')`); ekrana kilit eklerken ondan geçen tüm test kurulumlarını ara.
- Döngü sınırını döngüde küçülen diziden okuma (`i < d.pencere.length`): "yeni dalgada korunur" testi yeni dalgaya hiç varmadan yeşil yandı; `while (pencere.length)` + önce `toEqual([])`.

**Phaser / tarayıcı**: dersler (maske, `scene.start` verisi, tekerlek, `snapshotPixel`, favicon, Vitest'te Phaser yok…) `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda.

**Piksel çizim**: dersler `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda (çizim işinde önce oku).

**Ortam** (Superdesign CLI ve GitHub App notları arşivde)
- Playwright bulutta: `PW_CHROMIUM=/opt/pw-browsers/chromium npm run e2e`; kendi betikte `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Sueda kendi bilgisayarında bir kez `npx playwright install chromium`.
- "Found another Vite dev process" → kendi Vite'ını kapat / `pkill -f vite`. Uzun e2e komutlarını böl ya da `timeout` ver. Arka planda `git stash` ile test çalıştırma.
- Deneme bağlantısı: paketlenmiş Phaser'ı yayınlama; kendi dosyalarını `mode: replace` ile yayınla, yeni dosyaları unutma, sha256 özetlerini karşılaştır. Artifact yüklemesi /tmp'den kabul edilmez. Aynı anda çalışan iki dal ortak bağlantıyı ezer: yayınlamadan önce `list_files` sha'larını kendi dalınla karşılaştır, çakışırsa dala ayrı bağlantı aç.
- **MEMORY.md'ye birden çok oturum yazıyor:** yazmadan önce `git pull`/main ile birleştir, yazdıktan sonra `git diff` ile satırların gerçekten eklendiğini kontrol et. Çakışmada iki tarafın girdilerini birlikte tut.
- Sueda'nın kısa geri bildirimini yorumlarken kartta onun cümlesini tekrar et; yanlış soruya verilen cevap yanlış işe götürür.

- Playwright `page.evaluate`'e verilen kod metni tarayıcıda çalışır: testteki sabiti `${JSON.stringify(…)}` ile içine göm (ReferenceError kırmızısı sahte kırmızıdır, gerçek kırmızıyı "bilerek boz" ile gör).
- Sahnenin `calismaAlaniniKur`'unda paneli güncelleme: yeniden girişte önceki girişin yok edilmiş yazılarına dokunur (Dikiş'te `drawImage null`); yazı alanlarını önce `null` yap. Testi: ekrandan çık, yeniden gir, konsol temiz.
- Balonla çakışan çizimin yerini sabit sayıyla değil balonun gerçek kutusundan hesapla (söz uzunluğu değişir); görünürlüğü `snapshotPixel` ile sına.
- Uzun sürükleme e2e testleri 30 sn'yi aşabilir: gereken en az hareketi hesapla, `--repeat-each 3` ile kararlılığı sına.
- Hız ölçen sürükleme testinde fare noktalarını önceden hesapla: hareketler arasındaki `evaluate` yük altında süreyi uzatır (hızlı çevirme testi tam pakette kırıldı).
- Pixelify Sans "fl"yi bitişik (ligatür) çiziyor: "flaması" "Aaması" okundu; adlarda "fl" kullanma ya da ekran görüntüsüyle bak.
- Teslim paneline satır eklemek her eşyanın Teslim testini kırar (`panelYazilari` `toEqual`, 6 dosya): eklerken hepsini birlikte güncelle.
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
- `src/veri/musteriTipleri.js` (130 tip, `musteriSec`) · `src/musteri/` (parcalar, musteriCiz, Galeri); titizlik/ton/sabır fonksiyonlarının tam listesi `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda.
- `src/veri/ozelMusteriler.js` (OZEL_MUSTERILER: dalgalar, esya, fisSozleri, teslimSozleri, hatira) · hikâye `dukkan.hikaye {dalga, kehanet, hatiralar}`, `yeniHikaye()`, `yeniDukkan(r, simdi, hikaye)`, `teslimEt` hatıra ekler, `ozelSoz(durum)` Teslim'e; aksesuar `musteriCiz.OZEL_PARCA`; hatıra çizimi `tezgahCiz.HATIRALAR` → `hatiraKutulari`.
- Özel eşya eklemek: `esyalar.OZEL_ESYALAR` + sahibinin `esya`'sı; çizim farkı `cizim` alanından (Çekiç `sekil`, Teslim, `tezgahCiz` küçük resim); gözlem cümlesi `esya.gozlemler`; eşyanın kendi rünleri `esya.runler` (`esyaRunleri`).
- `src/aletler/sil/` → `silKurallari.js` (`lanetHucreleri`, `silSur`, `SIL`), `silCiz.js` (runCiz zemini ya da telefon + lanet/leke + sünger; `esyada`), `SilSahnesi.js`; durum `sil.asinma`.
- Özel müşteri eklemek: `ozelMusteriler.js` (veri) + `musteriCiz.OZEL_PARCA` (aksesuar) + `tezgahCiz.HATIRALAR` (duvar yeri; raf sınırı pencereden ±51 sanat pikseli, testte denetlenir).
- `src/aletler/isik/` → Işık (fener): `isikKurallari.js` (`bocekKonumu(i,t)` Lissajous yolu, `yakalanacakBocek`), `isikCiz.js`, `IsikSahnesi.js` (`update` ile zaman).
- Dalga kısayolu: `hazirDurumlar.js` → `SON_DALGA`, `dalgaHikayesi`, `dalgaDurumu`, `adrestenDalga`; düğmeler `kisayollar.js` son satırı. Pelerin kaydırma `dikisCiz(…, { asagi })`, `YAKA`; süpürge `dikisCiz(…, { sekil:'supurge' })`, `SAP_NOKTASI`.
- Sikke: `teslimKurallari.ODEME`/`odeme(ruh)`, `dukkan.sikke` + `teslimOdemesi(durum)` (teslimEt ekler, yeni dalgaya taşır), çizim `tezgah/sikkeCiz.js` (`sikkeKoy`), sayaç `TezgahSahnesi.sikkeSayaciniKur`; testler `testler/e2e/sikke.spec.js`.
- Süsler: `veri/susler.js` (`SUSLER` {id, ad, fiyat, yer[]}, `YERLER`, `katalogSayfasi`), rehber `docs/rehber-yeni-sus.md`, `dukkan.susler` + `satinAl`/`susDurumu`, yer ve çizim `tezgah/susCiz.js` (`SUS_YERLERI`, `SUS_RENKLERI`), Katalog `TezgahSahnesi.katalogKur` (`katalog`, `susKutulari`); testler `susler.test.js`, `e2e/katalog.spec.js`.
- Halka hizala: `src/aletler/halka/` (`halkaKurallari` HALKA, `dondur`, `birak`; `halkaCiz` ImageData ile her açıda yeniden boyar, `PUSULA`, `asagi`); `durum.halka {acilar, kilitli}`; hasar `{tur:'kasa-cizik', halka}`.
- Dekor: `src/dekor/` → `alanlar.js` (`ALANLAR`, `IZGARA`, `BOYLAR`, `PENCERE_ICI`), `yerlesimKurallari.js` (`konumOner`, `yerlesebilirMi`, `yerlestir`, `susKonumu`), `DuzenleSahnesi.js`; `susOnizle` (susCiz.js); testler `yerlesim.test.js`, `e2e/duzenle.spec.js`, `e2e/yerlesim.spec.js`.
- Son test sayıları (PR 12 + pusula + katalog sayfaları + dekor): Vitest 456/456, Playwright 313/313.
- Dekor E kafe: `docs/dekorasyon/kafe/kafe_cizim.py` (her süs kendi tuvali, boy sınırı assert) → katalog, yerleşim ön izlemesi, `kafeSusler.js` (süs sözleşmesi biçiminde).

## Verimlilik önerileri (Sueda için)
- Denemede `?ekran=…` / `?dalga=N` kısayollarını kullan; her istekte tek mekanik iste; beğenmediğini nedeniyle söyle. Tam liste: `docs/hafiza/arsiv-7-oturum-15-16.md`.

## Oturum günlüğü (son oturumlar; öncekiler arşivde)
- **Oturum 1-16 (2026-12-05/07)**: altyapı, cam/rün/kumaş/metal köşeleri, müşteriler, ⌂ Tezgâh, Dalga seç. Özetler: `docs/hafiza/arsiv-7-oturum-15-16.md`.

### 2026-12-07/08 — Oturum 17: Özel müşterilerin kendi eşyaları (aynı dal, PR 12)
- Miğfer (Çekiç), kolye (yeni Sil + Wunjo), süpürge (Dikiş), fener (yeni Işık), telefon (Sil) eklendi, her biri önce kırmızı test; main (Dalga seç, sikke, katalog) birleştirildi. Ayrıntı arşivde.
- Sıradaki adım: Sueda süpürge, fener, telefonu dener; sonra fenerde camı onarma ya da PR 12 birleştirme.

- **Oturum 17 sikke (wuftog)**: altın sikke 10/6/3, Katalog + sayfalar + `yer` alanı + süs rehberi (PR 15, 23). Sıradaki: gerçek süsler dekorasyon konusundan gelince `SUSLER`'e. Ayrıntı arşiv 6 sonu.

### 2026-12-07 — Oturum 18: Büyülü pusula + Halka hizala (dal `claude/project-thread-3jpfqe`)
- Pusula + Halka hizala (Sueda kartta seçti, denedi: "güzel olmuş"); PR 15 (sikke) sonrası main birleştirildi (Teslim'e Ödeme satırı). Vitest 406/406, Playwright 285/285.
- Sıradaki adım: PR 14 birleşince Büyülü hançer + Bile (Sueda kartta seçti; yerelde hazır) yeni PR olarak açılır.

### 2026-12-08 — Oturum 19: Dekorasyon yapısı (dal `claude/project-thread-w8xcnf`, gece modu, PR 24)
- 97 ilham görseli 7 kategoriye ayrıldı (`dekorasyon/kategoriler.md`), ortak kurallar onaylandı; yerleştirme kuralları + Dükkânı düzenle ekranı + `dukkan.yerlesim` (önce testler); Sueda onayladı ("çok tatlı olmuş").
- Sıradaki adım: PR 24 birleşir; şeride "Düzenle" düğmesi; kategori süsleri `SUSLER`/`SUS_YERLERI`'ne birleştirilir.

### 2026-12-07 — Dekor E · Kafe köşesi (dal `claude/project-thread-17mozf`, gece modu)
- 14 kafe süsü kodla çizildi (8 küçük, 6 orta), veri JSON'u ve dükkânda ölçek ön izlemesi; oyun kodu değişmedi.
- Sıradaki adım: Sueda sabah katalog ve 8 kararı inceler; beğenilmeyen ❌, sonra 2. parti (atıştırmalık / renk varyantı).
