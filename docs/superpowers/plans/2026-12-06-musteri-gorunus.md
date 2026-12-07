# Müşteri tipleri · 1. adım: görünüş — uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 130 müşteri tipi parçalardan kodla çizilir; pencerede hep tek müşteri görünür, sıradakiler kenarda "+N" ile sayılır; Teslim'de müşterinin kendi büstü ruh hâline göre ifade takınır.

**Architecture:** Tip verisi (`veri/musteriTipleri.js`) ve piksel çizimi (`musteri/musteriCiz.js`) saf JS'tir, Vitest ile sınanır. Hangi eşyayı hangi müşterinin getirdiği dükkân durumunda `dukkan.musteriler` haritasında tutulur. Phaser tarafı yalnız bu pikselleri bir dokuya boyar (Tezgâh penceresi, Teslim balonu, deneme galerisi).

**Tech Stack:** Phaser 4, düz JavaScript, Vite, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-06-musteri-tipleri-design.md` · Görsel referans: `docs/superpowers/taslak/musteri-parcalari.py` ve `musteri-tam-ornek.py` (Sueda'nın "bayıldım" dediği tam örneği üreten Python taslağı; parçaların şekilleri buradan JS'e taşınır).

## Global Constraints

- Yalnız **görünüş**. Bekleme, sabır, titizlik, eşya ailesi, konuşma tonu, nadirlik bu adımda YOK (sonraki adımlar).
- 9 tür: `insan, elf, cuce, ork, goblin, iskelet, kertenkele, hayalet, kedi`. 16 meslek: `cadi, buyucu, sovalye, okcu, soylu, bahcivan, demirci, tuccar, gezgin, golge, veba, kapusonlu, muhafiz, postaci, simyaci, yabanci`.
- Çıkarılan 14 birleşim: hayalet × (demirci, bahcivan, okcu, sovalye, muhafiz, postaci, yabanci); iskelet × (bahcivan, yabanci); kedi × (demirci, veba); goblin × (soylu, yabanci); kertenkele × yabanci. Sonuç **130 tip**.
- Sprite **40 × 46** müşteri pikseli; katman sırası: gövde → baş (tür) → saç/başlık (meslek) → aksesuar → yüz ifadesi → 1 px dış çizgi `#1a1424`.
- Her meslekte **3 renk varyantı**; ifadeler `normal, mutlu, memnun, uzgun, sabirsiz`. Sabırsız = başın sağında "…" yazan küçük konuşma balonu. ❌ Buhar pikselleri KULLANILMAYACAK (MEMORY).
- Pencerede **hep tek müşteri**; sırada bekleyen varsa pencerenin sağında rozet "+N". Sayılar **Press Start 2P** (`SAYI`), yazılar Pixelify Sans (MEMORY yazı tipi kuralı).
- Kural: her görevde önce kırmızı test, sonra kod (MEMORY kural 8). Test sayıları MEMORY'ye yazılır.

## Review Focus

