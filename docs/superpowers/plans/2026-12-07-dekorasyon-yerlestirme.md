# Dekorasyon yerleştirme — plan

> Uygulama: Claude kendisi (native), her görevde önce kırmızı test. Tasarım: `docs/superpowers/specs/2026-12-07-dekorasyon-yerlestirme-design.md`.

**Mimari:** Saf kurallar `src/dekor/` (Vitest), çizim `src/tezgah/susCiz.js`, ekran `src/dekor/DuzenleSahnesi.js` (Playwright).

### Görev 1: Alanlar + yerleştirme kuralları (`src/dekor/alanlar.js`, `src/dekor/yerlesimKurallari.js`, `testler/yerlesim.test.js`)
- `IZGARA = 4`, `BOYLAR`, `ALANLAR = { duvar:[…], tavan:[…], yuzey:[…], zemin:[] }`, `PENCERE_ICI`.
- `konumOner(sus, x, y) -> {x, y} | null` (sus = {w,h,yer}); `yerlesebilirMi(sus, konum, { digerleri, engeller }) -> { tamam, neden }`; `yerlestir(dukkan, id, konum) -> dukkan`; `susKonumu(dukkan, id, varsayilan) -> {x,y}`.
- Testler: ızgaraya oturma, tavan y=1, yüzey alt=118, duvar sütununa çekilme, pencere/rozet/hatıra/çakışma nedenleri, varsayılan yerlerin (saksı, şamdan, flama) geçerli olduğu, yerlestir yeni nesne döner.

### Görev 2: Çizimde yerleşim (`susCiz.js` → `susOnizle`; `tezgahCiz.js` süs bölümü `yerlesim` okur; `TezgahSahnesi` yerlesim'i geçirir)
- Test: Vitest `susOnizle` boyutu; e2e: `dukkan.yerlesim.saksi` verilince saksı yeni yerde boyanır.

### Görev 3: Düzenle ekranı (`DuzenleSahnesi.js`, `main.js`, `hazirDurumlar.js` → `duzenle`)
- e2e `testler/e2e/duzenle.spec.js`: açılır, alanlar görünür, saksıyı yüzeyde sağa sürükle → yerlesim güncellenir ve piksel yeni yerde; pencereye sürükle → eski yerinde, ileti "Pencerenin önünü kapatır"; Bitti → Tezgâh pencere bakışı, saksı yeni yerde; konsol temiz.

### Görev 4: Doğrulama ve teslim
- Tüm Vitest + Playwright, ekran görüntüsü `kontroller/duzenle.png`, deneme bağlantısı, MEMORY.md, PR.
