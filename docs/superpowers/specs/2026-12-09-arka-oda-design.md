# Dükkân genişletme 1. adım: Arka oda ve zemin alanı — tasarım

Tarih: 2026-12-09 · Oturum 24 · Sueda "sen başla, testleri akşam yapacağım" dedi; aşağıdaki kararlar **Claude'un önerisi** (🧪 Sueda'nın denemesini bekler).

## Neden
Pencere duvarında süs yeri az: iki dar duvar sütunu, tavan ve tezgâh üstü ~10 süsten sonra doluyor. Zemine konan 7 süs (koltuklar, iksir dolabı, sandık, büyük bitki, kutu…) Katalog'da hâlâ "Yakında". Pet de dükkân genişleyince gelecek (MEMORY ⏸️).

## Hedef / hedef değil
- ✅ Yeni boş alan: duvar, tavan ve **zemin** (ilk kez).
- ✅ Genişletme sikkeyle alınır (sikke için yeni bir harcama yeri), ceza yok: yetmezse ileti.
- ❌ Bu adımda değil: ikinci genişletme seviyesi, pet, oda içinde müşteri, derinlik (önde/arkada) sıralaması.
- Anti-hedef: pencere/tezgâh oyununu (eşya alma, köşeler) bozmak; şeridi kalabalıklaştırıp iletiyi kapatmak.

## Yaklaşımlar
1. **Arka oda: üçüncü bakış (seçilen).** Oyuncu sırtını pencereye döner: kamera yana kayar, dükkânın arka duvarı + tahta zemin görünür. Pencere/tezgâh çizimine dokunmaz; mevcut yerleşim kuralları (`ekAlanlar`) aynen kullanılır. Bedeli: yeni çizim ve bir gezinme düğmesi.
2. Pencere görünümünü genişletmek (yan rafları kaldırıp duvarı büyütmek): tamir rafının 12 yuvası gider, zemin yine yok (tezgâhın arkasındayız). ❌ ana döngüyü bozar.
3. Tezgâh görünümüne zemin şeridi: tezgâh köşelerle dolu, perspektifte zemin görünmez. ❌

