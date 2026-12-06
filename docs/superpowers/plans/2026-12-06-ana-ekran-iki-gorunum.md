# Ana ekran: iki görünüm — Uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tezgâh sahnesini panelsiz, tam genişlikte iki bakışa (pencere üstte, tezgâh altta) ayırmak; aralarında kamera 400 ms kayar.

**Architecture:** Dünya 1320 × 1040 (sanat tuvali 330 × 260, PIKSEL 4). Ana kamera görüş alanı (0, 72, 1320, 520), `scrollY` 0 = pencere, 520 = tezgâh. Dünyadaki her şey `this.dunya` kabında; adım çubuğu, ileti şeridi, düğmeler ve eldeki eşya ikinci (`ui`) kamerada. Kutular dünya koordinatında tutulur, `ekranda(kutu)` ekrana çevirir. Kurallar saf JS (`dukkan.js`, `bakis.js`).

**Tech Stack:** Phaser 4, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-06-ana-ekran-iki-gorunum-design.md`

## Global Constraints
- Yazılar Pixelify Sans, sayılar Press Start 2P.
- Düğmeler en az 40 px yükseklik.
- Geçiş 400 ms, `Sine.easeInOut`; kayarken tıklama yok sayılır.
- İş ekranları (İncele…Teslim) panelleriyle aynı kalır; yalnız Teslim'in İleri etiketi "Pencereye dön ›".
- Kısayollar gizli başlar.
- Her görevde önce kırmızı test, sonra kod; bilerek bozma denemesi.

## Review Focus
- Kayma sürerken tıklama → hiçbir şey olmaz (Görev 3 testi).
- Hazır eşya eldeyken bakış değiştirme → eşya elde kalır, pencerede müşteriye verilir (Görev 3 testi).
- Kilitli raf seçimi (başlanmış eşya) → kamera inmez, ileti çıkar (Görev 1 ve 3 testi).
- İş ekranından dönüş → kayma olmadan tezgâh görünümü (Görev 3 testi).
- Şeritteki düğmeye tıklamak dünyadaki nesneye tıklama sayılmaz (Görev 3 testi).

---

### Görev 1: Bakış kuralları
**Files:** Create `src/tezgah/bakis.js`; Modify `src/tezgah/dukkan.js`, `src/durum/oyunDurumu.js`; Test `testler/bakis.test.js`, `testler/dukkan.test.js`
**Produces:**
- `bakis.js`: `GORUS = { x: 0, y: 72, w: 1320, h: 520 }`, `DUNYA = { w: 1320, h: 1040 }`, `BAKIS_Y = { pencere: 0, tezgah: 520 }`, `GECIS_MS = 400`, `tusBakisi(tus) -> 'pencere'|'tezgah'|null` (ArrowUp/W/w → pencere, ArrowDown/S/s → tezgah), `ekranda(kutu, scrollY) -> kutu`.
- Durumda `bakis` (yeniOyunDurumu varsayılanı `'pencere'`); `bakisaGec(durum, bakis)`; `raftanSec` başarılıysa `bakis:'tezgah'`; `hazirla` → `'tezgah'`; `teslimEt` → `'pencere'`.
- `tezgahIletisi(durum, eldeki=false)` bakışa göre:
  - hazır+eldeki: tezgâh "X elinde: yukarı bak, müşteriye ver" / pencere "X elinde: müşteriye tıkla, ver"
  - hazır: tezgâh "X hazır: tepsiden al, müşteriye ver" / pencere "X hazır: tezgâha bak, tepsiden al"
  - tepside: tezgâh "X gelen tepsisinde: K köşesine tıkla" / pencere "X gelen tepsisinde: tezgâha bak, K köşesine tıkla"
  - boş tepsi, tezgâh: "Tepsi boş: yukarı bak, raftan bir eşya seç"
  - boş tepsi, pencere: bugünkü iletiler.
- `musteriIletisi(durum)` (el boşken müşteriye tıklama): "Önce hazır tepsisindeki X’i al: tezgâha bak".
- [ ] Testleri yaz, kırmızı gör, kodu yaz, yeşil, bilerek boz, commit.

### Görev 2: Panelsiz kalıp + kısayol kutusu
**Files:** Modify `src/kalip/AletEkrani.js`, `src/sahneler/kisayollar.js`
**Produces:** `AletEkrani` ayarında `panel: false` → fiş, Geri/İleri, panel zemini ve ayırıcı çizilmez; `calismaAlaniniKur(GORUS)`; `bilgiPaneliniKur` çağrılmaz. `kisayollariKur(sahne, bolge, dugme, sutun, { zemin: true })` kısayolların arkasına koyu kutu çizer.
- [ ] Görev 3'ün tarayıcı testleriyle sınanır (Tezgâh'ta `fisYazilari` yok, ayırıcı pikseli dünya rengi).

### Görev 3: Tezgâh sahnesi iki görünüm
**Files:** Modify `src/tezgah/tezgahCiz.js`, `src/tezgah/TezgahSahnesi.js`, `src/aletler/teslim/TeslimSahnesi.js`, `testler/e2e/yardimci.js`, `testler/e2e/tezgah.spec.js` (+ etkilenen spec'ler)
**Produces (sahnede, testlerin okuduğu):** `dunya` kabı, `kamera`, `kayiyor` (bool), `bakis`, `ekranda(kutu)`, `bakisDugmesi.kutu`, `kisayolDugmesi`, `iletiYazisi`, `fisYazilari` (tezgâhtaki kâğıt: [ad, söz] ya da null), dünya kutuları (`pencereKutusu`, `pencereEsyaKutusu`, `rafKutulari` (12 yuva), `gelenTepsisi`, `tepsiKutusu`, `hazirKutusu`, `koseKutulari`, `runAletIsareti`).
- Çizim (sanat pikseli): pencere görünümü y 0–130 (tuğla, ortada kemerli pencere ~88×104, raflar x 0–70 ve 260–330'da kenarda kesik, 3 satır × 2 yuva her yanda, alt kenarda tezgâh şeridi y 118–130); tezgâh görünümü y 130–260 (üst şerit 130–152: tepsiler ortada, solunda fiş kâğıdı; köşeler y 152–260, sınırlar [0,83],[83,166],[166,248],[248,330]; aletler eski çizimden kaydırılarak).
- Etkileşim: bakış düğmesi + ↑↓/W S; raftan seçince yeniden çiz + pencereden tezgâha kay; işten dönünce kaymasız; tıklamalar `cameras.main.getWorldPoint`, yalnız görüş alanında ve kaymıyorken; elde eşya ui'de, bakış değişince elde kalır.
- Yardımcılar: `bakisaGec(page, bakis)`, kutu tıklamaları `ekranda` ile; `penceredenAl`/`raftanSec`/`musteriyeTikla` önce pencereye, `koseyeGir`/hazır tepsisi önce tezgâha bakar.
- Testler (önce kırmızı): başlangıç pencere (scrollY 0), panel yok; düğme ve ↓ ile tezgâha kayar (400 ms civarı, sonra 520); raftan seçince kendiliğinden tezgâha; kilitli seçimde inmez; kayarken tıklama boşa; işten dönüş tezgâhta kaymasız; Teslim'den dönüş pencerede; hazır eşya elde yukarı bakıp verilir; şerit düğmesi dünyaya tıklama sayılmaz; fiş kâğıdı eşyanın adını gösterir; kısayollar gizli, açılınca kutu içinde.
- [ ] Testleri yaz, kırmızı, kod, yeşil, ekran görüntüsü (`kontroller/pencere-gorunumu.png`, `tezgah-gorunumu.png`), bilerek boz, tüm testler, commit.

### Görev 4: Deneme bağlantısı, MEMORY, PR
- [ ] Yayın klasörünü güncelle, deneme bağlantısını yeniden yayınla, özetleri karşılaştır.
- [ ] MEMORY.md: denenenler, test sonuçları, mekanik, oturum günlüğü.
- [ ] Push, taslak PR.
