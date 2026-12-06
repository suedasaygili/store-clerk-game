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

### Tasarım ilkesi: ceza yok, yönlendirme var (Sueda, 2026-12-05)
Oyuncu **hazırlığı eksikken** bir hamle yapmaya kalktığında oyun onu cezalandırmaz; hamleyi kilitler ve ne yapması gerektiğini söyler (ör. Sabitle'de kol, kusurlar çenelerden uzaklaşmadan ve pedler takılmadan çekilemez, ileti nedenini yazar). Sueda: "ceza istemem iyi yapmışsın". ❌ Eksik hazırlığa ceza (hasar, puan kesme) KULLANILMAYACAK.
**İstisna, beceri hatası (Sueda'nın kararı, 2026-12-05):** oyuncu hamleyi yapıp kötü yaparsa sonucu kalıcı olabilir. Sabitle'de fazla sıkınca çatlak kalıcı büyür ve ileride kalite yıldızını düşürür ("Kalıcı büyüme kalsın" seçildi; "sadece uyarı" seçilmedi). Kısaca: hazırlık eksikse kilitle ve yönlendir, beceri hatasıysa sonuç gerçek olsun.

Dil: Türkçe.

---

## İşaret sözlüğü

- ✅ **İYİ / KULLANILACAK**: denendi, beğenildi.
- 🧪 **DENENİYOR**: henüz karar verilmedi.
- ❌ **KÖTÜ**: denendi, beğenilmedi.
- ❌ **YANLIŞ**: hatalı çalıştı ya da yanlış yaklaşımdı.
- ❌ **KULLANILMAYACAK**: bir daha önerme.

---

## Oyun fikri (Sueda, 2026-12-05)

- Oyuncunun **kendine ait bir mağazası** var.
- Müşteriler mağazaya **içeri girmiyor**; bir **açıklıktan** (pencere/tezgâh boşluğu) **düzeltilmesini istedikleri bir şeyi** uzatıyorlar.
- Oyuncu bu eşyaları düzeltip geri veriyor (tamir dükkânı mantığı).
- ⚠️ Kasiyer oyunu DEĞİL.
- Sıra: önce **mağaza tasarımı**, oyun kodu sonra. Direkt oyunu yapma.

---


## Sabah bakılacak: gece Claude'un kendi verdiği kararlar (Sueda, 2026-12-05 gecesi "sormadan ilerle")
Beğenmediğini söyle; ❌ olarak işaretleyip değiştiririm.
- Ayak: ayak **3 kat büyük** görünür, çatlak kolu 60 px. Kalem ucu **24 px** (cömert). Çatlak 10 px aralıklı parçalara bölünür; yaklaşan parça kalıcı dolar; sıra, hız, ısı yok.
- Ayak: kalem keçenin sağ altında; eli boşken ayağa basınca "Önce tutkal kalemini al".
- Ayak: üstte kürenin alt kenarı açık mavi cam olarak görünür (büyütülmüş).
- Parlat: İleri düğmesi artık "Ayak ›"; bitince ileti "Küre pırıl pırıl: sıra ayakta". Bitince eski uyarı ("Fazla ovdun") silinir, başarı iletisi görünür.
- Adım çubuğu 7 adım: … › Parlat › **Ayak** › Hazır.
- Teslim: müşteri tepkisi yalnızca kalıcı izlere bakar: 0 → mutlu, 1–2 → memnun ("Ama…" + gözlem), 3+ → üzgün. Gözlem her iz türü için bir kez. Üstte konuşma balonu + 12×12 piksel yüz; küre ayağında, dikişler altın, eli boşken sürükleyip çevrilebilir.
- Teslim: "Yeni müşteri ›" oyunu sıfırlar ve Tezgâh'a döner (şimdilik aynı kristal küre gelir).
- Tezgâh'taki deneme kısayolları: başlık üstte, 6 düğme tek sırada (Teslim eklendi).
- Tezgâh: müşteri pencereden kristal küreyi uzatır; küreye tıklayınca gelen tepsisine geçer ve İncele açılır (önceden İleri hep açıktı). Önde 4 köşe (cam açık, üçü kilitli, tıklayınca söyler). Solda sıradaki eşyalar rafı (süs), sağda kapalı dolap. Deneme kısayolları sağ panelde 3×2.
- **Rün köşesi + yeni eşya (Oturum 6):** eşya **koruyucu tılsım** (listeden 35). Neden: rün köşesine en doğrudan uyan, kusuru tek ve anlaşılır, düz disk (döndürme gerekmez). Elenenler: asa (dar ekran), büyü kitabı/parşömen (kâğıt köşesi), yüzük (ince işçilik).
- Tılsımın akışı **Gelen › Rün › Hazır** (3 adım); büyüteç/kıskaç yok, sönük rünler zaten görünüyor.
- Müşteri sırası: kristal küre → koruyucu tılsım → yine küre ("Yeni müşteri ›" sıradakini getirir). Eşya seçme menüsü yok.
- Rün ekranı: 3 rün (Koruma, Işık, Bağ), 6 çizgi. Rün kalemi (tıkla al, keçeye tıkla bırak). **Çizgiler sırayla ve yönüyle**: yalnızca sıradaki parça yanar, başında parlayan sarı nokta. Her çizgi ayrı bir sürüş: çizgi bitince kalemi kaldırıp parlayan noktaya basmak gerekir (yol üstündeki başlangıca kendiliğinden atlanmasın diye). Kalem ucu 22 px, parça 12 px; kalıcı iz/ceza yok. Yanlış yerde ileti "Parlayan noktadan başla: rünler sırayla çizilir".
- Rün köşesi Tezgâh'ta artık açık (ahşap), aletleri: rün kalemi, ışık mürekkebi şişesi, taş tabla. Kâğıt ve mekanik kilitli.
- Teslim tılsımda: bütün rünler yanan tılsım, müşteri "Rünler yine parlıyor! …"; Teslim satırları eşyanın verisinden.
- Deneme kısayolları 4 sütun × 2 satır, yeni "Rün ›" (`?ekran=run`). "Teslim ›" kısayolu hep kristal küreyle açılır.

**Sueda'nın cevabı (2026-12-06 sabahı):** 1 Ayak ✅ uygun · 2 Teslim tepkisi ✅ uygun · 3 tılsım akışı (Gelen › Rün › Hazır) ✅ uygun, ama birden fazla eşya varsa eşya seçilebilsin · 4 müşteri sırası ❌ KULLANILMAYACAK (sırayla otomatik gelen eşya) → eşyalar rafa konur, raftan seçilir ✅ uygulandı · 5 rün çizgisinin tek yönde çizilmesi ❌ KULLANILMAYACAK → çizgi istenen ucundan çizilir ✅ uygulandı · 6 Tezgâh ✅ uygun (sonra yeni geri bildirimle değişti, aşağıda).

## Denenenler ve durumları

| Tarih | Ne denendi | Durum | Neden / not |
|---|---|---|---|
| 2026-12-05 | Depo içinde MEMORY.md + CLAUDE.md ile hafıza tutma | 🧪 DENENİYOR | İlk kurulum |
| 2026-12-05 | "Store clerk" = kasiyer oyunu yorumu | ❌ YANLIŞ | Sueda kasiyer oyunu kastetmedi; oyuncunun kendi mağazası var, müşteriler bir açıklıktan tamir edilecek eşya veriyor (bkz. Oyun fikri) |
| 2026-12-05 | Mağaza görünümü A: tezgâh arkasından (sabit sahne, pencere ortada) | ✅ İYİ / KULLANILACAK | Sueda seçti; adım adım öğrenmeye en uygun |
| 2026-12-05 | Mağaza görünümü B (kesit kule) ve C (izometrik oda) | ⏸️ ŞİMDİLİK SEÇİLMEDİ | Kötü değil; B ileride dükkânı katlarla büyütmek için fikir olabilir |
| 2026-12-05 | Çizim tarzı: piksel sanat | ✅ İYİ / KULLANILACAK | Sueda seçti |
| 2026-12-05 | Tezgâhı 4 tamir köşesine bölmek (cam, rün, kâğıt/kumaş, mekanik), sırayla açmak | ✅ İYİ / KULLANILACAK | Sueda onayladı |
| 2026-12-05 | Adım 1 sürüm 1: aletleri tezgâha serpiştirmek | ❌ KÖTÜ | Sueda: "tezgâh dağınık duruyor". Aletleri rastgele yerleştirme |
| 2026-12-05 | Adım 1 sürüm 2: aletler iş akışı sırasıyla tek hatta (gelen tepsi → incele → sabitle → onar → parlat → hazır tepsi), malzemeler kullanıldığı aletin arkasında | ✅ İYİ (kabul) | Sueda: hâlâ dar ama sorun değil, çünkü her alet kendi yakın plan ekranında kullanılacak |
| 2026-12-05 | Her alete tıklayınca o alete özel yakın plan ekranı açılması | ✅ İYİ / KULLANILACAK | Sueda'nın fikri. Tezgâh = genel bakış, iş yakın planda yapılır |
| 2026-12-05 | Sabitle'de döndürme hedefi: çeneler hiçbir kusura basmasın (B: büyük çatlak öne baksın seçilmedi) | ✅ İYİ / KULLANILACAK | Sueda seçti. Taslaktaki "çatlağı yukarı getir" yalnızca yatay dönen kürede yapılamıyordu |
| 2026-12-05 | Kristal kürenin piksel çizimi (kodla boyanan, dönen sis, sabit ışık, oymalı ayak) | ✅ İYİ / KULLANILACAK | Sueda: "çok güzel olmuş". Diğer eşyalar da aynı yöntemle çizilebilir |
| 2026-12-05 | İncele ekranı oynanabilir (Phaser 4, büyüteç + maske + küreyi küre üstünden tutup çevirme) | ✅ İYİ / KULLANILACAK | Sueda: "evet böyle iyi" |
| 2026-12-05 | Küreyi çevirme: sürükleyerek döndürme (seçenekler: ön/arka düğmesi, 4 yüz) | ✅ İYİ / KULLANILACAK | Sueda: "küreyi çevirip arkasına bakamıyoruz" → sürükleyerek döndürmeyi seçti. Sabitle'de de aynı mekanik kullanılacak |
| 2026-12-05 | Bulunan kusur mercek uzaklaşınca gizlensin mi | ❌ KULLANILMAYACAK | Sueda: bulunan kusurlar hep görünür "kalsın" |
| 2026-12-05 | Yakın plan 1 · İncele (büyüteç): mercek gezdirince çatlak/sızıntı bulguları listeye eklenir; ortak kalıp: üstte adım çubuğu, solda çalışma alanı, sağda müşteri fişi + bulgular + Geri/İleri | ✅ İYİ / KULLANILACAK | Sueda: "çok iyi olmuş" |
| 2026-12-05 | Yakın plan 2 · Sabitle (kıskaç): eşyayı döndürüp çatlağı yukarı getir, kolla sık; sıkma gücü çubuğunda yeşil alanda kal (gevşek = kayar, fazla = çatlak büyür) | 🧪 DENENİYOR | Sarı ok rengi düzeltildi |
| 2026-12-05 | Teslim et (pencere): eşya hazır tepsiden uzatılır; müşteri tepkisi (gülümseme, kalp, söz), tamir kalitesi yıldızı (5 üzerinden), ödeme = ücret + memnuniyet bahşişi; "Sıradaki müşteri" düğmesi | ✅ İYİ | Sueda (2026-12-06): "ikisi de uygun". Not: oyundaki Teslim, Sueda'nın 3A kararıyla para/yıldızsız sözlü tepki |
| 2026-12-05 | Yakın plan 4 · Parlat (kristal tozu): toz serp, bezle dairesel ov; toz mor büyü sızıntısını mühürler; berraklık çubuğu %90'a gelince biter, aynı yeri çok ovalarsan yüzey çizilir | ✅ İYİ | Sueda (2026-12-06): "ikisi de uygun" |
| 2026-12-05 | Yakın plan 3 · Onar (büyülü alev): alevi çatlakta gezdir, ısı çubuğunda turuncu "erime" alanında tut (kırmızı = yeni çatlak); maşayla cam parçası tak | ✅ İYİ / KULLANILACAK | Oynanabilir sürüm (Oturum 4); düzeltmelerden sonra Sueda: "tamam devam et" |
| 2026-12-05 | Onar: basılı tutunca ısıt, gevşekken alev yok, maşadaki parça fareyle gelir | ✅ İYİ / KULLANILACAK | Sueda onayladı |
| 2026-12-05 | Onar: alevin fareyi hep izlemesi (üzerine gelince yanar) | ❌ KÖTÜ / KULLANILMAYACAK | Sueda: "ısıtıcıyı elimden bırakamıyorum"; maşayı alamıyordu, gevşetirken elde ateş vardı. Yerine: **basılı tutunca ısıt** ✅ |
| 2026-12-05 | Çatlakları her ekranda kalın ve koyu kenarlı çizmek | ❌ KULLANILMAYACAK | Yanlış anlaşılmaydı: Sueda "çatlak onarıldıktan sonra belli etsin" demişti; "eski ekranlar iyiydi". Geri alındı, eski ince çatlak ✅ kalıyor |
| 2026-12-05 | Onar: eriyen yer amber "kaynak izi" | ✅ İYİ | Sueda: "kapandığı anlaşılıyor" |
| 2026-12-05 | Onar: kapanan çatlak kısa parlar, sonra tamamen amber dikiş olur | ✅ İYİ / KULLANILACAK | Sueda seçti ("ikisi birden") ve onayladı |
| 2026-12-05 | Onar: arkadaki çatlak için "gevşet, çevir, yeniden sık" (B: döner tabla seçilmedi) | ✅ İYİ / KULLANILACAK | Sueda seçti |
| 2026-12-05 | Çizim tarzı: çizim/boyama | ⏸️ ŞİMDİLİK SEÇİLMEDİ | Kötü değil, piksel tercih edildi |
| 2026-12-05 | Claude'un GitHub'da kendi başına depo oluşturması | ❌ YANLIŞ | Oturum yalnızca bağlı depolara erişebiliyor; depoyu Sueda github.com/new üzerinden açmalı |
| 2026-12-05 | Motor: Phaser 4 + düz JavaScript + Vite; kurallar saf JS dosyalarında (Vitest), ekran testi Playwright; ortak `AletEkrani` kalıbı | ✅ İYİ / KULLANILACAK (motor) | Sueda Phaser 4'ü seçti. Alternatifler: düz HTML/CSS+Canvas, KAPLAY. Elenenler: Godot web (ağır, kurulum ister), PixiJS (yalnızca çizim) |

| 2026-12-05 | Sabitle ekranı (oynanabilir): küreyi çevirip kusurları çenelerden uzaklaştır, keçe pedleri tak, kolu aşağı çekip yeşil alanda bırak; gevşek → küre 40° kayar, fazla → büyük çatlak kalıcı uzar (İncele'de de); kol kilitliyse ileti nedenini söyler; çekmeden bırakmak hiçbir şey yapmaz | ✅ İYİ / KULLANILACAK | Sueda: "gayet iyi devam et" |
| 2026-12-05 | Parlat ekranı (toz + bez, alet istenen yere bırakılır, tepe/dip de çalışır) | ✅ İYİ | Sueda: "gayet iyi"; çizik biraz zorlaştırıldı |
| 2026-12-05 | Parlat: kürede toz kalırsa Teslim kilitli, bezle silinir (Sueda'nın C kararı) | 🧪 Sueda'nın denemesi bekleniyor | A (sonuç yok) ve B (kalite düşer) seçilmedi |
| 2026-12-05 | Ayak ekranı: tutkal kalemiyle ayaktaki kılcal çatlak (Sueda 1B, 2A: ayrı ekran, iz yok, zorlamasın) | 🧪 Sueda'nın denemesi bekleniyor | Kısayol: Tezgâh'ta "Ayak ›" ya da `?ekran=ayak` |
| 2026-12-05 | Teslim ekranı: müşteri kalıcı izlere göre sözlü tepki verir (Sueda 3A; para/yıldız yok) | 🧪 Sueda'nın denemesi bekleniyor | Kısayol: "Teslim ›" ya da `?ekran=teslim` |
| 2026-12-05 | Tezgâh ekranı (A · tezgâh arkasından, piksel): müşteri pencereden eşyayı uzatır, tıklayınca gelen tepsisine | 🧪 Sueda'nın denemesi bekleniyor | Oyunu normal aç (kısayolsuz) |
| 2026-12-05 | Parlat: bütün küre parlatılır; bez eldeyken sürükle = ov, bez masadayken sürükle = çevir (B: yalnızca ön yüz seçilmedi) | ✅ İYİ / KULLANILACAK | Sueda seçti |
| 2026-12-05 | 2. köşe (büyü ve rün) açıldı; ilk eşyası koruyucu tılsım; her eşya kendi iş akışını taşır (`esya.akis`), müşteri sırası küre → tılsım | 🧪 Sueda'nın denemesi bekleniyor | Sueda: "ikinci istasyonu yapıp farklı bir eşyaya geçebilirsin"; kararlar "Sabah bakılacak"ta |
| 2026-12-05 | Rün ekranı: rün kalemiyle sönük rünleri sırayla, yönüyle çizmek (parlayan başlangıç noktası, her çizgi ayrı sürüş, ceza yok) | 🧪 Sueda'nın denemesi bekleniyor | Kısayol "Rün ›" ya da `?ekran=run` |
| 2026-12-05 | Ayak ekranı (tutkal kalemi) | ✅ İYİ | Sueda (2026-12-06): uygun |
| 2026-12-05 | Teslim: müşteri kalıcı izlere göre sözlü tepki | ✅ İYİ | Sueda (2026-12-06): uygun |
| 2026-12-05 | Müşterilerin otomatik sırayla gelmesi ("Yeni müşteri ›" sıradaki eşyayı getirir) | ❌ KULLANILMAYACAK | Sueda: eşya seçilebilsin, eşyalar rafa konsun |
| 2026-12-05 | Rün çizgisini yalnızca tek yönden (başlangıç noktasından) çizmek | ❌ KULLANILMAYACAK | Sueda: "istediğim yönde çizebileyim" |
| 2026-12-05 | Deneme kısayollarının Tezgâh'ta hep açık durması | ❌ KÖTÜ | Sueda "İncele ›" kısayoluna basınca eşya müşteriye tıklamadan geldi; kısayollar artık "Deneme kısayolları ▸" düğmesiyle açılıyor |
| 2026-12-05 | Tezgâh'tan işe "İleri ›" düğmesiyle geçmek | ❌ KULLANILMAYACAK | Sueda: istasyonlara oyunun içinde üstüne tıklayıp girilmeli |
| 2026-12-05 | Aletlerin köşede tek sıra, küçük dizilmesi | ❌ KÖTÜ | Sueda: "çok boş duruyor"; büyük ve tezgâha dağınık istedi |
| 2026-12-05 | Son iş adımından doğrudan Teslim ekranına geçmek | ❌ KULLANILMAYACAK | Sueda: teslim müşteriye tıklanarak yapılsın |
| 2026-12-06 | Raf: müşteri eşyayı uzatır → rafa konur → raftan seçilip gelen tepsisine; başlanmamışsa değiştirilebilir, başlanmışsa kilitli (yönlendirme) | 🧪 Sueda'nın denemesi bekleniyor | Sueda 3-4 |
| 2026-12-06 | Rün çizgisi iki ucundan da başlanabilir, iki uçta da sarı nokta | 🧪 Sueda'nın denemesi bekleniyor | Sueda 5 |
| 2026-12-06 | Köşeye (istasyona) tıklayınca iş açılır (yarıda kaldıysa kaldığı adım); yanlış köşe/boş tepsi iletiyle yönlendirir; Tezgâh'ta İleri düğmesi yok | 🧪 Sueda'nın denemesi bekleniyor | Sueda'nın geri bildirimi |
| 2026-12-06 | Aletler büyük ve tezgâha dağınık (cam: büyüteç, kıskaç, alev lambası, parlatma tablası; rün: kalem, mürekkep şişesi, taş tabla) | 🧪 Sueda'nın denemesi bekleniyor | Sueda'nın kırmızı çizimli görüntüsüne göre |
| 2026-12-06 | İş bitince "Hazır tepsisine ›": eşya Tezgâh'ta hazır tepsisinde, sahibi pencerede; müşteriye tıklayınca Teslim; Teslim'de Geri yok, "Tezgâha dön ›" | 🧪 Sueda'nın denemesi bekleniyor | Sueda'nın geri bildirimi |
| 2026-12-06 | Müşteriye tıklayınca hazır eşyanın kendiliğinden teslim edilmesi | ❌ KULLANILMAYACAK | Sueda: hazır eşya elle alınıp müşteriye verilsin |
| 2026-12-06 | Hazır eşyayı tepsiden ele al (fareyi izler), müşteriye tıkla → Teslim; eli boşken müşteri yönlendirir; tepsiye tıklayınca geri konur | 🧪 Sueda'nın denemesi bekleniyor | Sueda: "sonra PR 4'ü birleştireceğim" |
| 2026-12-06 | Ana ekranı tek karede göstermek (pencere, raf, tepsiler, 4 köşe + sağda 512 px panel) | ❌ KÖTÜ | Sueda: "her şey tek ekranda biraz sıkışık duruyor" |
| 2026-12-06 | Ana ekran iki bakış: üstte pencere (müşteri, raflar iki kenardan yarım), altta tezgâh (tepsiler, fiş kâğıdı, 4 köşe); geçiş **tek sahne, kamera 400 ms aşağı/yukarı kayar** ("kafayı aşağı çevirme"); panel yok, alt şeritte ileti + "Tezgâha bak ▼ / Pencereye bak ▲" + ↑↓/W S | 🧪 Sueda'nın denemesi bekleniyor | Sueda kartta kamera kaymasını seçti (iki ayrı ekran + kararma, kenara gelince bakma seçilmedi). Tasarım `docs/superpowers/specs/2026-12-06-ana-ekran-iki-gorunum-design.md` |
| 2026-12-06 | Raftan eşya seçince kamera kendiliğinden tezgâha iner; işten dönüş tezgâhta, Teslim'den dönüş ("Pencereye dön ›") pencerede; hazır eşya eldeyken bakış değişse de elde kalır | 🧪 Sueda'nın denemesi bekleniyor | Claude'un kararları, Sueda tasarımı onayladı ("planı beğendim") |
| 2026-12-06 | Tezgâhta etiketsiz iki tepsi | ❌ KÖTÜ | Sueda: "burda iki yer var ama iki eşya konulmuyor" (sağdaki hazır tepsisi boş yer sandı). Kartta **etiket ekle, tek eşya kalsın** seçti (iki eşya aynı anda / tek tepsi seçilmedi) → tepsilerin altında "Gelen" / "Hazır" ✅ uygulandı (önce kırmızı test) |
| 2026-12-06 | Köşeye nereden tıklanırsa tıklansın işin kaldığı adımı (ilk kez: ilk adımı) açmak | ❌ KÖTÜ | Sueda: "her zaman ilkine giriyor, tıkladığım istasyona girebileyim" |
| 2026-12-06 | Her alet kendi ekranını açar (büyüteç İncele, kıskaç Sabitle, alev Onar, parlatma tablası Parlat; rün aletleri Rün); işin en ileri gelinen adımına kadar açık, sonrası "Sırası gelmedi: önce …" (yönlendirme); köşenin boş yerine tıklamak eskisi gibi kaldığı adım | 🧪 Sueda'nın denemesi bekleniyor | Claude'un yorumu: "istasyon" = alet. Durumda `gelen.enIleri` |
| 2026-12-06 | Fareyle etrafa bakma (Sueda 4) | ⏸️ İLERİDE | Kamera kodu `scrollX`'e de hazır; kenara gelince bakma ayrı adımda denenecek (yanlışlıkla tetiklenme riski) |
| 2026-12-06 | Fareyle etrafa bakma A: fare ortadaki yarıdayken kamera durur, sağ/sol kenara yaklaştıkça kamera yumuşakça en fazla 64 px o yana kayar (yalnız yatay, iki bakışta da); dünya iki yanda 64 px genişledi (rafların dış uçları, tezgâhın koyu yan tahtası) | 🧪 Sueda'nın denemesi bekleniyor | Sueda kartta A'yı seçti. B (kenarda geniş kaydırma: raflar kenarda olduğu için tıklarken kayar) ve C (sağ tık sürükleme) seçilmedi. Tasarım `docs/superpowers/specs/2026-12-06-fareyle-bakma-design.md` |
| 2026-12-06 | Fare tekerleğiyle bakış: aşağı çevir → tezgâh, yukarı → pencere (düğme ve ↑↓/W S'ye ek); kayarken gelen tekerlek boşa gider | 🧪 Sueda'nın denemesi bekleniyor | Sueda'nın isteği |
| 2026-12-06 | Müşterileri parçalardan kodla çizmek (tür × meslek × aksesuar, 40 × 46 sanat pikseli büst, pencerede 4×); 20 örnekli taslak `musteriler/musteri-taslak.png` | ✅ İYİ / KULLANILACAK | Sueda: "güzel olmuş, yapıları beğendim". 130 tipi elle tek tek çizmek elendi (uzun, tutarsız) |
| 2026-12-06 | Müşterilerin yalnızca görünüşte farklı olması | ❌ KULLANILMAYACAK | Sueda: "müşteriler oyunda da farklı olsun" |
| 2026-12-06 | Müşteri farkı: her tipe özellik seti (bekleme, sabır, titizlik, eşya ailesi, konuşma tonu, nadirlik) + 10 hikâyeli özel müşteri | ✅ KULLANILACAK | Sueda kartta seçti ("Özellik seti + özel müşteriler"). Seçilmeyen: yalnızca özellik seti, 5-6 kişilik ailesi. Tasarım `docs/superpowers/specs/2026-12-06-musteri-tipleri-design.md` |
| 2026-12-06 | Sabırsız yüzde başın yanında küçük beyaz "buhar" pikselleri | ❌ KÖTÜ | Sueda: "o şey ne"; 40 px büstte buhar okunmuyor, dama deseni gibi. Yerine "…" konuşma balonu ✅ |

## Test sonuçları

| Tarih | Ne test edildi | Nasıl | Sonuç | Ders |
|---|---|---|---|---|
| 2026-12-05 | Yeni depoya erişim (clone/push) | git clone | ❌ 403: Claude GitHub App bu depoya yüklü değil → Sueda izni verdi, ✅ push çalıştı | Yeni depo açınca Claude GitHub App ayarlarından o depoya erişim ver |
| 2026-12-05 | Sabitle ekranı kalıba uyuyor mu | Canvas'ı yerel görüntüleyicide açıp ekran görüntüsü (artifact-emulator) | ✅ Adım çubuğu, fiş, Hazırlık, sıkma çubuğu, Geri/Onar düğmeleri İncele ile aynı yerde | Yüklenen resimler bu kontrolde görünmez; resmi ayrıca PNG olarak kontrol et |
| 2026-12-05 | Sabitle piksel resmi | PNG'ye baktım | ⚠️ İnce sarı ok 32 renge indirgenince kahverengiye döndü | Düzeltme: önemli işaretleri piksellemeden SONRA doğrudan pikselle çiz → ✅ net sarı |
| 2026-12-05 | Onar piksel resmi | PNG'ye baktım | ⚠️ Yarı saydam ısı parıltısı griye döndü, ince alev kayboldu | Piksellemede yarı saydam gradyan kullanma; düz renkli şekil + 96 renk |
| 2026-12-05 | Onar ekranı kalıba uyuyor mu | Görüntüleyicide ekran görüntüsü | ✅ Adım çubuğu 4. adımda, İlerleme, ısı çubuğu, Geri/Parlat düğmeleri kalıpla aynı | — |
| 2026-12-05 | Superdesign CLI (bulut oturumu) | `npx @superdesign/cli` login, `--no-browser` | ❌ 403: bulut oturumunun ağı api.superdesign.dev'i engelliyor; hesap açmak çözmüyor | CLI bu ortamda çalışmaz |
| 2026-12-05 | Superdesign web uygulaması (Sueda'nın Claude tarayıcısı) | Sueda giriş yaptı, Claude tarayıcı panelinden baktı | ✅ Giriş açık, 100 ücretsiz kredi | Web arayüzü üzerinden kullanılabilir; her üretim kredi harcar, önce Sueda'ya sor |
| 2026-12-05 | MEMORY.md'ye aynı anda iki oturumun yazması | Değiştir-bul ile güncelleme | ❌ Diğer oturum metni değiştirince eşleşme bulunamadı, satırlar sessizce eklenmedi | Yazmadan önce `git pull`, yazdıktan sonra `git diff` ile eklenen satırları kontrol et |
| 2026-12-05 | Parlat piksel resmi | PNG'ye baktım | ⚠️ İnce turuncu dönme oku griye döndü → piksellemeden sonra doğrudan pikselle çizildi, ✅ | Önceki dersin tekrarı: ince renkli işaretleri her zaman pikselleme sonrasında çiz |
| 2026-12-05 | Parlat ekranı kalıba uyuyor mu | Görüntüleyicide ekran görüntüsü | ✅ Adım çubuğu 5. adımda, Son kontrol listesi, berraklık çubuğu, Geri/Teslim et düğmeleri kalıpla aynı | — |
| 2026-12-05 | Teslim ekranı kalıba uyuyor mu | Görüntüleyicide ekran görüntüsü | ✅ Adım çubuğunda 6. adım, kalite yıldızları, ödeme dökümü, müşteri sözü, Geri/Sıradaki müşteri düğmeleri sığdı | Sağ panel dolmaya yakın: buraya yeni öğe eklenirse panel taşar |
| 2026-12-05 | Pixelify Sans ile rakamlar | Teslim ekranında ödeme tutarlarına baktım | ⚠️ "15" ve "12" küçük boyutta "1S" / "1Z" gibi okunuyor | Para ve sayılarda daha okunaklı bir piksel yazı tipi ya da daha büyük boyut düşün |
| 2026-12-05 | Rakam okunurluğu düzeltmesi | Teslim ekranında ödeme rakamlarına "Press Start 2P" yazı tipi uyguladım, ödeme alanını yakından ekran görüntüsüyle kontrol ettim | ✅ "12", "+3", "15" net okunuyor | Kural: sayılarda Pixelify Sans kullanma (bkz. Öğrenilen mekanikler) |
| 2026-12-05 | Sayı kuralını tüm ekranlara uygulama | İncele, Sabitle, Onar, Parlat, Teslim: adım çubuğu rakamları (1-6), "Bulgular (3/4)", Parlat'taki iki "%90", ödeme rakamları → Press Start 2P; Parlat ve İncele görüntülenip kontrol edildi | ✅ Tüm rakamlar net. Press Start 2P satırda ~1-2 px yukarıda duruyordu → `position:relative; top:1px` ile hizalandı | Yeni ekranda her rakamı `class="sayi"` ile sar; adım çubuğu gibi küçük yerlerde 12 px kullan |
| 2026-12-05 | Görev 1 · Phaser 4 iskeleti: ayarlar (ölçü, renk, yazı tipi) | Vitest, önce test yazıldı ve "modül yok" ile kırmızı görüldü, sonra yeşil | ✅ 5/5 | — |
| 2026-12-05 | Görev 1 · Oyun tarayıcıda açılıyor mu | Playwright: konsol hatası yok, 1320×640 + piksel ayarı, yazı tipleri yüklü, 1024×600 pencerede oran korunuyor | ✅ 4/4 (ilk denemede 1 hata: favicon.ico 404 → `<link rel="icon" href="data:,">` ile çözüldü) | Tarayıcı kendiliğinden favicon ister; boş favicon koy yoksa "konsol temiz" testi kırılır |
| 2026-12-05 | Yazı tipi testi gerçekten yakalıyor mu | `await yaziTipleriniBekle()` geçici kapatılıp test çalıştırıldı | ✅ Test kırmızıya döndü, geri açınca yeşil | ❌ YANLIŞ: `document.fonts.check()` tanımsız yazı tipinde de `true` döner, test olarak kullanma. Yüklenmiş yüzlere bak: `[...document.fonts].some(f => f.family === ... && f.status === 'loaded')` |
| 2026-12-05 | Playwright bu bulut ortamında | `npm run e2e` | ⚠️ İlk çalıştırma: "Executable doesn't exist (headless_shell-1255)" | Bulut ortamında `PW_CHROMIUM=/opt/pw-browsers/chromium npm run e2e` ile çalıştır. Sueda kendi bilgisayarında bir kez `npx playwright install chromium` yapmalı |
| 2026-12-05 | Görev 2 · Mercek kuralları, oyun durumu, kristal küre verisi | Vitest; testler önce yazıldı, "modül yok" ile kırmızı görüldü, sonra yeşil | ✅ 27/27 (22 yeni) | — |
| 2026-12-05 | Görev 2 · Testler gerçekten hata yakalıyor mu | Koda bilerek 5 hata koydum: hızlı hareket kontrolü yok, kenar hariç, çift sayım, sağ panel alana dahil, parça kırpması yok | ✅ Her biri tam 1 testi kırdı; geri alınca 27/27 | Yeni kural yazınca testi böyle "bilerek boz" denemesiyle kontrol et |
| 2026-12-05 | Görev 3 · Adım çubuğu durumları + düğme yerleşimi | Vitest, önce kırmızı ("modül yok"), sonra yeşil | ✅ 34/34 (7 yeni) | — |
| 2026-12-05 | Görev 3 · `AletEkrani` kalıbı tarayıcıda | Playwright: Tezgâh'ta açılır, adım çubuğu, fiş yazıları, İleri açık/kapalı, Geri + bulunanlar korunur, düğmesiz taraf; önce 8'i kırmızı görüldü | ✅ 13/13 (iskelet dahil) | — |
| 2026-12-05 | Görev 3 · Ekran görüntüsü tasarımla karşılaştırma | Ekran görüntüsüne baktım (`kontroller/gorev3-kalip.png`) | ⚠️ Müşteri fişinin kâğıt zemini görünmüyordu (yazılar panelde soluk kaldı). Neden: zemini `setDepth(-1)` ile arkaya attım, panelin de arkasına düştü. Önce piksel rengini okuyan test yazıldı (kırmızı), sonra zemin yazılardan önce eklenerek düzeltildi → ✅ | Phaser'da `setDepth(-1)` ile "arkaya at" ❌ YANLIŞ: her şeyin arkasına düşer. Arkada kalacak şeyi önce ekle. Görsel hatalar için `renderer.snapshotPixel(x,y)` ile renk testi yaz |
| 2026-12-05 | Görev 4 · İncele sahnesi (büyüteç) tarayıcıda | Playwright 10 senaryo: başta liste "? Bulunmadı" + İleri kapalı; kusur yalnızca mercek altında görünür (ekrandaki piksel rengi); uzaktaki kusur görünmez; 4 kusur bulunur → İleri → Sabitle; hızlı geçiş; sağ panelde mercek gizli; alandan çıkıp girince aradaki yol sayılmaz; Tezgâh'a gidip dönünce bulgular korunur; 1024×600 pencere. Önce 7'si kırmızı görüldü | ✅ 23/23 tarayıcı, 34/34 Vitest | — |
| 2026-12-05 | Görev 4 · Testler hata yakalıyor mu | 3 bilerek bozma: maske yok, alandan çıkınca önceki konum sıfırlanmıyor, sağ panelde mercek gizlenmiyor | ✅ Her biri en az 1 testi kırdı | — |
| 2026-12-05 | Görev 4 · Sıralı test varsayımı | "Bulunanlar şu sırada olmalı" testi kırıldı | ⚠️ Kod doğruydu: fare 1. kusura giderken yolda 2.'nin üstünden geçiyordu | Fare yolu sırayı değiştirir; bulunanları sıralamadan değil küme olarak karşılaştır |
| 2026-12-05 | Görev 4 · "Maske çalışmıyor" alarmı | Ekran görüntüsünde kusurlar mercek dışında da görünüyordu; tekrar üretmeye çalıştım | ❌ YANLIŞ alarm: baktığım görüntüler, maskeyi bilerek kaldırdığım bozma denemesinden kalmıştı | Bilerek bozma denemesinden sonra kodu geri al ve **tüm testleri yeniden çalıştır**, yoksa eski ekran görüntülerine bakarsın |
| 2026-12-05 | Bulunan kusurlar görünür kalsın (Sueda: "kalsın") | Önce 2 tarayıcı testi yazıldı (mercek uzaklaşınca + Tezgâh'a gidip dönünce kusur görünüyor mu, ekrandaki piksel rengi) ve kırmızı görüldü; sonra kod | ✅ Playwright 25/25, Vitest 34/34; ekran görüntüsünde bulunan 3 kusur görünüyor, bulunmayan gizli | — |
| 2026-12-05 | Oyunu tek tıkla açılan bağlantı olarak yayınlama | Vite'sız klasör (index.html + src/, Phaser import map ile jsDelivr'den) yerelde Phaser'ın kendi kopyasıyla açıldı: sahne Tezgâh, konsol hatası yok | ✅ Yerelde çalışıyor. ⚠️ Bulut oturumu jsDelivr'e erişemediği için gerçek bağlantıyı buradan açıp deneyemedim | Paketlenmiş 1,3 MB'lık dosyayı (içinde Phaser var) yayınlama; kendi dosyalarını yayınla, Phaser'ı CDN'den al |
| 2026-12-05 | Küreyi sürükleyerek döndürme · kurallar | Vitest: önce 11 döndürme testi + 4 veri testi (arkada kusur var, her kusur bir açıda görünür) yazıldı, kırmızı görüldü, sonra kod | ✅ 48/48 | — |
| 2026-12-05 | Küreyi sürükleyerek döndürme · tarayıcıda | Playwright: arkadaki kusur çevirmeden bulunmaz; sürükleyince açı değişir; basılı değilken gezdirmek döndürmez; çevirince arkadaki kusur öne gelir ve görünür; bulunan kusur arkaya geçince gizlenir; 4 kusur ancak çevirerek bulunur. Önce kırmızı görüldü | ✅ 31/31 | — |
| 2026-12-05 | Döndürme testleri hata yakalıyor mu | 2 bilerek bozma: fare basılı olmadan da döndürme; arkadaki kusurları da görünür sayma | ✅ İkisi de yakalandı; geri alınca tüm testler yeniden çalıştırıldı (önceki dersin uygulaması) | — |
| 2026-12-05 | Eski testlerdeki sabit kusur konumları | Kusurlar boylam/enlem'e geçince `K[0].x` kullanan testler kırıldı | ⚠️ Testler konumu kendisi hesaplıyordu | Testlerde konumu elle yazma; oyunun kendi fonksiyonundan (`kusurKonumu`) hesapla |
| 2026-12-05 | Sueda: "çevirirken büyüteç durduğu için çatlağı direkt buluyor" | Önce hatayı yeniden üreten tarayıcı testi: küreyi sağdan tutup 250 px sola çek, dal çatlak farenin altından geçer → test kırmızı (dal-catlak bulundu). İlk denediğim test hatayı yakalamadı (yol kusurdan geçmiyordu), yolu hesaplayıp yeniden yazdım | ✅ Düzeltmeden sonra yeşil | Hata bildirimini önce **kırmızı yanan** bir testle yeniden üret; yeşil başlayan test hatayı kanıtlamaz |
| 2026-12-05 | Sueda: "çatlaklar biraz garip duruyor" (kenarda kürenin dışına taşıyordu, hep aynı düz şekil) | Vitest: çatlak çizgileri her açıda kürenin içinde mi; kenara yaklaşınca yatayda yarıdan fazla daralıyor mu | ✅ 53/53; kenardaki görüntü `kontroller/catlak-kenarda.png` | Küre üstündeki şekli düz çizme; uç noktalarını da küre üzerinde yansıt |
| 2026-12-05 | Sueda: "çevirme işini tüm ekran boyunca yapabildim" | Önce tarayıcı testi: alanda basıp sağ panele sürükle, sonra basılıyken geri gel → kırmızı (panelde de dönüyordu). Ayrıca "panelde çevirme başlatılamaz" testi (zaten geçiyordu) | ✅ Düzeltmeden sonra 35/35 | Bir sürükleme mekaniğinde "fare alandan çıkınca ne olur?" sorusunu baştan test et |
| 2026-12-05 | Sueda: "kürenin üstünden çevirilsin sadece" | Önce Vitest (`kureUstundeMi`, 3 test) ve 2 tarayıcı testi (keçeden tutunca dönmez; küreden çıkınca durur, basılı geri gelince dönmez) yazıldı, kırmızı görüldü; sonra kod | ✅ Vitest 56/56, Playwright 36/36 | Bir test kırılınca önce nedenine bak: "çevirirken bulunmaz" testi, bırakılan noktada gerçekten kusur olduğu için kırıldı; kod doğruydu, test bırakmadan önce bakacak şekilde düzeltildi |
| 2026-12-05 | Küre piksel çizimi · saf fonksiyonlar | Vitest önce yazıldı ("modül yok" ile kırmızı): piksel çizgisi (uçlar, kesintisiz), Bayer titreme, küre boyama (dışı saydam, kontur, ışık sol üstte, parlama dönmez, sis döner, aynı açı aynı görüntü, ≤16 renk) | ✅ 67/67 | Görüntüyü önce Node'da PNG'ye çevirip baktım; sis ilk sürümde fazla kalın ("gezegen gibi") → ince tutam yapıldı |
| 2026-12-05 | Küre piksel çizimi · sahnede | Tüm tarayıcı testleri (36) | ⚠️ 1 test kırıldı: çatlak merkezindeki piksel rengi. Neden: test açıyı 200 kabul ediyordu, fare adımları yuvarlanınca gerçek açı 199,65 → 1 px kayma; 4 px'lik sanat pikselinin sınırına düştü. Test sahnedeki gerçek açıyı kullanacak şekilde düzeltildi; çatlağın darbe noktası 2×2 piksel yapıldı → ✅ 36/36 | Piksel sanatına geçince "tam şu noktadaki renk" testleri sınırlara duyarlı olur; konumu oyunun gerçek durumundan hesapla |
| 2026-12-05 | Sabitle Görev 1 · kurallar (çene açıları, sıkma gücü, yeşil alan, kol kilidi) | Vitest; 25 test önce yazıldı, "modül yok" ile kırmızı, sonra yeşil | ✅ 92/92 (25 yeni). İlk çalıştırmada 1 test kırıldı: plan "başlangıçta yalnızca büyük çatlak çenenin altında" diyordu, ama 95°'de dal çatlak da (160+95=255°) sol çeneye 15° yakın. Kod doğruydu, plan yanlıştı; test iki çatlağı bekleyecek şekilde düzeltildi | Planlarken sayıları elle hesaplama, testin söylediğine bak |
| 2026-12-05 | Sabitle kural testleri hata yakalıyor mu | 5 bilerek bozma: sınır hariç, en kısa yay yok, sıkılmış kontrolü yok, güç kırpılmıyor, ayak süzgeci yok | ✅ 4'ü yakalandı. Ayak süzgecini kaldırmak hiçbir testi kırmadı: ayaktaki kusurun boylamı yok, hesap NaN olup zaten "altında değil" çıkıyor; davranış aynı, süzgeç yalnızca okunurluk için duruyor | Kırılmayan bozma her zaman eksik test demek değildir; önce davranışın gerçekten değişip değişmediğine bak |
| 2026-12-05 | Sabitle Görev 2 · oyun durumuna `sabitle` (aci 95, pedler, sikildi) ve `hasarlar` | Vitest; 5 test önce yazıldı, kırmızı (fonksiyonlar yok), sonra yeşil; Playwright ile İncele hâlâ çalışıyor mu | ✅ Vitest 96/96, Playwright 36/36. 2 bilerek bozma (birleştirme yerine üzerine yazma, hasarı listeye eklemek yerine değiştirme) ikisi de yakalandı | Durum fonksiyonları her zaman yeni nesne döndürmeli; "eski durum değişmedi" testi bunu korur |
| 2026-12-05 | Sabitle Görev 3 · kıskaç ve panelin piksel çizimi (`kiskacCiz.js`, `SabitleSahnesi.js`) | Playwright; 7 test önce yazıldı (6'sı kırmızı: yer tutucu sahnede alanlar yok), sonra yeşil; +1 piksel testi (ayak çizilmiyor). Ekran görüntüsü tasarım taslağıyla karşılaştırıldı | ✅ Playwright 44/44, Vitest 96/96. 3 bilerek bozma (ayak hep çizilsin, uyarı hep yeşil, ileti nedeni yazmasın) üçü de yakalandı. Görüntü: metal kıskaç, ahşap çeneler, sağda kol, solda keçe ped tepsisi, çene üstlerinde kırmızı "!" ; panel taslaktaki renklerle | Çizim doğruluğunu "ekranda gerçekten görünen renk" testiyle yakala; işaretlerin test edilecek pikselini kod dışarı versin (`kiskac.isaretler`) |
| 2026-12-05 | Sabitle Görev 4 · etkileşim (çevirme, ped, kol; gevşek/doğru/fazla; alandan çıkınca bırakma; sıkılınca dönmez; geri dönünce korunur) + `buyumusKusurlar` | Vitest 4 yeni birim testi, Playwright 11 yeni senaryo; önce kırmızı (birim 4/4, e2e 7/11; 4'ü "hiçbir şey olmuyor" durumunu test ettiği için zaten yeşildi) | ✅ Vitest 100/100, Playwright 54/54. 3 bilerek bozma (kol kilidi yok, sıkılınca dönebiliyor, alandan çıkınca bırakmıyor) üçü de yakalandı. Deneme sürümü yerelde konsol hatasız açıldı; yayınlanan dosyaların özetleri (sha256) yerelle aynı | Uzun e2e komutlarını 120 sn'yi aşmayacak şekilde böl ya da `timeout` ver; arka plana düşen mutasyon denemesi bitmeden dosyayı geri alma |
| 2026-12-05 | Onar Görev 1 · çatlak parçaları (`catlakParcalari`) ve ekrandan küreye çevirme (`ekrandanKureye`) | Vitest; 10 test önce yazıldı, kırmızı ("modül yok", "ekrandanKureye is not a function"), sonra yeşil. 3 bilerek bozma (kol ucu dahil değil, büyüme yok sayılıyor, boylam −180..180'e indirilmiyor) üçü de yakalandı; geri alınca tüm testler | ✅ Vitest 110/110, Playwright 54/54 | Parça aralığını kolun gerçek boyuna göre hesapla (kollar farklı uzunlukta; tek adım sayısı en uzun kolda aralığı 12,5 px'e çıkarıyordu) |
| 2026-12-05 | Onar Görev 2 · ısı, alev ve parça takma kuralları (`isiGuncelle`, `isiBolgesi`, `alevUygula`, `parcaHedefteMi`, `kapandiMi`, `onarBittiMi`) | Vitest; 18 test önce yazıldı, kırmızı ("… is not a function"), sonra yeşil. 4 bilerek bozma (arkadaki parça da eriyor, önceki konum yok sayılıyor, parça kontrolü yok, gevşek kontrolü yok) dördü de yakalandı; geri alınca tüm Vitest | ✅ Vitest 128/128. Playwright çalıştırılmadı: yalnızca yeni dosyaya kod eklendi, ekrandaki kod değişmedi (Görev 1 sonunda 54/54) | Alev, büyüteçteki gibi önceki konumdan şimdikine çizilen doğru parçasına bakar; aynı yardımcı (`parcaKusurdanGeciyorMu`) yeniden kullanıldı |
| 2026-12-05 | Onar Görev 3 · durumda `onar` alanı + `onarGuncelle`; Sabitle'deki sıkma sonucu ortak `sabitle/sikma.js`'e (`sikmayiUygula`, `KAYMA`, `SIKMA_ILETILERI`) taşındı | Vitest; 7 test önce yazıldı, kırmızı ("modül yok", "onarGuncelle is not a function", yeni durumda `onar` yok), sonra yeşil. Taşımadan sonra tüm Playwright. 2 bilerek bozma (`onarGuncelle` üzerine yazıyor, gevşekte açı değişmiyor) ikisi de yakalandı; geri alınca tüm Vitest | ✅ Vitest 135/135, Playwright 54/54 (Sabitle davranışı aynı) | Kodu iki ekrana ortak yapmadan önce eski ekranın tarayıcı testleri yeşil olmalı; taşıma sonrası hepsini yeniden çalıştır |
| 2026-12-05 | Onar Görev 4 · ekran çizimi (`onarCiz.js`, `OnarSahnesi.js`; üfleç, alev, maşa, cam parçası tepsisi, eriyen parçalar, İlerleme, ısı çubuğu, "Kıskacı gevşet"; Parlat yer tutucusu) | Playwright 9 test önce yazıldı (7'si kırmızı; 1'i "konsol hatası yok" yer tutucuda da geçiyordu), Vitest 3 test (`ilerlemeSatirlari`). Ekran görüntüsü tasarımla karşılaştırıldı (`kontroller/onar-cizim.png`): eriyen parçalar çizilmiyordu → önce kırmızı test, sonra çizim. 3 bilerek bozma (alev rengi bölgeye bakmıyor, ayak çiziliyor, eriyenler çizilmiyor) üçü de yakalandı; geri alınca tüm testler | ✅ Vitest 138/138, Playwright 63/63 | Ekran görüntüsü almak için kendi Vite sunucunu açarsan testten önce kapat: Playwright aynı projede ikinci Vite'ı başlatamıyor ("Found another Vite dev process"). Kendi betiğinde `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })` |
| 2026-12-05 | Onar Görev 5 · etkileşim (alev eritme, ısı her kare, aşırı ısı izi, maşa + parça, gevşet → çevir → yeniden sık, bitince Parlat) | Playwright 14 test önce yazıldı, 10'u kırmızı (4'ü "hiçbir şey olmaz" durumlarını test ettiği için zaten yeşildi). 3 bilerek bozma (gevşekken ısınıyor, aşırı ısıda ısı sıfırlanmıyor, alandan çıkınca kol bırakılmıyor) üçü de yakalandı; geri alınca tüm testler | ✅ Vitest 138/138, Playwright 77/77. Bitmiş ekran: `kontroller/onar-bitti.png` | Sınıfta aynı adla iki yöntem kalırsa sonraki öncekini sessizce ezer (eski `alevGuncelle` yenisini ezdi, 7 test kırıldı). Yeni yöntemi eklerken eskisini sil |
| 2026-12-05 | Isının zamanla yükselmesi (tarayıcı testi) | `waitForTimeout(600)` sonra ısı > 0,1 bekleniyordu | ⚠️ İlk sürüm 0,09 verdi: Phaser'ın `delta`sı yumuşatılmış, yavaş karelerde gerçek zamanın gerisinde. `game.loop.rawDelta` (en çok 100 ms) ile düzeldi. Sonra paralel çalışmada bir kez daha kırıldı (kare hızı yük altında düşüyor) → testler sabit süre beklemek yerine `expect.poll` ile değişimi bekliyor | Zamana bağlı mekaniklerde gerçek süreyi kullan; testte "şu kadar bekle" yerine "şu olana kadar bekle" (`expect.poll`). Isıya bakmayan testlerde ısıyı dondur (`isiDonduruldu`) |
| 2026-12-05 | Onar Görev 6 · deneme bağlantısını yeniden yayınlama (sürüm "Onar ekranı") | Vite'sız klasör (index.html + src/) yerelde Phaser'ın kendi kopyasıyla açıldı, Onar sahnesine geçildi; yayından sonra 22 dosyanın sha256 özeti yerelle karşılaştırıldı | ✅ Konsol hatası yok, 22/22 özet aynı | — |
| 2026-12-05 | Sueda'nın Onar denemesi: "ısıtıcıyı elimden bırakamıyorum", "basılı tutmak daha mantıklı", "gevşetirken elimde ateş var", "parça al koy çalışmadı" | Önce 5 kırmızı tarayıcı testi (basılı değilken alev yok/ısı artmaz; basılıyken ısınır, bırakınca söner; gevşekken küre dışına basınca alev yok; maşada parça varken gevşek küre çevrilir; maşadaki parça fareyle gelir ve tepsiye geri konur), sonra kod. Hata nedeni: maşada parça varken küreye basmak her zaman "parçayı bırak" sayılıyordu, küre dönmüyordu. 3 bilerek bozma yakalandı (biri ilk denemede eşdeğerdi: alev noktası zaten yalnızca basılıyken tutuluyordu, daha güçlü bozma ile yakalandı) | ✅ Playwright 82/82, Vitest 138/138 | Bir aleti "fareyle hep elde" yapma; araç seçimi çakışır. Basılı tutma = kullan, bırakma = elin boş |
| 2026-12-05 | Sueda: "çevirirken bulduğum diğer çatlak gözükmüyordu" (Onar, sürüklerken) | Her 10°'de piksel rengi ve sürükleme sırasında 6 kare (`kontroller/onar-surukleme-kareleri.png`): çatlak çiziliyordu ama küçük ve açık camda neredeyse beyaz, seçilmiyordu. Sueda kartta "her ekranda kalın, koyu çatlak" seçti. Önce kırmızı test (çatlağın üstünde ve solunda koyu kenar pikseli), sonra çizim | ✅ Playwright 83/83; yeni görüntü `kontroller/onar-surukleme-kalin-catlak.png` | "Görünmüyor" bildirimi çizim hatası olmayabilir; önce kare kare görüntü al, sonra karşıtlığa (kontrast) bak |
| 2026-12-05 | Sueda: "çatlak onarıldıktan sonra belli etsin" → kartta "ikisi birden": kapanınca kısa parlama + kapanan çatlak tamamen amber dikiş (çevirirken de) | 3 tarayıcı testi önce yazıldı, kırmızı (dikiş pikseli beyazdı, parlama yoktu); sonra kod. İlk parlama testi yanlıştı: alevin 20 px'lik çemberi son parçayı birkaç hareket önce eritiyordu, 600 ms'lik parlama test bakana kadar sönüyordu → test eksik son parçaya doğrudan basacak şekilde düzeltildi. 2 bilerek bozma yakalandı | ✅ Vitest 138/138, Playwright 85/85; görüntü `kontroller/onar-parlama-dikis.png` | Kısa süreli görsel olayı test ederken olayı tam tetikleyen tek hareketi yap; uzun bir gezinti olayın ne zaman olduğunu belirsizleştirir |
| 2026-12-05 | Parlat Görev 1 · bölge, toz, ovma, sürtünme, mühür ve bitiş kuralları (`parlatKurallari.js`) | Vitest; 21 test önce yazıldı, "modül yok" ile kırmızı, sonra yeşil. 4 bilerek bozma (önde kontrolü yok, toz kontrolü yok, önceki konum yok sayılıyor, mühürde toz kontrolü yok) dördü de yakalandı; geri alınca tüm Vitest | ✅ Vitest 159/159. Playwright çalıştırılmadı: yalnızca yeni dosya, ekran kodu değişmedi | Ortalama berraklık 72 sayının toplamı: kayan nokta yüzünden tam 0,9 çıkmayabilir, eşikte küçük pay (1e-9) bırak |
| 2026-12-05 | Parlat Görev 2 · durumda `parlat` alanı (`yeniParlat()`), `parlatGuncelle`, hasar türü `{tur:'cizik'}` | Vitest; 3 yeni test + "yeni oyun" testine `parlat` eklendi → 4'ü kırmızı ("muhur of undefined"), sonra yeşil. "Çizik büyük çatlağı büyütmez" testi baştan yeşildi (`buyumusKusurlar` zaten yalnız `'catlak-buyudu'` sayıyor), koruma testi olarak kaldı. 2 bilerek bozma (üzerine yazma; her hasar büyütür) ikisi de yakalandı; tüm Playwright | ✅ Vitest 163/163, Playwright 85/85 (eski ekranlar etkilenmedi) | Baştan yeşil test yeni davranışı kanıtlamaz ama mevcut doğru davranışı korur; bunu bilerek ekle ve bozma denemesiyle yakaladığını gör |
| 2026-12-05 | Parlat Görev 3 · ekran çizimi (`parlatCiz.js`, `ParlatSahnesi.js`: kavanoz, bez, ayaklı küre, bulanık perde, toz, panel; Teslim yer tutucusu; sızıntı mühürle seyrelir) | Playwright 11 test önce yazıldı, 9'u kırmızı (Geri ‹ Onar ve "taşma yok" yer tutucuda da geçiyordu). Ekran görüntüsü tasarımla karşılaştırıldı (`kontroller/parlat-cizim.png`): perde dama tahtası gibi sert, bez pil gibi kutu, "hedef:%90" bitişik → üçü düzeltildi. 3 bilerek bozma (perde yok, ayak yok, dikiş beyaz) üçü de yakalandı; geri alınca tüm testler | ✅ Vitest 163/163, Playwright 96/96 | Bayer titremesinde iki rengi (x+y)%2 ile sıralamak dama tahtası yapar; koyu rengi yalnızca eşiğin alt kısmına ver. Sayı içeren panel satırını 3 parçaya böl (yazı / `%90` Press Start 2P / yazı) |
| 2026-12-05 | Parlat Görev 4 · kural düzeltmesi: toz yalnızca kazanılan berraklık kadar harcanır (temiz yeri ovmak tozu bitirmez, sürtünmeyi artırır → fazla ovma gerçekten çizebilir) | Önce Vitest'te 2 test değiştirildi/eklendi, kırmızı; sonra kod | ✅ Vitest 164/164 | Plan aşamasında fark edilmedi: tozla sınırlı sürtünme tek serpmede en çok 0,75'e çıkıyordu, çizik neredeyse imkânsızdı. Bir cezanın/sonucun gerçekten oluşabildiğini sayıyla kontrol et |
| 2026-12-05 | Parlat Görev 4 · "bez küre merkezinden geçince hiçbir şey olmuyor" | Tarayıcı testi kırmızıydı; ayıklayınca: önde bölge merkezleri ~82 px aralıklı, köşegen boşluk ~58 px, bez yarıçapı 40 px → merkezdeki yol hiçbir bölgeye değmiyordu. Önce Vitest testi (merkezden ve köşeden geçen yol da bir bölgeye değer) kırmızı, sonra bez yarıçapı 60 px | ✅ Vitest 165/165 | Izgaraya dayalı kuralda "iki hücrenin arasındaki boşluğa denk gelirse?" sorusunu baştan test et |
| 2026-12-05 | Parlat Görev 4 · etkileşim (alet seç/bırak, keçeye tıkla = bırak, elde alet fareyle gelir, kavanozla serp, basılı ov, eli boşken küreden çevir, alandan çıkınca ovma biter, sarı uyarı, kalıcı çizik, mühür → Teslim et) | Playwright 14 test önce yazıldı, 11'i kırmızı (2'si "hiçbir şey olmaz" testi, 1'i süzgeçte atlanmıştı). "Uzun ovunca çizer" testi yavaş test makinesinde sürtünme soğumaya yetişemediği için kırılıyordu (denge ~0,7) → bu testte soğuma donduruldu, soğuma Vitest'te sınanıyor. 3 bilerek bozma (basılı değilken ovuyor, bez eldeyken çeviriyor, alandan çıkınca bırakmıyor) üçü de yakalandı; geri alınca tüm testler | ✅ Vitest 165/165, Playwright 110/110; görüntü `kontroller/parlat-ovma.png` | Gerçek zamana bağlı birikimi (sürtünme − soğuma) tarayıcı testinde dondur; hızı ayrı birim testle sına |
| 2026-12-05 | Deneme kısayolları (Sueda: "her şeyi baştan denemek yerine direkt konunun olduğu kısmı test edebilir miyim") · `hazirDurum`, `adrestenEkran`, Tezgâh'ta 4 düğme, adreste `?ekran=` / `#ekran=` | Vitest 6 test önce yazıldı ("modül yok" ile kırmızı); Playwright 4 test (3'ü kırmızı; "ekran yoksa Tezgâh" baştan yeşil). 2 bilerek bozma (Parlat için eriyenler boş; `#ekran` yok sayılıyor) ikisi de yakalandı | ✅ Vitest 171/171, Playwright 114/114 | Her yeni ekranda `hazirDurumlar.js`'e bir adım ekle ve testini yaz |
| 2026-12-05 | Parlat Görev 5 · deneme bağlantısını yeniden yayınlama (sürüm "Parlat ekranı + deneme kısayolları") | Vite'sız klasör yerelde Phaser'ın kendi kopyasıyla (CDN isteği yönlendirilerek) `/`, `/?ekran=parlat`, `/#ekran=onar` açıldı; yayından sonra 26 dosyanın sha256 özeti yerelle karşılaştırıldı | ✅ Üçü de doğru sahnede, konsol hatası yok; 26/26 özet aynı. ⚠️ claude.ai bağlantısının adresteki `?ekran=`'i oyuna iletip iletmediği buradan denenemedi; Tezgâh'taki düğmeler her durumda çalışır | Yayında `mode: replace` + tüm dosyalar; yeni dosyaları (ör. `parlat/`, `hazirDurumlar.js`) unutma |
| 2026-12-05 | Sueda'nın Parlat denemesi 1: "aleti istediğim yere bırakabileyim, tıkladığım yere geri konsun (küre hariç)" | Önce Playwright testi (keçede tıklanan yere bırakılır, oradan yeniden alınır) kırmızı; +2 koruma testi (alan içinde kalır; küreye tıklamak bırakmaz, baştan yeşil). Sonra `aletiKoy`. Bilerek bozma (aletiKoy çağrılmıyor) yakalandı | ✅ | — |
| 2026-12-05 | Sueda'nın Parlat denemesi 2: "kenarlara toz ile tıklanmıyor veya silinemiyor (kürenin tepesi ve dibi)" | İlk yazdığım test (tepe/dip ortası) baştan yeşildi, hatayı kanıtlamadı. Neden: kural bölgenin **merkezine** bakıyordu; tepedeki/dipteki bölgelerin merkezi kenarda kalınca "önde" sayılmıyordu, oysa pikselleri ekranda görünüyordu. Görünen ama merkezi kenarda olan noktalarla (boylam ±50, enlem ±70) yeni test → kırmızı. Düzeltme: `degenBolgeler` yolun çevresindeki **gerçek yüzey noktalarını** örnekler (`ekrandanKureye`). Tarayıcıda ikinci neden çıktı: kenarın hemen dışına basmak bezi keçeye bırakıyordu → 30 px kenar payı (önce kırmızı test). 2 bilerek bozma (eski merkez kuralı, kenar payı yok) yakalandı | ✅ Vitest 176/176, Playwright 117/117 | Görünen her şeye etkileşim de çalışmalı: kuralı "bölge merkezi"ne değil oyuncunun gördüğü noktaya bağla. Yeşil başlayan test hatayı kanıtlamaz, hatayı kırmızıyla yeniden üretene kadar ara |
| 2026-12-05 | Deneme bağlantısı (sürüm "Parlat düzeltmeleri: alet istenen yere, tepe/dip") | Yerelde `/` ve `/?ekran=parlat` konsol hatasız; değişen 3 dosya yayınlandı, özetler aynı | ✅ | — |
| 2026-12-05 | Sueda: Parlat "gayet iyi, bi tık kolay çiziliyor" → sürtünme artışı 0,003 → 0,0025/px, soğuma 0,5 → 0,6/sn | Önce Vitest'te 4 sayı yeni değerlere çekildi, kırmızı; sonra sabitler | ✅ Vitest 176/176, Parlat Playwright 28/28; deneme bağlantısı güncellendi | Zorluk ayarı sabitlerde: `PARLAT` (parlatKurallari.js) |
| 2026-12-05 | Sueda'nın C kararı: kalan toz silinmeden Teslim yok | Önce Vitest (`tozKaldiMi`, bitmeme, son kontrol 4. satır) kırmızı → kural; sonra Playwright: mühürden sonra Teslim kapalı, "… Kalan tozu sil", ileti "Kalan tozu sil: bezle hafifçe ov", silince açılır. İlk denemede test yanlış kurulmuştu: 3 gidiş-dönüş mühürle birlikte tüm tozu da siliyordu (toz ve mühür aynı hızda) → testte uzakta ikinci bir yere toz serpildi. Bir de kavanoz serpince elde kalıyor; ikinci kez kavanoza tıklamak onu bırakıyordu. Bilerek bozma (`!tozKaldiMi` silindi) iki katmanda da yakalandı | ✅ Vitest 179/179, Playwright 117/117; deneme bağlantısı güncellendi, özetler aynı | Bir "kilit" testinde kilidi gerçekten tetikleyen durumu kur; yeşil çıkan ara adımı önce yazdırıp kontrol et |
| 2026-12-05 | Ayak ekranı (kurallar + durum + çizim + etkileşim) | Vitest 15 kural testi + 4 durum/adım testi önce kırmızı; Playwright 10 Ayak testi + kısayol testleri önce kırmızı. 2 kural bozma (yalnız şimdiki nokta, dolan silinir) ve 2 ekran bozma (basmadan sürer, keçeye tıklayınca bırakmaz) yakalandı. Tam koşuda yeni bir hata çıktı: Parlat testinde ilk ovmada gerçekten çizik oluşuyordu ve bitince ileti hâlâ "Fazla ovdun" diyordu → bitince başarı iletisi önce gelir. Kalem keçeye bırakılınca alanın altına sığmıyordu (test hedefi düzeltildi) | ✅ Vitest 196/196, Playwright 128/128; görüntü `kontroller/ayak-cizim.png`; deneme bağlantısı güncellendi, özetler aynı | Ekran bitince eski uyarı iletisi başarıyı gizlememeli. Kodla ekran görüntüsü için `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })` |
| 2026-12-05 | Teslim ekranı (tepki kuralları, kısayol, balon, panel, Yeni müşteri) | Vitest 4 tepki + 1 hazır durum testi önce kırmızı; Playwright 6 Teslim testi + 2 kısayol testi önce kırmızı. İlk ayak piksel testi çatlağın altın dikişine denk geldi (doğru davranış) → dikiş ayrıca doğrulandı, ahşap başka noktada. 2 bozma (memnun sınırı 3, Yeni müşteri sıfırlamıyor) yakalandı | ✅ Vitest 201/201, Playwright 134/134; görüntü `kontroller/teslim-cizim.png`; deneme bağlantısı güncellendi, 30 dosyanın özeti aynı | Kalıba (`AletEkrani`) küçük kanca: `ileri.oncesinde(sahne)` geçişten önce çalışır |
| 2026-12-05 | Tezgâh ekranı (köşeler, gelen durumu, çizim, eşyayı alma, kısayollar panelde) | Vitest 3 kural + 2 durum testi önce kırmızı; Playwright 7 Tezgâh testi + kısayol yerleşim testi önce kırmızı. Eski testler Tezgâh'ta İleri'nin hep açık olduğunu varsayıyordu → `esyayiAl(page)` yardımcısı eklendi (kalıp, İncele, Sabitle testleri). 2 bozma (İleri hep açık, her tıklama eşyayı alır) yakalandı | ✅ Vitest 205/205, Playwright 141/141 (ilk tam koşuda 18 Sabitle testi eski kurulum yüzünden kırmızıydı, düzeltilip yeniden koşuldu); görüntü `kontroller/tezgah-cizim.png`; deneme bağlantısı güncellendi, özetler aynı | Bir ekrana kilit eklerken ondan geçen bütün test kurulumlarını ara (`grep dugmeyeTikla`) |
| 2026-12-05 | Rün Görev 1 · eşyaya özel akış, tılsım verisi, müşteri sırası, rün köşesi açık | Vitest; 9 test önce kırmızı görüldü, sonra yeşil | ✅ 211/211 | Ortak ekranlar (Tezgâh, Teslim, adım çubuğu) sabit adım/etiket yerine eşyanın `akis` listesinden okumalı; yeni eşya = veri + kendi ekranları |
| 2026-12-05 | Rün Görev 2 · rün kuralları (`runSur` sıralı) | Vitest önce kırmızı ("modül yok"); 1 test kırıldı: ilk çizgiyi tek uzun yolla izleyince 2. çizginin başı yolun üstünde kaldığı için ona da atlıyordu | ✅ Düzeltme: çizgi başı yalnızca kalemin önceki/şimdiki yerine yakınsa yanar; bilerek bozma (başlangıç kuralını kaldırmak) testi kırdı → 220/220 | Çizgiler birbirine değiyorsa "yol üstünden geçti" ile "oradan başladı"yı ayır |
| 2026-12-05 | Rün Görev 3 · durumda `run`, `hazirDurum('run')`, `ekranEsyasi` | Vitest önce kırmızı | ✅ 222/222 | Kısayolun hangi eşyayla açılacağını ekran belirler (Teslim kısayolu tılsımda açılınca kristal küre adımlarına göre hazırlanıp çökerdi) |
| 2026-12-05 | Rün Görev 4 · Tezgâh/Teslim/adım çubuğu akıştan, rün köşesi çizimi, tılsım küçük resmi | Playwright 5 yeni test (esyaAkisi.spec) + 3 eski testin güncellenmesi; önce 7 kırmızı | ✅ 32/32 ilgili test | Eski test "rün kilitli" diyordu; köşe açılınca kâğıt köşesine çevrildi |
| 2026-12-05 | Rün Görev 5 · Rün ekranı (çizim + etkileşim) | Playwright 12 test önce yazıldı (8'i kırmızı). Tarayıcıda yeni hata: ilk çizgi biterken fare 2. çizginin başına 22 px yaklaşınca aynı sürüşte 2. çizgiye atlıyordu → kural: bir çizgi bittiyse yenisi ancak kalem kaldırılınca başlar (önce Vitest testi) + ileti "Çizgi tamam: kalemi kaldır, parlayan noktaya bas" | ✅ Vitest 223/223, Playwright 159/159 (tam tur dahil: küre teslim → tılsım → Rün → Teslim → yine küre). Ekran görüntüleri: `kontroller/run-cizim.png`, `tezgah-tilsim.png`, `teslim-tilsim.png` | Renk testinde okunan nokta başka bir işaretin (ipucu) altında kalabilir; ortak noktaları seçme |
| 2026-12-05 | Deneme sayfası (Rün) | Yayın klasörü yerelde Phaser'ın kendi kopyasıyla açıldı (`/` Tezgâh, `?ekran=run` Rün, konsol temiz); yayınlanan 37 dosyanın özetleri yerelle aynı | ✅ | Playwright'ın dev sunucusu arka planda kalırsa yeni çalıştırma "Found another Vite dev process" der: `pkill -f vite` |
| 2026-12-06 | Rün çizgisi iki yönden | Vitest önce kırmızı (3 test). İlk yazdığım "ters yön" testi uzun tek yolla başa kadar gittiği için eski kodda da yeşildi; başa 22 px'ten uzakta bitecek şekilde yeniden yazıldı | ✅ 225/225, tarayıcı 19/19 | Yön testinde yol başlangıca değmemeli, yoksa test eski davranışı da geçer |
| 2026-12-06 | Raf (dükkân kuralları `dukkan.js`) | Vitest 8 test önce kırmızı ("modül yok") | ✅ 232/232 | — |
| 2026-12-06 | Raf ve tezgâh testleri tarayıcıda | 59 test kırıldı: Onar/Parlat testleri oyunu açıp kristal küreyi varsayıyordu, artık tepsi boş başlıyor | ✅ Testler `oyunuAc(page, '/?ekran=incele')` ile küre tepside açılıyor → 164/164 | Başlangıç durumu değişince "oyunu aç, sonra durumu elle kur" yapan testler kırılır; hazır durumla aç |
| 2026-12-06 | İstasyona tıklama, hazır tepsisi, müşteriye teslim, gizli kısayollar | Tarayıcı testleri önce güncellendi/yazıldı; İncele'de 1 test kırıldı: köşeye tıklayan fare çalışma alanında kalıyor, sonraki hareket küreden geçip kusur buluyordu (kod doğru, test fareyi panelden başlatacak şekilde düzeltildi) | ✅ Vitest 234/234, Playwright 166/166. Görüntüler: `kontroller/tezgah-raf.png`, `kontroller/tezgah-hazir.png` | Hazır tepsisi görüntüsünde pencerede sıradaki müşterinin eşyası da görünüyordu (kafa karıştırır) → eşya hazırken pencerede yalnız sahibi |
| 2026-12-06 | Hazır eşyayı elle verme | Tarayıcı 2 test önce kırmızı, sonra yeşil; `belirtme` (Türkçe -ı/-yi eki) Vitest. İlk denemede `belirtme`yi Phaser sahnesi dosyasına koydum, Vitest "window is not defined" verdi → saf `dukkan.js`'e taşındı | ✅ Vitest 235/235, Playwright 168/168 | Vitest'te test edilecek yardımcıyı Phaser içe aktaran dosyaya koyma |
| 2026-12-06 | Alete tıklayınca kendi ekranı (`aletHedefi`, `aletKutulari`) | Vitest 1 test önce kırmızı, sonra yeşil; bilerek bozma (sıra kontrolü yok) yakalandı. 2 tarayıcı testi (kıskaç sırası gelmeden yönlendirir, büyüteç İncele'yi açar; Onar'a gelinmişse kıskaç Sabitle'yi açar) | ✅ Vitest 243/243, Playwright 176/176 | — |
| 2026-12-06 | Ana ekran iki görünüm · bakış kuralları (`bakis.js`, `dukkan.js`) | Vitest 7 test önce kırmızı ("modül yok"), sonra yeşil; `yeniOyunDurumu` testi yeni `bakis` alanıyla güncellendi. Bilerek bozma (raftanSec bakışı değiştirmesin) 3 testi kırdı | ✅ Vitest 242/242 | — |
| 2026-12-06 | Ana ekran iki görünüm · tarayıcıda | 5 yeni tarayıcı testi + eski Tezgâh/kısayol/akış/kalıp testleri iki görünüme uyarlandı (yardımcı `bakisaGec`, `kaymaBitti`). ⚠️ Bu görevde testleri kodun ilk taslağından SONRA yazdım (kural: önce test); eski kodla kırmızılığını ayrıca göremedim. Testler 2 gerçek hata yakaladı: işten dönünce kamera boşuna kayıyordu (Phaser, veri verilmeden açılan sahnede eski `settings.data`'yı tutuyor → veri bir kez okunup sıfırlanıyor); gök rengi testi pencere çerçevesine denk geliyordu (test noktası). "Kayarken tıklama" testinin ilk sürümü bozmayı yakalamadı (kayan kamera tıklamayı zaten eşyadan kaçırıyordu) → kayma başladığı karede eşyanın o anki yerine tıklayan sürüm bozmayı yakaladı | ✅ Vitest 242/242, Playwright 173/173. Görüntüler `kontroller/pencere-gorunumu.png`, `kontroller/tezgah-gorunumu.png`. Deneme bağlantısı güncellendi (sürüm "Ana ekran iki görünüm"), 39 dosyanın özeti yerelle aynı | Phaser'da `scene.start(key)` veri vermeden çağrılınca önceki `restart({…})` verisi kalır: tek seferlik veriyi okuyunca sıfırla. Hareketli kamerada "tıklama boşa gitmeli" testini zamanlamaya bırakma, aynı karede tetikle. Arka planda `git stash` ile test çalıştırma: bitmeden dosyalar geri gelmez, bekle |
| 2026-12-06 | Fareyle etrafa bakma (kurallar + kamera + dünyanın yanları) | Vitest 7 yeni test önce kırmızı (7/7); Playwright `bakma.spec.js` 7 test, 5'i kırmızı (2'si "kamera kıpırdamaz" testi, zaten yeşildi). İlk hâlde fare en kenar piksele (1319) gelince hedef 63,99 kalıyordu, test 64'te bekliyordu → kenardaki 20 px tam bakış (oyuncuya da kolaylık). 2 bilerek bozma (oyundan çıkınca ortaya dönmüyor; kutular scrollX'siz) ikisi de yakalandı | ✅ Vitest 250/250, Playwright 183/183. Görüntüler `kontroller/bakma-pencere-sol.png`, `kontroller/bakma-tezgah-sag.png`. Deneme bağlantısı güncellendi (3 dosya, özetler aynı) | Fareye bağlı kamera bütün tarayıcı testlerini bozar (fare kutuya giderken kamera kayar, tıklama ıskalar): testlerde kapat (`testler/e2e/temel.js` → `window.__fareBakisiKapali`), yalnız bakma testlerinde aç. Yeni spec dosyaları `test`'i `./temel.js`'den almalı |
| 2026-12-06 | Tekerlekle bakış | Önce Vitest `tekerBakisi` (kırmızı) ve Playwright tekerlek testi (kırmızı), sonra kod | ✅ Vitest 251/251; Playwright bakma + tezgah 31/31 (yalnız Tezgâh sahnesi değişti); deneme bağlantısı güncellendi | Phaser'da tekerlek: `input.on('wheel', (p, nesneler, dx, dy) => …)`; dy > 0 aşağı |
| 2026-12-06 | Müşteri taslağı (parçalardan çizim) | Python/PIL ile 20 örnek, PNG'ye baktım | ✅ Türler ve meslekler ayırt ediliyor; ⚠️ kertenkele başı yandan profil gibi duruyor, oyunda düzeltilecek | Büst 40 × 46 pikselde yüz ayrıntısı az: tür farkını kulak, ten rengi ve başlıkla ver |

## Öğrenilen mekanikler

### Arayüz yazı tipleri (kural)
- **Yazılar:** Pixelify Sans.
- **Sayılar (para, sayaç, yüzde, adet):** ❌ Pixelify Sans KULLANILMAYACAK (küçük boyutta 5→S, 2→Z gibi okunuyor). ✅ "Press Start 2P" kullan, 14-16 px, `letter-spacing: 1px`. Sadece rakamı sar, birim ("altın") Pixelify'da kalabilir.
- Test: Teslim ekranındaki ödeme alanı yakından kontrol edildi, rakamlar net.
- Uygulama: `.sayi{font-family:"Press Start 2P";font-size:14px;letter-spacing:1px;position:relative;top:1px}`; küçük yerlerde 12 px. Tüm yakın plan ve Teslim ekranlarına uygulandı.

Her mekanik ayrı bir başlık alır: ne işe yarar, nasıl yapıldı, hangi test geçti, durum.

### Oyun iskeleti (Phaser 4) — Görev 1
- Ne işe yarar: oyunun tarayıcıda açılan boş tuvali; tüm ekranlar bunun içine çizilecek.
- Nasıl: `oyun/` klasörü. `src/ayarlar.js` ölçü/renk/yazı tipi sabitleri; `src/main.js` önce yazı tiplerini bekler (`document.fonts.load`), sonra `new Phaser.Game({width:1320,height:640,pixelArt:true,scale:FIT})`. Oyun `window.__oyun` olarak testlere açık.
- Komutlar (`oyun/` içinde): `npm install` (bir kez), `npm run dev` (oyunu aç), `npm test` (kurallar), `npm run e2e` (tarayıcı testi).
- Test: Vitest 5/5, Playwright 4/4. Durum: ✅

### Büyüteç kuralları — Görev 2
- Ne işe yarar: mercek bir kusurun üstünden geçince kusur "bulundu" olur; hepsi bulununca iş biter.
- Nasıl: `src/aletler/incele/inceleKurallari.js` (Phaser yok). Kusur = daire `{x, y, r}`. Mercek yalnızca bulunduğu noktaya değil, **önceki fare konumundan şimdikine çizilen doğru parçasına** bakar; böylece fare hızlı geçince olaylar arasında atlanan kusur da bulunur (parçada merkeze en yakın nokta, `t` 0–1 arasına kırpılır). Kenar dahil (`<= r`). Aynı kusur iki kez sayılmaz. Fonksiyonlar diziyi değiştirmez, yenisini döner.
- Veri: `src/veri/esyalar.js` → `KRISTAL_KURE`, 4 kusur (büyük çatlak, dal çatlak, büyü sızıntısı, kılcal çatlak). Konumlar yer tutucu.
- Durum: `src/durum/oyunDurumu.js` → `{esya, adim, bulunanlar}`; adım değişince bulunanlar korunur.
- Test: Vitest 27/27. Durum: ✅

### Ortak ekran kalıbı `AletEkrani` — Görev 3
- Ne işe yarar: her alet ekranında aynı olan parçalar tek yerde: adım çubuğu (bitti yeşil, etkin turuncu, bekleyen çerçeveli), müşteri fişi, Geri/İleri düğmeleri.
- Nasıl: `src/kalip/AletEkrani.js` (Phaser sahnesi). Yeni alet `AletEkrani`'den türer ve yalnızca `calismaAlaniniKur(alan)`, `bilgiPaneliniKur(bolge)`, `bittiMi()` yazar; durum değişince `ileriyiGuncelle()` çağırır. `bittiMi()` false iken İleri sönük ve tıklanmaz. Düğme `null` ise çizilmez. Sahne açılınca `durum.adim` o sahnenin adımına güncellenir; bulunanlar korunur.
- Saf parçalar: `kalip/adimCubugu.js` (`ADIMLAR`, `adimDurumlari`), `kalip/duzen.js` (`PANEL_IC`, `dugmeKutulari`: 48 px düğmeler, 10 px ara).
- Geçici `sahneler/YerTutucuSahne.js`: Tezgâh, İncele, Sabitle şimdilik "yakında" yazan yer tutucu. İncele Görev 4'te gerçeğiyle değişecek.
- Test: Vitest 34/34, Playwright 13/13. Durum: ✅

### Büyüteç sahnesi `InceleSahnesi` — Görev 4
- Ne işe yarar: oyuncu büyüteci kristal kürenin üstünde gezdirir; kusurlar yalnızca mercek altında görünür; bulunan kusur sağdaki listeye ✓ ile eklenir; 4/4 olunca "Sabitle ›" açılır.
- Nasıl: `src/aletler/incele/InceleSahnesi.js` (`AletEkrani`'den türer) + `kureCiz.js` (yer tutucu küre ve kusur izleri, düz renkler).
- **Maske (Phaser 4):** Phaser 3'teki `GeometryMask` Phaser 4'te yalnızca Canvas'ta çalışır. WebGL'de maske bir **filtre**: `katman.enableFilters(); katman.filters.external.addMask(daire)`. Daire sahneye eklenmeden (`new Phaser.GameObjects.Arc(...)`) oluşturulur, mercekle birlikte taşınır.
- Fare: `pointermove`/`pointerdown` → nokta çalışma alanındaysa mercek görünür ve `mercegiUygula` çağrılır; dışındaysa (ya da `gameout`) mercek gizlenir ve önceki konum sıfırlanır.
- Phaser'ın kendi belgeleri `node_modules/phaser/skills/` altında (ör. `filters-and-postfx/SKILL.md`); Phaser 4 sorusunda önce oraya bak.
- **Bulunan kusurlar hep görünür** (Sueda'nın kararı ✅): maskeli katman tüm kusurları gösterir; ayrıca maskesiz `bulunanKatmani` yalnızca bulunanları çizer (`kusurCiz` tek kusuru çizen ortak fonksiyon).
- Test: Playwright 25/25, Vitest 34/34. Görüntüler: `kontroller/gorev4-incele-mercek.png`, `kontroller/gorev4-incele-bitti.png`. Durum: ✅ Sueda oynadı, onayladı.
### Küreyi sürükleyerek döndürme — `src/mekanik/dondurme.js`
- Ne işe yarar: oyuncu fareye basılı tutup sağa-sola çekince küre döner; arkadaki kusurlar öne gelir. Sabitle ekranında da kullanılacak.
- Nasıl: küredeki kusur `{boylam, enlem}` (derece) ile tanımlanır. Açı `aci` iken ekrandaki yer: `x = cx + r·cos(enlem)·sin(boylam+aci)`, `y = cy − r·sin(enlem)`; derinlik `cos(enlem)·cos(boylam+aci)` 0,2'den büyükse önde (görünür). Sürükleme: 1 px = 0,8 derece. Ayaktaki kusur `{x, y}` ile tanımlanır, dönmez. Işık parlaması dönmez; kürenin içindeki yıldız tozu döner (dönüşü gözle görmek için).
- Mercek yalnızca **önde** olan kusurları bulabilir (`gorunenKusurlar`). Bulunan kusur arkaya dönünce gizlenir, öne gelince yine görünür.
- **Çevirme yalnızca kürenin üstünde** (Sueda): sürükleme yalnızca küreden tutunca başlar (`kureUstundeMi`); fare küreden çıkınca sürükleme biter, basılı tutup geri gelmek döndürmez. ❌ KÖTÜ: fare ekranın her yerinde (sağ panelde de) çevirebiliyordu. ❌ KÖTÜ: tüm sol alanda (keçede de) çevirebilmek, Sueda yalnızca küreyi istedi.
- **Çevirirken arama yok** (Sueda'nın geri bildirimi): basılı tutunca büyüteç gizlenir, kusur bulunmaz; bırakınca büyüteç bırakılan yerden aramaya yeniden başlar. ❌ KÖTÜ: çevirirken büyütecin açık kalması (kusurlar kendiliğinden merceğin altından geçip bulunuyordu, "aramış olmuyor").
- **Çatlak kürenin yüzeyinde** (`catlakSekli.js`): kolların uç noktaları da küre üzerinde yansıtılır; kenara yaklaşınca daralır, kürenin dışına taşmaz. Sızıntı damlaları da yatayda daralır. ❌ KÖTÜ: çatlağı her açıda aynı düz şekilde çizmek (kenarda küreden taşıyordu).
- Test: Vitest 56/56, Playwright 36/36. Durum: ✅ Sueda: "evet böyle iyi".

### Kristal kürenin piksel çizimi — `pikselSanat.js`, `kureCiz.js`
- Ne işe yarar: yer tutucu küre yerine büyülü dükkân tarzı piksel sanat küre; her dönüş açısında doğru görünür.
- Nasıl: her şey 4 kat küçük "sanat pikseli" tuvaline (Phaser `textures.createCanvas`) çizilip 4× büyütülür. Küre her dönüşte **piksel piksel hesaplanır** (`kureyiBoya`): kontur, ışığa göre 5 cam tonu + Bayer 4×4 titreme, ışık tarafında cam kenarı, içte küreyle dönen camgöbeği sis ve yıldızlar, en üstte dönmeyen parlama. 13 renklik palet. Keçe (dokulu), masa kenarı, pirinç beşikli oymalı ayak bir kez çizilir. Çatlaklar Bresenham ile 1 sanat pikseli kalınlığında + sağ altta koyu gölge pikseli + 2×2 darbe noktası.
- Yaklaşım seçimi: kare kare hazır resim (sprite sheet) yerine kodla boyama, çünkü çatlaklar her açıda yüzeye otursun.
- Görüntü: `kontroller/kure-piksel.png`. Test: Vitest 67/67, Playwright 36/36. Durum: ✅ Sueda: "çok güzel olmuş".

### Sabitle ekranı çizimi — `src/aletler/sabitle/` (Görev 3)
- `kiskacCiz(sahne, alan, kure)`: 3 piksel tuvali. Gövde (taban, direkler, vida mili, ped tepsisi) bir kez; üst katman (ahşap çeneler, takılınca keçe pedler, çene üstünde ✓/! işareti) ve kol (mil + topuz, güç 0'da yukarı, 1'de aşağı) değişince yeniden çizilir; ikisi `setDepth(2)` ile kürenin önünde.
- Dışarı verdikleri: `pedKutusu`, `kol.kutu` (≥44 px, dokunmatik), `isaretler` (testin renk okuyacağı piksel), `pedleriGoster`, `ceneUyarisi`, `kol.ciz(guc)`.
- `alaniCiz(..., { ayak: false })`: kıskaçta İncele'nin ayağı yok. Ayaktaki kusur (boylamı yok) Sabitle'de çizilmez.
- Panel: HAZIRLIK (3 madde ✓/?), SIKMA GÜCÜ çubuğu (yeşil %38–64, işaretçi), gevşek/doğru/fazla, ileti satırı. İleti kol kilitliyse nedenini yazar (yönlendirme ilkesi).
- Etkileşim (Görev 4): küre üstünden çekmek çevirir (İncele kuralları; sıkılınca dönmez); ped tepsisine tıklamak pedleri takar; kol topuzundan basıp aşağı çekmek güç = çekilen px / 200. Bırakınca (ya da fare çalışma alanından çıkınca) `sikmaSonucu`: doğru → sıkıldı, gevşek → açı +40°, fazla → `hasarEkle('catlak-buyudu')`. Güç 0'da bırakmak hiçbir şey yapmaz (Claude'un kararı: yanlışlıkla tıklama küreyi kaydırmasın).
- `buyumusKusurlar(kusurlar, hasarlar)`: her hasar büyük çatlağı %25 uzatır, en çok 2 kat; İncele ve Sabitle ikisi de bunu kullanır, büyüme kalıcı görünür.
- İleti: son olayın iletisi; yoksa sıradaki adımı söyler (`kolCekilebilirMi.neden`).
- Durum: ✅ Sueda: "gayet iyi devam et".


### Onar: çatlak parçaları — `src/aletler/onar/onarKurallari.js` (Görev 1)
- Ne işe yarar: alevle eritilecek çatlağı küçük parçalara böler; her parça ayrı erir, büyük (büyümüş) çatlak daha çok parça = daha uzun iş.
- Nasıl: `catlakParcalari(kusur, kure)` → merkez + 3 kolun (`catlakSekli.js`'deki `KOLLAR`, `BOY`, artık dışa açık) her biri boyunca 12 px'de bir `{boylam, enlem}` (uç dahil). Parçalar küre koordinatında, küreyle döner.
- `ekrandanKureye(nokta, aci, kure)` (`dondurme.js`): `kusurKonumu`'nun tersi; aşırı ısıyla açılan çatlağın küredeki yerini bulmak için. Kürenin dışı → null.
- Test: Vitest 110/110. Durum: 🧪 (ekran henüz yok)

### Onar: ısı ve alev kuralları — `onarKurallari.js` (Görev 2)
- Isı 0–1: alev camdayken saniyede +0,35, değilken −0,25. Soğuk < 0,40 ≤ erime ≤ 0,70 < aşırı.
- `alevUygula`: alevin önceki→şimdiki yoluna 20 px içinde değen, **önde görünen** parçalar erir; yalnızca kıskaç sıkılı ve ısı erimedeyken. Dal çatlak parça takılmadan erimez. Büyü sızıntısı ve ayak eritilmez.
- İleti sırası (yönlendirme, ceza yok): "Önce kıskacı sık" → "Biraz daha ısıt" → "Önce eksik parçayı maşayla tak". Alev küre dışındaysa ileti yok.
- `parcaHedefteMi`: maşadaki parça yalnızca önde ve dal çatlağın yarıçapı içine bırakılırsa oturur. `onarBittiMi`: büyük + dal çatlağın tüm parçaları eridi (büyümüş çatlak daha çok parça ister).
- Test: Vitest 128/128. Durum: 🧪 (ekran henüz yok)

### Onar: durum ve ortak sıkma (Görev 3)
- Durum: `onar: { eriyenler: { [kusurId]: sıra[] }, parcaTakili }`; `onarGuncelle(durum, degisiklik)` yeni nesne döner. Isı durumda tutulmaz.
- `hasarlar` artık iki tür içerir: `'catlak-buyudu'` (fazla sıkma) ve `{ tur: 'asiri-isi', boylam, enlem }` (Onar'da aşırı ısı izi). `buyumusKusurlar` yalnızca ilkini sayar.
- `sikmayiUygula(durum, guc) -> { durum, sonuc }` (`sabitle/sikma.js`): güç 0 → değişmez; doğru → sıkıldı; gevşek → +40°; fazla → çatlak büyür. Sabitle kullanıyor, Onar'daki yeniden sıkma da kullanacak.
- Test: Vitest 135/135, Playwright 54/54. Durum: 🧪

### Onar ekranı çizimi — `src/aletler/onar/` (Görev 4)
- `onarCiz(sahne, alan)`: aletler tek tuvalde (üfleç sağ altta masada, cam parçası tepsisi + maşa sol üstte); eriyen parçalar ayrı tuvalde amber 2×2 sanat pikseli (derinlik 1); alev 7×11 sanat pikseli damla, fareyle gelir, renk ısı bölgesine göre (soğuk `#5aa0e6`, erime `#f0a040`, aşırı `#e04a3a`), derinlik 3. Dışarı verdikleri: `alev.goster/gorunur/renkNoktasi`, `tepsiKutusu`, `eriyenleriCiz`, `isaretler` (üfleç, tepsi, maşa: testlerin renk okuduğu pikseller).
- `OnarSahnesi`: kıskaç ve küre Sabitle'deki çizimlerle (`kiskacCiz`, `kureSanati`, `alaniCiz` ayaksız); büyümüş çatlak ve aşırı ısı izleri kusur gibi çizilir. Panel: İLERLEME (`ilerlemeSatirlari`), ISI çubuğu (0,40 / 0,70), ileti. "Kıskacı gevşet" düğmesi çalışma alanının sağ üstünde (panel doluydu). Ekran her açılışta ısı 0.
- Etkileşim (alev eritme, parça takma, gevşet-çevir-sık, aşırı ısı) Görev 5'te.
- Test: Vitest 138/138, Playwright 63/63. Görüntü: `kontroller/onar-cizim.png`. Durum: 🧪

### Onar etkileşimi — `OnarSahnesi.js` (Görev 5)
- Her kare (`update`): alev camdayken ve kıskaç sıkılıyken ısı yükselir, değilken düşer; gerçek süre `game.loop.rawDelta` (en çok 100 ms). Aşırı ısı → alevin altındaki yere `{tur:'asiri-isi', boylam, enlem}` hasarı (`ekrandanKureye`), ısı 0, ileti "Fazla ısındı: yeni bir çatlak açıldı"; iz küçük çatlak olarak hep görünür.
- Fare hareketi: alev önceki→şimdiki yolda `alevUygula` çağırır; değişen eriyenler durumda saklanır, panel/İleri güncellenir.
- Tepsiye tıkla → maşa dolu; küreye tıkla → `parcaHedefteMi` ise parça takılır (dal çatlakta açık mavi parça görünür), değilse ileti ("Parçayı dal çatlağın üstüne bırak" / "Dal çatlak önde değil: kıskacı gevşet ve çevir"), parça maşada kalır.
- "Kıskacı gevşet" → `sikildi:false`, kol 0; küre (yalnızca üstünden) çevrilir; kol Sabitle kurallarıyla (`kolCekilebilirMi`, ortak `sikmayiUygula`). Gevşekken alev ısıtmaz, ileti "Önce kıskacı sık".
- Test: Vitest 138/138, Playwright 85/85. Durum: ✅ Sueda onayladı ("tamam devam et").
- Deneme bağlantısı: https://claude.ai/artifact/LB2yB6KRwswbyPkQxwMWdk (Vite'sız: `index.html` + `src/`, Phaser import map ile jsDelivr'den). Kodu değiştirince bu bağlantıyı yeniden yayınla.

### Parlat kuralları — `src/aletler/parlat/parlatKurallari.js` (Görev 1)
- Küre yüzeyi 30°×30° ızgarayla 72 bölge (`BOLGELER`, id `b{boylam}e{enlem}`, merkezler ±15, ±45…); `bolgeBul(boylam, enlem)` bir noktanın bölgesi. Bölge başına berraklık (başta 0,20) ve toz; sızıntı için tek `muhur` (0–1).
- `tozSerp`: tıklanan noktaya 60 px içindeki **önde** bölgeler toz = 1. `ov`: bezin önceki→şimdiki yoluna 40 px içinde değen, önde ve tozlu bölgelerde berraklık +0,004/px, toz −0,004/px, sürtünme +0,003/px; tozsuzsa değişmez ve `tozsuzDokundu` (ileti için). Mühür, yol sızıntıya değerken sızıntının bölgesinde toz varsa artar (toz azalmadan önce bakılır).
- Sürtünme durumda değil, sahnede: `surtunmeSogut` saniyede −0,5; `uyarilar` ≥ 0,6; `cizilenler` > 1. Bitti: ortalama berraklık ≥ 0,9 ve mühür 1.
- Test: Vitest 159/159. Durum: 🧪 (ekran henüz yok)
- Durum (Görev 2): `durum.parlat = { berraklik, toz, muhur }` (`yeniParlat()`), `parlatGuncelle(durum, degisiklik)` yeni nesne; çizik `hasarEkle(durum, {tur:'cizik', boylam, enlem})`, büyük çatlağı büyütmez. Vitest 163/163, Playwright 85/85.

### Parlat ekranı çizimi — `src/aletler/parlat/` (Görev 3)
- `parlatCiz(sahne, alan, kure)`: aletler tek tuvalde (kavanoz sağ üst, bez sol alt, derinlik 2); `perdeyiCiz(parlat, aci)` kürenin her sanat pikseli için `ekrandanKureye` → `bolgeBul` → Bayer eşiği `(1 − berraklık)·0,75` ile gri-mor perde, tozlu bölgede `bayer < 0,25·toz` turkuaz nokta. Sıra: alan (ayaklı) → küre → perde → kusurlar (dikişler perdenin üstünde görünür).
- `ParlatSahnesi`: açı `parlat.aci ?? sabitle.aci` (Parlat'ta küre kendi açısında döner). Kapanan çatlak amber dikiş, sızıntıya `muhur` verilir (`sizintiCiz` `bayer < muhur` pikselleri atlar → mühürlendikçe seyrelir). Panel: SON KONTROL (karışık satır: yazı Pixelify, `%90` Press Start 2P), BERRAKLIK çubuğu + yüzde, ileti. `main.js`: Parlat gerçek sahne, `Teslim` yer tutucu (adım 6).
- Test: Vitest 163/163, Playwright 96/96. Görüntü: `kontroller/parlat-cizim.png`. Durum: 🧪 (etkileşim Görev 4'te)

### Parlat etkileşimi — `ParlatSahnesi.js` (Görev 4)
- Elde: `'bos' | 'kavanoz' | 'bez'`. Masadaki alete tıkla → ele al (masadaki resim gizlenir, el resmi fareyle gelir, alan dışında gizli); aynı alete ya da **keçeye** tıkla → masaya bırak (kolay bırakma).
- Kavanoz eldeyken küreye tıkla → `tozSerp`. Bez eldeyken **basılı tutup** sürükle → `ov` (önceki→şimdiki yol); tozsuzsa ileti "Önce bu yere toz serp". Eli boşken küre üstünden sürükle → çevir (`parlat.aci` durumda). Kavanoz/bez eldeyken sürüklemek çevirmez (Sueda'nın A kararı: bez bırak, çevir).
- Fare alandan çıkınca ovma ve çevirme biter; basılı geri gelmek yeniden başlatmaz.
- Her kare: `surtunmeSogut` (gerçek süre `rawDelta`), > 1 → `hasarEkle({tur:'cizik', boylam, enlem})` (bölge merkezi), ileti "Fazla ovdun: yüzey çizildi"; ≥ 0,6 → sarı kıvılcım (`#ffe066`). Çizik `kureCiz` içinde `renk:'cizik'` ile kısa eğik açık çizgi (`#f6f0ff`), Onar'daki izler gibi kalıcı.
- Kural değişiklikleri: toz yalnızca kazanılan berraklık kadar harcanır; bez yarıçapı 60 px.
- Sueda'nın C kararı: ovma tozu tam hızla siler (temiz camı ovmak da sürtünme yapar → fazla ovma çizer). `tozKaldiMi(parlat)`; `parlatBittiMi` = mühür ≥ 1 ve ortalama ≥ 0,9 ve toz yok. Son kontrolde 4. satır "… Kalan tozu sil" / "✓ Kürede toz yok"; ileti "Kalan tozu sil: bezle hafifçe ov" (ceza yok, yönlendirme).
- Sueda'nın denemesinden sonra: alet keçede **tıklanan yere** bırakılır (`aletiKoy`, alan içinde kalır) ✅; serpme ve ovma bölge merkezine değil yolun çevresindeki gerçek yüzey noktalarına bakar (`degenBolgeler`, 8 px örnek) → kürenin tepesi/dibi de çalışır; kürenin 30 px yakınına basmak aleti kullanır (kenarı ovarken bez düşmez). ❌ YANLIŞ: bölgeye "merkezi önde mi" diye bakmak (kenardaki görünen pikseller tepki vermiyordu). ❌ KÖTÜ: aleti hep eski yerine geri koymak (Sueda istediği yere bırakmak istedi).
- Durum: 🧪 Sueda'nın denemesi bekleniyor. Not: otomatik hızlı ovmada 4 gidiş-dönüşte çizik çıktı; Sueda'ya "fazla kolay mı?" diye sorulacak.

### Deneme kısayolları — `src/durum/hazirDurumlar.js` (Sueda'nın isteği, 2026-12-05) ✅ KURAL
- Ne işe yarar: Sueda bir ekranı denemek için baştan oynamak zorunda kalmaz; ekran, önceki adımlar doğru yapılmış (hasarsız) hâlde açılır.
- Nasıl: `hazirDurum(ekran, esya)` (incele → yeni oyun; sabitle → 4 kusur bulunmuş; onar → + kıskaç güvenli açıda (0°), pedli, sıkılı; parlat → + çatlakların tüm parçaları erimiş, parça takılı). `EKRANLAR` anahtar → sahne. Tezgâh'ta "Deneme kısayolları: İncele › Sabitle › Onar › Parlat ›" düğmeleri (48 px). Adres: `?ekran=parlat` ya da `#ekran=parlat` (`adrestenEkran`), oyun açılınca o ekrana atlar.
- **Kural:** her yeni ekran yapılınca `EKRANLAR`'a ve `hazirDurum`'a bir adım eklenir (önce test) ve Sueda'ya kısayolla denemesi söylenir.

### Ayak (tutkal kalemi) — `src/aletler/ayak/` (Sueda 1B, 2A)
- `ayakKurallari.js`: `AYAK = { buyutme: 3, kalemYaricap: 24, parcaAraligi: 10 }`, `AYAK_MERKEZ = {400, 300}`, `ayakOdagi(kure)` (ayak gövde ortası, {420, 440}), `buyut(nokta, odak)`, `ayakParcalari(kusur, kure)` (çatlak kolları büyütülüp parçalara), `tutkalSur(dolanlar, parcalar, onceki, simdiki)` (yol parçaya 24 px yaklaşınca dolar; onceki yoksa tek nokta), `ayakIlerleme`, `ayakBittiMi`.
- Durum: `durum.ayak = { dolanlar: [] }`, `ayakGuncelle`. Kısayol `hazirDurum('ayak')`: Parlat bitmiş (berraklık 1, toz 0, mühür 1).
- Çizim `ayakCiz.js`: İncele'deki ayak `ayagiCiz(ctx, kure)` olarak ayrıldı (kureCiz.js), Ayak ekranı aynı çizimi 12 px piksellerle (3×) gösterir, `setCrop` ile paneli örtmez. Çatlak ve tutkal normal 4 px pikselle (kılcal görünsün). Kalem: tıkla al, keçeye tıkla bırak, basılıyken sürer.

### Teslim — `src/aletler/teslim/` (Sueda 3A)
- `teslimKurallari.js`: `musteriTepkisi(hasarlar)` → `{ ruh: 'mutlu'|'memnun'|'uzgun', sozler }`, `teslimSatirlari(hasarlar)` → `{ adimlar (5 ✓), izSayisi }`.
- `TeslimSahnesi`: adım 7, `bittiMi` hep doğru; İleri "Yeni müşteri ›" `oncesinde` ile `yeniOyunDurumu` yazar ve Tezgâh'a gider. Sayılar Press Start 2P.

### Tezgâh — `src/tezgah/` ve `src/sahneler/kisayollar.js`
- `tezgahKurallari.js`: `KOSELER` (cam açık; rün, kâğıt, mekanik kilitli), `koseIletisi`, `tezgahIletisi(alindi, ad)`. Durum: `durum.gelen = { alindi }`, `gelenGuncelle`. `hazirDurum` her kısayolda eşyayı alınmış sayar.
- `tezgahCiz.js`: duvar, kemerli pencere + siluet, raf, tepsiler, köşeler tek tuvalde; eşya ayrı doku (`esyayiKoy('pencere'|'tepsi')`). `YerTutucuSahne` kaldırıldı; kısayollar `kisayollariKur(sahne, {x, alt, w})`.
- Testlerde Tezgâh'tan geçmek için `esyayiAl(page)` (yardimci.js).

### Eşyaya özel iş akışı ve müşteri sırası — `veri/esyalar.js`, `kalip/adimCubugu.js` ✅ TEMEL
- Her eşya `akis: [{ sahne, ad }]`, `kose`, `mutluSoz`, `teslimSatirlari` taşır. `akisAdlari(esya)`, `akisKomsulari(esya, sahne)` → `{ adim, onceki, sonraki }`.
- `AletEkrani`: sahne eşyanın akışındaysa adım numarası ve adım çubuğu akıştan; `geri: 'akis'` / `ileri: 'akis'` düğmeyi akıştaki komşuya bağlar ("‹ Ayak", "Rün ›" etiketleri adlardan). Tezgâh `ileri: 'akis'`, Teslim `geri: 'akis'`.
- `MUSTERILER = [KRISTAL_KURE, KORUYUCU_TILSIM]`, `siradakiEsya`. Teslim'in "Yeni müşteri ›"si sıradakini getirir.
- Yeni eşya eklemek: veriye eşya + akış, kendi yakın plan sahnesi(leri), `main.js`'e sahne, `hazirDurumlar`'a kısayol (`ekranEsyasi`), Tezgâh'ta küçük resim (`tezgahCiz`), Teslim'de çizim.

### Rün (rün kalemi) — `src/aletler/run/`
- `runKurallari.js`: `RUN = { kalemYaricap: 22, parcaAraligi: 12, olcek: 55 }`, `TILSIM_MERKEZ {400, 288}`, `TILSIM_YARICAP 200`, `RUNLER` (Koruma 3 çizgi, Işık 2, Bağ 1; yerel −1..1). `runParcalari` → düz liste `{ x, y, run, cizgi, bas }`. `runSur(dolanlar, parcalar, onceki, simdiki, { baslatabilir })`: yalnızca sıradaki parça yola değerse yanar (sıra + yön); çizgi başı yalnızca kalem ona yakınken ve o sürüşte başka çizgi bitmemişken yanar. `yanlisYerdeMi`, `runSatirlari`, `runIlerleme`, `runBittiMi`.
- `runCiz.js`: keçe, bronz disk (sol üstten ışık, Bayer), sönük oyuklar (2 sanat pikseli), yanan parçalar `#7fe8ff`, sıradaki parçada sarı ipucu (başlangıçta 4×4), rün kalemi (Ayak'taki kalem API'siyle aynı: `kalemKutusu`, `el`, `eldekiniGoster`, `aletiKoy`). `{ kalem: false }` ile Teslim'de de kullanılır.
- `RunSahnesi.js`: Ayak'taki etkileşim kalıbı (al/bırak, basılı sür, alandan çıkınca bırak). Durum `run.dolanlar`, `runGuncelle`.
- Test: Vitest 223/223, Playwright 159/159. Durum: 🧪

### Dükkân: raf, tepsiler, istasyonlar — `src/tezgah/dukkan.js` (Sueda 3-4 ve sabah geri bildirimi)
- Durum: `dukkan: { pencere: [id], raf: [id] }`, `esya` (tepsideki, yoksa null), `gelen: { alindi, basladi, hazir, sonSahne }`.
- `baslangicDurumu()` (tepsi boş, müşteriler pencerede), `penceredenAl` (pencere → raf), `raftanSec` (raf → gelen tepsisi; başlanmamışsa eskisi rafa döner, başlanmışsa/hazırsa kilit + ileti), `koseHedefi(durum, koseId)` (doğru köşe → `{sahne}` = `sonSahne ?? akis[1]`; değilse `{ileti}`), `hazirla` (son iş adımının İleri'si), `teslimEt` (tepsi boşalır; pencere ve raf boşsa yeni müşteriler), `tezgahIletisi`.
- `AletEkrani`: Tezgâh dışındaki iş sahnesi açılınca `basladi` ve `sonSahne` yazılır; eşya yoksa çubukta yalnız "Gelen" ve fişte "Tepsi boş".
- Tezgâh her değişiklikte `scene.restart({ ileti })` ile baştan çizilir (raf, tepsi, fiş, çubuk birlikte).
- Kısayollar `kisayollariKur(sahne, bolge, dugme)`: gizli, "Deneme kısayolları ▸" ile açılır.
- Testlerde: `esyayiAl(page, id)`, `penceredenAl`, `raftanSec`, `koseyeGir(page, 'cam'|'run')`, `musteriyeTikla`.

### Ana ekran: iki bakış ve kamera kayması — `src/tezgah/bakis.js`, `TezgahSahnesi.js`, `tezgahCiz.js` (Sueda, 2026-12-06)
- Dünya 1320 × 1040 (sanat tuvali 330 × 260): üst yarı pencere görünümü, alt yarı tezgâh görünümü. Ana kamera görüş alanı `GORUS` (0, 72, 1320, 520); `scrollY` 0 = pencere, 520 = tezgâh (`BAKIS_Y`), geçiş `GECIS_MS` 400, `Sine.easeInOut`; kayarken tıklama yok sayılır.
- **İki kamera:** dünyadaki her şey `this.dunya` kabında (ana kamera); adım çubuğu, alt şerit, kısayollar ve eldeki eşya ikinci `ui` kamerasında. `ana.ignore(diğerleri)`, `ui.ignore(dunya)`. `AletEkrani({ panel: false })` yalnız üst çubuk ve alt şerit zeminini çizer, ortayı kameraya açık bırakır.
- Tıklama: `cameras.main.getWorldPoint(p.x, p.y)`, yalnız görüş alanı içinde. Kutular içeride dünya koordinatında (`this.dk`), dışarıya getter'larla **o anki ekran yerinde** verilir (`ekranda(kutu, scrollY)`); testler tıklamadan önce `bakisaGec(page, 'pencere'|'tezgah')`.
- Durumda `bakis`; `raftanSec` ve `hazirla` → `'tezgah'`, `teslimEt` → `'pencere'`. Yeniden çizimde `restart({ ileti, oncekiBakis })`: önceki bakıştan yenisine kayar (raftan seçince iner). İletiler bakışa göre (`tezgahIletisi(durum, eldeki)`, `musteriIletisi`).
- Müşteri fişi ana ekranda gelen tepsisinin solunda kâğıt (`fisYazilari = [ad, söz]`); iş ekranlarının paneli değişmedi.
- Fareyle bakma için: kamera kodu `scrollX` alacak şekilde; dünya ileride genişleyebilir.

### Fareyle etrafa bakma — `bakis.js` (`BAKMA`, `bakmaHedefi`, `yaklas`), `TezgahSahnesi.update` (Sueda A, 2026-12-06)
- `BAKMA = { en: 64, olu: 0.5, kenar: 20, sure: 120 }`: fare x'i ekranın orta yarısındaysa hedef 0; dış bölgelerde smoothstep ile kenara doğru artar, en kenardaki 20 px'de ±64 (sol → `scrollX` eksi). Fare yoksa (`null`, açılışta ya da `gameout`) 0.
- Her karede `yaklas(scrollX, hedef, dt)`: üstel yaklaşma (zaman sabiti 120 ms), 0,5 px kalınca oturur. Yalnız `scrollX`; `scrollY`'yi yukarı-aşağı tween'i yönetir, birbirine karışmaz.
- Kutular dışarıya `ekranda(k, scrollY, scrollX)` ile verilir; tıklama `getWorldPoint` ile hep o anki kameraya göre. Yeniden çizimde (`restart`) `oncekiX` ve `oncekiFareX` taşınır, yan bakış sıçramaz.
- Dünya tuvali `DUNYA_SANAT.yan = 16` sanat pikseli iki yanda geniş: tuval `w + 2·yan`, çizimde `translate(yan, 0)` ile eski koordinatlar aynı kaldı; resim `x = -yan·PIKSEL`'de. Yeni raf yuvası yok.
- Testler: `testler/e2e/temel.js` bütün sayfalarda bakmayı kapatır; `bakmayiAc(page)` açar.
- Fare tekerleği (Sueda): `tekerBakisi(deltaY)` aşağı → `'tezgah'`, yukarı → `'pencere'`; `bak()` üzerinden, kayarken yok sayılır.

### İleride eklenecek (Sueda'nın notu, 2026-12-06) — şimdilik uygulanmadı
- Bazı müşteriler eşyasını bırakıp gider ve birkaç saat sonra döner; bazıları hemen halledilmesini bekler. → Müşteri tipleri tasarımında "Bekleme" özelliği olarak yer aldı.

### Müşteri tipleri (tasarım, 2026-12-06)
- 9 tür × 16 meslek = 144, anlamsız 14 birleşim çıkınca **130 tip**. Katmanlar: gövde → baş (tür) → saç/başlık (meslek) → aksesuar → 1 px koyu dış çizgi. Her tipe 2-3 renk varyantı; yüz ifadeleri normal/mutlu/memnun/üzgün/sabırsız.
- Özellikler: bekleme (bekler/bırakır), sabır, titizlik (Teslim eşikleri), eşya ailesi, konuşma tonu, nadirlik. Sabrı biten müşteri gitmez (ceza yok).
- 10 özel müşteri (Yaşlı Orin, Morla Teyze, Ser Tüylü, Pip, Soluk Hanım, Grimsa, Lirael, Mırnav, Bay Tak, Yabancı), 3-5 ziyaretlik hikâye, hatıra bırakır.


## Verimlilik önerileri (Sueda için)

- Bir ekranı denerken baştan oynama: deneme bağlantısında Tezgâh'taki "Deneme kısayolları" düğmesiyle doğrudan o ekrana geç (önceki adımlar hazır gelir).

- Her istekte tek bir mekanik iste ("müşteri gelsin ve sıraya girsin" gibi); küçük adımlar hızlı test ve net karar demek.
- Beğenmediğin bir şeyi açıkça söyle ("bunu beğenmedim, çünkü..."); buraya ❌ olarak yazılır ve bir daha önerilmez.
- Görsel bir şey yapılınca ekran görüntüsü ya da kısa yorum bırak; somut geri bildirim en hızlı ilerletir.
- Gece "sormadan ilerle" dediğinde sabah önce MEMORY.md'deki **Sabah bakılacak** listesini oku; beğenmediğin maddeyi numarasıyla söylemen yeterli (ör. "tılsım akışına İncele de girsin").

## Oturum günlüğü

### 2026-12-05 — Oturum 1: Kurulum
- Kurallar belirlendi ve bu dosyanın başına yazıldı.
- MEMORY.md ve CLAUDE.md hazırlandı.
- Claude depoyu kendisi oluşturamadı (erişim kısıtı); Sueda depoyu açtı ve Claude GitHub App'e erişim verdi; dosyalar depoya gönderildi.
- Oyun fikri netleşti: kendi mağazan, müşteriler açıklıktan tamir edilecek eşya veriyor. "Kasiyer oyunu" yorumu ❌ YANLIŞ.
- Sıradaki adım: mağaza tasarımı (oyun kodu henüz yok).

### 2026-12-05 — Oturum 2: Mağaza tasarımı (başladı)
- Brainstorming skill'i ile mağaza tasarımına başlandı; Sueda'ya mağazanın hissi/ne tamir edildiği soruldu.
- Sueda 6 referans görsel gönderdi (proje klasöründe: `store-clerk-game/referanslar/ref-01..06.png`). Ortak hava: **büyülü / simyacı dükkânı**, taş duvar, sıcak mum ışığı + soğuk mavi gece, iksir şişeleri, kitap rafları, ahşap. İkisi piksel sanat, dördü çizim/boyama tarzı; ikisi kesit (cutaway) görünüm.
- 3 bakış açısı taslağı hazırlandı (Design canvas: https://claude.ai/artifact/BW9zNV2dksVHWhUqzrk2Sk): A tezgâh arkasından, B kesit kule, C izometrik oda.
- Sueda **A · Tezgâh arkasından** görünümünü seçti.
- A sahnesinin piksel ve çizim sürümleri yan yana gösterildi (aynı canvas, "Çizim tarzı" bölümü).
- Teknik not: SVG taslağı PNG'ye çevirmek için `pip install cairosvg` gerekti (ImageMagick'te rsvg yok). Piksel sürüm: 209x118'e küçült + 32 renk + en yakın komşu ile 4x büyüt. Artifact yüklemesi /tmp'den kabul edilmiyor, dosyayı /home/user altına kopyala.
- Sueda **piksel sanat** tarzını seçti.
- Sueda 50 eşyalık bir liste verdi: `docs/esya-listesi.md` (asa, büyü kitabı, kristal küre, fener, müzik kutusu, ejderha yumurtası, şişelenmiş anı...). Listenin sonunda "yanlış tamirin sonucu" fikirleri var (ör. ayna birini içine hapseder).
- Sueda onayladı (✅): eşyaları "arıza türüne" göre 4 tamir köşesine ayırmak: cam/kristal, büyü/rün, kâğıt/kumaş, mekanik. İlk oyunda tek köşe ve 3-5 eşya.
- Sueda: "sırayla git" → köşeler 1-2-3-4 sırasıyla açılacak.
- Adım 1 taslağı: tezgâhta **cam ve kristal köşesi** (büyülü alev, kıskaç, büyüteç, kristal tozu, cam parçaları kutusu, maşa) + sol rafta bekleyen 3 eşya (fener, iksir şişesi, kristal küre); diğer 3 köşe kilitli. 🧪 Sueda'nın yorumu bekleniyor.
- Sueda sürüm 1'i dağınık buldu ❌; sürüm 2 iş akışına göre düzenlendi. **Kural: her köşe aynı düzeni izler: soldan sağa iş sırası, malzeme aletin arkasında, gelen/hazır tepsileri pencerenin iki yanında.**
- Sueda sürüm 2'yi kabul etti; dar görünüşünü her alet için ayrı **yakın plan ekranı** ile çözme fikrini getirdi ✅.
- Sueda "önce yakın plan ekranları" seçti. İlk ekran: İncele (büyüteç). Arayüz yazı tipi: Pixelify Sans.
- İncele ✅ onaylandı. Sabitle (kıskaç) ekranı aynı kalıpla çizildi ve görüntülenerek kontrol edildi.
- Çalışma şekli (Sueda): her adım tek tek verilecek; bir adım bitince dur, sonrakini bekle.
- Sabitle'deki ok rengi düzeltildi; Onar (büyülü alev) ekranı çizildi ve kontrol edildi.
- Superdesign tekrar denendi: ağ engeli var, hesap çözmüyor (bkz. Test sonuçları).
- Sueda: Superdesign kredisini kesin ihtiyaç olana kadar sakla (KURAL 7). Oturumu Claude yönetmeye devam ediyor.
- Parlat (kristal tozu) ekranı çizildi ve kontrol edildi. Cam köşesinin 4 yakın planı tamamlandı.
- Teslim et (pencere) ekranı çizildi ve kontrol edildi. Cam köşesinin iş akışının 6 adımı da artık ekranlı (Gelen = tezgâh sahnesi).
- Rakam okunurluğu çözüldü: sayılar Press Start 2P ile (kural, Öğrenilen mekanikler altında).
- Sayı kuralı bütün ekranlara uygulandı (adım çubuğu, bulgular, yüzdeler, ödeme).
- (Oturum 2 sonu) Sıradaki adım: Sueda/koordinatör sıradaki adımı verecek (öneri: 2. köşe büyü ve rün); sonra (gerekirse) müşterilerin ne getirdiğini netleştirmek (tezgâhtaki aletleri belirler); sonra tezgâh sahnesinin parçalarını (pencere, tezgâh, raflar, tamir alanı) tek tek detaylandırmak. Oyun kodu yok.

### 2026-12-05 — Oturum 3: Büyüteci oynanabilir yapma (altyapı önerisi)
- Sueda: "büyüteci oynanabilir yapmakla devam edelim, diğerleri için altyapı olsun". İlk adım: brainstorming ile teknik altyapı önerisi (kod yok).
- Öneri: Phaser 4 (kararlı sürüm 2026'da çıktı) + düz JavaScript + Vite. Ortak kalıp `AletEkrani`: adım çubuğu, sağ panel (fiş, bilgi, Geri/İleri) kalıpta; her alet yalnızca çalışma alanını ve "bitti mi" kuralını yazar. Kurallar Phaser'dan ayrı saf JS dosyalarında, Vitest ile test; ekran Playwright ile ekran görüntüsü + fare hareketi testi.
- Sueda **Phaser 4**'ü seçti ✅. Kısa tasarım belgesi yazıldı: `docs/superpowers/specs/2026-12-05-incele-altyapi-design.md`.
- Tasarımdaki İncele ekranının eşyası **kristal küre** (fener değil); 4 kusur. Çözünürlük 480×270 yerine 1320×640 oldu (tasarımdaki 800×560 çalışma alanına uysun diye). Belge güncellendi.
- Uygulama planı yazıldı (writing-plans): `docs/superpowers/plans/2026-12-05-incele-altyapi.md`, 5 görev: 1 iskelet, 2 kurallar (TDD), 3 `AletEkrani` kalıbı, 4 büyüteç sahnesi (kusurlar maske ile yalnızca mercek altında görünür), 5 uçtan uca test + Sueda'nın denemesi.
- Görev 1 (Phaser 4 iskeleti) yapıldı, testler yeşil (bkz. Test sonuçları ve Öğrenilen mekanikler). Phaser 4.2.1, Vite 8, Vitest 5, Playwright 1.65.
- Görev 2 (mercek kuralları + oyun durumu + kristal küre verisi) yapıldı; Vitest 27/27, 5 bilerek-bozma denemesinin hepsi yakalandı.
- Görev 3 (ortak `AletEkrani` kalıbı) yapıldı; Vitest 34/34, Playwright 13/13; ekran görüntüsü tasarımla karşılaştırıldı, fiş zemini hatası bulundu ve düzeltildi.
- Görev 4 (İncele sahnesi) yapıldı; Playwright 23/23, Vitest 34/34. Bir "maske çalışmıyor" yanlış alarmı çıktı (eski ekran görüntüsü), ders yazıldı.
- Sueda: bulunan kusurlar "kalsın" → hep görünür yapıldı (önce test).
- Görev 5: plandaki uçtan uca senaryoların hepsi (hızlı geçiş, sağ panel, geri dönme, küçük pencere, yazı tipi) testlerde; tümü yeşil. Oyun tek tıkla açılan bağlantı olarak yayınlandı; `oyun/README.md`'ye nasıl açılacağı yazıldı.
- Sueda denedi: "genel olarak iyi hissettiriyor" ama küre çevrilip arkasına bakılamıyordu. Seçenekler kartla soruldu; Sueda **sürükleyerek döndürmeyi** seçti. Önce test, sonra kod; dal çatlak kürenin arkasına taşındı. Deneme bağlantısı güncellendi.
- Sueda döndürmeyi denedi: çatlaklar kenarda garipti, çevirirken büyüteç kendiliğinden buluyordu → ikisi de önce testle, sonra kodla düzeltildi; deneme bağlantısı güncellendi.
- Sueda: çevirme tüm ekranda yapılabiliyordu → önce çalışma alanıyla, sonra Sueda'nın isteğiyle yalnızca küreyle sınırlandı (önce test).
- Sueda: "evet böyle iyi" ✅. İncele ekranı ve altyapı tamam; Sueda proje sohbetinden devam edecek.
- Kod `claude/project-thread-xobcvk` dalında; main'e birleştirilmesi için PR 1 açıldı.
- Sueda: "kürenin gerçek piksel çizimini yapalım; sonra diğer her şeyde bu adımlarla sen ilerleteceksin" → KURAL 8 (çalışma şekli) eklendi. Tasarım: `docs/superpowers/specs/2026-12-05-kure-piksel-design.md`, plan: `docs/superpowers/plans/2026-12-05-kure-piksel.md`. Kodla boyanan piksel küre yapıldı, deneme bağlantısı güncellendi.
- Sueda piksel küreyi onayladı ✅ ("çok güzel olmuş") ve "bu adımları artık her ekran için sen uygulat" dedi.
- Sabitle (kıskaç) tasarımı yazıldı: `docs/superpowers/specs/2026-12-05-sabitle-design.md`. Sueda dönme hedefini seçti: çeneler kusurlara basmasın.
- Sabitle uygulama planı yazıldı: `docs/superpowers/plans/2026-12-05-sabitle.md` (4 görev: kurallar, durum, kıskaç çizimi + panel, etkileşim). Claude'un kararı: kol, açı güvenli ve pedler takılı olmadan çekilemez (tasarımdaki "ped takmazsan cam çizilir" cezası yerine, nedeni panelde yazar).
- Sabitle Görev 1 (kurallar) yapıldı: `src/aletler/sabitle/sabitleKurallari.js`, Vitest 92/92.
- Sabitle Görev 2 (durum) yapıldı: `oyunDurumu.js`'e `sabitle`, `hasarlar`, `sabitleGuncelle`, `hasarEkle`. Vitest 96/96, Playwright 36/36.
- Sueda yönlendirme kararını onayladı ("ceza istemem"); KURALLAR altına tasarım ilkesi olarak eklendi.
- Sueda kartta "Kalıcı büyüme kalsın" seçti: fazla sıkınca çatlak kalıcı büyür. Tasarım ilkesine istisna olarak yazıldı.
- Sabitle Görev 3 (kıskaç ve panel çizimi) yapıldı: Playwright 44/44, Vitest 96/96; ekran görüntüsü taslakla karşılaştırıldı. Yer tutucu `Onar` ekranı eklendi.
- Sabitle Görev 4 (etkileşim) yapıldı: Vitest 100/100, Playwright 54/54; deneme bağlantısı güncellendi (sürüm "Sabitle ekranı").
- Sueda Sabitle'yi denedi ve onayladı ("gayet iyi devam et"). ✅
- Sıradaki adım: Onar (büyülü alev) ekranı, yeni konuda, aynı sırayla (tasarım → plan → görevler, önce test → Sueda'nın denemesi).

### 2026-12-05 — Oturum 4: Onar (büyülü alev) ekranı
- Dal: `claude/project-thread-r34exc` (PR 1'in dalı `claude/project-thread-xobcvk` üzerinden).
- Tasarım belgesi yazıldı: `docs/superpowers/specs/2026-12-05-onar-design.md`. Alevi çatlak boyunca gezdir, ısıyı turuncuda tut; çatlaklar parçalara bölünür; aşırı ısı = kalıcı yeni çatlak (beceri hatası istisnası); dal çatlakta önce maşayla parça (eksikse kilitle + yönlendir); Sabitle'de büyümüş çatlak daha uzun sürer.
- Bulunan sorun: kıskaçta sıkılı küre dönmüyor ve büyük çatlak ile dal çatlak (165° ara) aynı anda önde olamaz. Sueda'ya soruldu: A gevşet-çevir-yeniden sık (öneri) / B döner tabla.
- Sueda **A. Gevşet, çevir, yeniden sık** seçti ✅ (B döner tabla seçilmedi). Belgeye yazıldı.
- Koordinatör aracılığıyla belgedeki küçük kararlar onaylandı. Uygulama planı yazıldı: `docs/superpowers/plans/2026-12-05-onar.md` (6 görev: 1 çatlak parçaları, 2 ısı/alev/parça kuralları, 3 durum + ortak `sikma.js`, 4 çizim, 5 etkileşim, 6 deneme bağlantısı).
- Plan onaylandı (koordinatör). Görev 1 yapıldı: çatlak parçaları + `ekrandanKureye`; Vitest 110/110, Playwright 54/54.
- Görev 2 yapıldı: ısı, alev ve parça takma kuralları; Vitest 128/128.
- Görev 3 yapıldı: durum + ortak `sikma.js` (Sabitle taşındı); Vitest 135/135, Playwright 54/54.
- Görev 4 yapıldı: Onar ekranı çizildi, tasarımla karşılaştırıldı (`kontroller/onar-cizim.png`); Vitest 138/138, Playwright 63/63.
- Görev 5 yapıldı: Onar oynanabilir (eritme, parça, gevşet-çevir-sık, aşırı ısı); Vitest 138/138, Playwright 77/77.
- Görev 6: deneme bağlantısı güncellendi (sürüm "Onar ekranı", 22/22 özet aynı). PR 2 açıldı: https://github.com/suedasaygili/store-clerk-game/pull/2 (taban PR 1'in dalı).
- Sueda Onar'ı denedi: alev hep elde ❌ → basılı tutunca ısıt; gevşekken alev yok; maşadaki parça fareyle gelir; parça maşadayken küre dönmüyordu (hata) düzeltildi; çatlaklar her ekranda kalın ve koyu kenarlı (Sueda kartta seçti). Hepsi önce kırmızı testle. Deneme bağlantısı güncellendi (sürüm "Onar düzeltmeleri").
- Sueda: kalın çatlak istemiyordu, "çatlak onarıldıktan sonra belli etsin" demişti → kalın çatlak geri alındı (Playwright 82/82). Onarılan çatlağın nasıl görüneceği kartla soruldu.
- Ders: Sueda'nın kısa geri bildirimini yorumlarken kartta onun cümlesini tekrar et ve seçenekleri onun sözüne bağla; yanlış soruya verilen cevap yanlış işe götürür.
- Sueda "ikisi birden" seçti: kapanınca parlama + amber dikiş yapıldı (önce test). Deneme bağlantısı güncellendi (sürüm "Onarılan çatlak parlar").
- Sueda Onar'ı onayladı ✅ ("tamam devam et"). Kod PR 2'de (taban PR 1'in dalı).
- Sıradaki adım: Parlat ekranı (kristal tozu), yeni konuda, aynı sırayla (tasarım → plan → görevler, önce test → Sueda'nın denemesi).

### 2026-12-05 — Oturum 5: Parlat (kristal tozu + bez) ekranı
- Dal: `claude/project-thread-ji7l36` (PR 2'nin dalı `claude/project-thread-r34exc` üzerinden).
- Tasarım belgesi yazıldı: `docs/superpowers/specs/2026-12-05-parlat-design.md`. Kavanoza tıkla → toz serp; bezle **basılı tutup** ov (Onar dersi); küre bölgelere ayrılır, tozlu bölge ovulunca berraklaşır; tozsuz ovma etkisiz + yönlendirme iletisi; sızıntı tozla mühürlenir; aynı yeri fazla ovmak önce sarı uyarı, sonra kalıcı çizik (beceri hatası istisnası); dikişler ve eski hasarlar silinmez; daire çizmek zorunlu değil (Claude'un kararı).
- Bulgu: ayaktaki kılcal çatlak hiçbir ekranda onarılmıyor; not olarak belgeye yazıldı.
- Sueda **A. Bütün küre** seçti ✅: bez eldeyken sürüklemek ovar, bez masadayken sürüklemek küreyi çevirir; berraklık tüm yüzeyden. (B yalnızca ön yüz seçilmedi.) Belgeye yazıldı.
- Koordinatör belgedeki kararları onayladı. Uygulama planı yazıldı: `docs/superpowers/plans/2026-12-05-parlat.md` (5 görev: 1 bölge/toz/ovma/sürtünme kuralları, 2 durum, 3 çizim, 4 etkileşim, 5 deneme bağlantısı). Sayılar: 72 bölge (30°×30°), başlangıç berraklık 0,20, bez 40 px, ovma 0,004/px, sürtünme 0,003/px, soğuma 0,5/sn, uyarı 0,6, çizik > 1.
- Plan onaylandı (koordinatör). Görev 1 yapıldı: bölge/toz/ovma/sürtünme/mühür kuralları; Vitest 159/159, 4 bilerek bozma yakalandı.
- Görev 2 yapıldı: durumda `parlat` + `parlatGuncelle`; Vitest 163/163, Playwright 85/85.
- Görev 3 yapıldı: Parlat ekranı çizildi, tasarımla karşılaştırıldı (`kontroller/parlat-cizim.png`); Vitest 163/163, Playwright 96/96.
- Sueda onayladı: ayaktaki kılcal çatlak **Parlat bittikten sonra** ele alınacak (sonraki iş).
- Sueda PR 1 ve PR 2'yi main'e birleştirdi. PR 3'ün tabanı main yapıldı, dal main ile birleştirildi (çakışma yok); Vitest 163/163, Playwright 96/96.
- Görev 4 yapıldı: Parlat oynanabilir (kavanoz/bez seç-bırak, serp, basılı ov, eli boşken çevir, uyarı, çizik, mühür → Teslim et). İki kural düzeltmesi (toz harcama, bez 60 px), ikisi de önce testle. Vitest 165/165, Playwright 110/110.
- Sueda: "direkt konunun olduğu kısmı test edebilir miyim" → deneme kısayolları yapıldı (önce test): Tezgâh'ta 4 düğme + adreste `?ekran=`. Yöntem Öğrenilen mekanikler'e kural olarak yazıldı.
- Görev 5: deneme bağlantısı yeniden yayınlandı (sürüm "Parlat ekranı + deneme kısayolları", 26/26 özet aynı).
- Sueda Parlat'ı denedi: (1) alet istediği yere bırakılsın, (2) tepe ve dip çalışmıyor → ikisi de önce kırmızı testle düzeltildi; deneme bağlantısı güncellendi.
- Sueda: "gayet iyi, bi tık kolay çiziliyor" → sürtünme biraz yavaşlatıldı (önce test). Sueda sordu: "tozlu bırakınca ne oluyor?" → şu an hiçbir şey; kartla soruldu: A sonuç yok / B Teslim'de kaliteyi düşürsün, bezle silinebilir (öneri) / C silmeden teslim edilemesin.
- Sueda C'yi seçti (silmeden teslim yok) → uygulandı, önce test; Vitest 179/179, Playwright 117/117; deneme bağlantısı güncellendi.
- Sıradaki adım: Sueda'nın C denemesi; sonra ayaktaki kılcal çatlak (yeni adım, aynı sırayla).
- Sueda: "sabaha kadar soru sormadan ilerlet". Cevaplar: 1B (ayrı Ayak ekranı), 2A (tutkal kalemi; taşınca iz yok, ince işçilik olmasın), 3A (sonra Teslim: müşteri sözlü tepki). Sonra Tezgâh ekranı, sonra mağazada 2. istasyon + yeni eşya ("ilk birkaç eşyayla oluşturduğun yapılar temelin olacak"). Limit dolarsa bekle, devam et.
- Ayak ekranı yapıldı (tasarım `docs/superpowers/specs/2026-12-05-ayak-design.md`, plan `docs/superpowers/plans/2026-12-05-ayak.md`). Vitest 196/196, Playwright 128/128. Kendi kararlarım "Sabah bakılacak" bölümünde.
- Teslim ekranı yapıldı (`docs/superpowers/specs/2026-12-05-teslim-design.md`). Vitest 201/201, Playwright 134/134.
- Tezgâh ekranı yapıldı (`docs/superpowers/specs/2026-12-05-tezgah-design.md`). Vitest 205/205, Playwright 141/141.
- Sıradaki adım: mağazada 2. istasyon (büyü ve rün köşesi) + yeni eşya; önce eşya listesinden seçim ve tasarım.

### 2026-12-05/06 gecesi — Oturum 6: Büyü ve rün köşesi + koruyucu tılsım
- Dal: `claude/project-thread-thqcuy` (PR 3'ün dalı `claude/project-thread-ji7l36` üzerinden). Sueda soru sorulmasın dedi; kararlar "Sabah bakılacak"ta.
- Tasarım: `docs/superpowers/specs/2026-12-05-run-kosesi-design.md`; plan: `docs/superpowers/plans/2026-12-05-run-kosesi.md`.
- Temel yapı: her eşya kendi akışını taşır; Tezgâh, adım çubuğu ve Teslim eşyaya göre çalışır; müşteri sırası küre → tılsım → küre.
- Rün köşesi açıldı, koruyucu tılsım ve Rün ekranı yapıldı (önce test). Vitest 223/223, Playwright 159/159.
- Deneme bağlantısı güncellendi (sürüm "Rün köşesi + koruyucu tılsım"): https://claude.ai/artifact/LB2yB6KRwswbyPkQxwMWdk
- Sıradaki adım: Sueda'nın denemesi (tılsım: Teslim'deki "Yeni müşteri ›" ya da "Rün ›" kısayolu) ve "Sabah bakılacak" geri bildirimi; sonra rün köşesinin 2. eşyası (öneri: asa ya da büyülü yüzük, yeni tek mekanik) ya da 3. köşe (kâğıt ve kumaş).

### 2026-12-06 — Oturum 7: Sueda'nın sabah cevapları ve geri bildirimi
- Teslim ve Parlat tasarım satırları ✅ (Sueda: "ikisi de uygun"). "Sabah bakılacak" cevapları: 1, 2, 3, 6 uygun; 4 → raf, 5 → çizgi yönü serbest.
- Yapılanlar (hepsi önce test): rün çizgisi iki yönden; raf (müşteri → raf → tepsi); kısayollar gizli; istasyona tıklayıp girme; aletler büyük ve dağınık; hazır tepsisi + müşteriye tıklayıp teslim.
- Vitest 234/234, Playwright 166/166. Deneme bağlantısı güncellendi (sürüm "Raftan seçme, istasyona tıklama, müşteriye teslim").
- Sueda: hazır eşya elle alınıp müşteriye verilsin → yapıldı (önce test). Deneme bağlantısı güncellendi.
- Sıradaki adım: Sueda PR 4'ü birleştirecek, sonra yeni işlere başlanacak (yeni konuşma; önce bu dosyayı oku).

### 2026-12-06 — Oturum 8: Ana ekranı iki görünüme ayırma
- Dal: `claude/project-thread-fissb8`. Sueda: ana ekran sıkışık; 1 pencere görünümü (raflar kenardan yarım), 2 çalışırken aşağı bakınca tezgâh görünümü, 3 eşya ve raf düzgün bağlansın, 4 fareyle bakma göz önünde.
- Taslak çizildi (`kontroller/ana-ekran-taslak.png`); Sueda kartta **kamera aşağı kayar (tek sahne)** seçti. Tasarım ve plan yazıldı (`docs/superpowers/specs/2026-12-06-ana-ekran-iki-gorunum-design.md`, `docs/superpowers/plans/2026-12-06-ana-ekran-iki-gorunum.md`); Sueda onayladı.
- Yapıldı: bakış kuralları, panelsiz kalıp, iki görünümlü Tezgâh (pencere + yarım raflar 12 yuva, tezgâh + fiş + köşeler), kamera kayması, ↑↓/W S, Teslim'de "Pencereye dön ›". Vitest 242/242, Playwright 173/173. Deneme bağlantısı güncellendi.
- Sueda'nın 1. geri bildirimi: tepsilere "Gelen" / "Hazır" etiketi (önce test, Playwright tezgah 21/21).
- Sueda'nın 2. geri bildirimi: tıklanan alet kendi ekranını açar (önce test).
- Sıradaki adım: Sueda'nın denemesi (ana ekran: müşteriden eşyayı al → raftan seç → kamera iner → köşeye gir → bitir → hazır eşyayı al, yukarı bak, müşteriye ver). Sonra geri bildirime göre düzeltmeler; ardından istenirse fareyle etrafa bakma (ayrı adım).

### 2026-12-06 — Oturum 9: Fareyle etrafa bakma
- Dal: `claude/project-thread-srn8tv`. Sueda "onu başlat" dedi (Oturum 8'in sıradaki adımı).
- Üç yol kartta soruldu; Sueda **A · kenara yakınken hafif kayma** seçti. Kısa tasarım: `docs/superpowers/specs/2026-12-06-fareyle-bakma-design.md`.
- Yapıldı (önce test): bakma kuralları, kamera her karede fareye yaklaşır, dünyanın iki yanı çizildi, testlerde bakmayı kapatan ortak `temel.js`. Vitest 250/250, Playwright 183/183. Deneme bağlantısı güncellendi.
- Sıradaki adım: Sueda'nın denemesi (fareyi sol/sağ kenara götür, ortada kamera durur mu, raflara tıklamak rahat mı). Gerekirse ayar: kayma miktarı (64 px), ölü bölge (orta yarı), yumuşaklık (120 ms) `BAKMA`'da.
- Sueda: tezgâha bakma fare tekerleğine de bağlansın → yapıldı (önce test). Deneme bağlantısı güncellendi.
### 2026-12-06 — Oturum 10: Müşteri tiplerini tasarlama
- Dal: `claude/project-thread-w2teby`, [PR 8](https://github.com/suedasaygili/store-clerk-game/pull/8) (yalnız tasarım). Konseptler: Sueda'nın `musteri_design` klasörü (24 çizim: cadılar, büyücüler, şövalyeler, iskeletler, ork/goblin, elf, cüce, kertenkele, hayalet, veba doktoru, ninja, prenses, bahçıvan, modern genç).
- Taslak görsel (20 örnek, parçalardan) çizildi; Sueda yapıyı beğendi, tiplerin oyunda da farklı olmasını istedi, kartta "özellik seti + özel müşteriler"i seçti.
- Tasarım yazıldı: `docs/superpowers/specs/2026-12-06-musteri-tipleri-design.md`. Claude'un kararı: oyunda saat olmadığı için bırakan müşteri ilk sürümde 2-3 müşteri sonra döner.
- Sueda'nın cevapları: 2-3 müşteri sonra dönme ✅; pencerede hep tek müşteri, sıra varsa kenarda sayı ("+3") ✅; tasarım onaylandı ("böyle devam edelim"); 130'a başlamadan önce bir tam örnek istedi.
- Tam örnek çizildi: İnsan × Cadı (pencerede + sıra sayısı, 3 renk varyantı, 5 yüz ifadesi, özellikler, sözler) → `musteriler/musteri-tam-ornek.png`.
- Sueda tam örneğe: "çok iyi olmuş bayıldımm" ✅ (sabırsızdaki buhar ❌, yerine "…" balonu ✅).
- Plan yazıldı: `docs/superpowers/plans/2026-12-06-musteri-gorunus.md` (7 görev: veri, çizim, dükkân eşleşmesi, pencere + "+N", Teslim büstü, deneme galerisi, yayın). Python taslakları `docs/superpowers/taslak/`.
- Sıradaki adım: Sueda planı onaylayınca Görev 1'den başla (önce test).
