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

**Arşiv:** `docs/hafiza/arsiv-1-oturum-1-9.md` (2026-12-06'ya kadarki tam dosya), `arsiv-2-…`, `arsiv-3-oturum-9c-12.md`, `arsiv-4-oturum-13.md`, `arsiv-5-oturum-13-14.md`, `arsiv-6-sabah-kararlari.md`. Gerekince `grep` ile ara, baştan okuma.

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
- ✅ **Sueda denedi, onaylandı (2026-12-07, "hepsini denedim gayet iyi olmuş")**: iksir/Doldur, yüzük/Taş yuvası, pelerin/Dikiş, kalkan/Çekiç, miğfer, 130 müşteri + galeri, titizlik, ton, sabır, Orin ve özel müşteriler + hatıralar, fareyle/tekerlekle bakış, ⌂ Tezgâh, her aletin kendi ekranı, raf, Dalga seç, pelerin yakası.
- ✅ Lanetli kolye (Sil › Huzur/Wunjo): Sueda "kolye güzel olmuş".
- 🧪 Uçan süpürge (Morla Teyze): Dikiş ekranında çalı demetinin yarığı zikzak bağlanır; kısayol `?ekran=supurge`; görüntüler `kontroller/supurge-*.png`.
- ⏸️ Mağaza görünümü B (kesit kule; katlarla büyütme fikri), C izometrik; çizim/boyama tarzı.
- ⏸️ Depo / sandık, anahtar, para ("bi noktada hoş olabilir"; Sueda 2026-12-06: para sistemi ileride hedef olabilir).

## 🌙 Sabah bakılacak (Sueda yokken Claude'un kendi önerisiyle verdiği kararlar)
**Müşteri dalı (Oturum 10)**: Sueda yokken verilen 9 karar `docs/hafiza/arsiv-5-oturum-13-14.md` ve `arsiv-6-sabah-kararlari.md` içinde. Açık kalan: Teslim'de Orin'in asa küresi kırpılıyor; sıradan Ak büyücü Orin'e benziyor.
**Kalan 6 özel müşteri (Oturum 16)**
- Kendi eşyaları yokken her biri en yakın var olan eşyayı getirdi; şimdi sırayla gerçek eşyalarına geçiyor (miğfer ✓, kolye ✓, süpürge ✓). Tablo: özel müşteri tasarımı "Ek 2".
- Soluk Hanım bir kez gelir (dalga 6); Bay Tak sonsuz sabırlı (`sonsuzSabir`); Morla'nın kedisi sol omuzda (sağda "…" balonu örtüyordu).
- ✅ Özel müşterinin kendi eşyası **yalnız sahibiyle gelir** (Sueda kartta seçti): `OZEL_ESYALAR`, dalgada 6 eşyanın sonuna eklenir; sıra miğfer → kolye → süpürge → fener → telefon.
- ✅ Rünler gerçek rün tablolarından (Elder Futhark, bağ rünleri) seçilir; Sueda'nın tabloları `docs/referanslar/runler/`. Kolyede Huzur = Wunjo, lanet = ters Wunjo.
- ✅ Kolye: **Sil, sonra çiz** (Sueda kartta seçti). Sil sayıları Claude'un: sünger 30 px, parça 16 px, parça başına 150 px ovma; uzun hızlı çizgi yalnız süngerin içinden geçtiği kadar sayılır.
**Eşya dalı (Oturum 13)**: kararlar ve dalga uzunluğu notu `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda.
## Oturum günlüğü (son oturumlar; öncekiler arşivde)
- Oturum 1-15 ve 16 (Dalga seç): arşivde (`docs/hafiza/`).

### 2026-12-07 — Oturum 16: Kalan 6 özel müşteri (dal `claude/project-thread-vjfty8`)
- PR 6, 8, 11 main'de. 6 müşteri var olan eşyalarla eklendi (önce kırmızı test): veri, Bay Tak sonsuz sabır, 6 aksesuar, 6 duvar hatırası. Vitest 371/371, Playwright 264/264. Deneme bağlantısı yenilendi.
- Sıradaki adım: Sueda'nın denemesi (aksesuarlar, duvar, sözler) ve PR birleştirme; sonra eşya seçimi (yeni eşya mı, müşteri 5. adım mı).

### 2026-12-07 — Oturum 17: Özel müşterilerin kendi eşyaları (aynı dal, PR 12)
- Sueda: "önce eşyaları ekleyelim"; kartlarda "yalnız sahibiyle gelsin" ve kolye için "Sil, sonra çiz". **Büyülü miğfer** (Bay Tak, Çekiç) ve **lanetli kolye** (Soluk Hanım, yeni Sil + Huzur rünü) eklendi, önce kırmızı test. PR 13 (Dalga seç) main'den birleştirildi. Sueda dünden beri eklenen her şeyi denedi ve onayladı.
- **Uçan süpürge** (Morla, Dikiş ekranı `sekil:'supurge'`, sap + çalı demeti; Teslim'de de süpürge) eklendi, önce kırmızı test.
- Sıradaki adım: Sueda süpürgeyi dener; 4. eşya büyülü fener (Mırnav): yeni mekanik, önce tasarım.
