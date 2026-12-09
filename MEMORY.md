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
10. **Sormadan devam (Sueda, 2026-12-09):** bir iş bitince Sueda'ya sormadan plandaki sıradaki işe geç (ör. ⏸️ Sonra satırı); kararlarda kendi önerini uygula ve not al, yalnız gerçekten Sueda'ya ait seçimlerde sor.

**Tasarım ilkesi: ceza yok, yönlendirme var.** Hazırlık eksikse hamle kilitlenir ve ileti nedenini söyler (❌ eksik hazırlığa ceza KULLANILMAYACAK). **İstisna:** hamle yapılıp kötü yapılırsa (beceri hatası) sonuç kalıcı olabilir (ör. fazla sıkınca çatlak büyür).

Dil: Türkçe. İşaretler: ✅ İYİ/KULLANILACAK · 🧪 DENENİYOR / denemesi bekleniyor · ⏸️ İLERİDE / şimdilik seçilmedi · ❌ KÖTÜ / YANLIŞ / KULLANILMAYACAK (bir daha önerme).

**Arşiv:** `docs/hafiza/arsiv-1-oturum-1-9.md` (2026-12-06'ya kadarki tam dosya), `arsiv-2-…`, `arsiv-3-oturum-9c-12.md`, `arsiv-4-oturum-13.md`, `arsiv-5-oturum-13-14.md`, `arsiv-6-sabah-kararlari.md` (PR 12), `arsiv-7-oturum-15-16.md`, `arsiv-8-oturum-18.md`, `arsiv-9-oturum-20.md`, `arsiv-10-oturum-21.md`, `arsiv-11-oturum-23.md` (kalan 39 eşya, hikâye), `arsiv-13-oturum-24.md`, `arsiv-12-oturum-22.md`, `arsiv-14-oturum-24b.md`. Gerekince `grep` ile ara, baştan okuma.

---

## Oyun fikri
- Oyuncunun kendi **büyülü tamir dükkânı** var. Müşteriler içeri girmez; **pencereden** tamir edilecek eşyayı uzatır, oyuncu düzeltip geri verir. ⚠️ Kasiyer oyunu DEĞİL.
- Görünüm: **A · tezgâh arkasından**, **piksel sanat**. Motor: **Phaser 4 + düz JS + Vite**, kurallar saf JS (Vitest), ekran testi Playwright.
- Tezgâh 4 tamir köşesi, sırayla açılır: cam/kristal ✅ yapıldı, büyü/rün ✅ yapıldı, kâğıt/kumaş, metal/mekanik.
- Eşyalar: kristal küre (cam: İncele › Sabitle › Onar › Parlat › Ayak › Hazır), koruyucu tılsım (rün: Gelen › Rün › Hazır), iksir şişesi (cam: İncele › Sabitle › Onar › Doldur › Hazır). 50 eşyalık liste `docs/esya-listesi.md`.
- **Oyunun web adresi** (Chrome'da herkes açar; GitHub Pages, main'e her birleştirmede `.github/workflows/yayinla.yml` testleri geçirip `docs/yayin/playtest-index.html` + `oyun/src` yayınlar): https://suedasaygili.github.io/store-clerk-game/ (playtest: `?ekran=` yok sayılır, hep baştan); kısayollu deneme sürümü `…/deneme/?ekran=oda` (eski artifact: https://claude.ai/artifact/AkWDy6icNiBjtLCyHsXpZu)
- Deneme bağlantısı: https://claude.ai/artifact/LB2yB6KRwswbyPkQxwMWdk (kodu değiştirince yeniden yayınla; Vite'sız `index.html` + `src/`, Phaser jsDelivr'den). Özel eşyalar dalı (PR 12) kendi bağlantısında: https://claude.ai/artifact/QWUqEwkcj3VvvxsguRaGmV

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
- **Titizlik** (2. mekanik): oyuncu sözden anlar (titiz "İz istemem, lütfen dikkatli ol!", rahat "Ufak bir iz dert değil."); Teslim eşikleri rahat 2/4, normal 0/2, titiz 0/1 ✅.
- **Evcil hayvan** (Sueda 2026-12-09): çoğunlukla ortamı canlandırır + arada yardım (sabırsız müşteriyi oyalar, yatağa sikke bırakır); tür kedi/köpek/kurbağa sahiplenirken seçilir; örnekler `pet-ornekler/` yalnız ilham.
- **Zemin süsleri 4 yönlü** (PR 36): yeni zemin eşyası ön/sağ/arka/sol çizimiyle gelir (`DONUS_CIZIM` ya da `HER_YANDAN_AYNI`).
- **Altın sikke** (para 1. adım, Sueda kartta seçti 2026-12-07): ödeme ruh hâlinden mutlu 10 / memnun 6 / üzgün 3 (kayıp yok); Teslim panelinde "Ödeme: +N", Tezgâh'ta sağ üstte sayaç. Tasarım `docs/superpowers/specs/2026-12-07-altin-sikke-design.md`.

## 🧪 Sueda'nın denemesi bekleyenler / ⏸️ ileride
- ✅ 2026-12-07'ye kadarki her şey Sueda'nın denemesinden geçti (liste `arsiv-6-sabah-kararlari.md` sonunda); kolye, pusula ✅; süsler, raf dolu kilidi satırları `arsiv-13-oturum-24.md`.
- 🧪 Tuhaf telefon (Yabancı): Sil ekranında ekrandaki kahverengi leke; kısayol `?ekran=telefon`; görüntüler `kontroller/telefon-*.png`.
- 🧪 Büyülü fener (Mırnav): yeni **Işık** ekranı; ağı al, uçan ateşböceğine tıkla, fenere bırak (5 böcek); kısayol `?ekran=fener`; görüntüler `kontroller/fener-*.png`.
- 🧪 Uçan süpürge (Morla Teyze): Dikiş ekranında çalı demetinin yarığı zikzak bağlanır; kısayol `?ekran=supurge`; görüntüler `kontroller/supurge-*.png`.
- 🧪 **TEST EDİLMEDİ** Büyülü hançer + Bile: taşta basılı sürt, yükseklik = açı, dik = çentik. `?ekran=bile`, `kontroller/hancer-*.png`.
- ⏸️ Mağaza görünümü B (kesit kule; katlarla büyütme fikri), C izometrik; çizim/boyama tarzı.
- 🧪 Altın sikke: Teslim'de "Ödeme: +10", Pencereye dön › sonrası sağ üstte sayaç (`kontroller/sikke-teslim.png`, `sikke-sayac.png`).
- 🧪 **Kalan 39 eşya** (Oturum 23, Claude'un kararları): kısayollar `?ekran=kitap`, `kilic`, `asa`, `kum-incele`…; liste `arsiv-11-oturum-23.md`. Hikâyede dalga başına 2-4 yeni eşya.
- 🧪 **TEST EDİLMEDİ** Arka oda (Oturum 24, Claude'un kararları): "Arka oda ↻" ile yana dön; tabela 60 sikke; duvar/tavan/derin zemin (önlü arkalı, gölgeli); Düzenle'de "Arka oda ▸"; süs 90° döner (Çevir ⇄/R/sağ tık). `?ekran=oda`, `kontroller/oda-*.png`, `2026-12-09-arka-oda-design.md`.
- 🧪 **TEST EDİLMEDİ** Alet yükseltmesi (Oturum 25, Claude'un kararları): Katalog › Alet; altın kalem / büyük sünger / ipek bez. `?ekran=alet-katalog`, `altin-kalem`, `buyuk-sunger`, `ipek-bez`; `kontroller/yukseltme-*.png`, `2026-12-09-alet-yukseltmesi-design.md`.
- 🧪 **TEST EDİLMEDİ** Hediye paketi (yeni alet; Sueda kartta seçti, ayrıntı Claude'un): Katalog › Alet 128; tezgâhta Hazır'ın sağında kutu+makara; kurdele yatay+dikey çek, ortaya fiyonk; paketliye +4 bahşiş. `?ekran=paket`, `kontroller/paket-*.png`, `2026-12-09-hediye-paketi-design.md`.
- 🧪 **TEST EDİLMEDİ** Mini oyunlar 1. adım (Claude'un kararları): pencere boşalınca dalganın ziyaretçisi "♦ Oyun?"; kart: Oyna / Şimdi değil; Rün 21 (taşlar 1-11 ×2, ziyaretçi 17'de durur; kazan 12, berabere 4, kaybet 0). `?ekran=ziyaretci`, `run21`; `kontroller/ziyaretci-*.png`, `run21-*.png`; `2026-12-09-mini-oyunlar-design.md`.
- 🧪 **TEST EDİLMEDİ** Mini oyun 2-11 (Claude'un kararları, kurallar `2026-12-09-mini-oyunlar-design.md`): `?ekran=kazi-kazan`, `kristal-hafiza`, `uc-sise`, `buyulu-zar`, `yuksek-alcak`, `iksir-karistir`, `sikke-cevir` (riske yalnız ziyaretçinin 3'lük kesesi girer), `run-carki` (Durdur'dan 540° sonra durur), `kedi-kupasi` (sahiplenilen hayvan saklanır), `takas-pazarligi`; görüntüler `kontroller/`.
- ⏸️ Sonra (sırayla): kalan 1 mini oyun (Yıldız falı; liste `docs/mini-oyunlar-listesi.md`, referanslar `minioyun-referanslar/`) → odanın 2. genişletme seviyesi.
- 🧪 **Evcil hayvan** (10 görev bitti, PR 37): yatak alınınca kart; kedi 6 / köpek 4 / kurbağa 4 renk (kristal, ateş parıltılı); kurbağa önden 18×13 zıplar, yatağı nilüfer; kartta isteğe bağlı isim (klavyeyle, 12 harf). `?ekran=sahiplen`, `?ekran=pet`; `kontroller/pet-*.png`. Kedi ✅ ("çok tatlı"), pervaz 1,5 kat ✅; köpek ve kurbağa bekliyor.
- ⏸️ Depo / sandık, anahtar ("bi noktada hoş olabilir").

## 🌙 Sabah bakılacak

## Test dersleri (aynı hatayı tekrarlama)
- Eski dersler (cd X && komut, evaluate'e sabit gömme, balon yeri): `arsiv-13-oturum-24.md` sonunda.
**Yöntem** (konum, zaman, kilit, görünürlük, sahne geçişi dersleri: `arsiv-6-sabah-kararlari.md` sonunda)
- Önce test, kırmızısını gör, sonra kod. Hata bildirimini önce **kırmızı yanan** testle yeniden üret; yeşil başlayan test hatayı kanıtlamaz.
- Sürekli bir değerde "bitti" bandı varsa bandın iki yanındaki her aralığın bir çıkışı olmalı; sınır değerlerini (ör. %91) tek tek test et.
- Her yeni kuralda "bilerek boz" denemesi yap; bozmadan sonra kodu geri al ve **tüm testleri yeniden çalıştır** (eski ekran görüntüsüyle yanlış alarm yaşandı). Kırılmayan bozma her zaman eksik test demek değil: davranış gerçekten değişti mi bak.
- Kısa görsel olayı tek tetikleyici hareketle test et. Hareketli kamerada "tıklama boşa gitmeli"yi aynı karede tetikle.
- e2e süre/sürükleme, Pixelify "fl", Teslim paneli, yeni eşya listesi dersleri: `arsiv-10-oturum-21.md`.
- Sürükleme mekaniğinde baştan sor: "fare alandan çıkınca ne olur?", "iki hücre arasındaki boşluğa denk gelirse?", "yol başlangıca değerse?".
- Başlangıç durumu değişince testleri hazır durumla aç (`oyunuAc(page, '/?ekran=…')`); ekrana kilit eklerken ondan geçen tüm test kurulumlarını ara.
- Sil › Rün › Teslim zincirli yeni eşya e2e'leri (asa, ayna, maske, cep) 30 sn sınırında: main'de de düşüyor; `test.setTimeout` ile süre ver ya da zinciri kısalt.
- Döngü sınırını döngüde küçülen diziden okuma (`i < d.pencere.length`): "yeni dalgada korunur" testi yeni dalgaya hiç varmadan yeşil yandı; `while (pencere.length)` + önce `toEqual([])`.

**Phaser / tarayıcı**: dersler (maske, `scene.start` verisi, tekerlek, `snapshotPixel`, favicon, Vitest'te Phaser yok…) `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda.

**Piksel çizim**: dersler `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda (çizim işinde önce oku).

**Ortam** (Superdesign CLI ve GitHub App notları arşivde)
- Playwright bulutta: `PW_CHROMIUM=/opt/pw-browsers/chromium npm run e2e`; kendi betikte `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Sueda kendi bilgisayarında bir kez `npx playwright install chromium`.
- "Found another Vite dev process" → kendi Vite'ını kapat / `pkill -f vite`. Uzun e2e komutlarını böl ya da `timeout` ver. Arka planda `git stash` ile test çalıştırma.
- **MEMORY.md'ye birden çok oturum yazıyor:** yazmadan önce `git pull`/main ile birleştir, yazdıktan sonra `git diff` ile satırların gerçekten eklendiğini kontrol et. Çakışmada iki tarafın girdilerini birlikte tut.
- Vitest `console.log`'u göstermiyor: saf modüle hızlı bakış için `node --input-type=module -e "import …"`.
- Sueda'nın kısa geri bildirimini yorumlarken kartta onun cümlesini tekrar et; yanlış soruya verilen cevap yanlış işe götürür.

- Dosya dosya ya da paralel e2e'de her worktree'ye ayrı port (`pw-yerel.config.js`); Playwright çalışırken `src` düzenleme (sayfa yeniden yüklenir, zaman aşımı). Tam e2e ~28 dk: arka planda `--reporter=line` ile dosyaya yaz.
- Panel/alan dersleri (`seridiKur`, `calismaAlaniniKur` yeniden giriş, yeni alan türü) ve deneme bağlantısı: `arsiv-15-oturum-25.md`.
- Yeni `EKRANLAR` kısayolu eklerken `src/sahneler/kisayollar.js` ADLAR'a da ad ekle (kisayol.spec artık ad ve üst sınırı denetler).
- Mini oyun tıklama kuralında bekleyen durumdaki öğeye tıklamayı da test et (Kristal hafıza: bekleyen yanlış çiftin kartı yok sayılıyordu; e2e yakaladı, önce kapat sonra denetle).
- Evcil hayvan dersleri (derin zemin, `?ekran=pet` sabırsız müşteri, `kareBoya` '|', klavye kuyruğu, küçük kare dış çizgi, 100+ dosyalı bağlantı): `arsiv-14-oturum-24b.md`.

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
- Arka oda (`dekor/oda.js`, `odaCiz.js`, dönüş `donusCiz.js`) satırı: `arsiv-13-oturum-24.md`.
- Evcil hayvan: `src/pet/` → `petKurallari.js` (PET, TURLER, `yeniPet`, `petAdimi` hâl makinesi), `petCiz.js` (kareler palet anahtarlı, `petDokusu`), `petSahnede.js` (`petiKur`, derinlik, uyurken yatağın ön kenarı üstte), `pikselSekil.js` (elips/kutu + otomatik dış çizgi); yatak türe göre `susGorunumu(id, yon, { petTur })` (kurbağada nilüfer); eşyalar `veri/susler/pet.js`; testler `pet.test.js`, `petCiz.test.js`, `e2e/pet.spec.js`.
- Alet yükseltmesi: `veri/yukseltmeler.js` (`YUKSELTMELER`, `aletAyari(dukkan, alet, temel)`), kart çizimi `veri/yukseltmeCiz.js`, `dukkan.js` `yukseltmeAl`; kurallar isteğe bağlı `ayar` alır (`runSur`, `silSur`, `ov`); kısayol açılış verisi `ekranVerisi`.
- Hediye paketi: `aletler/paket/` (`paketKurallari.js` PAKET, `kurdeleCek`, `fiyonkBagla`, `teslimBahsisi`, `paketIletisi`; `PaketSahnesi.js` akışta yok, `gelen.paketIs`/`gelen.paket`); tezgâh `paketKutusu`, `hediyeKutusuDokusu`.
- Mini oyunlar: `src/miniOyun/` → `ziyaretciKurallari.js` (MINI_OYUNLAR `yapildi`/`sahne`, `oyunSirasi`, `dalganinOyunu`, `ziyaretciGorunurMu`, ODUL), `teklifKarti.js`, `run21/` (kurallar, çizim, `Run21Sahnesi`), `kaziKazan/`, `kristalHafiza/`, `ucSise/`, `buyuluZar/`, `yuksekAlcak/`, `iksirKaristir/`, `sikkeCevir/`, `runCarki/`, `kediKupasi/`, `takasPazarligi/` (her biri kurallar + çizim + sahne; `kartiKur`/`masayiKur` testler için); `dukkan.oyunSirasi` + `dukkan.ziyaretci` (yeni dalgada yenilenir). Yeni oyun: kurallar + sahne + `yapildi: true, sahne, davet` + kısayol (`hazirDurum` oyunu sabitler).
- Son test sayıları (Oturum 25): Vitest 875/875; tam Playwright koşulmadı (Oturum 24b: 438/444, yeniRun/yeniMetal 30 sn sınırı, main'de de).

## Verimlilik önerileri (Sueda için)
- Denemede `?ekran=…` / `?dalga=N` kısayollarını kullan; her istekte tek mekanik iste; beğenmediğini nedeniyle söyle. Tam liste: `docs/hafiza/arsiv-7-oturum-15-16.md`.

## Oturum günlüğü (son oturumlar; öncekiler arşivde)
- **Oturum 1-23 (2026-12-05/09)**: altyapı, köşeler, müşteriler, Dalga seç, özel eşyalar (PR 12), sikke + Katalog (PR 15, 23), pusula/hançer, dekorasyon (PR 24, 27), Pages (PR 28), Parlat toz eşiği 0,25 (Oturum 22), 39 eşya + hikâye (Oturum 23, PR 30, 32-35), arka oda (Oturum 24, PR 36). Özetler: `arsiv-7…` … `arsiv-12-oturum-22.md`.

- **Oturum 24b (2026-12-09)**: evcil hayvan (PR 37, birleşti): tasarım + 10 görev, kurbağa önden yeniden, isim koyma. Ayrıntı `arsiv-14-oturum-24b.md`.

### 2026-12-09 — Oturum 25: Alet yükseltmesi (dal `claude/project-thread-puxnal`)
- Kural 10 (sormadan plandan devam); alet yükseltmesi, hediye paketi (PR 39), mini oyunlar 1. adım (ziyaretçi + Rün 21). Ayrıntı `arsiv-15-oturum-25.md`.
- Gece modu: mini oyun 2-7 (Kazı kazan, Kristal hafıza, Üç şişe, Büyülü zar, Yüksek-alçak, İksir karıştır, Sikke çevir, Rün çarkı, Kedi kupası, Takas pazarlığı); Vitest 875/875, her oyunun e2e 4/4. Kısayol panelinde 10 düğme "undefined" yazıyordu ve üst çubuğa taşmıştı: 6 sütun, 760 px + ad testi.
- Sıradaki adım: Sueda `?ekran=paket`, `ziyaretci`, `kazi-kazan`, `kristal-hafiza`, `uc-sise`, `buyulu-zar`, `yuksek-alcak`, `iksir-karistir`, `sikke-cevir`, `run-carki`, `kedi-kupasi`, `takas-pazarligi` dener; Claude son mini oyun Yıldız falına geçer.
