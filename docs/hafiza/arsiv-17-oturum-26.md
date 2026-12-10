# Arşiv 17 — 2026-12-10 (Oturum 26) MEMORY.md'den taşınan test dersleri

MEMORY.md 25 KB sınırını geçince bu satırlar buraya taşındı (kısaltılmadan).

- Sürükleme mekaniğinde baştan sor: "fare alandan çıkınca ne olur?", "iki hücre arasındaki boşluğa denk gelirse?", "yol başlangıca değerse?".
- Sil › Rün › Teslim zincirli yeni eşya e2e'leri (asa, ayna, maske, cep) 30 sn sınırında: main'de de düşüyor; `test.setTimeout` ile süre ver ya da zinciri kısalt.
- Döngü sınırını döngüde küçülen diziden okuma (`i < d.pencere.length`): "yeni dalgada korunur" testi yeni dalgaya hiç varmadan yeşil yandı; `while (pencere.length)` + önce `toEqual([])`.
- Dosya dosya ya da paralel e2e'de her worktree'ye ayrı port (`pw-yerel.config.js`); Playwright çalışırken `src` düzenleme (sayfa yeniden yüklenir, zaman aşımı). Tam e2e ~28 dk: arka planda `--reporter=line` ile dosyaya yaz.
- Yeni `EKRANLAR` kısayolu eklerken `src/sahneler/kisayollar.js` ADLAR'a da ad ekle (kisayol.spec artık ad ve üst sınırı denetler).
- Mini oyun tıklama kuralında bekleyen durumdaki öğeye tıklamayı da test et (Kristal hafıza: bekleyen yanlış çiftin kartı yok sayılıyordu; e2e yakaladı, önce kapat sonra denetle).