## Tasarım (Claude'un kararları)
- **Yer:** dünya sanat pikseli koordinatında oda `x 400…730, y 0…130` (ekranda 1600 px sağda; fareyle bakmanın 64 px'lik payına değmez). `BAKIS` artık `{x, y}`: pencere (0,0), tezgâh (0,520), oda (1600,0). Geçiş 400 ms, iki eksen birlikte.
- **Gezinme:** üst çubukta, sikke sayacının solunda **"Arka oda ↻"** düğmesi (odadayken **"Pencere ↻"**). Alt şeritteki bakış düğmesi aynı (odadan "Tezgâha bak ▼" tezgâha iner). ↑/↓ tuşları ve tekerlek pencere↔tezgâh; odadan ↑ pencereye döner. Fareyle bakma yalnız pencerede.
- **Kilit / genişletme:** oda başta kapalı: karanlık, tozlu, örümcek ağlı, ortada "Arka odayı aç · 60" tabelası. Tıklayınca 60 sikke varsa açılır (`dukkan.genisleme = 1`), yoksa "N sikke daha lazım". Yeni dalgaya `genisleme` taşınır.
- **Oda alanları** (açıkken `ekAlanlar` olarak eklenir; `odaAlanlari(dukkan)`):
  - tavan `{x 404, y 1, w 322, h 40}` · duvar `{x 404, y 10, w 322, h 88}` · zemin `{x 404, y 46, w 322, h 66}`.
  - **Zemin kuralı:** süsün altı zemin çizgisine (y = 112) oturur, yüzey gibi; yatay serbest.
- **Duvar rafı** odanın duvarında da çalışır (raf yüzeyi kuralı ek duvarlara da bakar).
- **Katalog:** zemin süsü oda kapalıyken "Yakında" kalır, ileti "önce arka odayı aç"; açılınca satılır. İlk boş yer araması önce pencere duvarı, sonra oda.
- **Düzenle:** şeritte "Arka oda ▸ / ◂ Pencere" düğmesi (yalnız oda açıkken) kamerayı odaya kaydırır; süs aynı kurallarla sürüklenir. Bir görünümden ötekine taşımak Kutu üstünden.
- **Kısayol:** `?ekran=oda` → oda kapalı, 300 sikke, bakış oda (aç + zemin süsü al denemesi).

## Builder'a kalan
Oda çiziminin ayrıntısı (tuğla, tahta, lamba), düğme ölçüleri, test adları.

## Düzeltme 1 — derinlik (Sueda, 2026-12-09: "böyle dümdüz yan yana dizince çirkin")
- Zemin tek çizgi değil, derin taban: süsün altı arka çizgi (y 84) ile ön çizgi (y 124) arasında, 4 piksel ızgara (`taban` alanı).
- Altları en az 8 piksel farklı iki zemin süsü üst üste binebilir; öndeki arkadakini örter (`cizimSirasi`: arkadan öne). Duvar süsüyle derinlik yok.
- Oda çizimi: duvar süpürgeliğe (y 80) kadar, perspektifli tahta zemin (kaçış noktasına daralan tahtalar). Zemine konabilen süsün altında yumuşak gölge.
- Düzenle'de üst üste binen yerden tutunca öndeki süs gelir.

## Düzeltme 2 — perspektif ve yan duvarlar (Sueda: "perspektif biraz kayık olmuş, yanlara da duvar ekler misin?")
- Kayıklığın nedeni: tahtaların kaçış noktası tavanın üstündeydi (y −60) ve duvar tam genişlikte düzdü; zemin bir odaya, duvar başka bir resme aitti.
- Tek kaçış noktası: arka duvar `ARKA_DUVAR` {x 40, y 5, w 250, h 75} (odanın kendi koordinatı), kaçış noktası onun ortasında göz hizasında (165, 40). Yan duvarlar, tavan ve zemin kenarları bu noktaya gider; yan duvarlarda tuğla sıraları ve lambri perspektifle çizilir.
- Süs alanları arka duvarın genişliğine daraldı (x 442…688): yan duvarlara süs konmaz (şimdilik).

## Ekleme — süsleri çevirme (Sueda: "süsleri çevirebilme olsun odada bir de")
- Çevirmek = yatay ayna (süs sola/sağa bakar); piksel sanatta 90° döndürmek eşyayı yan yatırır, o yüzden seçilmedi (Claude'un kararı).
- Düzenle'de süse tıklayınca seçilir (ince çerçeve); üst çubukta "Çevir ⇄" ya da R tuşu. Çevrik hâl `yerlesim[id].ayna` olarak kalır, taşınınca korunur; kutuya kalkınca sıfırlanır.
- Her süste çalışır (pencere duvarındakiler dahil); Tezgâh ve Düzenle çevrik çizer.
- Sağ tık (Sueda): süs eldeyken (sürüklerken) sağ tık çevirir ve sürükleme sürer; elde değilken altındaki süsü çevirir. Tarayıcı menüsü Düzenle'de kapalı.

## Düzeltme 3 — gerçek 90° döndürme (Sueda: "çevirmekten kastım tam 90 derece çevirmekti")
- Yatay ayna ❌ YANLIŞ anlaşılmıştı. Artık Çevir ⇄ / R / sağ tık süsü 90° döndürür: ön › sağ yan › arka › sol yan › ön. Yön `yerlesim[id].yon` (0-3; 0 ise yazılmaz), taşınınca korunur.
- Dönen süsler: zemin mobilyası (3 koltuk, iksir dolabı, hazine sandığı, taşınma kutusu) ve büyük saksı (yuvarlak: her yandan aynı çizim). Duvar/tavan/tezgâh süsleri dönmez, ileti söyler.
- Yan ve arka çizimleri `docs/dekorasyon/donus_cizim.py` üretir (`oyun/src/veri/dekorasyon/donusCiz.js`); sol yan oyunda sağ yanın aynası. Yandan bakınca süs derinliği kadar dar, boyu aynı.
- Konmuş süs ortası ve altı yerinde döner (`sonrakiYon`, yarım piksel hep aşağı yuvarlanır ki 4 dönüşte kaymasın); yeni hâli çakışırsa ya da alandan taşarsa dönmez, ileti nedenini söyler. Eldeki süs elde döner, bırakınca yeni yönüyle konur; konmazsa eski yönüne döner.
