# Arşiv 10 — Oturum 21 ve MEMORY.md'den taşınan test dersleri (2026-12-08)

## Taşınan test dersleri (e2e / yazı / Teslim)
- Uzun sürükleme e2e testleri 30 sn'yi aşabilir: gereken en az hareketi hesapla, `--repeat-each 3` ile kararlılığı sına.
- Hız ölçen sürükleme testinde fare noktalarını önceden hesapla: hareketler arasındaki `evaluate` yük altında süreyi uzatır (hızlı çevirme testi tam pakette kırıldı).
- Pixelify Sans "fl"yi bitişik (ligatür) çiziyor: "flaması" "Aaması" okundu; adlarda "fl" kullanma ya da ekran görüntüsüyle bak.
- Teslim paneline satır eklemek her eşyanın Teslim testini kırar (`panelYazilari` `toEqual`, 6 dosya): eklerken hepsini birlikte güncelle.
- Yeni eşya, pencere listesini/sırayı (+N) sabit yazan ~15 testi kırar: listeyi `MUSTERILER`'den kur, `dukkan`'ı `toMatchObject` ile karşılaştır; müşteri tonu yüzünden Teslim/fiş sözünü `toContain` ile sına.

## Oturum günlüğü
### 2026-12-08 — Oturum 21: GitHub Pages yayını (dal `claude/project-thread-bhoft2`)
- `yayinla.yml`: main'e birleşince Vitest → playtest sayfası Pages'e; yerelde alt yol (`/store-clerk-game/`) Playwright ile denendi (jsDelivr kapalı olduğundan `page.route` ile yerel Phaser).
- Sıradaki adım: Sueda Settings › Pages › Source = GitHub Actions seçer; sonra zemin alanı / dükkân genişletme.
