# İncele (büyüteç) + Alet Ekranı Altyapısı — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Hedef:** Kristal kürenin İncele ekranını tarayıcıda oynanabilir yapmak; adım çubuğu + sağ panel + Geri/İleri'yi tüm aletlerin kullanacağı `AletEkrani` kalıbına koymak.

**Mimari:** Kurallar (mercek kusurda mı, bitti mi) Phaser'sız saf JS modüllerinde durur ve Vitest ile test edilir. Phaser sahneleri yalnızca çizer ve fare olaylarını kurallara iletir. Ekranlar arası veri tek `oyunDurumu` nesnesinde tutulur.

**Teknoloji:** Phaser 4 (kararlı), düz JavaScript (ES modülleri), Vite, Vitest, Playwright.

**Tasarım belgesi:** `docs/superpowers/specs/2026-12-05-incele-altyapi-design.md` · Görsel: https://claude.ai/artifact/BW9zNV2dksVHWhUqzrk2Sk#artboard-YakinIncele

## Genel kısıtlar

- Tüm kod `oyun/` klasöründe. Dosya, fonksiyon ve değişken adları Türkçe (ASCII harflerle: `bittiMi`, `kusurlar`).
- Oyun alanı 1320×640, `Phaser.Scale.FIT`, `pixelArt: true`.
- Yerleşim: adım çubuğu `y 0–64`; çalışma alanı `x 0–800, y 72–632`; sağ panel `x 808–1320, y 72–632`.
- Renkler (tasarımdan): zemin `#120f1c`, panel `#1a1528`, çizgi `#3a3450`, vurgu `#f0b35a`, bitmiş adım `#3a5a48`/`#cfe8d8`, bekleyen adım yazısı `#8a8299`, yazı `#ece3d0`, fiş zemini `#efe3c4`, fiş yazısı `#3b2516`, fiş başlığı `#7a5a3a`, sızıntı `#c9a6ff`, bulunmamış `#6e6684`.
- Yazılar **Pixelify Sans**; tüm rakamlar **Press Start 2P** (12–14 px). Pixelify'da rakam ❌.
- Adımlar sırası: `['Gelen','İncele','Sabitle','Onar','Parlat','Hazır']`; İncele 2. adım.
- Fontlar yüklenmeden oyun başlamaz (`document.fonts.load`).
- Yarı saydam gradyan yok; düz renkli şekiller.
- Her görev sonunda: testler yeşil + commit. Her görevden sonra Sueda'ya rapor ve **dur** (Sueda'nın kuralı).

## İnceleme odağı

1. **Hızlı fare hareketi:** iki fare olayı arasında mercek bir kusurun üstünden atlarsa kusur yine bulunmalı → Görev 2'de `parcaKusurdanGeciyorMu` testi.
2. **Fare sağ panelde / alan dışında:** mercek çalışma alanı dışındayken kusur bulunmamalı, mercek gizlenmeli → Görev 2 `alanIcindeMi` testi + Görev 4 e2e.
3. **Farklı pencere boyutu:** küçük ekranda (1024×600) fare–oyun koordinatı eşleşmesi bozulmamalı → Görev 5 e2e ikinci görünüm.
4. **Ekrandan çıkıp geri dönme:** Geri → İleri ile İncele'ye dönünce bulunanlar sıfırlanmamalı, çift sayılmamalı → Görev 2 durum testi + Görev 5 e2e.
5. **Rakam yazı tipi geç yüklenirse:** "3/4" Pixelify ile çizilmemeli → Görev 1 font bekleme + Görev 5 e2e `document.fonts.check`.

---

### Görev 1: Proje iskeleti (Phaser 4 + Vite + Vitest + Playwright)

**Dosyalar:**
- Oluştur: `oyun/package.json`, `oyun/vite.config.js`, `oyun/playwright.config.js`, `oyun/index.html`, `oyun/src/main.js`, `oyun/src/ayarlar.js`, `oyun/.gitignore`
- Test: `oyun/testler/ayarlar.test.js`

