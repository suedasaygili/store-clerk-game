# Müşteri tipleri · 2. adım: titizlik — uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Teslim tepkisinin eşikleri müşterinin titizliğine göre değişir; titiz/rahat müşteri bunu fişteki sözüyle belli eder.

**Architecture:** Titizlik tip verisinden hesaplanır (`musteriTipleri.js`, saf). `musteriTepkisi` üçüncü parametre olarak titizliği alır. Fiş yazısı (Tezgâh fişi ve iş ekranlarının fişi) müşterinin sözüne titizlik cümlesini ekler.

**Tech Stack:** Phaser 4, düz JS, Vitest, Playwright (`PW_CHROMIUM=/opt/pw-browsers/chromium`).

**Spec:** `docs/superpowers/specs/2026-12-06-musteri-titizlik-design.md`

## Global Constraints
- Eşikler: rahat 0-2 mutlu / 3-4 memnun / 5+ üzgün; normal 0 / 1-2 / 3+ (bugünkü, değişmez); titiz 0 / 1 / 2+.
- Titiz meslekler: soylu, simyaci, buyucu, demirci. Rahat: gezgin, bahcivan, okcu, yabanci. Diğerleri normal. Ork ve goblin bir basamak rahata, cüce ve elf bir basamak titize (sınırda kalır).
- Fiş cümleleri: titiz "İz istemem, lütfen dikkatli ol!", rahat "Ufak bir iz dert değil."; normal cümle eklemez.
- Rahat müşteri izli ama mutluysa gözlem söylemez.
- Ceza yok: titizlik yalnız söz ve yüzü etkiler.

## Review Focus
1. Kısayol ve eski durumda (müşteri kaydı yok) varsayılan İnsan · Gezgin rahattır; Teslim çökmeden rahat eşikleri kullanır. (Görev 2 e2e)
2. Titizlik eşyayı getiren müşteriden okunur, penceredeki o anki müşteriden değil. (Görev 2 e2e: tılsımın müşterisi pencerede beklerken kürenin teslimi)
3. Fiş cümlesi Tezgâh fişinde ve iş ekranlarının fişinde aynı. (Görev 3)
4. Uzun söz + cümle fiş kâğıdından taşmamalı (Tezgâh fişi dar). (Görev 3 ekran görüntüsü)
5. Rahat müşteri 1-2 izde "mutlu" sözünü söyler, gözlem eklemez. (Görev 2 Vitest)

---

### Görev 1: Titizlik verisi
**Files:** Modify `oyun/src/veri/musteriTipleri.js`; Test `oyun/testler/musteriTipleri.test.js`
**Produces:** `TITIZLIKLER = ['rahat', 'normal', 'titiz']`, `titizlik(tipId) → 'rahat'|'normal'|'titiz'` (bilinmeyen tip → varsayılan tipin titizliği).
- [ ] Kırmızı test: `titizlik('insan-soylu')` 'titiz', `titizlik('insan-gezgin')` 'rahat', `titizlik('insan-cadi')` 'normal', `titizlik('ork-soylu')` 'normal', `titizlik('ork-cadi')` 'rahat', `titizlik('ork-gezgin')` 'rahat' (sınır), `titizlik('cuce-cadi')` 'titiz', `titizlik('elf-simyaci')` 'titiz' (sınır), `titizlik('cuce-gezgin')` 'normal'; 130 tipin her birinde üç değerden biri ve üç değerin üçü de en az 20 tipte.
- [ ] FAIL gör → uygula → PASS → commit `Müşteri titizliği: veri`.

### Görev 2: Teslim eşikleri
**Files:** Modify `oyun/src/aletler/teslim/teslimKurallari.js`, `oyun/src/aletler/teslim/TeslimSahnesi.js`; Test `oyun/testler/teslimKurallari.test.js`, `oyun/testler/e2e/teslim.spec.js`
**Consumes:** `titizlik` (Görev 1), `musteriOf` (dukkan.js).
**Produces:** `musteriTepkisi(hasarlar, esya, titizlik = 'normal')`; Teslim sahnesinde `musteriTitizligi`.
- [ ] Kırmızı Vitest: titiz 1 iz → memnun, 2 → üzgün; rahat 2 iz → `{ ruh: 'mutlu', sozler: [esya.mutluSoz] }`, 3 → memnun, 4 → memnun, 5 → üzgün; normal eski testler değişmeden geçer.
- [ ] Kırmızı e2e: `?ekran=teslim` sonra durumda `musteriler['kristal-kure'] = { tip: 'insan-soylu', varyant: 0 }` ve 2 iz → `musteriIfadesi` 'uzgun', `musteriTitizligi` 'titiz'; `insan-gezgin` ve 2 iz → 'mutlu'. Müşteri kaydı yokken (Review Focus 1) 2 iz → 'mutlu'.
- [ ] FAIL gör → uygula → PASS (teslim.spec tümü) → commit `Müşteri titizliği: Teslim eşikleri`.

### Görev 3: Fişte titizlik sözü
**Files:** Modify `oyun/src/veri/musteriTipleri.js` (`titizlikSozu`), `oyun/src/tezgah/TezgahSahnesi.js` (fiş), `oyun/src/kalip/AletEkrani.js` (fiş); Test `oyun/testler/musteriTipleri.test.js`, `oyun/testler/e2e/musteri.spec.js`
**Produces:** `titizlikSozu(t) → string | null`.
- [ ] Kırmızı Vitest: `titizlikSozu('titiz')` "İz istemem, lütfen dikkatli ol!", `('rahat')` "Ufak bir iz dert değil.", `('normal')` null.
- [ ] Kırmızı e2e: kürenin müşterisi `insan-soylu` olan durumla eşya tepsiye alınınca Tezgâh `fisYazilari[1]` ve İncele `fisYazilari[2]` "İz istemem, lütfen dikkatli ol!" ile biter; `insan-cadi` ile söz değişmez.
- [ ] Uygula: söz `esya.musteriSozu + ' ' + cümle`. Ekran görüntüsüne bak (fiş taşmıyor mu); taşarsa yazı boyutu ya da satır kırma ile düzelt.
- [ ] Bütün Vitest + Playwright → commit `Müşteri titizliği: fişte söz`.

### Görev 4: Yayın ve MEMORY
- [ ] Deneme bağlantısını güncelle (değişen src dosyaları), yerel tarayıcı kontrolü. MEMORY: kararlar, kod haritası, test sayıları, oturum günlüğü. Push, PR 8 açıklaması.
