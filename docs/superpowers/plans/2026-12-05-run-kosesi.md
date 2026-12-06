# Rün köşesi + koruyucu tılsım — uygulama planı

Tasarım: `docs/superpowers/specs/2026-12-05-run-kosesi-design.md`. Her görevde önce test (kırmızı görülür), sonra kod, sonra ilgili testlerin hepsi.

## Görev 1 · Eşyaya özel akış, müşteri sırası, rün köşesi açık (Vitest)
- `veri/esyalar.js`: `KRISTAL_KURE.akis` (7 adım, sahne + ad), `KORUYUCU_TILSIM` (id, ad, musteriSozu, mutluSoz, teslimSatirlari, akis 3 adım), `MUSTERILER`, `siradakiEsya(esya)`.
- `kalip/adimCubugu.js`: `adimDurumlari(etkin, adet = 7)`, `akisAdlari(esya)`, `akisKomsulari(esya, sahne)` → `{ adim, onceki, sonraki }`.
- `tezgahKurallari.js`: rün köşesi `acik: true`; `tezgahIletisi` sonraki adımın adını alır.
- `teslimKurallari.js`: `musteriTepkisi(hasarlar, esya)` mutlu sözü eşyadan; `teslimSatirlari(hasarlar, esya)`.

## Görev 2 · Rün kuralları (Vitest) — `aletler/run/runKurallari.js`
- `RUN = { kalemYaricap: 22, parcaAraligi: 12 }`, `TILSIM_MERKEZ`, `RUNLER` (3 rün, çizgiler yerel koordinatta).
- `runParcalari(runler)` → düz liste `{ x, y, run, cizgi, bas }` (çizgi sırasıyla, baştan sona).
- `runSur(dolanlar, parcalar, onceki, simdiki)`: yalnızca sıradaki parça (dolanların sayısı) yola değerse eklenir, döngüyle devam eder.
- `siradakiParca`, `runIlerleme`, `runBittiMi`, `runSatirlari` (rün başına ✓/…), `yanlisYerdeMi` (ileti için: başka bir dolmamış parçaya değiyor ama sıradakine değil).

## Görev 3 · Durum ve kısayol (Vitest)
- `oyunDurumu.js`: `run: { dolanlar: [] }`, `runGuncelle`.
- `hazirDurumlar.js`: `EKRANLAR.run = 'Run'`, `EKRAN_ESYASI.run = KORUYUCU_TILSIM`; `hazirDurum('run')` tılsımı alınmış verir. `main.js` adresteki kısayolda eşyayı buradan alır.

## Görev 4 · Ortak ekranlar akıştan okur (Playwright)
- `AletEkrani`: adım çubuğu `akisAdlari(esya)`; sahne akışta varsa `adim` akıştan.
- Tezgâh: İleri = akıştaki 2. sahne; pencere/tepside eşyanın küçük resmi (küre ya da tılsım); rün köşesi açık ve aletleri çizili.
- Teslim: Geri = akışta önceki; tılsımda tılsım çizilir; "Yeni müşteri ›" `siradakiEsya`.
- Kısayollar 4 sütun.

## Görev 5 · Rün ekranı (Playwright) — `RunSahnesi.js`, `runCiz.js`
- Çizim: keçe, bronz tılsım, sönük rünler, yanan parçalar, sıradaki başlangıç noktası + yön, rün kalemi (masada/elde).
- Etkileşim: kalemi al/bırak (keçede tıklanan yere), basılı sür (`runSur`), alandan çıkınca bırak, eli boşken "Önce rün kalemini al", yanlış yerde "Parlayan noktadan başla".
- Panel: RÜNLER satırları, çubuk + yüzde, ileti. Bitince "Teslim et ›".

## Görev 6 · Bütün oyun: kristal küre → Teslim → Yeni müşteri → tılsım → Teslim → kristal küre (Playwright), deneme sayfası, MEMORY.md, PR.
