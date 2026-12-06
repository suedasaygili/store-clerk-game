# Büyülü kalkan + Çekiç (kısa tasarım + plan)

Tarih: 2026-12-06 · Durum: 🌙 Sueda yokken Claude'un önerisiyle; sabah bakılacak.

## Neden
Katalogdaki önerilen sıranın 4. maddesi: **Çekiç** metal ve mekanik köşesini açar (kalkan, zırh, çan, kazan). Güç çubuğu Sabitle'deki sıkma gücüne benzediği için öğrenmesi kolay. Kalkan yalnız Çekiç isteyen en sade eşya.

## Yaklaşımlar
1. **Basılı tut, güç dolsun, bırakınca vur** ✅: göçüğün kenarındaki 6 noktaya tek tek; yeşil bantta bırakmak düzeltir. Doldur'daki "doğru anda bırak" alışkanlığına yakın.
2. Sabitle gibi kolu aşağı çekerek güç ayarlamak: bir eşyada iki farklı güç hareketi kafa karıştırır.
3. Ritimle vurmak (zamanlama): ayrı bir beceri, ses/animasyon ister; şimdilik değil.

## Oynanış
- **Müşteri:** Büyülü kalkan, metal ve mekanik köşesi (artık açık). Söz: "Ortası göçtü." Akış: Gelen › Çekiç › Hazır.
- **Ekran:** örsün üstünde yuvarlak gümüş kalkan; ortasında koyu göçük, kenarında 6 işaretli nokta. Masada çekiç.
- **Hazırlık:** çekice tıkla (al). Çekiç elde değilken noktaya basmak bir şey yapmaz, ileti "Önce çekici al". Çekiç eldeyken keçeye tıklamak bırakır.
- **Vuruş:** çekiç eldeyken bir noktaya basılı tut: güç 1 saniyede dolar (panelde çubuk, yeşil bant %45–70). Bırakınca vurulur.
  - Hafif (< %45): nokta düzelmez, ileti "Hafif kaldı: biraz daha uzun tut" (ceza yok).
  - Bantta: nokta düzelir.
  - Sert (> %70): nokta düzelir ama **kalıcı çekiç izi** `{ tur: 'cekic-izi' }`, ileti "Çok sert: göçük düzeldi ama çekiç izi kaldı". Teslimde: "Kalkanda çekiç izleri var."
  - Düzelmiş noktaya vurmak: ileti "Bu nokta düzeldi, başka noktaya vur", iz yok.
- **Bitti:** 6 nokta düzelince İleri "Hazır tepsisine ›".

## Tezgâh
Metal ve mekanik köşesi açılır; köşede çekiç + küçük örs; tıklayınca Çekiç ekranı. 6. müşteri: kalkan. Kısayol `?ekran=cekic`.

## Plan (her görevde önce kırmızı test, kod, bilerek boz, commit)
1. Kurallar `src/aletler/cekic/cekicKurallari.js`: `CEKIC = { dolma: 1, bant: { alt: 0.45, ust: 0.7 } }`, `NOKTA_SAYISI = 6`, `gucHesapla(saniye)`, `vur(cekic, i, guc) → { cekic, hasar, ileti }`, `cekicBittiMi`. Durum `cekic: { duzelenler: [] }`. GOZLEM 'cekic-izi'.
2. Veri/köşe/kısayol: `BUYULU_KALKAN` (`kose: 'mekanik'`, `cizim: 'kalkan'`), 6. müşteri, köşe açık, `EKRANLAR.cekic`, `ALET_ADI.Cekic = 'çekiç'`.
3. Ekran `cekicCiz.js`, `CekicSahnesi.js` (gerçek süre `rawDelta`, en çok 100 ms). e2e `cekic.spec.js`.
4. Tezgâh (çekiç + örs, küçük kalkan) ve Teslim.
5. Bütün testler, deneme bağlantısı, MEMORY.md.
