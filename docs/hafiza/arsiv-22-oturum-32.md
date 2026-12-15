# Arşiv 22 — Oturum 32 günlüğü (MEMORY.md'den taşındı, 2026-12-15)

### 2026-12-11 — Oturum 32: Gün sonu özeti (dal `claude/project-thread-i2097o`, PR 49)
- Günün son teslimiyle Tezgâh'a dönünce kart: kaçıncı gün, tamir, kazanılan sikke, geri gelenler; kart açıkken tıklama/tuş/teker geçmez. Sandık (PR 48) ile birleştirildi.
- Sıradaki adım: Sueda PR 49'u birleştirir, `…/deneme/?ekran=gun-sonu` ile dener.

## 🧪 Denemesi bekleyen satırlar (MEMORY.md'den taşındı, 2026-12-15)
- 🧪 Tuhaf telefon (Yabancı): Sil ekranında ekrandaki kahverengi leke; kısayol `?ekran=telefon`; görüntüler `kontroller/telefon-*.png`.
- 🧪 Büyülü fener (Mırnav): yeni **Işık** ekranı; ağı al, uçan ateşböceğine tıkla, fenere bırak (5 böcek); kısayol `?ekran=fener`; görüntüler `kontroller/fener-*.png`.
- 🧪 Uçan süpürge (Morla Teyze): Dikiş ekranında çalı demetinin yarığı zikzak bağlanır; kısayol `?ekran=supurge`; görüntüler `kontroller/supurge-*.png`.
- 🧪 **TEST EDİLMEDİ** Büyülü hançer + Bile: taşta basılı sürt, yükseklik = açı, dik = çentik. `?ekran=bile`, `kontroller/hancer-*.png`.
- 🧪 Altın sikke: Teslim'de "Ödeme: +10", Pencereye dön › sonrası sağ üstte sayaç (`kontroller/sikke-teslim.png`, `sikke-sayac.png`).
- 🧪 **TEST EDİLMEDİ** Sandık (Sueda 2026-12-11 onayladı; ayrıntılar Claude'un): Orin 2. gelişinde anahtar, 3 yuvada yarım iş, teslimde %30 malzeme, 3 malzeme → tılsım, pencere sağındaki vitrinde satılır (raf yerine süs konmaz, anahtar gelince oradaki süs boş yere taşınır). `?ekran=sandik`, `sandik-dolu`; `kontroller/sandik-*.png`.

## Taşınan satırlar (2026-12-15)
- ✅ İlk gün rehberi + köşe tabelaları (Sueda 2026-12-12 "güzel olmuş", PR 50): yeni oyunda Orin şeritte konuşur, tıklanacak yer altın çerçeveyle yanıp söner, alet ekranlarında üst çubukta Orin kutusu; küre teslim edilince ya da "Rehberi geç" ile kapanır. `?ekran=rehber`, `rehber-hazir`; `kontroller/rehber-*.png`.

## MEMORY.md'den taşınan satırlar (2026-12-15, dosya 25 KB'ı geçti)

- Dokunmatik e2e (CDP dokunuş), yan duvar `egikTestNoktasi`, Tezgâh `ek()` koordinatı, fiş sığması, `e2e:dokunmatik` dersleri; titizlik kararı: `arsiv-20-oturum-29-31.md` sonunda.
- Panel/alan dersleri (`seridiKur`, `calismaAlaniniKur` yeniden giriş, yeni alan türü) ve deneme bağlantısı: `arsiv-15-oturum-25.md`.
- Evcil hayvan dersleri (derin zemin, `?ekran=pet` sabırsız müşteri, `kareBoya` '|', klavye kuyruğu, küçük kare dış çizgi, 100+ dosyalı bağlantı): `arsiv-14-oturum-24b.md`.
- Yan duvarlar: `oda.js` `YAN_DUVARLAR` (x ≥ 1000 sanal dikdörtgenler, `odaAlanlari`'nda), `dekor/yanDuvar.js` (izdüşüm, `susuYerindeBoya`, `egikTestNoktasi`); merdiven `catiCiz` `onPlan`; testler `yanDuvar.test.js`, `e2e/yanDuvar.spec.js`.
- Sandık: `src/sandik/` (`sandikKurallari.js` anahtar/saklama/malzeme/birleştir/vitrin, `sandikCiz.js`, `SandikSahnesi.js`); `dukkan.sandik = { anahtar, esyalar, malzemeler, tilsimlar, vitrin }`; testler `sandik.test.js`, `e2e/sandik.spec.js`.
- Gün sonu: `src/tezgah/gunSonu.js` (yeniGun, gunuIsle, kazancEkle, gunSonuSozu, donenYazisi), `dukkan.gun`/`gunSonu`, `teslimEt` + `gunSonuKapat`, kart `gunSonuKarti.js`; testler `gunSonu.test.js`, `e2e/gunSonu.spec.js`.
- İlk gün rehberi: `src/rehber/rehberKurallari.js` (`rehberAdimi` durumdan türer, `rehberSahneSozu`, `rehberiKapat`), `dukkan.rehber` (yalnız `baslangicDurumu()` varsayılanı), Tezgâh `rehberiKur`/çerçeve, `AletEkrani.rehberiKur`, köşe tabelaları `koseTabelalariniKur`; testler `rehber.test.js`, `e2e/rehber.spec.js`.

## Oturum 33 günlüğü (MEMORY.md'den taşındı, 2026-12-15)
### 2026-12-11 — Oturum 33: İlk gün rehberi + köşe tabelaları (dal `claude/project-thread-bqvf02`)
- Orin'in ilk ziyareti rehber: şeritte Orin'in sözü + yanıp sönen çerçeve, 5 alet ekranında Orin kutusu, "Rehberi geç"; dört köşeye ahşap tabela. Kısayollar 8 sütun.
- Sıradaki adım: PR 50 birleşti (Sueda "güzel olmuş"); sıradaki iş ses ve müzik (2. madde).
