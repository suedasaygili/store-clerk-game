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

**Arşiv:** `docs/hafiza/arsiv-1-oturum-1-9.md` (2026-12-06'ya kadarki tam dosya), `arsiv-2-…`, `arsiv-3-oturum-9c-12.md`, `arsiv-4-oturum-13.md`, `arsiv-5-oturum-13-14.md`, `arsiv-6-sabah-kararlari.md` (PR 12), `arsiv-7-oturum-15-16.md`, `arsiv-8-oturum-18.md`, `arsiv-9-oturum-20.md`, `arsiv-10-oturum-21.md`, `arsiv-11-oturum-23.md` (kalan 39 eşya, hikâye), `arsiv-13-oturum-24.md`, `arsiv-12-oturum-22.md`, `arsiv-14-oturum-24b.md`, `arsiv-15…`, `arsiv-16…`, `arsiv-17-oturum-26.md`, `arsiv-18-oturum-25b-27.md`, `arsiv-19-oturum-27-28.md`. Gerekince `grep` ile ara, baştan okuma.

---

## Oyun fikri
- Oyuncunun kendi **büyülü tamir dükkânı** var. Müşteriler içeri girmez; **pencereden** tamir edilecek eşyayı uzatır, oyuncu düzeltip geri verir. ⚠️ Kasiyer oyunu DEĞİL.
- Görünüm: **A · tezgâh arkasından**, **piksel sanat**. Motor: **Phaser 4 + düz JS + Vite**, kurallar saf JS (Vitest), ekran testi Playwright.
- Tezgâh 4 tamir köşesi, sırayla açılır: cam/kristal ✅ yapıldı, büyü/rün ✅ yapıldı, kâğıt/kumaş, metal/mekanik.
- Eşyalar: kristal küre (cam: İncele › Sabitle › Onar › Parlat › Ayak › Hazır), koruyucu tılsım (rün: Gelen › Rün › Hazır), iksir şişesi (cam: İncele › Sabitle › Onar › Doldur › Hazır). 50 eşyalık liste `docs/esya-listesi.md`.
- **Oyunun web adresi** (Chrome'da ve telefon tarayıcısında açılır, telefonda yatay; GitHub Pages, main'e her birleştirmede `.github/workflows/yayinla.yml` testleri geçirip `docs/yayin/playtest-index.html` + `oyun/src` yayınlar): https://suedasaygili.github.io/store-clerk-game/ (playtest: `?ekran=` yok sayılır, hep baştan); kısayollu deneme sürümü `…/deneme/?ekran=oda` (eski artifact: https://claude.ai/artifact/AkWDy6icNiBjtLCyHsXpZu)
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
- **Titizlik** (2. mekanik): oyuncu sözden anlar (titiz "İz istemem, lütfen dikkatli ol!", rahat "Ufak bir iz dert değil."); Teslim eşikleri rahat 2/4, normal 0/2, titiz 0/1 ✅.
- ✅ **Yazım rehberi** (Sueda 2026-12-11 "konuşmalar iyi olmuş"): konuşur gibi, somut, ton başına 3 varyant, fiş tırnaksız; alet ipuçları ✅; 🧪 mini oyun/dükkân yazıları (3. adım); `docs/yazim-rehberi.md`, denetim `dilDenetimi.test.js`.
- **Evcil hayvan** (Sueda 2026-12-09): çoğunlukla ortamı canlandırır + arada yardım (sabırsız müşteriyi oyalar, yatağa sikke bırakır); tür kedi/köpek/kurbağa sahiplenirken seçilir; örnekler `pet-ornekler/` yalnız ilham.
- **Zemin süsleri 4 yönlü** (PR 36): yeni zemin eşyası ön/sağ/arka/sol çizimiyle gelir (`DONUS_CIZIM` ya da `HER_YANDAN_AYNI`).
- **Müşteri hatırlaması** (Sueda kartta seçti 2026-12-11: herkese isim, bazıları geri gelir): türe göre ad, teslim deftere yazılır, yeni dalgada yer başına %25 defterden biri döner ve geçen tamiri anar; yalnız söz, ödeme aynı. Tasarım `2026-12-11-musteri-hatirlama-design.md`.
- **Pencere balonu** (Sueda 2026-12-11 "penceredeyken de balonda yazsın"): eşyasını uzatan müşterinin fiş sözü pencerenin solunda balonda; ilk gelişte 7 sn, sonra fare/parmak müşterinin üstündeyken (duvardaki süsleri kapatmasın, Claude'un kararı).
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
- 🧪 **TEST EDİLMEDİ** Arka oda (Oturum 24): `?ekran=oda`; tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** Alet yükseltmesi: `?ekran=alet-katalog`; tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** Hediye paketi: `?ekran=paket`; tam satır `arsiv-19-oturum-27-28.md`.
- ✅ **Mini oyunlar 1-12** (Sueda denedi 2026-12-11: "gayet iyi"): ziyaretçi teklifi + Rün 21 … Yıldız falı; kurallar `docs/mini-oyunlar-listesi.md`, `2026-12-09-mini-oyunlar-design.md`.
- 🧪 **TEST EDİLMEDİ** Çatı katı: `?ekran=cati`; tam satır `arsiv-19-oturum-27-28.md`.
- ⏸️ En sona (Sueda 2026-12-11): oyun bitince itch.io'da yayınla (HTML zip, önce Restricted deneme sayfası), depoyu gizli yap, deneme bağlantısını Pages'ten itch.io'ya taşı.
- ⏸️ Sonra: plan listesi bitti; yeni iş Sueda seçer. Oda genişletmesi (arka oda + çatı) yeterli, 3. oda şimdilik gerekmez (Sueda 2026-12-11).
- ✅ **Evcil hayvan** (PR 37): kedi, köpek, kurbağa Sueda'nın denemesinden geçti (2026-12-11); tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** Yan duvarlara süs (Oturum 27; 2026-12-11 yan duvarlar uzadı): `?ekran=yan-duvar`; tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** Müşteri hatırlaması (adlar ve sözler Claude'un): fiş "Nirel: Yine ben! İksir şişesi hâlâ pırıl pırıl."; özel müşteri 2-3. ziyarette Teslim'de geçen tamiri anar. `?ekran=donen-musteri`, `kontroller/donen-musteri-*.png`.
- 🧪 **Sandık** (Sueda 2026-12-11: anahtar hikâyeli ödül, sürpriz malzeme, birleştirip sat): tasarım onay bekliyor, `2026-12-11-sandik-design.md`.
- 🧪 **TEST EDİLMEDİ** Gitar + Cadılar koltukları: `?ekran=gitar-koltuk`; tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ (gerçek telefonda)** Telefonda oynama (Sueda 2026-12-10); tam satır `arsiv-19-oturum-27-28.md`.

## 🌙 Sabah bakılacak

## Test dersleri (aynı hatayı tekrarlama)
- Eski dersler (cd X && komut, evaluate'e sabit gömme, balon yeri): `arsiv-13-oturum-24.md` sonunda; sürükleme soruları, 30 sn zincirler, küçülen dizi döngüsü, worktree portu, EKRANLAR adı, mini oyun bekleyen tıklama: `arsiv-17-oturum-26.md`.
**Yöntem** (konum, zaman, kilit, görünürlük, sahne geçişi dersleri: `arsiv-6-sabah-kararlari.md` sonunda)
- Önce test, kırmızısını gör, sonra kod. Hata bildirimini önce **kırmızı yanan** testle yeniden üret; yeşil başlayan test hatayı kanıtlamaz.
- Sürekli bir değerde "bitti" bandı varsa bandın iki yanındaki her aralığın bir çıkışı olmalı; sınır değerlerini (ör. %91) tek tek test et.
- Her yeni kuralda "bilerek boz" denemesi yap; bozmadan sonra kodu geri al ve **tüm testleri yeniden çalıştır** (eski ekran görüntüsüyle yanlış alarm yaşandı). Kırılmayan bozma her zaman eksik test demek değil: davranış gerçekten değişti mi bak.
- Kısa görsel olayı tek tetikleyici hareketle test et. Hareketli kamerada "tıklama boşa gitmeli"yi aynı karede tetikle.
- e2e süre/sürükleme, Pixelify "fl", Teslim paneli, yeni eşya listesi dersleri: `arsiv-10-oturum-21.md`.
- Başlangıç durumu değişince testleri hazır durumla aç (`oyunuAc(page, '/?ekran=…')`); ekrana kilit eklerken ondan geçen tüm test kurulumlarını ara.

- Dokunmatik e2e: `page.touchscreen.tap` pointermove üretmez (kaydırma hatası yeşil yandı); parmak kaydırmayı CDP `Input.dispatchTouchEvent` ile yap. Ekran klavyesi = `page.keyboard.insertText`.
- Yayın önbelleği: Pages dosyaları 10 dk önbellekte; yayın artık `src-<commit>/` klasörüne gider, giriş kartı "Sürüm abc1234" gösterir: Sueda'nın gördüğü sürümü önce buradan doğrula.
- Yan duvar süsü sıkışık çizilir (bazı pikseller ekrana düşmez): e2e renk denetiminde `egikTestNoktasi` kullan, `test` pikseline körü körüne bakma.
- Tezgâh'ta `dk.*Kutusu` dünya koordinatı; ekran = `scene.ek(k)` (üst çubuk 72 px kaydırır), e2e fare hareketinde `ek` kullan.
- Fiş kâğıdı dar (Tezgâh): fişe yazı eklerken en kötü birleşimi (en uzun ad + baş + titizlik, her eşya) e2e'de ölç (`hatirlama.spec.js`); özel müşteri sözleri zaten uzun.
- Telefon denetimi: `npm run e2e:dokunmatik` bütün e2e'yi parmakla koşar (hover, sağ tık, teker yok). Fareye özgü kırmızılar beklenir (bakma, teker, sağ tık, incele.spec, 30 sn zincirleri).
**Phaser / tarayıcı**: dersler (maske, `scene.start` verisi, tekerlek, `snapshotPixel`, favicon, Vitest'te Phaser yok…) `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda.

**Piksel çizim**: dersler `docs/hafiza/arsiv-6-sabah-kararlari.md` sonunda (çizim işinde önce oku).

**Ortam** (Superdesign CLI ve GitHub App notları arşivde)
- Playwright bulutta: `PW_CHROMIUM=/opt/pw-browsers/chromium npm run e2e`; kendi betikte `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Sueda kendi bilgisayarında bir kez `npx playwright install chromium`.
- "Found another Vite dev process" → kendi Vite'ını kapat / `pkill -f vite`. Uzun e2e komutlarını böl ya da `timeout` ver. Arka planda `git stash` ile test çalıştırma.
- **MEMORY.md'ye birden çok oturum yazıyor:** yazmadan önce `git pull`/main ile birleştir, yazdıktan sonra `git diff` ile satırların gerçekten eklendiğini kontrol et. Çakışmada iki tarafın girdilerini birlikte tut.
- Vitest `console.log`'u göstermiyor: saf modüle hızlı bakış için `node --input-type=module -e "import …"`.
- Sueda'nın kısa geri bildirimini yorumlarken kartta onun cümlesini tekrar et; yanlış soruya verilen cevap yanlış işe götürür.

- Panel/alan dersleri (`seridiKur`, `calismaAlaniniKur` yeniden giriş, yeni alan türü) ve deneme bağlantısı: `arsiv-15-oturum-25.md`.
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
- Arka oda (`dekor/oda.js`, `odaCiz.js`, dönüş `donusCiz.js`) satırı: `arsiv-13-oturum-24.md`. Çatı katı: `oda.js` (CATI, `catiyiAc`, `TUM_ODA_ALANLARI`), `tezgah/catiCiz.js`, `BAKIS.cati` (y −520); Düzenle `bolge`.
- Evcil hayvan kod haritası (`src/pet/`, testler): `arsiv-17-oturum-26.md`.
- Alet yükseltmesi, hediye paketi (`aletler/paket/`) ve mini oyunlar (`src/miniOyun/`, yeni oyun ekleme yolu) satırları: `arsiv-16-oturum-25b.md` sonunda. Gitar/koltuk çizim betikleri: `arsiv-17-oturum-26.md`.
- Yan duvarlar: `oda.js` `YAN_DUVARLAR` (x ≥ 1000 sanal dikdörtgenler, `odaAlanlari`'nda), `dekor/yanDuvar.js` (izdüşüm, `susuYerindeBoya`, `egikTestNoktasi`); merdiven `catiCiz` `onPlan`; testler `yanDuvar.test.js`, `e2e/yanDuvar.spec.js`.
- Hatırlama: `src/musteri/hatirlama.js` (ISIMLER, adlariVer, teslimKaydi, defteriGuncelle, geriGelenleriSec, hatirlamaSozu, ozelHatirlamaEki); `dukkan.defter`; `dukkan.js` `konusanAdi`; testler `hatirlama.test.js`, `e2e/hatirlama.spec.js`.
- Telefon: `src/telefon/telefon.js` (`telefonKabugunuKur`: stil, #yanCevir, ilk dokunuşta `tamEkranIste`), main.js'te çağrılır; pet ismi gizli `#petAdi` input; testler `telefon.test.js`, `e2e/dokunmatik.spec.js`.
- Yazılar: `musteriTipleri.js` `TON_SOZLERI` (ton × 3, `tonSozleri(ton, varyant)`), fiş `dukkan.js` `fisSozu`, hatırlama `musteri/hatirlama.js`; denetim `testler/dilDenetimi.test.js`.
- Son test sayıları (Oturum 30): Vitest 937/937, tam e2e yeşil (yeniRun/yeniMetal/parlat/kısayol ~11 test 6 işçide yalnız 30 sn sınırında; `--timeout 120000` ile geçer); önceki (Oturum 29): Vitest 928/928; e2e hatırlama/teslim/kısayol/tezgâh/müşteri/eşya akışı ve 9 alet dosyası 155/155; tam Playwright koşulmadı (Oturum 24b: 438/444, yeniRun/yeniMetal 30 sn sınırı, main'de de).

## Verimlilik önerileri (Sueda için)
- Denemede `?ekran=…` / `?dalga=N` kısayollarını kullan; her istekte tek mekanik iste; beğenmediğini nedeniyle söyle. Tam liste: `docs/hafiza/arsiv-7-oturum-15-16.md`.

## Oturum günlüğü (son oturumlar; öncekiler arşivde)
- **Oturum 1-23 (2026-12-05/09)**: altyapı, köşeler, müşteriler, Dalga seç, özel eşyalar (PR 12), sikke + Katalog (PR 15, 23), pusula/hançer, dekorasyon (PR 24, 27), Pages (PR 28), Parlat toz eşiği 0,25 (Oturum 22), 39 eşya + hikâye (Oturum 23, PR 30, 32-35), arka oda (Oturum 24, PR 36), evcil hayvan (24b, PR 37), alet yükseltmesi + paket + mini oyunlar + çatı (25, PR 39; günlük `arsiv-15-oturum-25.md` sonunda), gitar + koltuk (25b, PR 40), telefonda oynama (26, PR 41-42), yan duvarlar (27, PR 43); günlükler `arsiv-18-oturum-25b-27.md`, `arsiv-19-oturum-27-28.md`. Özetler: `arsiv-7…` … `arsiv-12-oturum-22.md`.

### 2026-12-11 — Oturum 29: Müşteri hatırlaması (dal `claude/project-thread-l7heqw`)
- Herkese türüne göre ad; teslim deftere yazılır, yeni dalgada bazıları geri gelip geçen tamiri anar; özel müşteriler Teslim'de anar. Köpek ve kurbağa ✅.
- Ek: pencere balonu (PR 47).
- Sıradaki adım: Sueda `?ekran=donen-musteri` ve pencere balonunu dener, adları ve sözleri beğenmezse söyler.

### 2026-12-11 — Oturum 30: Samimi yazılar (dal `claude/project-thread-mt9bgh`, PR 45)
- 1-2. adım ✅ (müşteri konuşmaları, alet/eşya ipuçları; Sueda "iyi olmuş"); 3. adım mini oyun/dükkân/Düzenle/pet yazıları (34 satır); denetim `dilDenetimi.test.js` 8 test.
- Sıradaki adım: Sueda 3. adımı dener; yazılar bitti, yeni iş Sueda'nın seçimi.
