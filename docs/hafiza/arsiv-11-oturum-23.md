# Arşiv 11: Oturum 23 (2026-12-08/09, gece modu) — listeden kalan 39 eşya

Sueda: "eşyalara devam et, istasyonlara göre kategorize et, aynı anda çalıştır; bitince hikâyeye dağıt." Kararlar Claude'un (gece modu).

## Yöntem
- Ortak iskelet (commit 370840c): eşya verisi `src/veri/yeniEsyalar/<grup>.js`, küçük resim + Teslim `src/yeniEsyalar/<grup>Ciz.js` (`YENI_CIZIMLER`), kendi kısayolları `kisayollar: {anahtar: 'Sahne'}` (düğme listesine girmez; `ekranSahnesi`), sözleşme testi `testler/yeniEsyalar.test.js`.
- Dört grup ayrı worktree'de alt ajanlarla aynı anda; her grup kendi Playwright portu (`pw-yerel.config.js`, commit'lenmez). Kullanım sınırına bir kez takıldı, kaldığı yerden devam edildi.
- Birleştirme sırası dikiş → metal → rün → cam (PR 30-33, üst üste), hikâye PR 34. PR 30 birleşip dalı silinince üstündeki PR 31 kendiliğinden kapandı; metal PR 35 olarak main tabanıyla yeniden açıldı, 32-34 main tabanına alındı. Çakışmalar Rün ve Sil istasyonunda: tek kanca `runCiz(…, { ozel: { zemin(c,w,h), esyada(a), renk, bitince } })`, `silCiz(…, { ozel })`; rün grubunun `RUN_ZEMINLERI` çizimleri bu kancaya bağlandı (`runZeminiKancasi`), `keceBoya` dışa açıldı.

## Eşyalar (kısayol anahtarı · akış)
**Dikiş (8):** kitap, kese, canta, cizme, pece (soluk iplik), yay (Ger yok → Dikiş) · Dikiş; kara-kitap (Thurisaz), bebek (Ansuz) · Dikiş › Rün. Delikler `esya.dikis.delikler`, çizim `dikisZemini`.
**Metal (10):** oklar (Bile, 3 ok), can (Çekiç: göçük + çatlak), kazan (Çekiç: göçük + delik yaması), eldiven (Halka: 3 eklem), sato (Halka: kapı + kule dişlisi), muzik (Halka: 3 dişli, pimler düzelir), zirh/zirh-pas (Çekiç › Sil), kilic/kilic-run (Bile › Rün: Tiwaz, Kenaz), isinlanma (Halka › Rün: Raidho), cep (Halka › Rün: Perthro). Bile/Çekiç/Halka şekil ve noktaları veriden.
**Rün (11):** parsomen (Ansuz, Othala, Jera), mum (Kenaz, bitince alev), kupe (Fehu, çift eşlenir), toka (Sowilo) · Rün; asa (Tiwaz, Naudiz), ayna (Dagaz), maske (Ehwaz) · Sil › Rün; degnek (Eihwaz), muska (Berkano), ruh-yuzugu (Gebo) · Taş yuvası › Rün; bilezik · Taş yuvası (2 taş sırayla). Taş yuvası `tasYuvasi` verisiyle çalışır.
**Cam (10):** kristal-* (İncele › Sabitle › Onar, eksik parça), tas-* (değerli taş, İncele › Parlat), yumurta-* (İncele › Sabitle › Onar), bag-* (Sabitle › Onar › Parlat), murekkep-* (İncele › Doldur), simya-* ve ani-* (Parlat › Doldur), kum-* (İncele › Sabitle › Onar › Doldur), peri-* ve yildiz-* (Sabitle › Onar › Işık). Onar kıskaç istediği için Onar'lı akışlara Sabitle eklendi. Doldur sıvı rengi `govde.sivi`, Işık kabı `ISIK_KAPLARI`.

## Hikâye
- `DALGA_ESYALARI` (`src/veri/yeniEsyalar.js`): 12 dalgaya 2-4'er; ilk iki dalga tek istasyonlu; pencere sırası: sıradakiler › dalganın yeni eşyaları › özel müşterilerinki. Hikâyesiz dükkân (kısayollar) değişmedi.
- Raf 12 yuva (`RAF_YUVA_SAYISI`): doluyken pencereden alınmaz, ileti "Raf dolu: önce raftan bir eşya seç, sonra pencereden yenisini al" (ceza yok, yönlendirme).

