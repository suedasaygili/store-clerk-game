# Arşiv 14 — Oturum 24b günlüğü (MEMORY.md 25 KB sınırı, 2026-12-09)

### 2026-12-09 — Oturum 24b: Evcil hayvan tasarımı (dal `claude/project-thread-tlbh99`, PR 37)
- Sueda: ortadaki yol, yardım = oyalama + sikke, tür = kedi/köpek/kurbağa seçimi; tasarım ve 10 görevlik plan yazıldı (kod yok).
- Görev 1-7 bitti: yatak/kap 4 yönlü, hâl makinesi, kedi kareleri, sevme (kalp), yeme, oyalama (pervazda 1,5 kat — Sueda "biraz küçük", dalgada 2), yatağa sikke (3 teslimde 1-3); Vitest 780/780, pet e2e 12/12 (tam e2e koşulmadı); görüntüler `kontroller/pet-*`.
- Görev 8-10: sahiplenme kartı (yatak alınınca, tür sekmeleri + renkler), köpek (sarkık kulak, dil), kurbağa (zıplama `PET.ZIPLA`, nilüfer yatak, büyülü parıltı); Vitest 798/798, pet e2e 18/18. Sueda: kurbağa benzemedi → önden yeniden çizildi; isim koyma eklendi.
- Sıradaki adım: Sueda `?ekran=sahiplen` ile köpek ve kurbağayı dener (kurbağa oturuşu küçük/kutumsu olabilir); beğenmediğini ❌ işaretle; sonra PR 37 birleşir.

## Evcil hayvan test dersleri (MEMORY.md'den taşındı)
- Derin zeminde süsün altı arka çizgideyse (84) hayvan onun "arkasına" giremez (y sınırı); yatakta uyuma için sıra özel kuralla + ön kenar ayrı katman.
- `?ekran=pet` müşteriyi sabırsız açar: 1 sn sonra kedi pencereye gider, odadaki hâl durur; oyalamayla ilgisiz testte `pet.oyalama = 2` yap.
- `kareBoya` '|' katman ayırıcısını düzleştiriyor (pet karelerinde katman yok); onaylı kedi/köpek görünüşü buna göre, düzeltme görünüşü bozar. Kurbağa katmansız çizildi.
- Phaser klavye kuyruğu aynı anda gönderilen sahte keydown'ları yineleyebiliyor: e2e'de harfleri 60 ms arayla gönder; Playwright `press('ı')` tanımıyor, `KeyboardEvent` gönder.
- 14×10 gibi küçük karede 1 px dış çizgi ince şekli yutar: gösterilecek parça en az 3 px olsun; `nokta` koordinatı tam sayı olmalı (kesirli nokta boyanmaz).
