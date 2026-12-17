# Arşiv 23 — Oturum 34-37 (2026-12-17'de MEMORY.md'den taşınan tam satırlar)

### 2026-12-15 — Oturum 34: İngilizce dil seçeneği (dal `claude/project-thread-c5xhft`)
- Bütün oyun İngilizce (~1900 yazı, Claude'un çevirisi): tek noktadan çeviri, Tezgâh'ta "TR | EN", giriş kartında seçim; 50 ekranda ve veri dosyalarında eksik yok, 596 e2e İngilizce taranıp oynanış eksikleri kapatıldı.
- Sıradaki adım: Sueda PR'ı birleştirir, `…/deneme/?dil=en` ile dener; beğenmediği İngilizce sözleri söyler. Sonra ses ve müzik (paralel iş).

## Taşınan tam satırlar
- **Gün sonu** (Sueda 2026-12-11 "bayıldım"): gün = dalga; kazanılan sikke = teslim + bahşiş + vitrin + mini oyun + pet buluntusu (harcama düşülmez); geri gelen = defterden dönen ya da özel müşterinin 2.+ ziyareti. Tasarım `2026-12-11-gun-sonu-design.md`.
- 🧪 **TEST EDİLMEDİ** İngilizce (Oturum 34, çeviriler Claude'un): Tezgâh üst çubuğunda "TR | EN", giriş kartında "Türkçe | English"; tarayıcı Türkçe değilse İngilizce açılır. Dene: `…/deneme/?dil=en`; görüntüler `kontroller/ingilizce-*.png`.
- 🧪 **TEST EDİLMEDİ** Ses ve müzik (Oturum 36, sesler/müzik Claude'un): Web Audio ile kodla üretilir (dosya yok); sakin müzik kutusu döngüsü ilk tıklamada başlar; üst çubukta hoparlör düğmesi + M tuşu aç/kapa (seçim saklanır); Sueda 2026-12-15 "gayet iyi"; hata (kalıcı iz) sesleri eklendi: çatlama, çizik, damla, tok. Tam liste `docs/ses-listesi.md`.
- Ses: `src/ses/sesKurallari.js` (saf: ayar, `SESLER` tarifleri, `calinsinMi`, `sikkeArttiMi`, `muzikNotalari`), `sesMotoru.js` (Web Audio, `sesCal(ad)`, `window.__ses`), `SesSahnesi.js` (en üstte, `active: true`; sahne `sesDugmesiYeri` ile taşır/gizler); `duzen.js` `SES_DUGMESI`; testler `ses.test.js`, `e2e/ses.spec.js`.
- **İngilizce** (Sueda 2026-12-12 "kitleyi arttırırız"; KURAL): kaynak Türkçe kalır, Türkçe metin sözlük anahtarı (`src/dil/en/*.js`); her yeni Türkçe yazıya İngilizce satırı eklenir, `dilKapsami.test.js` + `e2e/dil.spec.js` denetler. Tasarım `2026-12-15-ingilizce-design.md`.
- ⏸️ Video fikri (cogsmakesgames, Sueda 2026-12-15): süs koleksiyon defteri (kategori 3/11, set bitince hikâye/ödül açılır) + süse stil/malzeme seçimi; "dünya canlı, süs angarya değil".
- ⏸️ Video fikri (Job Site: Electrician, 2026-12-15): metal köşesine "Devre" ekranı; parçayı raya tak, tel bağla, kolu kaldırınca yansın.
- Arka oda (`dekor/oda.js`, `odaCiz.js`, dönüş `donusCiz.js`) satırı: `arsiv-13-oturum-24.md`. Çatı katı: `oda.js` (CATI, `catiyiAc`, `TUM_ODA_ALANLARI`), `tezgah/catiCiz.js`, `BAKIS.cati` (y −520); Düzenle `bolge`.
- Yan duvarlar: `oda.js` `YAN_DUVARLAR` (x ≥ 1000 sanal dikdörtgenler, `odaAlanlari`'nda), `dekor/yanDuvar.js` (izdüşüm, `susuYerindeBoya`, `egikTestNoktasi`); merdiven `catiCiz` `onPlan`; testler `yanDuvar.test.js`, `e2e/yanDuvar.spec.js`.
- Sandık: `src/sandik/` (`sandikKurallari.js` anahtar/saklama/malzeme/birleştir/vitrin, `sandikCiz.js`, `SandikSahnesi.js`); `dukkan.sandik = { anahtar, esyalar, malzemeler, tilsimlar, vitrin }`; testler `sandik.test.js`, `e2e/sandik.spec.js`.
- Gün sonu: `src/tezgah/gunSonu.js` (yeniGun, gunuIsle, kazancEkle, gunSonuSozu, donenYazisi), `dukkan.gun`/`gunSonu`, `teslimEt` + `gunSonuKapat`, kart `gunSonuKarti.js`; testler `gunSonu.test.js`, `e2e/gunSonu.spec.js`.
- Dil: `src/dil/dil.js` saf çevirmen, `etkinDil.js` (`setText` yaması), `dilSecici.js`, `en/*.js` sözlük, `kalip/sigdir.js`; kalıp işaretleri ve `DIL_TARAMA=1` tasarım belgesinde.
- Sandıktaki iş yeni dalgaya geçince özel müşteri dalgası kayar: işin dalgasını `gelen.dalga`'da sakla (`isinDalgasi`), yoksa Orin'in anahtarı kaybolurdu.
- e2e'de gerçek Web Audio kapalı (`temel.js` `__sesMotoruKapali`; yalnız `ses.spec.js` açar): açıkken uzun testler zaman aşımına düştü; çalınanlar yine `__ses.calinanlar`'da.
- Playwright tarayıcısı `en-US` açılır: dil tarayıcıdan seçildiği için `playwright.config.js` `locale: 'tr-TR'`; İngilizce testler `?dil=en` verir.
- Çeviri kalıbında `{ad}` gibi yer tutucu cümleleri yutabilir: sayı için `{n}`, `{a}`, `{b}` kullan (yalnız rakam yakalar).
