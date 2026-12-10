# Arşiv 14 — Oturum 24b (evcil hayvan) günlüğü ve dersleri

## Günlük
### 2026-12-09 — Oturum 24b: Evcil hayvan tasarımı (dal `claude/project-thread-tlbh99`, PR 37)
- Sueda: ortadaki yol, yardım = oyalama + sikke, tür = kedi/köpek/kurbağa seçimi; tasarım ve 10 görevlik plan yazıldı (kod yok).
- Görev 1-7 bitti: yatak/kap 4 yönlü, hâl makinesi, kedi kareleri, sevme (kalp), yeme, oyalama (pervazda 1,5 kat — Sueda "biraz küçük", dalgada 2), yatağa sikke (3 teslimde 1-3); Vitest 780/780, pet e2e 12/12 (tam e2e koşulmadı); görüntüler `kontroller/pet-*`.
- Görev 8-10: sahiplenme kartı (yatak alınınca, tür sekmeleri + renkler), köpek (sarkık kulak, dil), kurbağa (zıplama `PET.ZIPLA`, nilüfer yatak, büyülü parıltı); Vitest 798/798, pet e2e 18/18. Sueda: kurbağa benzemedi → önden yeniden çizildi; isim koyma eklendi.
- Sıradaki adım: Sueda `?ekran=sahiplen` ile köpek ve kurbağayı dener (kurbağa oturuşu küçük/kutumsu olabilir); beğenmediğini ❌ işaretle; sonra PR 37 birleşir.

## Test dersleri (evcil hayvan, piksel kare)
- Derin zeminde süsün altı arka çizgideyse (84) hayvan onun "arkasına" giremez (y sınırı); yatakta uyuma için sıra özel kuralla + ön kenar ayrı katman.
- `?ekran=pet` müşteriyi sabırsız açar: 1 sn sonra kedi pencereye gider, odadaki hâl durur; oyalamayla ilgisiz testte `pet.oyalama = 2` yap.
- `kareBoya` '|' katman ayırıcısını düzleştiriyor (pet karelerinde katman yok); onaylı kedi/köpek görünüşü buna göre, düzeltme görünüşü bozar. Kurbağa katmansız çizildi.
- Phaser klavye kuyruğu aynı anda gönderilen sahte keydown'ları yineleyebiliyor: e2e'de harfleri 60 ms arayla gönder; Playwright `press('ı')` tanımıyor, `KeyboardEvent` gönder.
- 14×10 gibi küçük karede 1 px dış çizgi ince şekli yutar: gösterilecek parça en az 3 px olsun; `nokta` koordinatı tam sayı olmalı (kesirli nokta boyanmaz).
- 100+ dosyalı deneme bağlantısı: yayınlanan her dosya önce okunmalı; yerine GIF/ekran görüntüsü ya da Pages kullan.

## ✅ Küre aletleri kararları (MEMORY.md'den taşındı, Oturum 25)
- **İncele**: büyüteç + maske, küre **sürükleyerek döndürülür** (yalnız üstünden), bulunan kusur hep görünür.
- **Sabitle**: çeneler kusura basmasın, ped tak, kolu yeşil alanda bırak; gevşek → kayar, fazla → çatlak kalıcı büyür.
- **Onar**: basılı tutunca ısıt, ısıyı turuncuda tut; dal çatlağa maşayla parça; arkadaki çatlak için gevşet-çevir-yeniden sık; kapanan çatlak kısa parlar + amber dikiş.
- **Parlat**: bütün küre; bez eldeyken sürükle = ov, bez masadayken = çevir; alet tıklanan yere bırakılır; kalan toz silinmeden Teslim yok (C kararı); bölgede 0,25'in altındaki hafif toz sayılmaz ve çizilmez (`PARLAT.kalanToz`, Oturum 22).
- **Ayak**: ayrı ekran, tutkal kalemi, iz yok, zorlamasın. **Teslim**: yıldız yok, müşteri kalıcı izlere göre sözlü tepki (0 mutlu, 1-2 memnun, 3+ üzgün) ve altın sikke öder.

## ✅ Erken kararlar (MEMORY.md'den taşındı, Oturum 25)
- **Kristal küre çizimi**: kodla piksel piksel boyanır (sprite sheet değil); diğer eşyalar da aynı yöntemle.
- **Raf**: müşteri eşyayı uzatır → rafa → raftan seçilip gelen tepsisine. Hazır eşya elle alınıp müşteriye verilir.
- **Ana ekran iki bakış**: üstte pencere, altta tezgâh; tek sahne, kamera 400 ms kayar (↑↓/W S, düğme, fare tekerleği).
- **Eşya çizimi** (970woh dalı): 48 eşyanın piksel çizimi + köşe/bozukluk/iş akışı kataloğu `docs/esya-tasarim/` ✅ ("eşyalar hoş olmuş").
- **İksir şişesi önce** (Sueda kartta seçti): gövdesi küre gibi, aletler aynen; yeni tek mekanik Doldur. Ayna/düz eşyalar sonra.
- **Kusur bayrakları**: `onarilir`, `eksikParca`, `sikincaBuyur`, `kisaAd`, `onarNotu` (kimliğe bağlı kod yok); İleri/Geri düğmeleri akıştan (`'akis'`), son iş adımı "Hazır tepsisine ›".