## Zayıf noktalar (ajanların gözü)
- Teslim balonu bazı eşyaların üstünü örtüyor (zırhın boynu, kolyenin zinciri); aynada rün biraz soluk; Işık'ta yıldız küresi küçük; kum saati tabanı kaba.

## Test sayıları
Grup başına: dikiş Vitest 541 / e2e 344, metal 553 / 339, rün 550 / 339, cam 594 / 370. Dört grup birleşik: Vitest 711, e2e 414/414 (28 dk). Hikâye: Vitest 727, e2e 415/415.

## MEMORY.md'den taşınan kesinleşen kararlar (2026-12-09, 25 KB sınırı)
- **Müşteri tipleri** (PR 8): parçalardan kodla çizim ✅, tip başına özellik seti + 10 hikâyeli özel müşteri ✅; tek müşteri + "+N". Ayrıntı arşivde.
- **Konuşma tonu** (3. mekanik): 6 ton meslekten (hayalet hep gizemli, ork hep huysuz); fiş başına ve Teslim cümlelerine kısa ton sözü eklenir, eşya cümlesi aynı kalır ✅. Sözler `docs/superpowers/specs/2026-12-06-musteri-ton-design.md`.
- **Dekorasyon** (Oturum 19): ortak kurallar ✅ (`dekorasyon/ortak-kurallar.md`: 3 ton, 4 boy, 4 alan, yan raflar kapalı); süs = `SUSLER` + `SUS_YERLERI`; oyuncu dizer → `dukkan.yerlesim`.
- ✅ Dükkânı düzenle + gece kararları (Sueda 2026-12-08: "çok tatlı olmuş, kararlar gayet iyi"): ayrı ekran, 4 px ızgara, tavan asılır / yüzey tezgâhta / duvar serbest, pencere-rozet-hatıra örtülmez, yeşil/kırmızı gölge (`dekorasyon/sabah-yapi-kararlari.md`).
- ✅ **Süs fiyatı** (Sueda 2026-12-08): boya göre 16/32/64/128, ışıklar dahil (ikinin kuvveti, piksel teması). ❌ 20/45/90/160 "bi tık çok".
- ✅ **Raf ve Kutu** (Sueda 2026-12-08 istedi; ayrıntı Claude'un): raf üstünde 16 px yüzey açar, raf taşınınca üstündekiler gelir, en üste konmaz; şeritte Kutu'ya sürükle = kaldır, tıkla = ilk boş yere çıkar; yer yoksa alınan süs kutuya girer.
- 🌙 **Süsleri bağlama** (Oturum 20, Claude'un kararları): 3 yer tutucu süs kalktı; yalnız zemine konan 7 süs "Yakında"; yer yoksa kutuya girer.
- **Dekorasyon kategorileri** (PR 16-22, 2026-12-08): ✅ A bitki 8, B ışık 7, C duvar 13, D mobilya 7, E kafe 14, F büyücü 15, G sevimli 16 (Sueda onayladı); 🧪 ek: F 9, G 5, B 3 fikir. Ayrıntı ve gece kararları her kategorinin `docs/dekorasyon/<kat>/tasarim.md`'sinde. Oturum 20'de `SUSLER`'e birleşti.


## MEMORY.md'den taşınan günlük girdisi (Oturum 24'te)
### (taşındı) 2026-12-09 — Oturum 23 (gece modu): listeden kalan 39 eşya + hikâye (PR 30, 35, 32-34)
- Ortak iskelet + 4 grup (dikiş 8, metal 10, rün 11, cam 10) alt ajanlarla aynı anda; PR'lar üst üste, sırayla birleşir; 39 eşya 12 dalgaya dağıtıldı. Ayrıntı `arsiv-11-oturum-23.md`.
- Sıradaki adım: Sueda PR 35 (metal; 31 taban dalı silinince kapandı) → 32 → 33 → 34 sırasıyla birleştirir ve `?ekran=<anahtar>` / `?dalga=N` ile dener; beğenmediklerini ❌ işaretle.

