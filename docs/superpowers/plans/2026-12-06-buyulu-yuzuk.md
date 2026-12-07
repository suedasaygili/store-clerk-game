# Büyülü yüzük + Taş yuvası Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rün köşesine 4. müşteri olarak Büyülü yüzüğü ve yeni Taş yuvası ekranını (taşı oturt, tırnakları çapraz sırayla kapat) eklemek.

**Architecture:** Saf kurallar `tasKurallari.js` (Vitest), çizim `tasCiz.js`, ekran `TasSahnesi.js` (AletEkrani kalıbı, Doldur gibi). Durum `oyunDurumu.tas`. Tezgâh/Teslim/kısayol mevcut kalıplara tek satırlık eklemeler.

**Tech Stack:** Phaser 4, düz JS, Vite, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-06-buyulu-yuzuk-design.md`

## Global Constraints
- Tüm metinler Türkçe. Piksel sanat 4× (`PIKSEL`).
- Ceza yok, yönlendirme var: hazırlık eksikse kilitle + ileti; beceri hatası (yan yana kapatma) kalıcı iz `{ tur: 'egri' }`.
- Yeni e2e dosyaları `import { test, expect } from './temel.js'`.
- Playwright: `PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test --trace off`; önce `pkill -f "vite --port 5199"`.
- Her görevde: önce test, kırmızısını gör, kod, yeşil, bilerek boz (kuralı bir an boz, testin yakaladığını gör, geri al).

## Review Focus
1. Kapalı tırnağa yeniden tıklamak: hiçbir şey değişmez, ikinci hasar yazılmaz.
2. İlk tırnak kapandıktan sonra taşı yuvadan almak: kilitli (taş çıkmaz), ileti yok/yönlendirir.
3. Eğri iz bir kez yazılır (yalnız 2. tırnakta karar verilir).
4. Kısayol `?ekran=tas` yüzükle açılır; diğer kısayollar eski eşyalarıyla açılmaya devam eder.
5. Tılsım/küre/şişede kuyumcu pensesi "kullanılmaz" iletisi verir.

---

### Görev 1: Tırnak kuralları ve durum

**Files:** Create `oyun/src/aletler/tas/tasKurallari.js`; Modify `oyun/src/durum/oyunDurumu.js`, `oyun/src/aletler/teslim/teslimKurallari.js`; Test `oyun/testler/tasKurallari.test.js`.

**Interfaces — Produces:**
- `TIRNAKLAR = ['Sol üst', 'Sağ üst', 'Sağ alt', 'Sol alt']` (indeks 0–3, saat yönünde); `karsisi(i) = (i + 2) % 4`.
- `tirnakKapat(tas: {yuvada, kapali: number[]}, i) → { tas, hasar: {tur:'egri'}|null, ileti: string|null }`
- `tasBittiMi(tas) → boolean`; `tasAlinabilirMi(tas) → boolean` (kapali boşsa).
- Durum: `tas: { yuvada: false, kapali: [] }`, `tasGuncelle(durum, degisiklik)`. GOZLEM: `['egri', 'Taş biraz eğri duruyor.']`.

- [ ] Test: yuvada değilken `tirnakKapat(..., 0)` → kapali değişmez, ileti `'Önce taşı yuvaya oturt'`.
- [ ] Test: `kapali:[0]` + 2 → kapali `[0,2]`, hasar null; `kapali:[0]` + 1 → kapali `[0,1]`, hasar `{tur:'egri'}`, ileti `'Taş eğri oturdu: tırnaklar karşılıklı kapatılmalıydı'`.
- [ ] Test: kapalı tırnak tekrar → aynı durum, hasar null, ileti null. `[0,1]` + 2 → hasar null (karar yalnız 2. tırnakta).
- [ ] Test: `tasBittiMi` 4 kapalı + yuvada → true; 3 kapalı → false. `tasAlinabilirMi({kapali:[]})` true, `[0]` false.
- [ ] Test: `musteriTepkisi([{tur:'egri'}], yuzuk)` gözleminde 'Taş biraz eğri duruyor.'; `yeniOyunDurumu().tas` = `{ yuvada:false, kapali:[] }`.
- [ ] Kırmızı → kod → yeşil → bilerek boz (`karsisi` +1) → kırmızı → geri al. Commit.

### Görev 2: Yüzük verisi, akış ve kısayol

**Files:** Modify `oyun/src/veri/esyalar.js`, `oyun/src/durum/hazirDurumlar.js`, `oyun/src/sahneler/kisayollar.js`, `oyun/src/tezgah/dukkan.js`; testler `hazirDurumlar`, `dukkan`, `esyaAkisi` (+ 3 müşteri sayan e2e'ler).

**Interfaces — Produces:** `BUYULU_YUZUK = { id:'buyulu-yuzuk', ad:'Büyülü yüzük', adDe:'Büyülü yüzükte', kose:'run', cizim:'yuzuk', musteriSozu:'"Taş yerinden çıktı."', mutluSoz:'Taş yerinde, ışıl ışıl! Tam parmağıma göre.', teslimSatirlari:['✓ Taş yuvaya oturdu','✓ Tırnaklar karşılıklı kapandı'], akis: Gelen(Tezgah) › Taş yuvası(Tas) › Hazır(Teslim), kusurlar: [] }`; `MUSTERILER` sonuna eklenir. `EKRANLAR.tas = 'Tas'`, `ekranEsyasi('tas')` → yüzük, `BITMIS.Tas` → `{yuvada:true,kapali:[0,2,1,3]}`, `ADLAR.tas = 'Taş yuvası'`, `ALET_ADI.Tas = 'kuyumcu pensesi'`.

- [ ] Test: `hazirDurum('tas', BUYULU_YUZUK).tas` = başlangıç; `aletHedefi(tılsım durumu, 'run', 'Tas').ileti` = `'Koruyucu tılsımda kuyumcu pensesi kullanılmaz'`; `MUSTERILER.length === 4`.
- [ ] Kırmızı → kod → yeşil; 3 müşteri / 8 kısayol varsayan eski testleri 4 / 9'a güncelle. Commit.

### Görev 3: Taş yuvası ekranı

**Files:** Create `oyun/src/aletler/tas/tasCiz.js`, `oyun/src/aletler/tas/TasSahnesi.js`; Modify `oyun/src/main.js`; Test `oyun/testler/e2e/tas.spec.js`.

**Interfaces — Produces:** `TasSahnesi` key `'Tas'`, `adim: 2`, `geri/ileri: 'akis'`; test için alanlar: `tasKutusu`, `yuvaKutusu`, `tirnakKutulari[4]`, `eldeki` ('bos'|'tas'), `ileti`, `ileriAcik`, `adimDurumlari`. `tasCiz(sahne, alan)` → `{ ciz({yuvada, kapali, egri, tasYeri}) }`: altın halka + yuva, mor oval taş, 4 tırnak (açık: dışa eğik; kapalı: taşın üstüne kıvrık), eğri iz varsa taş 1 sanat pikseli kaymış/eğik.

- [ ] e2e (önce kırmızı): kısayol yüzükle açılır, adım 2/3, İleri kapalı, konsol temiz.
- [ ] e2e: taş yuvada değilken tırnağa tıklamak → kapali `[]`, ileti 'Önce taşı yuvaya oturt'.
- [ ] e2e: taşa tıkla, yuvaya tıkla → `yuvada:true`; 0,2,1,3 → hasar yok, İleri "Hazır tepsisine ›" açık, Tezgâh'a döner, hazır tepside.
- [ ] e2e: 0 sonra 1 → `hasarlar` = `[{tur:'egri'}]`, ileti eğri; kalan kapanınca İleri yine açık.
- [ ] e2e: ilk tırnaktan sonra taşa tıklamak taşı yuvadan almaz; hiç kapanmamışken alır. Keçeye tıklamak eldeki taşı oraya bırakır.
- [ ] Ekran görüntüsüyle bak (2×), bilerek boz, commit.

### Görev 4: Tezgâh ve Teslim

**Files:** Modify `oyun/src/tezgah/tezgahCiz.js` (rün köşesinde pense çizimi + `['run','Tas',kutu]`, küçük `yuzuguCiz`), `oyun/src/aletler/teslim/TeslimSahnesi.js` (cizim 'yuzuk' → `tasCiz` bitmiş hâl, eğri iz varsa eğri); testler `testler/e2e/tezgah.spec.js`, `testler/e2e/teslim.spec.js`.

- [ ] e2e (önce kırmızı): yüzük tepsideyken pense Taş yuvasını açar; tılsımla 'Koruyucu tılsımda kuyumcu pensesi kullanılmaz'.
- [ ] e2e: Teslim'de yüzük mutlu söz + iki satır; eğri izle 'Taş biraz eğri duruyor.'
- [ ] Kırmızı → kod → yeşil → ekran görüntüsü → commit.

### Görev 5: Bitiş
- [ ] Tüm Vitest + Playwright yeşil. Deneme bağlantısını (Qw4jpxjQpPkVXp3DVC5U4T) yeni/değişen dosyalarla yayınla, sha256 karşılaştır, yerelde konsol temiz.
- [ ] MEMORY.md tek satırlar (🧪 yüzük, kod haritası, test sayıları, günlük). Push, Sueda'ya bağlantı.
