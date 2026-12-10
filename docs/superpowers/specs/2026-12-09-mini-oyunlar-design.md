# Mini oyunlar — tasarım (1. adım: ziyaretçi + Rün 21) (2026-12-09)

> Sueda (2026-12-09): her dalgada biri eşya getirmeden oyun teklif etsin; 12 oyun, her oynayışta rastgele sıra; yavaş yavaş eklenir; blackjack ve kazı kazan tarzı. Liste `docs/mini-oyunlar-listesi.md` ("bayıldım").
> Gece modu (Kural 10): ayrıntılar **Claude'un kararları**, beğenilmeyen ❌ işaretlenir.
> Görsel referanslar: proje klasörü `minioyun-referanslar/` (22 görsel): altın çerçeveli tarot kartları, parlayan rün taşları (mor, kırmızı, altın), değerli taşlar, zarlar, fişler, yeşil keçeli blackjack masası (HIT / STAND).

## Amaç
Dükkânın temposunu kırmadan her dalgada küçük bir sürpriz: ziyaretçi gelir, oyun teklif eder, oynarsan sikke kazanabilirsin. Kaybetmenin bedeli yok (ceza yok ilkesi).

## Kapsam (bu adım)
1. **Ziyaretçi çerçevesi** (bütün oyunlar için ortak): sıra, geliş, teklif kartı, ödül.
2. **İlk oyun: Rün 21** (Sueda'nın "blackjack" isteği + referans 22 masa, 2/18/21 rün taşları).
Diğer 11 oyun sonraki adımlarda, her biri tek mekanik olarak eklenir.

## Yaklaşımlar (ziyaretçi nerede durur)
1. **Pencere boşken pencerede** (seçilen): dalganın son müşterisi eşyasını verip pencere boşalınca ziyaretçi gelir; pencereye tıklayınca teklif kartı. Var olan pencere/müşteri çizimini kullanır, sıradaki müşteriyi bekletmez.
2. Müşteri kuyruğuna eklemek (`pencere` listesine özel kimlik): pencereyi okuyan her yer (`esyaBul(pencere[0])`) değişirdi, risk büyük.
3. Pencerenin yanında ayrı figür: duvarda yer yok (raflar), çizim işi büyük.

## Kurallar
- **Sıra:** yeni oyunda 12 oyun kimliği karıştırılır (`dukkan.oyunSirasi`), dalga N'de sıradaki **yapılmış** oyun gelir (yapılmamışlar atlanır; şimdilik hep Rün 21). Sıra yeni dalgaya taşınır.
- **Geliş:** her dalgada bir ziyaretçi (`dukkan.ziyaretci = { oyun, tip, hal: 'bekliyor' }`), müşteri tipi `musteriSec` ile. Pencere boşken ve hazır eşyanın sahibi beklemiyorken pencerede görünür, başının yanında "♦" balonu.
- **Teklif kartı:** pencereye tıklayınca: "Gezgin: 'Bir el Rün 21 oynayalım mı? Kazanırsan 12 sikke.'" [Oyna ›] [Şimdi değil]. "Şimdi değil" → ziyaretçi gider (`hal: 'gitti'`), ileti "Ziyaretçi başka zaman uğrayacak". Oynayınca `hal: 'oynandi'`, oyun bitince gider.
- Dalga biterken ziyaretçi hâlâ bekliyorsa gider (yeni dalgada yenisi gelir). Kaçırmanın bedeli yok.
- **Ödül:** kazan 12 sikke, berabere 4, kaybet 0. Sikke sayacına eklenir.

## Rün 21
- Torba: 1'den 11'e kadar değerli rün taşları, her değerden iki taş (22 taş), karıştırılır.
- Başta oyuncuya iki, ziyaretçiye iki taş (ziyaretçinin ikincisi kapalı).
- **Taş çek**: torbadan bir taş; toplam 21'i geçerse "Taş taştı" → kaybettin (ziyaretçi açmaz).
- **Dur**: ziyaretçi kapalı taşını açar, toplamı 17 olana dek çeker. Kim 21'e daha yakınsa kazanır; ziyaretçi taşarsa oyuncu kazanır; eşitse berabere.
- İlk iki taşta tam 21 ("Rün 21!") → hemen kazanır.
- Görünüm: yeşil keçe masa, üstte ziyaretçinin büstü ve taşları, altta oyuncunun taşları; taşlar parlayan altın/mor rün taşları (referans 18/2), üstünde değer (Press Start 2P). Sağda panel: toplamlar, "Taş çek", "Dur", sonuç ve "Tezgâha dön ›".
- Kısayollar: `?ekran=run21` (oyun açık), `?ekran=ziyaretci` (Tezgâh, pencere boş, ziyaretçi bekliyor).

## Hedef olmayan (şimdilik)
- Bahis miktarı seçmek, sikke kaybetmek, süs ödülü (ileride), diğer 11 oyun.

## Builder'a kalanlar
- Taş çizimi, balon, kart düzeni; rastgelelik testte sabit tohumla.

## 2. oyun: Kazı kazan parşömen (2026-12-09, Claude'un kararları)
- Parşömende 3 × 3 kutu, üstleri gümüş tozla kaplı. Fareye basılı tutup sürükleyince toz kazınır (Sil'deki ovma gibi, daha hızlı).
- Kutunun %70'i kazınınca kutu açılır, altındaki sembol tam görünür. Semboller (6): rün taşı, kristal, sikke, iksir, yıldız, ay.
- **Üç aynı sembol** varsa kazandın (+12); yoksa bu parşömen boş çıktı (0). Berabere yok. Parşömenlerin üçte biri kazandırır (tek üçlü), diğerlerinde her sembol en çok iki kez.
- "Hepsini aç" düğmesi kalan tozu bir kerede siler (sabırsız oyuncu için). Bütün kutular açılınca sonuç ve ödül.
- Kısayol `?ekran=kazi-kazan`.

## 3. oyun: Kristal hafıza (2026-12-09, Claude'un kararları)
- Masada 4 × 3 = 12 ters kart; altlarında 6 renk kristal (mor, mavi, yeşil, kırmızı, altın, pembe), her renkten iki.
- Bir karta tıklayınca döner. İki kart açıkken renkleri aynıysa açık kalır (çift bulundu); değilse yaklaşık 0,8 sn sonra geri kapanır ve bir **çatlak** (hata) sayılır. Bekleme sırasında üçüncü karta tıklamak ikisini hemen kapatır.
- 6 çatlak hakkı var ("kristal masası çatlamadan"). Bütün çiftler bulunursa **kazandın** (+12). Haklar biterken en az 3 çift bulunduysa **berabere** (+4), daha azsa kaybettin (0).
- Panelde bulunan çiftler ve kalan hak. Kısayol `?ekran=kristal-hafiza`.

## 4. oyun: Üç şişe (2026-12-09, Claude'un kararları)
- Bardak oyunu: masada üç şişe, birinde parlayan iksir var. Önce gösterilir; "Karıştır ›" ile şişelerin üstüne kadife başlık iner ve şişeler yer değiştirir.
- 3 tur, her turda daha çok ve daha hızlı takas: 4 takas (0,42 sn), 6 (0,34 sn), 8 (0,26 sn). Karışma bitince bir şişe seçilir; hepsi açılır.
- İksir bir sonraki turda bulunduğu yerden başlar. 3 turda en az 2 doğru **kazandın** (+12), 1 doğru **berabere** (+4), hiç yoksa 0.
- Panelde tur ve doğru sayısı. Kısayol `?ekran=uc-sise`.

## 5. oyun: Büyülü zar (2026-12-09, Claude'un kararları)
- Yahtzee'den sadeleştirilmiş, ziyaretçiye karşı. 5 zar; ilk atış kendiliğinden. Zara tıklayınca tutulur (altın çerçeve); "At ›" tutulmayanları yeniden atar. En çok 3 atış; "Dur" ile erken bitirilebilir.
- El sırası (yüksekten): beşli, dörtlü, full (3+2), seri (1-5 ya da 2-6), üçlü, iki çift, çift, boş.
- Oyuncu durunca ya da 3. atıştan sonra ziyaretçi oynar: 3 atış, her seferinde en çok çıkan değeri (eşitse büyüğü) tutar.
- Daha yüksek el kazanır (+12), aynı el berabere (+4), düşük el 0. Kısayol `?ekran=buyulu-zar`.

## 6. oyun: Yüksek mi alçak mı (2026-12-09, Claude'un kararları)
- 0-21 numaralı 22 fal kartı karışık bir destede (her sayı bir kez, eşitlik yok). Açık kartın sayısına bakıp sıradakinin **yüksek mi alçak mı** olduğunu tahmin et.
- 6 tahmin. Kart üstünde sayı ve sayıya göre bir sembol (rün, kristal, sikke, iksir, yıldız, ay; Kazı kazanın çizimleri).
- 5 ya da 6 doğru **kazandın** (+12), 4 doğru berabere (+4), daha azı 0. Üstte açılmış kartların sırası ve her tahminin ✓/✗ işareti.
- Kısayol `?ekran=yuksek-alcak`.

## 7. oyun: İksir karıştır (2026-12-09, Claude'un kararları)
- Hafıza oyunu: tarif parşömeninde renkli damlalar sırayla görünür (3, 4, 5 damla; 2,5 / 3 / 3,5 sn), sonra parşömen kıvrılır. Raftaki 5 şişeden (kırmızı, mavi, yeşil, sarı, mor) doğru sırayla kazana dök. Renk tekrar edebilir.
- "Ezberledim ›" parşömeni erken kapatır. Yanlış damla o turu bozar (kazan pıf eder), tarif gösterilir; doğru tamamlanan tur iksir olur.
- 3 tur; 2+ başarılı **kazandın** (+12), 1 berabere (+4), 0 kaybettin. Kısayol `?ekran=iksir-karistir`.

## 8. oyun: Sikke çevir (2026-12-09, Claude'un kararları)
- Ceza yok ilkesi: riske giren yalnız ziyaretçinin masaya koyduğu **3 sikkelik kese**; oyuncunun kendi sikkesi hiç düşmez.
- "Yazı" ya da "Tura" seç, sikke döner. Bilirsen kese ikiye katlanır (3 → 6 → 12 → 24); bilemezsen kese ziyaretçiye döner (0). İstediğin an "Keseyi al" ile bitir.
- En çok 3 çevirme (kese 24'te kendiliğinden alınır). Ödül = alınan kese (ODUL tablosu yerine). Yazı: yıldız rünü; tura: hilal.
- Kısayol `?ekran=sikke-cevir`.

## 9. oyun: Rün çarkı (2026-12-09, Claude'un kararları)
- 8 dilimli çark: 2, 12, 4, 24, 6, 16, 3 sikke ve "Tekrar". "Çevir ›" ile çark sabit hızla döner; "Durdur" basılınca çark tam **540°** daha dönüp yavaşlayarak durur. Böylece şans değil zamanlama: iyi gözle 24'e denk getirilebilir.
- Ödül = üstteki okun gösterdiği dilim (ODUL tablosu yerine). "Tekrar" bir çevirme daha verir; en çok 3 çevirme, 3.'de "Tekrar" 0 sayılır.
- Kısayol `?ekran=run-carki`.

## 10. oyun: Kedi kupası (2026-12-09, Claude'un kararları)
- Masada 7 kupa; evcil hayvan (sahiplenildiyse kendi türü ve rengi, yoksa tekir kedi) birinin altına saklanır. 3 kupa kaldırma hakkı.
- Boş kupa kaldırınca ipucu: hayvanın kuyruğu sağdan ya da soldan görünür ("Kuyruk sağda!"); o yönde olmayan kupalar soluklaşır ve tıklanmaz.
- İlk iki kaldırışta bulursan **kazandın** (+12), üçüncüde berabere (+4), bulamazsan 0. Akıllı oyuncu (ortadan başlayan) her zaman en geç üçüncüde bulur.
- Kısayol `?ekran=kedi-kupasi`.

## 11. oyun: Takas pazarlığı (2026-12-09, Claude'un kararları)
- Ziyaretçi tezgâhtaki küçük bir kristal bibloyu almak istiyor (oyuncu bir şey kaybetmez, biblo süs). Aklında gizli bir **üst sınır** var (6-24, çift sayı).
- "−" / "+" ile fiyatı 2'şer ayarla (2-30), "Teklif et ›". Fiyat sınırı aşmıyorsa anlaşma: fiyat kadar sikke. Aşıyorsa ziyaretçinin yüzü ipucu verir: 4 ya da daha az fazlaysa "Hmm… neredeyse" (memnun yüz), çok fazlaysa "Olmaz!" (sabırsız yüz).
- 3 teklif hakkı; üçü de reddedilirse ziyaretçi üzgün gider (0). Blöf: yüksek başla, yüzü oku.
- Kısayol `?ekran=takas-pazarligi`.

## 12. oyun: Yıldız falı (2026-12-09, Claude'un kararları)
- Gökyüzünde 10 yıldız; panelde ziyaretçinin falındaki takımyıldızın küçük çizimi (Kedi, Kazan ya da Anahtar; rastgele). Gökte aynı yıldızlar ve 4 şaşırtmaca yıldız var.
- Yıldıza tıkla, sonra bir başkasına: çizgi çekilir ve çizim son yıldızdan sürer (aynı yıldıza yeniden tıklamak bırakır). "Geri al" son çizgiyi siler, "Tamam ›" falı okur.
- Bütün çizgiler doğru ve fazlası yoksa **kazandın** (+12); doğruların en az yarısı çizildiyse berabere (+4); azsa 0. Yanlış çizgi doğruları silmez, yalnızca tam puanı engeller.
- Kısayol `?ekran=yildiz-fali`.