**Arayüzler:**
- Üretir: `ayarlar.js` → `export const GENISLIK = 1320, YUKSEKLIK = 640; export const ALAN = {x:0,y:72,w:800,h:560}; export const PANEL = {x:808,y:72,w:512,h:560}; export const RENK = {...}` (Genel kısıtlardaki renkler, ad: `zemin, panel, cizgi, vurgu, bittiZemin, bittiYazi, bekleyenYazi, yazi, fisZemin, fisYazi, fisBaslik, sizinti, bulunmamis`); `export const YAZI = '"Pixelify Sans"', SAYI = '"Press Start 2P"'`.
- `main.js`: fontları bekler, `new Phaser.Game({...})` kurar, oyunu `window.__oyun` olarak açar (testler için).

- [ ] **Adım 1:** `npm create`/elle `package.json`: bağımlılık `phaser@^4`; geliştirme: `vite`, `vitest`, `@playwright/test`. Betikler: `dev`, `build`, `test` (`vitest run`), `e2e` (`playwright test --trace off`). Kurulum: `cd oyun && npm install`.
- [ ] **Adım 2: Başarısız testi yaz** `testler/ayarlar.test.js`:
  ```js
  test('alan ve panel tasarım ölçüsünde', () => {
    expect(ALAN).toEqual({x:0,y:72,w:800,h:560});
    expect(PANEL.x).toBe(ALAN.x + ALAN.w + 8);
    expect(PANEL.x + PANEL.w).toBe(GENISLIK);
  });
  ```
- [ ] **Adım 3:** `npm test` → FAIL (modül yok).
- [ ] **Adım 4:** `ayarlar.js`'yi yaz. `index.html` Google Fonts `<link>` (Pixelify Sans 400/700, Press Start 2P) içerir. `main.js`: `await Promise.all([document.fonts.load('16px "Pixelify Sans"'), document.fonts.load('12px "Press Start 2P"')])`, sonra oyunu başlatır (şimdilik boş sahne, zemin rengi `RENK.zemin`). `playwright.config.js`: `webServer: npm run dev`, `use.baseURL`; `PW_CHROMIUM` ortam değişkeni varsa `launchOptions.executablePath` olarak kullanılır.
- [ ] **Adım 5:** `npm test` → PASS. `npm run dev` ile sayfa açılır, konsolda hata yok.
- [ ] **Adım 6: Commit** `feat(oyun): Phaser 4 iskeleti ve ayarlar`

### Görev 2: İncele kuralları + oyun durumu + kristal küre verisi (saf JS, TDD)

**Dosyalar:**
- Oluştur: `oyun/src/aletler/incele/inceleKurallari.js`, `oyun/src/durum/oyunDurumu.js`, `oyun/src/veri/esyalar.js`
- Test: `oyun/testler/inceleKurallari.test.js`, `oyun/testler/oyunDurumu.test.js`

**Arayüzler:**
- Tür: `Kusur = {id:string, ad:string, x:number, y:number, r:number, renk?:string}` (x,y çalışma alanına göre, 0–800 / 0–560).
- `esyalar.js` → `export const KRISTAL_KURE = {id:'kristal-kure', ad:'Kristal küre', musteriSozu:'"Düşürdüm, artık geleceği bulanık gösteriyor."', kusurlar:[...]}` — 4 kusur:
  `{id:'buyuk-catlak', ad:'Büyük çatlak (üstte)', x:400,y:150,r:40}`, `{id:'dal-catlak', ad:'Dal çatlak (sağa)', x:500,y:230,r:35}`, `{id:'buyu-sizintisi', ad:'Büyü sızıntısı (mor)', x:340,y:290,r:35, renk:'sizinti'}`, `{id:'kilcal-catlak', ad:'Kılcal çatlak (ayakta)', x:430,y:440,r:25}`.
