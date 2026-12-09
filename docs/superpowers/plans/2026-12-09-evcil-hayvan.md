# Evcil hayvan — uygulama planı

> **Ajanlar için:** superpowers:executing-plans (ya da subagent-driven-development) ile görev görev uygula. Adımlar `- [ ]` kutularıyla izlenir.

**Amaç:** Arka odada yaşayan, hareketli çizilen, sevilebilen bir evcil hayvan (kedi / köpek / kurbağa); arada sabırsız müşteriyi oyalar ve yatağına sikke bırakır.

**Mimari:** Kurallar saf JS (`src/pet/petKurallari.js`, Vitest), kare çizimleri kodla piksel boyama (`src/pet/petCiz.js`), sahneye bağlantı tek dosyada (`src/pet/petSahnede.js`) ve `TezgahSahnesi`'nden çağrılır. Kalıcı durum `dukkan.pet`; anlık konum/hâl yalnız sahnede (her karede durum yazılmaz).

**Teknoloji:** Phaser 4 + düz JS + Vite, Vitest, Playwright (`PW_CHROMIUM=/opt/pw-browsers/chromium`).

**Tasarım:** `docs/superpowers/specs/2026-12-09-evcil-hayvan-design.md`

**Başlangıç koşulu:** Arka oda PR'ı (#36) `main`'e birleşmiş olmalı; dal `main`'den açılır. `ODA`, `ZEMIN_ARKA` (84), `ZEMIN_ON` (124), `ODA_ALANLARI`, `odaAcikMi`, `cizimSirasi` (`src/dekor/oda.js`) oradan gelir.

