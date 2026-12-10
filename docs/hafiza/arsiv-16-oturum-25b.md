# Arşiv 16 — Oturum 25b günlüğü (gitar ve Cadılar koltukları)

### 2026-12-09 — Oturum 25b: Gitar ve Cadılar koltukları (dal `claude/project-thread-0t1myk`, gece modu)
- Sueda'nın referansları (`dekorasyon/yeni-referanslar/`) ilham alınarak 6 gitar (duvar, C, 64) + 4 koltuk (şeytan, hayalet, Frankenstein, göz; D, 128, 4 yönlü) çizildi; balkabağı/kedi koltuk zaten vardı, eklenmedi. Gezegenlere dokunulmadı.
- Önce test: Vitest 804/804 (yeni `gitarKoltuk.test.js`), e2e `gitarKoltuk.spec.js` 3/3 (tam e2e koşulmadı); eski koltuk çizimleri değişmedi (diff).
- Sıradaki adım: Sueda `?ekran=gitar-koltuk` ile dener; strat gövdeli iki gitar (buz, gün batımı) en zayıf çizim, beğenilmezse ❌ işaretle ve yeniden çiz.

## Kod haritası satırları (MEMORY.md 25 KB sınırı için taşındı)
- Hediye paketi: `aletler/paket/` (`paketKurallari.js` PAKET, `kurdeleCek`, `fiyonkBagla`, `teslimBahsisi`, `paketIletisi`; `PaketSahnesi.js` akışta yok, `gelen.paketIs`/`gelen.paket`); tezgâh `paketKutusu`, `hediyeKutusuDokusu`.
- Mini oyunlar: `src/miniOyun/` → `ziyaretciKurallari.js` (MINI_OYUNLAR `yapildi`/`sahne`, `oyunSirasi`, `dalganinOyunu`, `ziyaretciGorunurMu`, ODUL), `teklifKarti.js`, `run21/` (kurallar, çizim, `Run21Sahnesi`), `kaziKazan/`, `kristalHafiza/`, `ucSise/`, `buyuluZar/`, `yuksekAlcak/`, `iksirKaristir/`, `sikkeCevir/`, `runCarki/`, `kediKupasi/`, `takasPazarligi/`, `yildizFali/` (her biri kurallar + çizim + sahne; `kartiKur`/`masayiKur` testler için); `dukkan.oyunSirasi` + `dukkan.ziyaretci` (yeni dalgada yenilenir). Yeni oyun: kurallar + sahne + `yapildi: true, sahne, davet` + kısayol (`hazirDurum` oyunu sabitler).
- Alet yükseltmesi: `veri/yukseltmeler.js` (`YUKSELTMELER`, `aletAyari(dukkan, alet, temel)`), kart çizimi `veri/yukseltmeCiz.js`, `dukkan.js` `yukseltmeAl`; kurallar isteğe bağlı `ayar` alır (`runSur`, `silSur`, `ov`); kısayol açılış verisi `ekranVerisi`.
