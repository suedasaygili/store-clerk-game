# Oyun (Phaser 4)

## En kolay deneme
Claude'un yayınladığı bağlantıyı aç: https://claude.ai/artifact/LB2yB6KRwswbyPkQxwMWdk
(Kurulum gerekmez. Phaser'ı internetten, jsDelivr'den yükler.)

**Doğrudan bir ekranı denemek:** Tezgâh'taki "Deneme kısayolları" düğmeleri (İncele, Sabitle, Onar, Parlat, Ayak, Teslim, Rün) o ekranı, önceki adımlar bitmiş hâlde açar. Kendi bilgisayarında adrese `?ekran=parlat` (ya da `#ekran=parlat`) eklemek de aynı işi yapar.

## Kendi bilgisayarında çalıştırma
1. Node.js kur (https://nodejs.org, "LTS" sürümü). Bir kez yapılır.
2. Depoyu indir ve bu klasöre gir: `cd store-clerk-game/oyun`
3. `npm install` (bir kez)
4. `npm run dev` → terminalde çıkan `http://localhost:5173` adresini tarayıcıda aç.

## Testler
- `npm test` → kurallar (Vitest)
- `npx playwright install chromium` (bir kez), sonra `npm run e2e` → tarayıcı testleri

## Yayın klasörü (Claude için not)
Bağlantıdaki sürüm Vite olmadan çalışır: `index.html` + `src/` olduğu gibi, `phaser` bir import map ile
`https://cdn.jsdelivr.net/npm/phaser@4.2.1/dist/phaser.esm.min.js` adresinden gelir.
