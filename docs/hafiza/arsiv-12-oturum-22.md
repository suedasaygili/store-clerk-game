# Arşiv 12 — Oturum 22 günlüğü (MEMORY.md'den taşındı, Oturum 24)

### 2026-12-08 — Oturum 22: Parlat'ta kalan toz eşiği (dal `claude/project-thread-yt6rya`)
- Sueda "kalan tozu bulamıyorum": bölgede 0,25'in altında kalan toz artık İleri'yi kilitlemez ve ekranda çizilmez (0,25 ve 0,2499 sınırı test edildi).
- Sıradaki adım: Sueda Parlat'ta dener (eşik 0,25 uygun mu?); Pages ayarı bekliyorsa Settings › Pages › Source = GitHub Actions; sonra zemin alanı / dükkân genişletme.


## Kod haritası ayrıntıları (MEMORY.md'den taşındı, Oturum 24)
- Özel eşya eklemek: `esyalar.OZEL_ESYALAR` + sahibinin `esya`'sı; çizim farkı `cizim` alanından (Çekiç `sekil`, Teslim, `tezgahCiz` küçük resim); gözlem cümlesi `esya.gozlemler`; eşyanın kendi rünleri `esya.runler` (`esyaRunleri`).
- `src/aletler/sil/` → `silKurallari.js` (`lanetHucreleri`, `silSur`, `SIL`), `silCiz.js` (runCiz zemini ya da telefon + lanet/leke + sünger; `esyada`), `SilSahnesi.js`; durum `sil.asinma`.
- Özel müşteri eklemek: `ozelMusteriler.js` (veri) + `musteriCiz.OZEL_PARCA` (aksesuar) + `tezgahCiz.HATIRALAR` (duvar yeri; raf sınırı pencereden ±51 sanat pikseli, testte denetlenir).
- `src/aletler/isik/` → Işık (fener): `isikKurallari.js` (`bocekKonumu(i,t)` Lissajous yolu, `yakalanacakBocek`), `isikCiz.js`, `IsikSahnesi.js` (`update` ile zaman).
- Dalga kısayolu: `hazirDurumlar.js` → `SON_DALGA`, `dalgaHikayesi`, `dalgaDurumu`, `adrestenDalga`; düğmeler `kisayollar.js` son satırı. Pelerin kaydırma `dikisCiz(…, { asagi })`, `YAKA`; süpürge `dikisCiz(…, { sekil:'supurge' })`, `SAP_NOKTASI`.
- Halka hizala: `src/aletler/halka/` (`halkaKurallari` HALKA, `dondur`, `birak`; `halkaCiz` ImageData ile her açıda yeniden boyar, `PUSULA`, `asagi`); `durum.halka {acilar, kilitli}`; hasar `{tur:'kasa-cizik', halka}`.
- Süs taslakları: `docs/dekorasyon/<kategori>/` (her birinde `…_cizim.py` → süs sözleşmesi biçiminde JS); oyunda veri: D `src/veri/dekorasyon/mobilya.js`, B `src/veri/susler/isiklar.js` (testleri `mobilyaSusleri.test.js`, `isiklar.test.js`).

## Test dersleri (MEMORY.md'den taşındı, Oturum 24)
- Balonla çakışan çizimin yerini sabit sayıyla değil balonun gerçek kutusundan hesapla (söz uzunluğu değişir); görünürlüğü `snapshotPixel` ile sına.
- Sınırsız `while (pencere.length) penceredenAl` / özyinelemeli "hepsini al": raf sınırı (12) gelince sonsuz döngü; alınamayınca dur (`s === d`).