- `inceleKurallari.js`:
  - `alanIcindeMi(nokta:{x,y}, alan:{x,y,w,h}) -> boolean` (kenar dahil)
  - `parcaKusurdanGeciyorMu(a:{x,y}, b:{x,y}, kusur:Kusur) -> boolean` — kusur merkezinin a–b doğru parçasına uzaklığı ≤ r (a==b ise nokta mesafesi)
  - `mercegiUygula(bulunanlar:string[], kusurlar:Kusur[], onceki:{x,y}|null, simdiki:{x,y}) -> {bulunanlar:string[], yeniler:Kusur[]}` — değiştirmez, yeni dizi döner; `onceki` null ise `simdiki` kullanılır
  - `bittiMi(bulunanlar:string[], kusurlar:Kusur[]) -> boolean`
- `oyunDurumu.js`: `yeniOyunDurumu(esya) -> {esya, adim:2, bulunanlar:[]}`; `adimaGec(durum, adim:number) -> durum` (yeni nesne).

- [ ] **Adım 1: Başarısız testleri yaz** (`inceleKurallari.test.js`):
  - `kusurun içinde bulunur`: `mercegiUygula([], [K1], null, {x:400,y:150}).bulunanlar` → `['buyuk-catlak']`
  - `kenar dahil`: K1 merkezinden tam 40 px uzak nokta → bulunur; 41 px → bulunmaz
  - `dışarıda bulunmaz`: `{x:0,y:0}` → `[]`, `yeniler` boş
  - `aynı kusur iki kez sayılmaz`: iki çağrı sonrası `bulunanlar.length === 1`, ikinci çağrıda `yeniler` boş
  - `hızlı harekette atlanan kusur bulunur`: `onceki {x:300,y:150}`, `simdiki {x:500,y:150}` → `buyuk-catlak` bulunur (İnceleme odağı 1)
  - `iki kusur aynı anda`: üst üste binen iki kusur → ikisi de `yeniler`de
  - `alanIcindeMi`: `{x:800,y:560}` ALAN'a göre true, `{x:801,y:10}` false (İnceleme odağı 2)
  - `bittiMi`: 3/4 → false, 4/4 → true, kusursuz eşya `[]` → true
  - `girdi dizisi değişmez`: verilen `bulunanlar` dizisi çağrıdan sonra aynı kalır
  - `oyunDurumu.test.js`: `yeniOyunDurumu(KRISTAL_KURE)` → `adim 2`, `bulunanlar []`; `adimaGec(d,3)` sonrası `bulunanlar` korunur (İnceleme odağı 4); `KRISTAL_KURE.kusurlar.length === 4`, id'ler benzersiz.
- [ ] **Adım 2:** `npm test` → FAIL.
- [ ] **Adım 3:** Üç modülü yaz.
- [ ] **Adım 4:** `npm test` → hepsi PASS.
- [ ] **Adım 5: Commit** `feat(incele): mercek kuralları, oyun durumu, kristal küre`

### Görev 3: Ortak kalıp `AletEkrani`

**Dosyalar:**
- Oluştur: `oyun/src/kalip/adimCubugu.js` (saf), `oyun/src/kalip/AletEkrani.js` (Phaser), `oyun/src/sahneler/YerTutucuSahne.js`
- Değiştir: `oyun/src/main.js` (sahne listesi)
- Test: `oyun/testler/adimCubugu.test.js`

