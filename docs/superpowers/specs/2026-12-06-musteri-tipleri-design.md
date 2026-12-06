# Müşteri tipleri — tasarım

Tarih: 2026-12-06 · Konseptler: Sueda'nın `musteri_design` klasörü (24 çizim) · Taslak görsel: `musteri-taslak.png` (proje dosyaları, `store-clerk-game/musteriler/`)

## Amaç ve neden
Pencereye gelen müşteriler şu an tek bir siyah siluet. Sueda en az 100-150 farklı müşteri tipi istiyor ve tiplerin **oyunda da farklı** olmasını istiyor (yalnızca görünüş değil). Sueda taslaktaki "parçalardan kurma" yapısını beğendi.

## Hedefler
- **130 müşteri tipi**, hepsi aynı piksel tarzında, pencerede belden yukarı (büst) görünür.
- Her tip birkaç **oyun özelliği** taşır; bu özellikler oyunu gerçekten değiştirir (tepki, bekleme, getirdiği eşya, konuşma).
- MEMORY'deki not: bazı müşteriler eşyasını bırakıp sonra döner, bazıları başında bekler.
- Yeni tip eklemek = veriye tek satır.

## Hedef değil (şimdilik)
Para, yıldız, müşteri animasyonu, ses, tekrar gelen hikâyeli "özel müşteriler" (seçenek olarak kartta; seçilmezse ileride).

## Kaçınılacaklar (ilkeler)
- **Ceza yok, yönlendirme var** (MEMORY kuralı): sabrı biten müşteri gitmez, eşya kaybolmaz; yalnızca sözü ve yüzü değişir.
- Tek seferde tek mekanik: aşağıdaki özellikler sırayla, her biri ayrı adımda (tasarım → plan → test → kod → Sueda'nın denemesi).

## Yaklaşımlar
1. **Her tipe özellik seti** (önerilen): tip = tür × meslek + 5 özellik. 130 tipe ölçeklenir, özellikler tek tek mekanik olarak eklenir.
2. Birkaç kişilik ailesi (5-6 kişilik, her tipe biri): basit ama tipler arası fark sığ.
3. Özellik seti + ~10 hikâyeli özel müşteri: en zengini, daha çok iş.

Seçilen: *Sueda'nın kartta seçimi bekleniyor; bu doküman 1'e göre yazıldı.*

## Görünüş: parçalardan kurma
Kristal küre gibi kodla boyanır (`pikselSanat` yöntemi). Sprite 40 × 46 sanat pikseli, pencerede 4× büyür.

Katmanlar (alttan üste): **gövde** (giysi rengi + koyu kenar) → **baş** (türden: ten, kulak, göz, ağız) → **saç / başlık** (meslekten: cadı şapkası, miğfer, kapüşon, taç, hasır şapka, kulaklık…) → **aksesuar** (asa, meşale, karga, kedi, sakal) → 1 piksel koyu dış çizgi.

Her tipin 2-3 **renk varyantı** olur (giysi ve saç rengi); aynı tip tekrar geldiğinde birebir aynı görünmez. Renk varyantı ayrı tip sayılmaz.

**Yüz ifadesi** (göz + ağız parçası): normal, mutlu, memnun, üzgün, sabırsız. Teslim'deki 12 × 12 yüzün yerini müşterinin kendi büstü alır (*Claude'un kararı*).

### Türler (9)
İnsan, Elf, Cüce, Ork, Goblin, İskelet, Kertenkele, Hayalet, Kedi.

### Meslekler (16)
Cadı, Büyücü, Şövalye, Okçu, Soylu, Bahçıvan, Demirci, Tüccar, Gezgin, Gölge (ninja), Veba doktoru, Kapüşonlu, Muhafız, Postacı, Simyacı, Yabancı (başka dünyadan gelen, kulaklıklı genç gibi).

### 130 tip = 9 × 16 = 144 eksi anlamsız 14 birleşim
Çıkarılanlar: Hayalet × (Demirci, Bahçıvan, Okçu, Şövalye, Muhafız, Postacı, Yabancı); İskelet × (Bahçıvan, Yabancı); Kedi × (Demirci, Veba doktoru); Goblin × (Soylu, Yabancı); Kertenkele × Yabancı.
Liste ileride Sueda'nın isteğiyle büyüyebilir (yeni tür ya da meslek = 9-16 yeni tip).

## Oyun özellikleri (her tip veride bunları taşır)
| Özellik | Değerler | Oyuna etkisi | Nereden gelir |
|---|---|---|---|
| **Bekleme** | bekler / bırakır | Bekleyen pencerede kalır. Bırakan eşyayı rafa bırakıp gider, sonra döner; eşya hazır değilse "Daha bitmedi mi? Sonra uğrarım." deyip tekrar gider (ceza yok). | Meslek (gezgin, şövalye, muhafız bekler; soylu, tüccar, simyacı bırakır), tip bazında değişebilir |
| **Sabır** (yalnız bekleyen) | uzun / orta / kısa | Süre dolunca yüzü "sabırsız" olur, iç çeker, Teslim'deki ilk cümle değişir ("Nihayet…"). Tepkinin kendisi (mutlu/memnun/üzgün) değişmez. | Tür + meslek |
| **Titizlik** | rahat / normal / titiz | Teslim tepki eşikleri. Normal = bugünkü (0 iz mutlu, 1-2 memnun, 3+ üzgün). Rahat: 0-2 mutlu, 3-4 memnun, 5+ üzgün. Titiz: 0 mutlu, 1 memnun, 2+ üzgün. | Meslek (soylu, simyacı titiz; gezgin, ork rahat) |
| **Eşya ailesi** | eşya listesindeki kategoriler | Hangi eşyaları getirdiği: büyücü/cadı → büyülü eşyalar, şövalye/muhafız → silah ve teçhizat, simyacı → iksir ve malzemeler, soylu → mücevher… | Meslek; tür küçük renk katar (cüce → metal, elf → yay/ok) |
| **Konuşma tonu** | neşeli, resmî, huysuz, gizemli, utangaç, telaşlı | Fiş sözü, pencere iletisi ve Teslim cümleleri bu tondan seçilir. | Tür + meslek |
| **Nadirlik** | sık / ara sıra / nadir | Ne sıklıkla geldiği. Hayalet ve kedi nadir, insan sık. | Tür |

## Uygulama sırası (her biri ayrı adım)
1. Müşteri verisi (130 tip) + parçalardan çizim + pencerede rastgele tip görünmesi. *Yalnız görünüş.*
2. Titizlik → Teslim tepkisi (mevcut `teslimKurallari` eşikleri tipten gelir).
3. Konuşma tonu → söz şablonları.
4. Eşya ailesi → müşteri kendi ailesinden eşya getirir (eşya tasarımı konusundan sonra; şimdilik yalnız küre ve tılsım var).
5. Bırakıp dönme (bekleme).
6. Sabır.

## Açık noktalar (builder'a / Sueda'ya)
- **"Birkaç saat sonra döner"**: oyunda henüz saat yok. *Claude'un kararı:* ilk sürümde bırakan müşteri, sonraki 2-3 müşteri geldikten sonra döner; oyun saati (gün/saat) eklenince bu oyun saatine çevrilir. Sueda isterse oyun saati önce ayrı adım olarak yapılır.
- Aynı anda pencerede kaç müşteri olabileceği bugünkü raf düzenine (12 yuva) bağlı; değişmiyor.
- Hangi tipin hangi özellik değerini aldığı tablo olarak veri dosyasında; ilk değerleri Claude doldurur, Sueda düzeltir.
