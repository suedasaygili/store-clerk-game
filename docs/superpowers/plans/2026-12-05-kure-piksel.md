# Kristal Küre Piksel Çizimi — Uygulama Planı

**Hedef:** Yer tutucu küreyi, dönmeye uyumlu piksel sanat küreyle değiştirmek.
**Tasarım:** `docs/superpowers/specs/2026-12-05-kure-piksel-design.md`

## Görev 1: Saf piksel fonksiyonları (Vitest, önce test)
- `src/aletler/incele/pikselSanat.js`: `PALET`, `bayer(x, y) -> 0..1`, `pikselCizgisi(a, b) -> {x,y}[]` (Bresenham), `kureyiBoya(yaricap, aci) -> Uint8Array` (palet indeksleri; dışı 0 = saydam).
- Testler: çizgi uçları dahil ve kesintisiz; kürenin dışı saydam; kontur pikseli kontur rengi; ışıklı taraf (sol üst) gölgeli taraftan açık; parlama dönmez (0° ve 90°'de aynı); sis döner (bir açıda farklı); en fazla 16 renk.

## Görev 2: Sahnede kullanma
- `kureCiz.js`: keçe + ayak tek seferlik piksel tuvali (200×140), küre tuvali (her dönüşte yeniden boyanır), çatlak katmanları piksel tuvali.
- Mevcut tarayıcı testleri (36) yeşil kalmalı; çatlak merkez rengi `#e8f4ff` korunur.
- Ekran görüntüsü kontrolü, deneme bağlantısı güncellemesi, MEMORY.
