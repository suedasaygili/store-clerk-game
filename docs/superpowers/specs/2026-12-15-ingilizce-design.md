# İngilizce dil seçeneği — tasarım (2026-12-15)

Sueda (2026-12-12): "Oyuna İngilizce eklemek de gerekebilir, böylece kitleyi arttırırız."

## Karar
- **Kaynak Türkçe kalır.** Oyunda ~1900 Türkçe yazı 150 dosyaya dağılmış. Hepsini anahtara çevirmek yerine Türkçe metnin
  kendisi sözlük anahtarı: `src/dil/en/*.js` → `{ 'Türkçe': 'English' }`.
- **Tek noktadan çeviri.** `src/dil/etkinDil.js` Phaser'ın `Text.setText`'ini yamar; İngilizce seçiliyse her yazı ekrana
  çıkmadan çevrilir. Sahne kodu değişmez, yeni yazı eklemek = Türkçe yaz + sözlüğe satır ekle.
- **Çevirmen** (`src/dil/dil.js`, saf JS): tam eşleşme → kalıp (`'Ödeme: +{n}'`) → satır satır → cümle öbekleri
  (müşteri fişi birkaç sözün birleşimi). Kalıpta `{ad:k}` ilk harfi küçültür ("the {ad:k}"), `{tur:a}` "a/an" ekler,
  `{_ad}` oyuncunun yazdığı ismi aynen geçirir, `{n}/{a}/{b}/{i}` yalnız sayı yakalar. Bulunamayan parça Türkçe kalır
  ve `window.__dil.eksikler()` listesine düşer.
- **Dil nasıl seçilir:** adres `?dil=en|tr` → kayıtlı seçim (`localStorage.dil`) → tarayıcı dili (Türkçe değilse
  İngilizce; yabancı oyuncu doğrudan İngilizce görür). Tezgâh'ın üst çubuğunda "TR | EN" düğmesi (seçim kaydedilir,
  sahne yeniden çizilir, oyun durumu kalır); playtest giriş kartında "Türkçe | English".
- **Uzun İngilizce:** Tezgâh şeridindeki ileti sığmazsa yazı küçülür, en küçükte iki satıra iner (`kalip/sigdir.js`).

## Testler
- `testler/dil.test.js`: çevirmen kuralları, dil seçimi, bölümler arası çakışma, kalıp yer tutucuları.
- `testler/dilKapsami.test.js`: veri dosyalarındaki (eşya, müşteri, süs, söz…) her görünen yazının çevirisi var.
- `testler/e2e/dil.spec.js`: TR|EN düğmesi, seçimin kalması, durumun korunması, 50 deneme ekranında eksik çeviri yok,
  uzun ileti taşmaz.
- `DIL_TARAMA=1 npm run e2e`: bütün e2e testleri İngilizce koşar, oynanış sırasında çıkan çevrilmemiş yazılar
  `test-results/dil-eksikler.txt`'ye yazılır (yazı denetleyen testler bu kipte kırılır, amaç tarama).

## İngilizce yazım (yazım rehberinin İngilizce bölümü)
Türkçedeki kurallar geçerli: konuşur gibi, kısa, somut; tonlar ayrı insanlar. Çeviri kokan kalıp yok
("Please be informed", "Kindly"). Sözlük: tezgâh = bench, gelen/hazır tepsisi = in tray / ready tray, fiş = repair
ticket, sikke = coin, Düzenle = Decorate. Özel müşteri lakapları İngilizce (Ser Tüylü = Sir Fluffington, Morla Teyze =
Auntie Morla, Mırnav = Meowl); insan ve fantastik adlar aynen.
