# Arşiv 20 — Oturum 29-31 (2026-12-11)

MEMORY.md 25 KB'ı geçince buraya taşınan satırlar.

- 🧪 **TEST EDİLMEDİ** Arka oda (Oturum 24): `?ekran=oda`; tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** Alet yükseltmesi: `?ekran=alet-katalog`; tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** Hediye paketi: `?ekran=paket`; tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** Çatı katı: `?ekran=cati`; tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** Yan duvarlara süs (Oturum 27; 2026-12-11 yan duvarlar uzadı): `?ekran=yan-duvar`; tam satır `arsiv-19-oturum-27-28.md`.
- 🧪 **TEST EDİLMEDİ** Gitar + Cadılar koltukları: `?ekran=gitar-koltuk`; tam satır `arsiv-19-oturum-27-28.md`.
### 2026-12-11 — Oturum 29: Müşteri hatırlaması (dal `claude/project-thread-l7heqw`)
- Herkese türüne göre ad; teslim deftere yazılır, yeni dalgada bazıları geri gelip geçen tamiri anar; özel müşteriler Teslim'de anar. Köpek ve kurbağa ✅.
- Ek: pencere balonu (PR 47).
- Sıradaki adım: Sueda `?ekran=donen-musteri` ve pencere balonunu dener, adları ve sözleri beğenmezse söyler.
- Son test sayıları (Oturum 30): Vitest 937/937, tam e2e yeşil (yeniRun/yeniMetal/parlat/kısayol ~11 test 6 işçide yalnız 30 sn sınırında; `--timeout 120000` ile geçer); önceki (Oturum 29): Vitest 928/928; e2e hatırlama/teslim/kısayol/tezgâh/müşteri/eşya akışı ve 9 alet dosyası 155/155; tam Playwright koşulmadı (Oturum 24b: 438/444, yeniRun/yeniMetal 30 sn sınırı, main'de de).

## Test dersleri ve kararlar (tam satırlar)
- **Titizlik** (2. mekanik): oyuncu sözden anlar (titiz "İz istemem, lütfen dikkatli ol!", rahat "Ufak bir iz dert değil."); Teslim eşikleri rahat 2/4, normal 0/2, titiz 0/1 ✅.
- **Pencere balonu** (Sueda 2026-12-11 "penceredeyken de balonda yazsın"): eşyasını uzatan müşterinin fiş sözü pencerenin solunda balonda; ilk gelişte 7 sn, sonra fare/parmak müşterinin üstündeyken (duvardaki süsleri kapatmasın, Claude'un kararı).
- Dokunmatik e2e: `page.touchscreen.tap` pointermove üretmez (kaydırma hatası yeşil yandı); parmak kaydırmayı CDP `Input.dispatchTouchEvent` ile yap. Ekran klavyesi = `page.keyboard.insertText`.
- Yan duvar süsü sıkışık çizilir (bazı pikseller ekrana düşmez): e2e renk denetiminde `egikTestNoktasi` kullan, `test` pikseline körü körüne bakma.
- Tezgâh'ta `dk.*Kutusu` dünya koordinatı; ekran = `scene.ek(k)` (üst çubuk 72 px kaydırır), e2e fare hareketinde `ek` kullan.
- Fiş kâğıdı dar (Tezgâh): fişe yazı eklerken en kötü birleşimi (en uzun ad + baş + titizlik, her eşya) e2e'de ölç (`hatirlama.spec.js`); özel müşteri sözleri zaten uzun.
- Telefon denetimi: `npm run e2e:dokunmatik` bütün e2e'yi parmakla koşar (hover, sağ tık, teker yok). Fareye özgü kırmızılar beklenir (bakma, teker, sağ tık, incele.spec, 30 sn zincirleri).