## Genel kısıtlar
- Ceza yok: kap yoksa `ye` seçilmez, hiçbir şey kaybedilmez; yetmeyen sikkede ileti yönlendirir.
- Çizim: sprite sheet yok, kodla piksel; 1 px koyu dış çizgi, 3 ton; sanat pikseli 4×. Örnek görsellerden piksel alınmaz (yalnız ilham).
- Yazı Pixelify Sans, rakamlar `class="sayi"` / Press Start 2P (MEMORY KURAL).
- **Zemin süsleri 4 yönlü döner (PR 36):** her yeni zemin eşyası ön/sağ/arka/sol çizimiyle gelir: `DONUS_CIZIM[id] = { yan, arka }` (`docs/dekorasyon/donus_cizim.py` betiğine eklenip yeniden üretilir; sol = yanın aynası) ya da her yandan aynıysa `HER_YANDAN_AYNI` (`susCiz.js`).
- Her yeni ekran/hal `hazirDurumlar.js`'e kısayol olarak eklenir, önce test.
- Önce kırmızı test, sonra kod; her yeni kuralda "bilerek boz" (MEMORY test dersleri).
- Tasarımdan sapma (Claude'un kararı): `x` ve `hal` kalıcı durumda değil, sahnede tutulur; zemin çizgisi tasarımdaki 112 değil PR 36'daki derin zemin (84…124).

## Sabitler (`PET`, `src/pet/petKurallari.js`)
`{ HIZ: 10 /*sanat px/sn*/, KARE_MS: 220, HAL_MS: [3000, 7000], SEVIL_MS: 1500, OYALAMA_MS: 3000, OYALAMA_SINIRI: 2, BULUNTU_ARALIGI: 3, BULUNTU: [1, 3] }`
`TURLER = { kedi: ['tekir','sarman','kara','beyaz','ucrenkli','smokin'], kopek: ['sari','kahvebeyaz','benekli','gri'], kurbaga: ['yesil','mavi','kristal','ates'] }`

## Gözden geçirmede bakılacaklar
1. Hayvan zemin dışına çıkmamalı: `x` her zaman zemin kutusunun içinde, `y` 84…124 arasında (yürürken sınıra gelince döner).
2. Oda kapalıyken / yatak kutuya kaldırılınca (Düzenle › Kutu) hayvan görünmez ama `dukkan.pet` silinmez; yatak geri konunca döner.
3. Kamera başka bakıştayken (`pencere`, `tezgah`) hayvan güncellemesi tıklama çalmamalı; oyalama yalnız pencerede müşteri varken.
4. Yeni dalga: `pet` taşınır, `oyalama` 0'lanır, `buluntu` ve `teslimSayaci` korunur.
5. Hızlı yeniden giriş (istasyondan dönüş) önceki girişin yok edilmiş nesnelerine dokunmamalı (Dikiş `drawImage null` dersi).

---

### Görev 1: Yatak süsü ve hayvanın gelişi
**Dosyalar:** Oluştur `src/veri/susler/pet.js` (`PET_SUSLERI`, `PET_CIZIMLERI`), `src/pet/petKurallari.js`; Değiştir `src/veri/susler.js` (KAYNAKLAR'a 'G' ile ekle), `docs/dekorasyon/donus_cizim.py` + üretilen `src/veri/dekorasyon/donusCiz.js` (yatağın `yan`/`arka` çizimi: arkası yükseltilmiş minder kenarı), `src/tezgah/susCiz.js` (`mama-kabi` → `HER_YANDAN_AYNI`, yuvarlak kap), `src/tezgah/dukkan.js` (`satinAl`, `teslimEt`); Test `testler/pet.test.js`.
**Üretir:** `yeniPet(tur='kedi', renk='tekir') -> { tur, renk, oyalama: 0, teslimSayaci: 0, buluntu: 0 }`; süsler `pet-yatagi` (orta, 32, `yer:['zemin']`, ~22×10) ve `mama-kabi` (küçük, 16, `yer:['zemin']`, ~8×5).
- [ ] Kırmızı testler: `'yatak alınınca hayvan gelir, ileti söyler'` → oda açık + 32 sikke, `satinAl(d,'pet-yatagi')` → `dukkan.pet` `toEqual(yeniPet())`, ileti `'Yatağa biri yerleşti!'`; `'yatak ve kap 4 yönde çizilir'` → `donerMi('pet-yatagi')` ve `donerMi('mama-kabi')` true, `susGorunumu('pet-yatagi', 1)` ve `(…, 2)` ön görünümden farklı, aynı tabana oturur (alt satır boyalı); `'oda kapalıyken yatak yakında'` → `susDurumu === 'yakinda'`; `'yeni dalgada pet taşınır, oyalama sıfırlanır'` → pencere/raf boşken `teslimEt` sonrası `pet` aynı, `oyalama` 0.
- [ ] Çalıştır `npm test -- pet` → KIRMIZI.
- [ ] Kod: süs verisi + basit minder çizimi; `satinAl` yatağı alınca `pet` yoksa `yeniPet()` ekler; `teslimEt` yeni dalgada `pet: pet && { ...pet, oyalama: 0 }` taşır.
- [ ] `npm test` → hepsi yeşil. Commit.

### Görev 2: Hâl makinesi (dolaş, otur, uyu)
**Dosyalar:** `src/pet/petKurallari.js`; Test `testler/pet.test.js`.
**Üretir:** `ilkHal(zemin, yatak) -> { hal:'otur', x, y, yon:1, kalan, kare:0, kareSure:0 }`; `petAdimi(a, dt, { rastgele, zemin, yatak, kap }) -> a'` (saf). `zemin`: `{x,w,ust:84,alt:124}`; `yatak`/`kap`: kutu ya da null.
- [ ] Kırmızı testler: `'süre dolunca yeni hâl seçilir; kap yoksa ye hiç seçilmez'` (rastgele 0…0,99 taranır); `'dolaş: sınıra gelince döner, zeminden çıkmaz'` (1000 adım, `x` ∈ [zemin.x, zemin.x+zemin.w-genislik]); `'uyu: önce yatağa yürür, yatağa varınca uyur'`; `'kare KARE_MS'de bir ilerler'`.
- [ ] KIRMIZI gör → kod → yeşil. "Bilerek boz": sınır dönüşünü kaldır, test kırmızı mı? Geri al, `npm test`. Commit.

### Görev 3: Kedi kareleri ve odada hareket (ilk hareketli çizim)
**Dosyalar:** Oluştur `src/pet/petCiz.js`, `src/pet/petSahnede.js`; Değiştir `src/tezgah/TezgahSahnesi.js` (create'te `this.pet = petiKur(this, this.dunya, this.durum)`, update'te `this.pet?.guncelle(dt)`), `src/durum/hazirDurumlar.js` (`pet: 'Tezgah'`); Test `testler/petCiz.test.js`, `testler/e2e/pet.spec.js`.
**Üretir:** `PALETLER[tur][renk] = { kenar, koyu, orta, acik, goz, burun }`; `PET_KARELERI[tur][hal]` = kare dizisi, her kare `{ w, h, ciz(px, palet) }`; `petDokusu(scene, tur, renk, hal, kare) -> textureKey` (önbellekli); `petiKur(scene, dunya, durum) -> { guncelle(dt), kutu(), sprite } | null` (pet yoksa ya da yatak yerleşmemişse null). Hâller: dolas 4, otur 2, uyu 2 kare (kedi uyurken top gibi kıvrılır).
- [ ] Kırmızı Vitest: `'her hâlin kare sayısı tasarımdaki gibi'`; `'kareler aynı boyda, kutu dışına boyamaz'`; `'kareler birbirinden farklı'` (hareket görünür).
- [ ] Kırmızı e2e: `?ekran=pet` → bakış oda, `pet.sprite.visible`, 1 sn sonra doku anahtarı değişmiş; 3 sn içinde `x` değişmiş (dolaşıyorsa); kare zeminde: sprite altı 84…124 arası; konsol temiz; istasyona gir-çık sonrası konsol temiz.
- [ ] `hazirDurum('pet')`: oda açık, `pet-yatagi` + `mama-kabi` alınmış ve yerleşmiş, `pet = yeniPet()`, sikke 0, bakış oda; pencerede ilk müşteri `gelis = 0` (sabırsız; Görev 6 için).
- [ ] Kod → yeşil; derinlik: hayvan zemin süsleriyle `cizimSirasi` mantığında (altı yukarıdaki arkada) sıralanır. Tam `npm test` + `pet.spec.js`. Commit. Ekran görüntüsü `kontroller/pet-oda.png`.
- [ ] **Sueda denemesi** (KURAL 8): deneme bağlantısı + `?ekran=pet`; dur, raporla.

### Görev 4: Sevme
**Dosyalar:** `petKurallari.js` (`sev(a) -> a'`, hal 'sevil', `kalan = SEVIL_MS`), `petCiz.js` (sevil 2 kare + kalp), `petSahnede.js` (sprite tıklanır); testler.
- [ ] Kırmızı: `'sevilince SEVIL_MS sonra eski hâline döner'`; uyurken sevilirse uyanır. e2e: hayvana tıkla → doku `sevil`, kalp görünür (`snapshotPixel`), 2 sn sonra değil. Tıklama süs/oda tabelası tıklamalarını bozmasın (oda.spec yeşil kalır).
- [ ] Kod → yeşil → commit.

### Görev 5: Mama kabı ve `ye`
**Dosyalar:** `petKurallari.js` (`ye` hâli kap varsa seçilebilir; önce kaba yürür), `petCiz.js` (ye 2 kare), kap çizimi `veri/susler/pet.js`.
- [ ] Kırmızı: `'kap varken ye seçilebilir, kaba varınca yer'`; `'kap kutuya kaldırılırsa ye hiç seçilmez'`. e2e: `?ekran=pet` rastgele sabitlenmiş (`window.__petRastgele`) → hayvan kaba gider, doku `ye`.
- [ ] Kod → yeşil → commit.

### Görev 6: Sabırsız müşteriyi oyalama
**Dosyalar:** `petKurallari.js` (`oyalayabilirMi(durum, esyaId, simdi) -> bool`: pet var, `oyalama < OYALAMA_SINIRI`, müşteri `sabirsizMi`; `oyala(durum, esyaId, simdi) -> durum`: `gelis[esyaId] = simdi`, `oyalama + 1`), `TezgahSahnesi.js` (saniyede bir yapılan sabır bakışında), `petSahnede.js` (pencere pervazında `oyala` kareleri `OYALAMA_MS`), `petCiz.js` (oyala 2 kare; kedi patisiyle uzanır).
- [ ] Kırmızı Vitest: `'sabırsız müşteri oyalanınca sabrı baştan başlar'` (`sabirsizMi` false); `'dalgada en fazla 2 kez'`; `'uyuyan hayvan da oyalar mı?'` → hayır (`oyalayabilirMi(..., { uyuyor:true })` false); pet yokken false.
- [ ] Kırmızı e2e: `?ekran=pet` → pencereye bak → 1,5 sn içinde müşteri ifadesi `normal`, pervazda hayvan görünür; 3 sn sonra pervaz boş; ileti `'Kedi müşteriyi oyaladı'` (türe göre ad).
- [ ] Kod → yeşil → bilerek boz (`OYALAMA_SINIRI` kontrolünü kaldır) → geri al → `npm test` + ilgili e2e. Commit.

### Görev 7: Sikke getirme
**Dosyalar:** `petKurallari.js` (`teslimSonrasi(pet, rastgele) -> pet'`: `teslimSayaci+1`, `BULUNTU_ARALIGI`'na varınca ve `buluntu === 0` ise `buluntu = 1 + floor(rastgele()*3)`, sayaç 0; `buluntuAl(durum) -> { durum, ileti }`), `dukkan.teslimEt` (çağırır), `petSahnede.js` (yatakta parlayan sikke, yatağa tıklayınca al), `sikkeCiz.sikkeKoy` yeniden kullanılır.
- [ ] Kırmızı: `'3. teslimde 1-3 sikke bırakır'` (rastgele 0 → 1, 0,99 → 3); `'alınmamış buluntu varken yenisi gelmez, sayaç birikmez'`; `'buluntuAl sikkeyi sayaca ekler, ileti "+N sikke"'`. e2e: hazır durumda `buluntu: 2` → yatakta sikke görünür → tıkla → sayaç +2.
- [ ] Kod → yeşil → commit. **Sueda denemesi** (davranışların hepsi tek kediyle); dur, raporla.

### Görev 8: Sahiplenme kartı ve kedi renkleri
**Dosyalar:** `src/pet/sahiplenme.js` (Phaser kartı: 3 tür sekmesi, renk örnekleri, "Sahiplen" düğmesi), `petKurallari.js` (`sahiplen(durum, tur, renk) -> durum`; yatak alınınca `pet` yerine `dukkan.petBekliyor = true`), `petCiz.js` (6 kedi paleti), `hazirDurumlar` (`sahiplen` kısayolu).
- [ ] Kırmızı: `'yatak alınınca kart açılır, pet sahiplenince gelir'`; `'geçersiz tür/renk reddedilir'`; `'TURLER tasarımdaki renk listesi'`; palet testleri: her renk farklı, aynı kareler. e2e: kart açık → kedi › üç renkli › Sahiplen → odada üç renkli kedi; köpek ve kurbağa sekmeleri Görev 9-10'a dek "Yakında".
- [ ] Kod → yeşil → commit.

### Görev 9: Köpek
**Dosyalar:** `petCiz.js` (köpek: dolaş 4 + kuyruk, otur 2, uyu 2 yana yatar, ye 2, sevil 2, oyala 2; 4 palet), kart sekmesi açılır.
- [ ] Kırmızı: kare sayıları/boyları; 4 paletin farklılığı; e2e köpek sahiplen + dolaşır. → Kod → yeşil → commit.

### Görev 10: Kurbağa
**Dosyalar:** `petKurallari.js` (kurbağada `dolas` yerine `zipla`: sıçrayışla ilerler, havada `y` yükselir, inince zemin içinde), `petCiz.js` (kurbağa kareleri; kristal/ateş paletinde 1-2 parıltı pikseli), `veri/susler/pet.js` (yatak görünümü türe göre: kurbağada nilüfer yaprağı; `susGorunumu(id, yon, { petTur })`; nilüfer yuvarlak, her yandan aynı ama 4 yön testi kurbağa yatağı için de yeşil kalmalı).
- [ ] Kırmızı: `'kurbağa yürümez, zıplar; indiği yer zemin içinde'`; `'kurbağanın yatağı nilüfer'` (test pikseli yeşil); e2e kurbağa sahiplen. → Kod → yeşil.
- [ ] Tam Vitest + tam Playwright (arka planda, `--reporter=line`, dosyaya). MEMORY.md güncelle (tek satırlar). Commit, push, PR. **Sueda denemesi.**