**Arayüzler:**
- `ADIMLAR` (Genel kısıtlar) ve `adimDurumlari(etkin:number) -> ('bitti'|'etkin'|'bekliyor')[]` (1 tabanlı).
- `class AletEkrani extends Phaser.Scene`:
  - `constructor({key, adim, geri:{etiket, sahne}|null, ileri:{etiket, sahne}|null})` — `null` olan düğme çizilmez
  - `create()` sırayla: zemin, adım çubuğu, çalışma alanı çerçevesi, sağ panel (müşteri fişi: "MÜŞTERİ FİŞİ", eşya adı, müşteri sözü — `this.registry.get('durum').esya`'dan), sonra `this.calismaAlaniniKur(alan)` ve `this.bilgiPaneliniKur({x, y, w})` (fişin altı), en altta Geri/İleri düğmeleri (48 px yükseklik; ileri vurgu renginde).
  - Alt sınıfın yazdıkları: `calismaAlaniniKur(alan)`, `bilgiPaneliniKur(bolge)`, `bittiMi() -> boolean`.
  - `ileriyiGuncelle()`: `bittiMi()` false ise İleri sönük (`bekleyenYazi` rengi, tıklanmaz), true ise açık.
  - Geri/İleri `this.scene.start(hedef)`; geçişte `registry` içindeki `durum` `adimaGec` ile güncellenir.
  - Rakam yazan her metin `SAYI` fontuyla ayrı `Text` nesnesi.
- `YerTutucuSahne`: `AletEkrani`'den türer; parametre ile `Tezgah` (adım 1, `geri:null`, `ileri:{etiket:'İncele ›', sahne:'Incele'}`) ve `Sabitle` (adım 3, `geri:{etiket:'‹ İncele', sahne:'Incele'}`, `ileri:null`) olarak iki kez kaydedilir; çalışma alanında "<ad> ekranı yakında" yazar; `bittiMi()` false.
- `main.js`: `registry.set('durum', yeniOyunDurumu(KRISTAL_KURE))`; sahneler `[InceleSahnesi, Tezgah, Sabitle]` (İncele Görev 4'te eklenir; bu görevde başlangıç sahnesi geçici olarak `Sabitle` yer tutucusu).

- [ ] **Adım 1: Başarısız test:** `adimDurumlari(2)` → `['bitti','etkin','bekliyor','bekliyor','bekliyor','bekliyor']`; `adimDurumlari(6)` son eleman `'etkin'`; `ADIMLAR.length === 6`.
- [ ] **Adım 2:** `npm test` → FAIL.
- [ ] **Adım 3:** `adimCubugu.js`, `AletEkrani.js`, `YerTutucuSahne.js` yaz, `main.js`'yi güncelle.
- [ ] **Adım 4:** `npm test` → PASS. Playwright ile ekran görüntüsü (`deviceScaleFactor: 1`): adım çubuğu, fiş, düğmeler tasarımdaki yerlerde, rakamlar Press Start 2P.
- [ ] **Adım 5: Commit** `feat(kalip): AletEkrani ortak ekran kalıbı`

### Görev 4: `InceleSahnesi` — büyüteç mekaniği

**Dosyalar:**
- Oluştur: `oyun/src/aletler/incele/InceleSahnesi.js`, `oyun/src/aletler/incele/kureCiz.js`
- Değiştir: `oyun/src/main.js` (başlangıç sahnesi `Incele`)

**Arayüzler:**
- Tüketir: Görev 2 kuralları, Görev 3 `AletEkrani`, `KRISTAL_KURE`.
- `InceleSahnesi extends AletEkrani`, `key:'Incele'`, `adim:2`, `geri:{etiket:'‹ Tezgâha dön', sahne:'Tezgah'}`, `ileri:{etiket:'Sabitle ›', sahne:'Sabitle'}`.
- `kureCiz(sahne, alan) -> {govde, kusurKatmani}`: yer tutucu piksel küre (yeşil keçe, ahşap ayak, düz renkler); kusur izleri (çatlaklar açık mavi-beyaz çizgiler, sızıntı `RENK.sizinti`) `kusurKatmani` üzerinde.
- Mercek: yarıçap 60 px daire çerçeve + sap. `kusurKatmani`'na mercekle aynı yerde duran dairesel geometri maskesi uygulanır: kusurlar **yalnızca mercek altında görünür**.
- Bilgi paneli: "BULGULAR (" + SAYI `bulunan/toplam` + ")" ve her kusur için bir satır: bulunmadıysa `? Bulunmadı` (`RENK.bulunmamis`), bulunduysa `✓ <ad>` (sızıntı `RENK.sizinti`, diğerleri `RENK.yazi`). Satır sırası `kusurlar` sırası.
- `pointermove`: nokta `ALAN` içinde değilse mercek gizlenir, `onceki` sıfırlanır; içindeyse `mercegiUygula(..., onceki, simdiki)` (alan koordinatına çevrilmiş), `registry` güncellenir, `yeniler` için liste ve İleri güncellenir.
- `create` sırasında var olan `bulunanlar` ile liste doldurulur (geri dönünce korunur).

- [ ] **Adım 1:** Görev 5'in e2e testindeki ilk iki senaryoyu (`kusurlar başta görünmez ve İleri kapalı`, `mercek kusurları bulur`) önceden yaz; `npm run e2e` → FAIL.
- [ ] **Adım 2:** `kureCiz.js` ve `InceleSahnesi.js`'yi yaz; `main.js` başlangıç sahnesini `Incele` yap.
- [ ] **Adım 3:** `npm run e2e` → bu iki senaryo PASS; `npm test` hâlâ PASS.
- [ ] **Adım 4: Commit** `feat(incele): büyüteç sahnesi`

### Görev 5: Uçtan uca test + Sueda'nın denemesi

**Dosyalar:**
- Oluştur: `oyun/testler/e2e/incele.spec.js`, `oyun/testler/e2e/yardimci.js`
- Değiştir: `MEMORY.md`

**Arayüzler:**
- `yardimci.js`: `oyunNoktasi(page, {x,y}) -> {x,y}` — canvas `boundingBox` ve `GENISLIK/YUKSEKLIK` oranıyla oyun koordinatını sayfa koordinatına çevirir; `durum(page)` → `window.__oyun.registry.get('durum')`; `etkinSahne(page)` → çalışan sahnenin `key`'i.

- [ ] **Adım 1: Senaryolar:**
  - `kusurlar başta görünmez ve İleri kapalı`: `durum.bulunanlar` `[]`; İleri'ye tıklayınca sahne hâlâ `Incele`.
  - `mercek kusurları bulur`: fare 4 kusur merkezine (ALAN ofseti + kusur x,y) sırayla gider → `bulunanlar.length === 4`; İleri'ye tıklayınca sahne `Sabitle`; ekran görüntüsü `testler/e2e/ciktilar/incele-bitti.png`.
  - `fare sağ panelde kusur bulmaz`: fare `(1000, 300)` → bulunanlar değişmez (İnceleme odağı 2).
  - `geri dönünce bulgular korunur`: 2 kusur bul → Geri (`Tezgah`) → Tezgah'ın `İncele ›` düğmesiyle dön → `bulunanlar.length === 2` ve listede 2 `✓` satırı (İnceleme odağı 4).
  - `küçük pencerede de doğru`: görünüm 1024×600'de `mercek kusurları bulur` tekrar geçer (İnceleme odağı 3).
  - `rakam yazı tipi yüklü`: `document.fonts.check('12px "Press Start 2P"') === true` (İnceleme odağı 5).
- [ ] **Adım 2:** `npm run e2e` → hepsi PASS; `npm test` → PASS.
- [ ] **Adım 3:** Ekran görüntüsünü tasarımla karşılaştır (adım çubuğu, fiş, Bulgular, düğmeler aynı yerde; rakamlar net).
- [ ] **Adım 4:** Sueda'ya nasıl açacağını yaz (`cd oyun && npm install && npm run dev`, ya da Claude Remote Control ile kendi bilgisayarında açar) ve oynayıp yorum iste.
- [ ] **Adım 5:** `MEMORY.md`: Denenenler (İncele oynanabilir 🧪), Test sonuçları, Öğrenilen mekanikler ("Büyüteç: maske ile gizli kusur, doğru parçası ile hızlı hareket"), Oturum günlüğü + Sıradaki adım. `git pull` önce, `git diff` sonra.
- [ ] **Adım 6: Commit** `test(incele): uçtan uca testler, MEMORY`