1. **Eşya pencere → raf → tepsi → hazır → teslim yolunda müşteri değişmemeli.** Hazır eşyayı almaya gelen, eşyayı getiren müşteriyle aynı tip ve varyant olmalı. (Görev 3 testi)
2. **Kısayolla açılan ekranlarda `dukkan.musteriler` olmayabilir** (eski durum biçimi). Teslim ve Tezgâh çökmeden varsayılan tipi (`insan-gezgin`, varyant 0) kullanmalı. (Görev 4 ve 5 testleri)
3. **Pencere boşken** (iki müşteri de alındı) pencerede ne müşteri ne rozet olmalı; eski siyah siluet de çizilmemeli. (Görev 4 testi)
4. **Kapüşonlu meslekler (golge, veba, kapusonlu) türü örtmemeli:** iskelet kapüşonlunun yüzü kemik rengi, kedi kapüşonlunun kulakları görünür. Aksi hâlde 130 tipin bir kısmı birbirinin aynısı olur. (Görev 2'deki "130 tip birbirinden farklı" testi)
5. **Rozet sayısı hazır eşya durumunda:** eşya hazırken pencerede sahibi bekler, sıra = `pencere.length` (sahibi pencere listesinde değil). (Görev 4 testi)

---

### Görev 1: Tip verisi

**Files:**
- Create: `oyun/src/veri/musteriTipleri.js`
- Test: `oyun/testler/musteriTipleri.test.js`

**Interfaces:**
- Produces: `TURLER: {id, ad}[]` (9), `MESLEKLER: {id, ad, varyantlar: Varyant[3]}[]` (16), `MUSTERI_TIPLERI: {id: 'tur-meslek', tur, meslek, ad: 'İnsan · Cadı'}[]` (130), `tipBul(id) → tip | null`, `musteriSec(rastgele = Math.random) → { tip: string, varyant: 0|1|2 }`, `VARSAYILAN_MUSTERI = { tip: 'insan-gezgin', varyant: 0 }`.
- `Varyant = { ad, giysi, koyu, sac, baslik, bant }` (hex renkler). Cadı varyantları tam örnekteki gibi: Mor `#7a3a8a/#5a2868/#e88050/#7a3a8a/#c03048`, Yosun `#3a7a40/#285a2c/#202830/#2c3848/#60a070`, Kabak `#2a2430/#1a1620/#3a2418/#d87028/#a04818`.

- [ ] **Adım 1: Kırmızı test yaz**

```js
test('130 tip, kimlikler benzersiz, çıkarılan birleşimler yok', () => {
  expect(MUSTERI_TIPLERI).toHaveLength(130);
  expect(new Set(MUSTERI_TIPLERI.map((t) => t.id)).size).toBe(130);
  for (const id of ['hayalet-demirci', 'iskelet-yabanci', 'kedi-veba', 'goblin-soylu', 'kertenkele-yabanci']) expect(tipBul(id)).toBe(null);
  expect(tipBul('insan-cadi')).toMatchObject({ tur: 'insan', meslek: 'cadi', ad: 'İnsan · Cadı' });
});
test('her meslekte 3 varyant, renkler #rrggbb', ...);
test('musteriSec rastgeleye göre tip ve varyant seçer', () => {
  expect(musteriSec(() => 0)).toEqual({ tip: MUSTERI_TIPLERI[0].id, varyant: 0 });
  expect(musteriSec(() => 0.9999)).toEqual({ tip: MUSTERI_TIPLERI[129].id, varyant: 2 });
});
```

- [ ] **Adım 2:** `npx vitest run testler/musteriTipleri.test.js` → FAIL ("modül yok").
- [ ] **Adım 3:** Veriyi yaz. Sıralama: türler dış döngü, meslekler iç döngü (yukarıdaki listelerin sırası). `musteriSec`: tek `rastgele()` çağrısı yetmez; tip için bir, varyant için bir çağrı.
- [ ] **Adım 4:** Test → PASS.
- [ ] **Adım 5:** Commit: `Müşteri tipleri: 130 tiplik veri`.

### Görev 2: Parçalardan piksel çizimi

**Files:**
- Create: `oyun/src/musteri/musteriCiz.js` (saf; Phaser yok), `oyun/src/musteri/parcalar.js` (tür başları, meslek başlıkları, aksesuarlar, ifadeler)
- Test: `oyun/testler/musteriCiz.test.js`

**Interfaces:**
- Consumes: Görev 1 (`tipBul`, `MESLEKLER`).
- Produces: `MUSTERI_BOYUT = { w: 40, h: 46 }`; `musteriPikselleri({ tip, varyant }, ifade = 'normal') → string[][]` (46 satır × 40 sütun, her hücre `'#rrggbb'` ya da `null` = saydam); `musteriyiBoya(ctx, musteri, ifade, olcek = 1)` (canvas 2D bağlamına `fillRect` ile boyar, Phaser tarafı bunu kullanır).

- [ ] **Adım 1: Kırmızı testler**
  - `insan-cadi` varyant 0: boyut 46×40; köşe (0,0) `null`; şapka bandı rengi `#c03048` en az bir hücrede; dış çizgi `#1a1424` var.
  - 130 tipin hepsi 'normal' ifadeyle hatasız çizilir ve **130 çizimin hepsi birbirinden farklı** (satırları birleştirip `Set` boyutu 130).
  - Aynı tipin 3 varyantı birbirinden farklı.
  - Her tip için `mutlu`, `uzgun`, `sabirsiz` çizimleri `normal`den farklı; `sabirsiz`da balon zemini `#f4f0e8` var.
  - Kapüşon kontrolü: `iskelet-kapusonlu` yüz bölgesinde kemik rengi `#ece6cf` var.
- [ ] **Adım 2:** `npx vitest run testler/musteriCiz.test.js` → FAIL.
- [ ] **Adım 3:** Python taslağındaki şekilleri (`daire`, `govde`, `sac`, `sapka_cadi`, `sapka_buyucu`, `sakal`, `migfer`, `kapusonlu`, `tac`, `hasir`, `veba`, `kulaklik`, `ninja`, `evcil`, `asa`, `mesale`, `cerceve`, `yuz`) JS'e taşı. Taslakta olmayan meslek başlıkları (yeni çizilecek): okçu = yeşil sivri kapüşon + omuzda yay; demirci = kısa saç + deri önlük şeridi; tüccar = fes + çapraz çanta askısı; gezgin = geniş kenarlı kahve şapka + sırt çantası; muhafız = açık yüzlü miğfer + mızrak; postacı = kasket + çanta; simyacı = yuvarlak gözlük + elde şişe. Saçsız türler (iskelet, hayalet, kedi) saç katmanını atlar. Kapüşonlu meslekler yüz oyuğunu türün teniyle (iskelet kemik, hayalet açık mavi, diğerleri koyu + tür gözü) doldurur; kedi kulakları kapüşonun üstünde iki çıkıntı olur. İfadeler tam örnekteki gibi (`musteri-tam-ornek.py` → `yuz`); insan dışı yüzlerde göz/ağız tür renkleriyle aynı yerlere çizilir.
- [ ] **Adım 4:** Test → PASS. Sonra `node` ile bütün tiplerin 4× büyütülmüş bir sayfasını PNG olarak üret (`kontroller/musteri-hepsi.png`, test değil kontrol), ona bak: türler ve meslekler ayırt ediliyor mu.
- [ ] **Adım 5:** Commit: `Müşteri tipleri: parçalardan piksel çizimi`.

### Görev 3: Dükkân durumunda müşteriler

**Files:**
- Modify: `oyun/src/tezgah/dukkan.js` (`yeniDukkan`, `raftanSec`, `teslimEt`), `oyun/src/durum/hazirDurumlar.js` (kısayol dükkânı)
- Modify (beklenen değerler): `oyun/testler/dukkan.test.js`, `oyun/testler/hazirDurumlar.test.js`, `oyun/testler/e2e/tezgah.spec.js` (dükkânı `toEqual` ile karşılaştıran satırlar `pencere`/`raf` alanlarına bakacak şekilde)
- Test: `oyun/testler/dukkan.test.js`

**Interfaces:**
- Consumes: Görev 1 (`musteriSec`, `VARSAYILAN_MUSTERI`).
- Produces: `dukkan = { pencere: string[], raf: string[], musteriler: { [esyaId]: { tip, varyant } } }`; `yeniDukkan(rastgele = Math.random)`; `musteriOf(durum, esyaId) → { tip, varyant }` (yoksa `VARSAYILAN_MUSTERI`).

- [ ] **Adım 1: Kırmızı testler**
  - `yeniDukkan(() => 0)`: her eşyaya bir müşteri, `musteriler['kristal-kure']` = `{ tip: 'insan-cadi', varyant: 0 }`.
  - Review Focus 1: `penceredenAl` → `raftanSec` → `hazirla` zincirinden sonra `musteriOf(durum, 'kristal-kure')` ilk atanmışla aynı.
  - `teslimEt` pencere ve raf boşalınca yeni dükkân, yeni müşteriler; boşalmadıysa `musteriler` korunur.
  - Review Focus 2: `musteriOf({ dukkan: { pencere: [], raf: [] } }, 'x')` → `VARSAYILAN_MUSTERI`.
- [ ] **Adım 2:** `npx vitest run testler/dukkan.test.js` → FAIL.
- [ ] **Adım 3:** Uygula. `raftanSec` yeni dükkânı `{ ...dukkan, pencere, raf }` ile kurar. Kısayol dükkânı `yeniDukkan(() => 0)` (deterministik; kısayolda hep İnsan · Cadı).
- [ ] **Adım 4:** `npm test` (bütün Vitest) → PASS; beklenen değerleri değişen eski testler güncel.
- [ ] **Adım 5:** Commit: `Müşteri tipleri: dükkânda eşya-müşteri eşleşmesi`.

### Görev 4: Pencerede tek müşteri ve sıra rozeti

**Files:**
- Modify: `oyun/src/tezgah/tezgahCiz.js` (siluet döngüsü ve göz noktaları kaldırılır; `esyalar.musteri` ve `esyalar.sira` alır), `oyun/src/tezgah/TezgahSahnesi.js` (hangi müşterinin ve kaç kişilik sıranın gösterileceğini hesaplar)
- Test: `oyun/testler/e2e/musteri.spec.js` (yeni)

**Interfaces:**
- Consumes: Görev 2 (`musteriyiBoya`, `MUSTERI_BOYUT`), Görev 3 (`musteriOf`).
- Produces: Tezgâh sahnesinde `musteriKutusu` (dünya koordinatı, yoksa `null`), `musteriTipi` (`{tip, varyant}` ya da `null`), `siraYazisi` (Phaser text; metin `'+N'`, sıra yoksa `null`).
- Kararlar: müşteri dokusu anahtarı `musteri-<tip>-<varyant>-<ifade>`; pencerede **ölçek 2** (bir müşteri pikseli = 2 sanat pikseli = 8 ekran pikseli), büst pencerenin iç alt kenarına oturur, yatayda ortalı; uzattığı eşya müşterinin önünde (derinlik daha yüksek). Rozet pencerenin sağında duvarda, krem zemin `#efe0c0`, koyu çerçeve `#5a3820`, metin `SAYI` 16 px.
- Gösterilen müşteri: eşya hazırsa sahibi (`musteriOf(durum, esya.id)`), sıra = `pencere.length`; değilse `pencere[0]`'ın müşterisi, sıra = `pencere.length - 1`; pencere boş ve hazır eşya yoksa müşteri ve rozet yok.

- [ ] **Adım 1: Kırmızı tarayıcı testleri** (`bakisaGec(page, 'pencere')` sonrası)
  - Açılışta `musteriTipi` = durumdaki `musteriler['kristal-kure']`, `siraYazisi.text` = `'+1'`, konsol temiz.
  - Penceredeki eşyaya tıklayınca müşteri tılsımın sahibine döner, rozet yok (`siraYazisi` null).
  - İkisi de alınınca `musteriTipi` null ve pencere ortasında gece göğü rengi görünür (`gorunenRenk`; eski siluet rengi `#120f1c` yok). (Review Focus 3)
  - Küre hazırken (kısayolla değil, akışla ya da `hazirla` durumuyla) pencerede kürenin sahibi, rozet `'+1'` (tılsım sahibi pencerede bekliyor). (Review Focus 5)
- [ ] **Adım 2:** `npx playwright test testler/e2e/musteri.spec.js --trace off` → FAIL.
- [ ] **Adım 3:** Uygula.
- [ ] **Adım 4:** Yeni dosya + `tezgah.spec.js`, `esyaAkisi.spec.js`, `bakma.spec.js` → PASS. Ekran görüntüsü `kontroller/pencere-musteri.png` (deviceScaleFactor 2), ona bak.
- [ ] **Adım 5:** Commit: `Müşteri tipleri: pencerede tek müşteri ve sıra sayısı`.

### Görev 5: Teslim'de müşterinin büstü ve ifadesi

**Files:**
- Modify: `oyun/src/aletler/teslim/TeslimSahnesi.js` (`yuzuCiz` 12×12 yüz yerine büst)
- Test: `oyun/testler/e2e/teslim.spec.js`

**Interfaces:**
- Consumes: Görev 2, Görev 3 (`musteriOf`).
- Produces: Teslim sahnesinde `musteriIfadesi` (`'mutlu' | 'memnun' | 'uzgun'`, `this.ruh` ile aynı), `musteriTipi`.
- Karar: balonun solunda, büstün baş kısmı (ilk 32 satır) ölçek 2; balon metni yerinden kaymaz.

- [ ] **Adım 1: Kırmızı testler:** `?ekran=teslim` → `musteriTipi` = `{ tip: 'insan-cadi', varyant: 0 }`, `musteriIfadesi` = `'mutlu'`; 3 iz bırakılmış durumla `'uzgun'`. (Review Focus 2: `musteriler` olmayan durumda varsayılan tip ve konsol temiz.)
- [ ] **Adım 2:** FAIL gör.
- [ ] **Adım 3:** Uygula.
- [ ] **Adım 4:** `teslim.spec.js` → PASS; ekran görüntüsüne bak.
- [ ] **Adım 5:** Commit: `Müşteri tipleri: Teslim'de müşterinin büstü`.

### Görev 6: Deneme galerisi (Sueda 130 tipe tek yerden baksın)

**Files:**
- Create: `oyun/src/musteri/GaleriSahnesi.js`
- Modify: `oyun/src/main.js` (sahne), `oyun/src/durum/hazirDurumlar.js` (`EKRANLAR.musteriler = 'Galeri'`), `oyun/src/sahneler/kisayollar.js` ("Müşteriler ›" düğmesi)
- Test: `oyun/testler/e2e/musteri.spec.js`

**Interfaces:**
- Produces: `?ekran=musteriler`; sahnede `sayfa` (0|1), `ifade`, `varyant`, `kartlar` (`{ tip, ad }[]`, sayfa başına 65 = 13 × 5).
- Karar: ölçek 2, altında tipin adı (Pixelify Sans 11 px); altta düğmeler "‹ Önceki", "Sonraki ›", "İfade: normal" (tıklayınca sıradaki ifade), "Renk: 1/3", "Tezgâha dön ›".

- [ ] **Adım 1: Kırmızı testler:** açılışta 65 kart ve ilki "İnsan · Cadı"; "Sonraki ›" → 65 kart, sonuncusu "Kedi · Yabancı"; İfade düğmesi `normal → mutlu → memnun → uzgun → sabirsiz → normal`; kısayol panelinde "Müşteriler ›" bu ekranı açar.
- [ ] **Adım 2:** FAIL gör. **Adım 3:** Uygula. **Adım 4:** PASS; ekran görüntüsü `kontroller/musteri-galeri.png`.
- [ ] **Adım 5:** Bütün Vitest + bütün Playwright bir kez (`npm test`, `npm run e2e`) → hepsi yeşil. Commit: `Müşteri tipleri: deneme galerisi`.

### Görev 7: Deneme bağlantısı ve MEMORY

- [ ] `npm run build`, yayın klasörünü yerelde aç (Tezgâh, `?ekran=musteriler`, konsol temiz), mevcut deneme Artifact'ını güncelle (sürüm "Müşteri tipleri: görünüş").
- [ ] MEMORY.md: Denenenler (🧪 Sueda'nın denemesi bekleniyor), Test sonuçları (sayılar, dersler), Öğrenilen mekanikler ("Müşteri çizimi" başlığı), Oturum günlüğü + sıradaki adım (2. mekanik: titizlik).
- [ ] Commit + push.
