# Arşiv 13 — Oturum 24 (2026-12-09)

MEMORY.md 25 KB'ı geçince "Kod haritası"ndan taşınan satırlar (evcil hayvan konusu, PR 37).

## Kod haritası (taşınan)
- Sikke: `teslimKurallari.ODEME`/`odeme(ruh)`, `dukkan.sikke` + `teslimOdemesi(durum)` (teslimEt ekler, yeni dalgaya taşır), çizim `tezgah/sikkeCiz.js` (`sikkeKoy`), sayaç `TezgahSahnesi.sikkeSayaciniKur`; testler `testler/e2e/sikke.spec.js`.
- Süsler: `veri/susler.js` 7 kategoriyi birleştirir (`SUSLER` {id, ad, fiyat, yer, boy, kategori, w, h}, `KATEGORILER`, `BOY_FIYATI`, `satilirMi`, `SUS_CIZIMLERI`); kategori dosyaları `veri/susler/` (taslaktan kopya) + `veri/dekorasyon/`; `satinAl(d, id, {engeller})` → `bosYerBul`; Katalog `katalogKur(acik, sayfa, kategori)`, `duzenleDugmesi`; testler `susKatalogu.test.js`, `e2e/katalog|duzenle.spec.js`.
- Dekor: `src/dekor/` → `alanlar.js` (`ALANLAR`, `IZGARA`, `BOYLAR`, `PENCERE_ICI`), `yerlesimKurallari.js` (`konumOner`, `yerlesebilirMi`, `yerlestir`, `susKonumu`), `DuzenleSahnesi.js`; `susOnizle` (susCiz.js); testler `yerlesim.test.js`, `e2e/duzenle.spec.js`, `e2e/yerlesim.spec.js`.
- Yeni eşyalar: veri `src/veri/yeniEsyalar/<grup>.js` (+ `kisayollar`), çizim `src/yeniEsyalar/<grup>Ciz.js` (`YENI_CIZIMLER`: kucuk, teslim, run/sil gövdesi), hikâye `DALGA_ESYALARI`; istasyon kancaları `runCiz({ozel})`, `silCiz({ozel})`, `esya.dikis`, `tasYuvasi`, `govde.sivi`, `ISIK_KAPLARI`; raf `RAF_YUVA_SAYISI` 12.
- Arka oda: `src/dekor/oda.js` (`ODA`, `ODA_ALANLARI`, `ZEMIN_ARKA` 84 / `ZEMIN_ON` 124 (alanın `taban`ı), `DERINLIK_ARASI` 8, `cizimSirasi`, `ODA_FIYATI` 60, `odaAlanlari(dukkan)`, `odayiAc`, `alanlariBirlestir`), `dukkan.genisleme`, `dukkanAlanlari` (oda + raf yüzeyi = `ekAlanlar`); çizim `tezgah/odaCiz.js`; bakışlar `bakis.BAKIS {x,y}` (oda x 1600); 90° dönüş `yerlesim[id].yon` 0-3, `susGorunumu`, `donerMi`, `sonrakiYon`, çizim `donusCiz.js` ← `donus_cizim.py`; testler `oda.test.js`, `e2e/oda.spec.js`.


## Oturum 24 günlüğü (MEMORY.md'den taşındı, Oturum 24b sonunda)
### 2026-12-09 — Oturum 24: dükkân genişletme 1, arka oda (dal `claude/project-thread-he2peo`)
- Sueda "sen başla": tasarım → plan → 3 görev Claude'un kararlarıyla; arka oda üçüncü bakış, 60 sikke, ilk zemin alanı, Düzenle'de oda.
- Sıradaki adım: Sueda `?ekran=oda` ile dener (fiyat 60, oda çizimi); beğenmediğini ❌ işaretle; sonra pet (odada) ya da 2. genişletme.
- Derinlik ve perspektif (Sueda 15:21, 15:35): derin zemin, önlü arkalı dizme, gölge; tek kaçış noktalı oda, iki yan duvar (`ARKA_DUVAR`, `KACIS_NOKTASI`); süs 90° döndürme (Sueda: "tam 90 derece"): tıkla seç, "Çevir ⇄"/R/sağ tık (eldeyken de); ortası ve altı yerinde, sığmazsa dönmez.


## Bekleyenlerden taşınanlar (Oturum 24b)
- ✅ Lanetli kolye (Sil › Huzur/Wunjo): Sueda "kolye güzel olmuş".
- ✅ Büyülü pusula + Halka hizala (Sueda: "güzel olmuş"): halkaları çevir, çentikte ±6° bırak; önce dış; 540°/s üstü kasa çiziği. `?ekran=halka`.
- 🧪 Raf dolu kilidi: 12 yuva dolunca pencereden alınmaz, ileti raftan seçtirir (`kontroller/hikaye-raf-dolu.png`).
- 🧪 Süsler oyunda (Oturum 20): Katalog'da 7 sekme, 98 süs; alınan süs ilk boş yere konur; şeritte "Düzenle". `?ekran=duzenle`; deneme https://claude.ai/artifact/WDfoCVn5LxyTPaxpC7Jps9; görüntüler `kontroller/katalog-*.png`.

## MEMORY.md'den taşınan dersler (Oturum 24b)
- Sueda yokken verilen kararlar ve hançer/özel müşteri sayıları: `docs/hafiza/arsiv-9-oturum-20.md`.
- Playwright `page.evaluate`'e verilen kod metni tarayıcıda çalışır: testteki sabiti `${JSON.stringify(…)}` ile içine göm (ReferenceError kırmızısı sahte kırmızıdır, gerçek kırmızıyı "bilerek boz" ile gör).
- Balon yeri ve sınırsız `penceredenAl` döngüsü dersleri: `arsiv-12-oturum-22.md` sonunda.
- `cd X; komut` yerine `cd X && komut` yaz: `cd` başarısız olunca komut depoda çalıştı, başka dalın dosyaları commit'e girdi (hançer, PR 12 dosyaları).
