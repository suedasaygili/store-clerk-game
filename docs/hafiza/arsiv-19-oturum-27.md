# Arşiv 19: Oturum 27 günlüğü (MEMORY.md'den taşındı, 2026-12-11)

### 2026-12-10 — Oturum 27: Yan duvarlara süs (dal `claude/project-thread-uxj1vo`)
- Oda ve çatının yan duvarları Düzenle'de süslenir (perspektifli çizim, aynı yerleşim kuralları); Tezgâh'ta da görünür; kısayol `?ekran=yan-duvar`.
- Düzeltme (2026-12-11): Sueda'nın isteğiyle oda yan duvarları uzadı (arka duvar daraldı); merdivenin arkasında da süs yeri açıldı.
- Sıradaki adım: Sueda `?ekran=yan-duvar` ile dener; sonra önceki bekleyenler.


## Test/ortam dersleri (MEMORY.md'den taşındı)
- Dokunmatik e2e: `page.touchscreen.tap` pointermove üretmez (kaydırma hatası yeşil yandı); parmak kaydırmayı CDP `Input.dispatchTouchEvent` ile yap. Ekran klavyesi = `page.keyboard.insertText`.
- Yayın önbelleği: Pages dosyaları 10 dk önbellekte; yayın artık `src-<commit>/` klasörüne gider, giriş kartı "Sürüm abc1234" gösterir: Sueda'nın gördüğü sürümü önce buradan doğrula.
- Yan duvar süsü sıkışık çizilir (bazı pikseller ekrana düşmez): e2e renk denetiminde `egikTestNoktasi` kullan, `test` pikseline körü körüne bakma.
- Telefon denetimi: `npm run e2e:dokunmatik` bütün e2e'yi parmakla koşar (hover, sağ tık, teker yok). Fareye özgü kırmızılar beklenir (bakma, teker, sağ tık, incele.spec, 30 sn zincirleri).
- "Found another Vite dev process" → kendi Vite'ını kapat / `pkill -f vite`. Uzun e2e komutlarını böl ya da `timeout` ver. Arka planda `git stash` ile test çalıştırma.
- Vitest `console.log`'u göstermiyor: saf modüle hızlı bakış için `node --input-type=module -e "import …"`.
