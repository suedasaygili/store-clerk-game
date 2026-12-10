# Alet yükseltmesi — uygulama planı

> Yürütme: Claude bu oturumda görevleri kendisi yapar (executing-plans). Her görevde önce test (kırmızı), sonra kod.

**Amaç:** Katalog'daki yeni "Alet" sekmesinden sikkeyle alınan üç yükseltme; alınca Rün, Sil, Parlat kolaylaşır.
**Yapı:** Veri `src/veri/yukseltmeler.js`; satın alma `dukkan.js`; kurallar isteğe bağlı `ayar` parametresi alır; sahneler `aletAyari(dukkan, alet)` verir.
**Tasarım:** `docs/superpowers/specs/2026-12-09-alet-yukseltmesi-design.md`

## Genel kısıtlar
- Değerler: altın kalem `kalemYaricap` 30 (64 sikke) · büyük sünger `yaricap` 42, `ovma` 100 (32 sikke) · ipek bez `surtunmeArtis` 0,0015 (64 sikke).
- Yükseltme yokken her kural bugünkü sabitle birebir aynı çalışır (eski testler değişmeden geçer).
- Ceza yok: yetmezse durum aynı, ileti "X için N sikke daha lazım".

## Gözden geçirme odağı
1. Yeni dalgada (`teslimEt` dalga sonu) `yukseltmeler` kaybolmamalı → Görev 2 testi.
2. Aynı yükseltmeyi iki kez almak sikke düşürmemeli → Görev 2 testi.
3. Eski kayıtta `yukseltmeler` alanı yok → `?? []` (Görev 2 testi: alansız dükkânda `aletAyari` varsayılanı verir).
4. Katalog'da "Alet" sekmesinden süs sekmesine dönünce süs kartları geri gelmeli → Görev 3 e2e.
5. Rün ekranına yeniden girişte kalem rengi/ayar korunmalı → Görev 4 e2e (`?ekran=altin-kalem`).

---

### Görev 1: Yükseltme verisi + `aletAyari`
**Dosyalar:** yeni `src/veri/yukseltmeler.js`, test `testler/yukseltmeler.test.js`
**Üretir:** `YUKSELTMELER: {id, ad, alet:'run'|'sil'|'parlat', aciklama, fiyat, ayar}[]`, `yukseltmeBul(id)`, `aletAyari(dukkan, alet, temel) → {...temel, ...alınan yükseltmenin ayarı}`.
- [ ] Test: üç id sırayla `['altin-kalem','buyuk-sunger','ipek-bez']`, fiyatlar 64/32/64; `aletAyari({}, 'run', RUN)` `toEqual(RUN)`; `aletAyari({yukseltmeler:['altin-kalem']}, 'run', RUN).kalemYaricap === 30` ve `parcaAraligi === RUN.parcaAraligi`.
- [ ] Kırmızıyı gör → kod → yeşil → commit.

### Görev 2: Satın alma ve taşıma (`dukkan.js`)
**Üretir:** `yukseltmeDurumu(durum, id) → 'alindi'|'alinabilir'|'pahali'`, `yukseltmeAl(durum, id) → { durum, ileti }`; `yeniDukkan` `yukseltmeler: []`; `teslimEt` yeni dalgada `yukseltmeler`'i taşır.
- [ ] Testler (`testler/yukseltmeAl.test.js`): 64 sikkeyle altın kalem → sikke 0, listede, ileti "Altın rün kalemi takıldı"; 10 sikkeyle → durum aynı, ileti "Altın rün kalemi için 54 sikke daha lazım"; ikinci alış sikke düşürmez; dalga sonu teslimden sonra liste korunur.
- [ ] Kırmızı → kod → yeşil → commit.

### Görev 3: Katalog "Alet" sekmesi + kısayol `alet-katalog`
**Dosyalar:** `TezgahSahnesi.js` (sekmeler `[...KATEGORILER, {id:'ALET', ad:'Alet'}]`, `katalogSayfasinaGec` ALET'te yükseltme kartları; düğme "Satın al ›"/"Takılı ✓"; kartta açıklama), kart resmi `src/veri/yukseltmeCiz.js` (`YUKSELTME_CIZIMLERI[id] = {w,h,ciz(px)}`), `hazirDurumlar.js` (`alet-katalog`: Tezgâh, 200 sikke, katalog açık, kategori ALET).
- [ ] e2e `testler/e2e/yukseltme.spec.js`: `?ekran=alet-katalog` → 3 kart; altın kalemin düğmesine tıkla → sikke 136, kart "Takılı ✓"; "Bitki" sekmesine geç → süs kartları geri.
- [ ] Vitest: `hazirDurum('alet-katalog')` sikke 200; her yükseltmenin çizimi var.
- [ ] Kırmızı → kod → yeşil → ekran görüntüsü `kontroller/yukseltme-katalog.png` → commit.

### Görev 4: Altın rün kalemi (Rün)
**Dosyalar:** `runKurallari.js` (`runSur(..., { baslatabilir, ayar = RUN })`, `yanlisYerdeMi(..., ayar = RUN)`; `yakinMi` ayardan okur), `RunSahnesi.js` (ayar dükkândan; kalem rengi altın; panelde "★ Altın rün kalemi"), `runCiz.js` (`kalemRengi` seçeneği), kısayol `altin-kalem`.
- [ ] Vitest: parçadan 26 px uzaktaki sürüş varsayılanda yakmaz, `ayar.kalemYaricap = 30` ile yakar.
- [ ] e2e: `?ekran=altin-kalem` panelde "★ Altın rün kalemi" yazısı.
- [ ] Kırmızı → kod → yeşil → commit.

### Görev 5: Büyük sünger (Sil)
**Dosyalar:** `silKurallari.js` (`silSur(asinma, hucreler, a, b, ayar = SIL)`), `SilSahnesi.js` (ayar; elde sünger 1,4 kat; panel satırı), kısayol `buyuk-sunger` (kolye Sil ekranı).
- [ ] Vitest: aynı 100 px ovma varsayılanda parçayı bitirmez, büyük süngerle bitirir.
- [ ] Kırmızı → kod → yeşil → commit.

### Görev 6: İpek bez (Parlat)
**Dosyalar:** `parlatKurallari.js` (`ov({...,  ayar = PARLAT })`), `ParlatSahnesi.js` (ayar; bez rengi açık; panel satırı), kısayol `ipek-bez`.
- [ ] Vitest: aynı ovmada sürtünme artışı ipek bezde 0,0015/px.
- [ ] Kırmızı → kod → yeşil → commit.

### Görev 7: Doğrulama ve teslim
- [ ] Tüm Vitest; ilgili e2e dosyaları (yukseltme, run, sil/kolye, parlat, katalog).
- [ ] Ekran görüntüleri `kontroller/yukseltme-*.png`; MEMORY.md güncelle; PR.
