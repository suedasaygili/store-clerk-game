# MEMORY.md — Mostly Unbroken (eski geçici ad: Store Clerk Game)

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
10. **Sormadan devam (Sueda, 2026-12-09):** bir iş bitince Sueda'ya sormadan plandaki sıradaki işe geç (ör. ⏸️ Sonra satırı); kararlarda kendi önerini uygula ve not al, yalnız gerçekten Sueda'ya ait seçimlerde sor.

**Tasarım ilkesi: ceza yok, yönlendirme var.** Hazırlık eksikse hamle kilitlenir ve ileti nedenini söyler (❌ eksik hazırlığa ceza KULLANILMAYACAK). **İstisna:** hamle yapılıp kötü yapılırsa (beceri hatası) sonuç kalıcı olabilir (ör. fazla sıkınca çatlak büyür).

Dil: Türkçe. İşaretler: ✅ İYİ/KULLANILACAK · 🧪 DENENİYOR / denemesi bekleniyor · ⏸️ İLERİDE / şimdilik seçilmedi · ❌ KÖTÜ / YANLIŞ / KULLANILMAYACAK (bir daha önerme).

**Arşiv:** `docs/hafiza/arsiv-1-oturum-1-9.md` (2026-12-06'ya kadarki tam dosya), `arsiv-2-…`, `arsiv-3-oturum-9c-12.md`, `arsiv-4-oturum-13.md`, `arsiv-5-oturum-13-14.md`, `arsiv-6-sabah-kararlari.md` (PR 12), `arsiv-7-oturum-15-16.md`, `arsiv-8-oturum-18.md`, `arsiv-9-oturum-20.md`, `arsiv-10-oturum-21.md`, `arsiv-11-oturum-23.md` (kalan 39 eşya, hikâye), `arsiv-13-oturum-24.md`, `arsiv-12-oturum-22.md`, `arsiv-14-oturum-24b.md`, `arsiv-15…`, `arsiv-16…`, `arsiv-17-oturum-26.md`, `arsiv-18-oturum-25b-27.md`, `arsiv-19-oturum-27-28.md`, `arsiv-20-oturum-29-31.md`, `arsiv-21-oturum-31.md`, `arsiv-22-oturum-32.md`. Gerekince `grep` ile ara, baştan okuma.

---

## Oyun fikri
- Oyuncunun kendi **büyülü tamir dükkânı** var. Müşteriler içeri girmez; **pencereden** tamir edilecek eşyayı uzatır, oyuncu düzeltip geri verir. ⚠️ Kasiyer oyunu DEĞİL.
- Görünüm: **A · tezgâh arkasından**, **piksel sanat**. Motor: **Phaser 4 + düz JS + Vite**, kurallar saf JS (Vitest), ekran testi Playwright.
- Tezgâh 4 tamir köşesi, sırayla açılır: cam/kristal ✅ yapıldı, büyü/rün ✅ yapıldı, kâğıt/kumaş, metal/mekanik.
- Eşyalar: kristal küre (cam: İncele › Sabitle › Onar › Parlat › Ayak › Hazır), koruyucu tılsım (rün: Gelen › Rün › Hazır), iksir şişesi (cam: İncele › Sabitle › Onar › Doldur › Hazır). 50 eşyalık liste `docs/esya-listesi.md`.
- **Oyunun web adresi** (Chrome'da ve telefon tarayıcısında açılır, telefonda yatay; GitHub Pages, main'e her birleştirmede `.github/workflows/yayinla.yml` testleri geçirip `docs/yayin/playtest-index.html` + `oyun/src` yayınlar): https://suedasaygili.github.io/store-clerk-game/ (playtest: `?ekran=` yok sayılır, hep baştan); kısayollu deneme sürümü `…/deneme/?ekran=oda` (eski artifact: https://claude.ai/artifact/AkWDy6icNiBjtLCyHsXpZu)

## ❌ Bir daha önerme (tam liste)
- Kurbağayı yandan 14×10 çizmek — KÖTÜ (Sueda: "pek kurbağaya benzemiyor"); önden, iki iri gözlü çizim kullan.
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
| Evcil hayvanın eşya devirip iş çıkarması — KULLANILMAYACAK | Ceza ilkesine ters; önerilmedi, Sueda oyalama + sikke seçti |
| Arka odayı yan duvarsız, kaçış noktası tavanın üstünde çizmek — KÖTÜ | "Perspektif kayık"; tek kaçış noktası arka duvarın içinde, iki yan duvar ✅ |
| Arka odada süsleri tek zemin çizgisinde yan yana dizmek — KÖTÜ | "Dümdüz yan yana dizince çirkin"; derin zemin, önlü arkalı ✅ |
| Süs "çevirme"yi yatay ayna yapmak — YANLIŞ | "Tam 90 derece çevirmekti"; ön › sağ yan › arka › sol yan çizimi ✅ |
| Takılı huniyi şişe boynunun üstünde bütün olarak çizmek — KÖTÜ | Sueda: "huni şişenin içinde gözüksün"; koni ağızda, boru boyun camının ardında ✅ |
| Steam'de yayınlamak (şimdilik) — KULLANILMAYACAK | 100 dolar giriş ücreti; itch.io ✅ (Sueda 2026-12-12) |
| Ovma/bileme sesini kısa patlamalarla art arda çalmak — KÖTÜ | Sueda (telefonda): "taramalı gibi"; tek kesintisiz hışırtı, durunca söner ✅ (`SUREKLI_SESLER`) |
| Yönlendirme uyarılarına ("Önce çekici al" vb.) ses — KULLANILMAYACAK | Sueda 2026-12-15: "uyarılara sese gerek yok"; yalnız kalıcı iz (hasar) ses çıkarır |
| Şatafatlı/çeviri kokan müşteri sözleri ("Kader beni buraya getirdi", "Takdire şayan", her yerde "…", "Yine ben" tekrarı) — KÖTÜ | "Çok AI hissettiriyor"; `docs/yazim-rehberi.md` ✅ |

## ✅ Kesinleşen kararlar (kısa)
- Evcil hayvana isim (Sueda 2026-12-09): sahiplenme kartında yazılır, isteğe bağlı; iletiler adı söyler, isimsizse tür adı.
- **⌂ Tezgâh düğmesi** (Oturum 15): her istasyonda adım çubuğunun sağında; tek tıkla tezgâha döner, iş kaldığı yerde kalır; Teslim'de yok. Ortak kalıpta olduğu için yeni istasyonlar da kendiliğinden alır.
- **Ortak kalıp `AletEkrani`**: üstte adım çubuğu, solda çalışma alanı, sağda fiş + bilgi + Geri/İleri. Yeni alet yalnız `calismaAlaniniKur`, `bilgiPaneliniKur`, `bittiMi` yazar.
- **Yakın plan ekranları**: alete tıklayınca kendi ekranı açılır; tezgâh = genel bakış.
- **Küre aletleri** (İncele, Sabitle, Onar, Parlat, Ayak/Teslim kuralları, ✅): `arsiv-14-oturum-24b.md` sonunda.
- **Erken ✅ kararlar** (küre çizimi kodla, raf, iki bakış, eşya çizimi kataloğu, iksir şişesi önce, kusur bayrakları): `arsiv-14-oturum-24b.md` sonunda.
- **Deneme kısayolları** (KURAL): her yeni ekran `hazirDurumlar.js`'e (`EKRANLAR`, `hazirDurum`) eklenir, önce test; adres `?ekran=…`.
- **Yazı tipleri** (KURAL): yazı Pixelify Sans; rakamlar `class="sayi"` Press Start 2P 14 px (küçük yerde 12), `letter-spacing:1px; top:1px`.
- ✅ İksir şişesi + Doldur (Sueda beğendi, 2026-12-06): huniyi ağza tak (koni ağızda, boru boyunda), kaba basılı tut, yeşil bantta (%80-90) bırak; bandın üstünde bırakmak/taşırmak kalıcı leke. Kısayol `?ekran=doldur`.
- **Dekorasyon, süsler, müşteri tipleri, ton** (Oturum 8-20): ✅ ortak kurallar, Dükkânı düzenle, süs fiyatı 16/32/64/128 (❌ 20/45/90/160), raf+Kutu, 7 kategori, müşteri tipleri, 6 ton; tam satırlar `arsiv-11-oturum-23.md` sonunda.
- ✅ **Yazım rehberi** (Sueda 2026-12-11 "konuşmalar iyi olmuş"): konuşur gibi, somut, ton başına 3 varyant, fiş tırnaksız; alet ipuçları ✅; 🧪 mini oyun/dükkân yazıları (3. adım); `docs/yazim-rehberi.md`, denetim `dilDenetimi.test.js`.
- **Evcil hayvan** (Sueda 2026-12-09): çoğunlukla ortamı canlandırır + arada yardım (sabırsız müşteriyi oyalar, yatağa sikke bırakır); tür kedi/köpek/kurbağa sahiplenirken seçilir; örnekler `pet-ornekler/` yalnız ilham.
- **Zemin süsleri 4 yönlü** (PR 36): yeni zemin eşyası ön/sağ/arka/sol çizimiyle gelir (`DONUS_CIZIM` ya da `HER_YANDAN_AYNI`).
- ✅ Müşteri hatırlaması + pencere balonu (2026-12-11): tam satırlar `arsiv-20-oturum-29-31.md`.
- **Gün sonu** (Sueda 2026-12-11 "bayıldım"): gün = dalga; kazanılan sikke = teslim + bahşiş + vitrin + mini oyun + pet buluntusu (harcama düşülmez); geri gelen = defterden dönen ya da özel müşterinin 2.+ ziyareti. Tasarım `2026-12-11-gun-sonu-design.md`.
- **İngilizce** (Sueda 2026-12-12 "kitleyi arttırırız"; KURAL): kaynak Türkçe kalır, Türkçe metin sözlük anahtarı (`src/dil/en/*.js`); her yeni Türkçe yazıya İngilizce satırı eklenir, `dilKapsami.test.js` + `e2e/dil.spec.js` denetler. Tasarım `2026-12-15-ingilizce-design.md`.
- **Altın sikke** (para 1. adım, Sueda kartta seçti 2026-12-07): ödeme ruh hâlinden mutlu 10 / memnun 6 / üzgün 3 (kayıp yok); Teslim panelinde "Ödeme: +N", Tezgâh'ta sağ üstte sayaç. Tasarım `docs/superpowers/specs/2026-12-07-altin-sikke-design.md`.

## 🧪 Sueda'nın denemesi bekleyenler / ⏸️ ileride
- ✅ 2026-12-07'ye kadarki her şey Sueda'nın denemesinden geçti (liste `arsiv-6-sabah-kararlari.md` sonunda); kolye, pusula ✅; süsler, raf dolu kilidi satırları `arsiv-13-oturum-24.md`.
- 🧪 **TEST EDİLMEDİ** telefon (`?ekran=telefon`), fener (`fener`), süpürge (`supurge`), hançer (`bile`), sandık (`sandik`, `sandik-dolu`), altın sikke: tam satırlar `arsiv-22-oturum-32.md` sonunda.
- ⏸️ Mağaza görünümü B (kesit kule; katlarla büyütme fikri), C izometrik; çizim/boyama tarzı.
- 🧪 **Kalan 39 eşya** (Oturum 23, Claude'un kararları): kısayollar `?ekran=kitap`, `kilic`, `asa`, `kum-incele`…; liste `arsiv-11-oturum-23.md`. Hikâyede dalga başına 2-4 yeni eşya.
- ✅ **Mini oyunlar 1-12** (Sueda denedi 2026-12-11: "gayet iyi"): ziyaretçi teklifi + Rün 21 … Yıldız falı; kurallar `docs/mini-oyunlar-listesi.md`, `2026-12-09-mini-oyunlar-design.md`.
- 🧪 **TEST EDİLMEDİ** Müşteri hatırlaması: `?ekran=donen-musteri`; tam satır `arsiv-20-oturum-29-31.md`.
- ✅ **Oyunun adı: Mostly Unbroken** (Sueda 2026-12-15), alt başlık "a tiny magic repair shop"; hesaplar (2026-12-15 açıldı): Instagram @mostlyunbroken, TikTok @mostly_unbroken, Reddit u/mostlyunbroken; itch.io sırada. ❌ "No Refunds on Curses" KULLANILMAYACAK: itch.io'da "Cursed Outfitters: No Refunds" çok yakın.
- ⏸️ Tanıtım (Sueda 2026-12-15): sosyal medya planı Claude Doc "Sosyal medya tanıtım planı" (TikTok/Reels 8 video, Reddit, itch.io devlog, haftalık takvim); önerilen eklentiler Social Media Skills, Marketing, Marketing Prompt Hub (slop-guard).
- ⏸️ En sona (Sueda 2026-12-11): oyun bitince itch.io'da yayınla (HTML zip, önce Restricted deneme sayfası), depoyu gizli yap, deneme bağlantısını Pages'ten itch.io'ya taşı. Plan (2026-12-12): ücretsiz demo + aynı sayfada tam sürüm 2-3 dolar.
- ⏸️ Sonra: plan listesi bitti; yeni iş Sueda seçer. Oda genişletmesi (arka oda + çatı) yeterli, 3. oda şimdilik gerekmez (Sueda 2026-12-11).
- ⏸️ Video fikri (cogsmakesgames, Sueda 2026-12-15): süs koleksiyon defteri (kategori 3/11, set bitince hikâye/ödül açılır) + süse stil/malzeme seçimi; "dünya canlı, süs angarya değil".
- ⏸️ Video fikri (Job Site: Electrician, 2026-12-15): metal köşesine "Devre" ekranı; parçayı raya tak, tel bağla, kolu kaldırınca yansın.
- ✅ **Evcil hayvan** (PR 37): kedi, köpek, kurbağa Sueda'nın denemesinden geçti (2026-12-11); tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** (tam satırlar `arsiv-20-oturum-29-31.md` sonunda): arka oda `?ekran=oda`, alet yükseltmesi `alet-katalog`, hediye paketi `paket`, çatı `cati`, yan duvar `yan-duvar`, gitar + koltuk `gitar-koltuk`.
- ✅ İlk gün rehberi + köşe tabelaları (Sueda "güzel olmuş", PR 50): `?ekran=rehber`; tam satır `arsiv-22-oturum-32.md`.
- 🧪 **TEST EDİLMEDİ** İngilizce (Oturum 34, çeviriler Claude'un): Tezgâh üst çubuğunda "TR | EN", giriş kartında "Türkçe | English"; tarayıcı Türkçe değilse İngilizce açılır. Dene: `…/deneme/?dil=en`; görüntüler `kontroller/ingilizce-*.png`.
- 🧪 **TEST EDİLMEDİ** Gün sonu kartı (Oturum 32, sözler Claude'un): günün son teslimiyle dönünce "N. gün bitti", tamir, kazanılan sikke, geri gelenler; "Yeni güne başla ›". `?ekran=gun-sonu`, `kontroller/gun-sonu.png`.
- 🧪 **TEST EDİLMEDİ** Ses ve müzik (Oturum 36, sesler/müzik Claude'un): Web Audio ile kodla üretilir (dosya yok); sakin müzik kutusu döngüsü ilk tıklamada başlar; üst çubukta hoparlör düğmesi + M tuşu aç/kapa (seçim saklanır); Sueda 2026-12-15 "gayet iyi"; hata (kalıcı iz) sesleri eklendi: çatlama, çizik, damla, tok. Tam liste `docs/ses-listesi.md`.
- 🧪 **TEST EDİLMEDİ (gerçek telefonda)** Telefonda oynama (Sueda 2026-12-10); tam satır `arsiv-19-oturum-27-28.md`.

## 🌙 Sabah bakılacak

## Test dersleri (aynı hatayı tekrarlama)
- Dokunmatik e2e, panel/alan, evcil hayvan dersleri: `arsiv-22-oturum-32.md` sonunda.
- Eski dersler (cd X && komut, evaluate'e sabit gömme, balon yeri): `arsiv-13-oturum-24.md` sonunda; sürükleme soruları, 30 sn zincirler, küçülen dizi döngüsü, worktree portu, EKRANLAR adı, mini oyun bekleyen tıklama: `arsiv-17-oturum-26.md`.
**Yöntem** (konum, zaman, kilit, görünürlük, sahne geçişi dersleri: `arsiv-6-sabah-kararlari.md` sonunda)
- Önce test, kırmızısını gör, sonra kod. Hata bildirimini önce **kırmızı yanan** testle yeniden üret; yeşil başlayan test hatayı kanıtlamaz.
- Sürekli bir değerde "bitti" bandı varsa bandın iki yanındaki her aralığın bir çıkışı olmalı; sınır değerlerini (ör. %91) tek tek test et.
- Her yeni kuralda "bilerek boz" denemesi yap; bozmadan sonra kodu geri al ve **tüm testleri yeniden çalıştır** (eski ekran görüntüsüyle yanlış alarm yaşandı). Kırılmayan bozma her zaman eksik test demek değil: davranış gerçekten değişti mi bak.
- Kısa görsel olayı tek tetikleyici hareketle test et. Hareketli kamerada "tıklama boşa gitmeli"yi aynı karede tetikle.
- e2e süre/sürükleme, Pixelify "fl", Teslim paneli, yeni eşya listesi dersleri: `arsiv-10-oturum-21.md`.
- Yeni oyuna şey eklenince (rehber) `oyunuAc(page)` ile düz ileti bekleyen eski testler kırılır: onları `/?dalga=1` ile aç.
- Başlangıç durumu değişince testleri hazır durumla aç (`oyunuAc(page, '/?ekran=…')`); ekrana kilit eklerken ondan geçen tüm test kurulumlarını ara.

- Yayın önbelleği: Pages dosyaları 10 dk önbellekte; yayın artık `src-<commit>/` klasörüne gider, giriş kartı "Sürüm abc1234" gösterir: Sueda'nın gördüğü sürümü önce buradan doğrula.
**Phaser / tarayıcı**: dersler (maske, `scene.start` verisi, tekerlek, `snapshotPixel`, favicon, Vitest'te Phaser yok…) `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda.

**Piksel çizim**: dersler `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda (çizim işinde önce oku).

**Ortam** (Superdesign CLI ve GitHub App notları arşivde)
- Playwright bulutta: `PW_CHROMIUM=/opt/pw-browsers/chromium npm run e2e`; kendi betikte `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Sueda kendi bilgisayarında bir kez `npx playwright install chromium`.
- "Found another Vite dev process" → kendi Vite'ını kapat / `pkill -f vite`. Uzun e2e komutlarını böl ya da `timeout` ver. Arka planda `git stash` ile test çalıştırma.
- **MEMORY.md'ye birden çok oturum yazıyor:** yazmadan önce `git pull`/main ile birleştir, yazdıktan sonra `git diff` ile satırların gerçekten eklendiğini kontrol et. Çakışmada iki tarafın girdilerini birlikte tut.
- Vitest `console.log`'u göstermiyor: saf modüle hızlı bakış için `node --input-type=module -e "import …"`.
- Sandıktaki iş yeni dalgaya geçince özel müşteri dalgası kayar: işin dalgasını `gelen.dalga`'da sakla (`isinDalgasi`), yoksa Orin'in anahtarı kaybolurdu.
- e2e'de gerçek Web Audio kapalı (`temel.js` `__sesMotoruKapali`; yalnız `ses.spec.js` açar): açıkken uzun testler zaman aşımına düştü; çalınanlar yine `__ses.calinanlar`'da.
- Phaser sahne nesnesi her girişte yeniden kullanılır: `create()`'te "önceki değer"e bakan alanları (ör. `ileriAcik`) sıfırla.
- Playwright tarayıcısı `en-US` açılır: dil tarayıcıdan seçildiği için `playwright.config.js` `locale: 'tr-TR'`; İngilizce testler `?dil=en` verir.
- Çeviri kalıbında `{ad}` gibi yer tutucu cümleleri yutabilir: sayı için `{n}`, `{a}`, `{b}` kullan (yalnız rakam yakalar).
- Sueda'nın kısa geri bildirimini yorumlarken kartta onun cümlesini tekrar et; yanlış soruya verilen cevap yanlış işe götürür.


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
- Özel müşteriler: `veri/ozelMusteriler.js` (OZEL_MUSTERILER), `dukkan.hikaye`, `ozelSoz(durum)`; ayrıntı arşivde.
- Sikke, Süsler/Katalog, Dekor yerleşimi, yeni eşyalar satırları: `docs/hafiza/arsiv-13-oturum-24.md`.
- Sil, Işık, Halka, dalga kısayolu, özel eşya/müşteri ekleme, süs taslakları satırları: `docs/hafiza/arsiv-12-oturum-22.md` sonunda.
- Arka oda (`dekor/oda.js`, `odaCiz.js`, dönüş `donusCiz.js`) satırı: `arsiv-13-oturum-24.md`. Çatı katı: `oda.js` (CATI, `catiyiAc`, `TUM_ODA_ALANLARI`), `tezgah/catiCiz.js`, `BAKIS.cati` (y −520); Düzenle `bolge`.
- Evcil hayvan kod haritası (`src/pet/`, testler): `arsiv-17-oturum-26.md`.
- Alet yükseltmesi, hediye paketi (`aletler/paket/`) ve mini oyunlar (`src/miniOyun/`, yeni oyun ekleme yolu) satırları: `arsiv-16-oturum-25b.md` sonunda. Gitar/koltuk çizim betikleri: `arsiv-17-oturum-26.md`.
- Yan duvarlar: `oda.js` `YAN_DUVARLAR` (x ≥ 1000 sanal dikdörtgenler, `odaAlanlari`'nda), `dekor/yanDuvar.js` (izdüşüm, `susuYerindeBoya`, `egikTestNoktasi`); merdiven `catiCiz` `onPlan`; testler `yanDuvar.test.js`, `e2e/yanDuvar.spec.js`.
- Sandık: `src/sandik/` (`sandikKurallari.js` anahtar/saklama/malzeme/birleştir/vitrin, `sandikCiz.js`, `SandikSahnesi.js`); `dukkan.sandik = { anahtar, esyalar, malzemeler, tilsimlar, vitrin }`; testler `sandik.test.js`, `e2e/sandik.spec.js`.
- Gün sonu: `src/tezgah/gunSonu.js` (yeniGun, gunuIsle, kazancEkle, gunSonuSozu, donenYazisi), `dukkan.gun`/`gunSonu`, `teslimEt` + `gunSonuKapat`, kart `gunSonuKarti.js`; testler `gunSonu.test.js`, `e2e/gunSonu.spec.js`.
- İlk gün rehberi kod haritası (`src/rehber/`, testler `rehber.test.js`, `e2e/rehber.spec.js`): `arsiv-22-oturum-32.md`.
- Dil: `src/dil/dil.js` saf çevirmen, `etkinDil.js` (`setText` yaması), `dilSecici.js`, `en/*.js` sözlük, `kalip/sigdir.js`; kalıp işaretleri ve `DIL_TARAMA=1` tasarım belgesinde.
- Ses: `src/ses/sesKurallari.js` (saf: ayar, `SESLER` tarifleri, `calinsinMi`, `sikkeArttiMi`, `muzikNotalari`), `sesMotoru.js` (Web Audio, `sesCal(ad)`, `window.__ses`), `SesSahnesi.js` (en üstte, `active: true`; sahne `sesDugmesiYeri` ile taşır/gizler); `duzen.js` `SES_DUGMESI`; testler `ses.test.js`, `e2e/ses.spec.js`.
- Hatırlama, telefon, yazılar kod haritası satırları: `arsiv-20-oturum-29-31.md`.
- Son test sayıları (Oturum 36, ses + dil birleşince): Vitest 1032/1032; e2e 604/605 (oda.spec Çevir testi tam koşuda bir kez kırıldı, tek başına geçti). Öncekiler `arsiv-21-oturum-31.md`.

## Verimlilik önerileri (Sueda için)
- Instagram/TikTok bağlantısı Claude'a açılmaz; ekran kaydı (10-30 sn) + "şunu beğendim" satırı gönder, kareler çıkarılıp incelenir.
- Denemede `?ekran=…` / `?dalga=N` kısayollarını kullan; her istekte tek mekanik iste; beğenmediğini nedeniyle söyle. Tam liste: `docs/hafiza/arsiv-7-oturum-15-16.md`.

## Oturum günlüğü (son oturumlar; öncekiler arşivde)
- **Oturum 1-33**: özet satırı ve PR listesi `arsiv-21-oturum-31.md` sonunda; günlükler `arsiv-7…` … `arsiv-22`.

### 2026-12-15 — Oturum 34: İngilizce dil seçeneği (dal `claude/project-thread-c5xhft`)
- Bütün oyun İngilizce (~1900 yazı, Claude'un çevirisi): tek noktadan çeviri, Tezgâh'ta "TR | EN", giriş kartında seçim; 50 ekranda ve veri dosyalarında eksik yok, 596 e2e İngilizce taranıp oynanış eksikleri kapatıldı.
- Sıradaki adım: Sueda PR'ı birleştirir, `…/deneme/?dil=en` ile dener; beğenmediği İngilizce sözleri söyler. Sonra ses ve müzik (paralel iş).

### 2026-12-15 — Oturum 35: Instagram video fikirleri (dal `claude/project-thread-j8tzot`)
- Sueda iki ekran kaydı gönderdi; kareler ffmpeg ile çıkarılıp incelendi (Instagram bağlantısı doğrudan açılmıyor). İki fikir ⏸️ olarak not alındı, kod yok.
- Sıradaki adım: Oturum 34'teki gibi (İngilizce denemesi, sonra ses ve müzik); video fikirleri Sueda isteyince.

### 2026-12-15 — Oturum 36: Ses ve müzik (dal `claude/project-thread-5v7c5a`)
- Web Audio ile dosyasız sesler + sakin müzik döngüsü; hoparlör düğmesi (⌂ Tezgâh 150→124 daraldı, Arka oda sola kaydı) ve M tuşu. itch.io demo planı + Steam ❌ notu eklendi.
- PR 53 birleşti ve yayında; yayın PR 54-55 sonrası sürüm denetimi yüzünden kırıktı, bu PR düzeltti. Sıradaki adım: Sueda sesi dinler (ses seviyesi, müzik sıkıyor mu); sonra kapı zili gibi ek sesler.
