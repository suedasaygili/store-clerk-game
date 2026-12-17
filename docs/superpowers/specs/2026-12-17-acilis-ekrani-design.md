# Açılış ekranı — tasarım (2026-12-17)

Sueda "Broken, Repair!" oyununun açılışını beğendi; kendi tarzımızda yapıldı (çizimler kopyalanmadı). Taslaklar
proje klasöründe `acilis-ekrani/` (Sueda: "beğendim baya iyi olmuş").

## Akış
1. **İmza** (~3,6 sn): koyu zeminde "Mostly Unbroken". Yazı belirir → "Unbroken" ortasından çatlar (mavi beyaz,
   oyundaki çatlak rengi) → çatlak amberle dikilir (Onar'daki dikiş rengi) → kaybolur. Altında "büyülü bir tamir dükkânı".
   Tıklama ya da tuş imzayı geçer.
2. **Ana menü**: solda iki satırlık logo, menü (Yeni oyun, Devam et, Ayarlar, Emeği geçenler), TR | EN, en altta sürüm.
   Sağda kemerli dükkân penceresinden gece vakti uzatılan çatlak kristal küre; fare küreye gelince çatlak parlar.
   Seçili satır amber, başında "›"; ok tuşları + Enter da çalışır.

## Menü
- **Yeni oyun**: Tezgâh'ı yeni oyun durumuyla açar (ilk gün rehberi kendiliğinden başlar).
- **Devam et**: kayıt sistemi henüz yok → soluk, tıklanınca "Henüz kayıtlı oyun yok" (ceza yok, yönlendirme var).
- **Ayarlar**: küçük panel; Ses ve müzik Açık/Kapalı (M tuşu ile aynı ayar). Kapat.
- **Emeği geçenler**: küçük panel; Kapat.
- **TR | EN**: dili değiştirir, menü yeniden çizilir (imza tekrar oynamaz).

## Kurallar
- Açılış yalnız düz adreste görünür; `?ekran=` / `?dalga=` kısayolları doğrudan açar. `?ekran=acilis` menüyü açar.
- Playtest sayfasında giriş kartı açıkken imza beklemede durur, kart kapanınca başlar.
- e2e testleri açılışı atlar (`window.__acilisiAtla`); `acilis.spec.js` açar.
- Sürüm: `src/surum.js` (`SURUM_YOK`), yayın iş akışı commit kısaltmasını yazar.

## Kod
`src/acilis/acilisKurallari.js` (saf: zaman çizelgesi, çatlak yolu, logo bölme, menü gezinme, küre üstü),
`acilisCiz.js` (piksel çizim: logo, pencere, küre), `AcilisSahnesi.js`; testler `acilis.test.js`, `e2e/acilis.spec.js`.
