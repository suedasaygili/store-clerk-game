# Büyülü pelerin + Dikiş (kısa tasarım + plan)

Tarih: 2026-12-06 · Durum: 🌙 Sueda yokken Claude'un önerisiyle (Sueda: "tüm kararlarda senin önerdiğini kullanabilirsin"); sabah bakılacak.

## Neden
Katalogdaki önerilen sıranın 3. maddesi: **Dikiş** kâğıt ve kumaş köşesini açar ve 8 eşyanın yolunu açar. Pelerin yalnız Dikiş isteyen en sade eşya.

## Yaklaşımlar
1. **Zikzak dikiş, noktadan noktaya** ✅ (katalogdaki fikir): yırtığın iki yanında delikler; iğneyle sırayla karşı taraftaki bir sonraki deliğe tıkla. Rün'deki "noktadan noktaya" alışkanlığına yakın, kolay öğrenilir.
2. Basılı tutup ipliği germe (fazla gerince kumaş büzülür): ayrı bir mekanik (Ger) olarak katalogda var; şimdi karıştırmıyoruz.
3. Serbest çizgiyle dikmek: ölçmesi ve test etmesi zor, "aşırı zorlama yok" ilkesine ters.

## Oynanış
- **Müşteri:** Büyülü pelerin, kâğıt ve kumaş köşesi (artık açık). Söz: "Yırtıldı, görünmezlik yarım çalışıyor." Akış: Gelen › Dikiş › Hazır.
- **Ekran (Dikiş):** keçede koyu mavi pelerin, ortasında dikey yırtık. Yırtığın solunda ve sağında 5'er delik (üstten aşağı). Masada iğne ve gümüş iplik makarası.
- **Hazırlık:** iğneye tıkla (alırsın), makaraya tıkla (iplik geçer). İpliksiz iğneyle deliğe tıklamak dikmez, ileti "Önce iğneye iplik geçir" (ceza yok). İğne eldeyken keçeye tıklamak iğneyi bırakır.
- **Dikiş sırası:** Sol 1 › Sağ 1 › Sol 2 › Sağ 2 … › Sağ 5 (zikzak). Sıradaki delik hafif parlar mı? **Hayır** (Claude'un kararı): yalnız ilk delik parlar; sonrası kuraldan bulunur, beceri bu.
- **Yanlış tık:** aynı taraftaki ya da yukarıdaki bir deliğe tıklamak dikmez, ileti "Dikiş karşı tarafa, bir aşağıya geçmeli" (ceza yok, kural hatası değil yön hatası).
- **Beceri hatası (kalıcı):** karşı tarafta bir deliği **atlayarak** daha aşağıya dikmek: dikiş uzun ve gevşek olur, `{ tur: 'gevsek' }` izi; atlanan delik boş kalır, sıra oradan sürer. Teslimde müşteri: "Dikişlerden biri gevşek duruyor."
- **Bitti:** Sağ 5'e ulaşınca (son delik). İleri "Hazır tepsisine ›". Panelde: İplik (var/yok), Dikiş (k/9).

## Tezgâh
- Kâğıt ve kumaş köşesi açılır (kilit kalkar). Köşede iğne yastığı + makara; tıklayınca Dikiş açılır, diğer eşyalarda "… iğne kullanılmaz".
- 5. müşteri: pelerin. Kısayol `?ekran=dikis`.

## Plan (her görevde önce kırmızı test, kod, bilerek boz, commit)
1. **Kurallar** `src/aletler/dikis/dikisKurallari.js`: `DELIKLER` (sol/sağ × 5), `siradaki(dikis)`, `dik(dikis, delik) → { dikis, hasar, ileti }`, `dikisBittiMi`. Durum `dikis: { iplik: false, dikilenler: [] }`, `dikisGuncelle`. GOZLEM 'gevsek'. Vitest.
2. **Veri/köşe/kısayol:** `BUYULU_PELERIN` (`kose: 'kagit'`, `cizim: 'pelerin'`), MUSTERILER 5, `KOSELER.kagit.acik = true`, `EKRANLAR.dikis`, `BITMIS.Dikis`, `ALET_ADI.Dikis = 'iğne'`. Pencere listesi testleri 5'e.
3. **Ekran** `dikisCiz.js`, `DikisSahnesi.js` (key 'Dikis', adım 2, geri/ileri 'akis'). e2e `dikis.spec.js`.
4. **Tezgâh + Teslim:** köşe çizimi (iğne yastığı, makara) + alet kutusu, küçük pelerin simgesi, Teslim çizimi.
5. Bütün testler, deneme bağlantısı, MEMORY.md ("Sabah bakılacak" satırları).

## Kapsam dışı
İplik gerginliği (Ger), birden çok yırtık, renkli iplik seçimi.
