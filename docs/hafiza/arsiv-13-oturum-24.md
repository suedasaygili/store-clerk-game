# Arşiv 13 — Oturum 24 (2026-12-09)

MEMORY.md 25 KB'ı geçince "Kod haritası"ndan taşınan satırlar (evcil hayvan konusu, PR 37).

## Kod haritası (taşınan)
- Sikke: `teslimKurallari.ODEME`/`odeme(ruh)`, `dukkan.sikke` + `teslimOdemesi(durum)` (teslimEt ekler, yeni dalgaya taşır), çizim `tezgah/sikkeCiz.js` (`sikkeKoy`), sayaç `TezgahSahnesi.sikkeSayaciniKur`; testler `testler/e2e/sikke.spec.js`.
- Süsler: `veri/susler.js` 7 kategoriyi birleştirir (`SUSLER` {id, ad, fiyat, yer, boy, kategori, w, h}, `KATEGORILER`, `BOY_FIYATI`, `satilirMi`, `SUS_CIZIMLERI`); kategori dosyaları `veri/susler/` (taslaktan kopya) + `veri/dekorasyon/`; `satinAl(d, id, {engeller})` → `bosYerBul`; Katalog `katalogKur(acik, sayfa, kategori)`, `duzenleDugmesi`; testler `susKatalogu.test.js`, `e2e/katalog|duzenle.spec.js`.
- Dekor: `src/dekor/` → `alanlar.js` (`ALANLAR`, `IZGARA`, `BOYLAR`, `PENCERE_ICI`), `yerlesimKurallari.js` (`konumOner`, `yerlesebilirMi`, `yerlestir`, `susKonumu`), `DuzenleSahnesi.js`; `susOnizle` (susCiz.js); testler `yerlesim.test.js`, `e2e/duzenle.spec.js`, `e2e/yerlesim.spec.js`.
- Yeni eşyalar: veri `src/veri/yeniEsyalar/<grup>.js` (+ `kisayollar`), çizim `src/yeniEsyalar/<grup>Ciz.js` (`YENI_CIZIMLER`: kucuk, teslim, run/sil gövdesi), hikâye `DALGA_ESYALARI`; istasyon kancaları `runCiz({ozel})`, `silCiz({ozel})`, `esya.dikis`, `tasYuvasi`, `govde.sivi`, `ISIK_KAPLARI`; raf `RAF_YUVA_SAYISI` 12.
- Arka oda: `src/dekor/oda.js` (`ODA`, `ODA_ALANLARI`, `ZEMIN_ARKA` 84 / `ZEMIN_ON` 124 (alanın `taban`ı), `DERINLIK_ARASI` 8, `cizimSirasi`, `ODA_FIYATI` 60, `odaAlanlari(dukkan)`, `odayiAc`, `alanlariBirlestir`), `dukkan.genisleme`, `dukkanAlanlari` (oda + raf yüzeyi = `ekAlanlar`); çizim `tezgah/odaCiz.js`; bakışlar `bakis.BAKIS {x,y}` (oda x 1600); 90° dönüş `yerlesim[id].yon` 0-3, `susGorunumu`, `donerMi`, `sonrakiYon`, çizim `donusCiz.js` ← `donus_cizim.py`; testler `oda.test.js`, `e2e/oda.spec.js`.
