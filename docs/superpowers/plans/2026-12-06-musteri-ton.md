# Müşteri tipleri · 3. adım: konuşma tonu — uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Fiş sözü ve Teslim cümleleri müşterinin tonuyla söylenir.

**Architecture:** Ton tip verisinden hesaplanır (`musteriTipleri.js`, saf). `fisSozu` ton başını ekler. `musteriTepkisi` dördüncü parametre olarak tonu alır.

**Tech Stack:** Phaser 4, düz JS, Vitest, Playwright (`PW_CHROMIUM=/opt/pw-browsers/chromium`).

**Spec:** `docs/superpowers/specs/2026-12-06-musteri-ton-design.md`

## Global Constraints
- Tonlar: neşeli (bahcivan, tuccar, gezgin), resmî (soylu, sovalye, muhafiz), huysuz (demirci, veba), gizemli (golge, kapusonlu, buyucu, cadi), utangaç (okcu, yabanci), telaşlı (postaci, simyaci). Tür hayalet → gizemli, ork → huysuz (meslekten önce gelir).
- Ton id'leri ASCII: `neseli, resmi, huysuz, gizemli, utangac, telasli`. Sözler tasarım tablosundaki metinler, birebir.
- Fiş: `${fisBasi} ${esya.musteriSozu}` + (varsa) ` ${titizlikSozu}`.
- Teslim: mutlu → `[`${mutluBasi} ${esya.mutluSoz}`]`; memnun/üzgün ana cümlesi tondan; gözlemler aynı.
- Bilinmeyen tip → varsayılan (insan-gezgin) → neşeli. `ton` parametresi verilmezse eski cümleler (geri uyum).

## Review Focus
1. Kısayol / eski durumda müşteri kaydı yok → neşeli, çökmez. (Görev 2/3 e2e)
2. Ton eşyayı getiren müşteriden okunur. (Görev 3 e2e)
3. Uzun ton başı + söz + titizlik fişten taşmamalı. (Görev 2 ekran görüntüsü)
4. Hayalet ve ork türü meslek tonunu ezer. (Görev 1 Vitest)
5. Fiş sözü Tezgâh ve iş ekranlarında aynı (`fisSozu` tek kaynak). (Görev 2)

---

### Görev 1: Ton verisi
**Files:** `oyun/src/veri/musteriTipleri.js`; Test `oyun/testler/musteriTipleri.test.js`
**Produces:** `TONLAR`, `ton(tipId)`, `tonSozleri(ton) → { fisBasi, mutluBasi, memnun, uzgun }`.
- [ ] Kırmızı test: insan-demirci huysuz, ork-bahcivan huysuz, hayalet-tuccar gizemli, elf-okcu utangac, cuce-postaci telasli, insan-soylu resmi, bilinmeyen → neseli; 130 tipin hepsi 6 tondan biri, her ton ≥ 8 tipte; `tonSozleri('huysuz').fisBasi === 'Hıh.'`.
- [ ] FAIL → uygula → PASS → commit.

### Görev 2: Fişte ton
**Files:** `oyun/src/tezgah/dukkan.js`; Test `oyun/testler/dukkan.test.js`, `oyun/testler/e2e/musteri.spec.js`
- [ ] Kırmızı test: insan-demirci (titiz + huysuz) fiş = `Hıh. "Düşürdüm…" İz istemem, lütfen dikkatli ol!`; müşteri kaydı yok → `Merhaba merhaba! …`. Eski startsWith testleri güncellenir.
- [ ] FAIL → uygula → PASS → ekran görüntüsü (taşma) → commit.

### Görev 3: Teslim'de ton
**Files:** `oyun/src/aletler/teslim/teslimKurallari.js`, `TeslimSahnesi.js`; Test `teslimKurallari.test.js`, `e2e/teslim.spec.js`
- [ ] Kırmızı Vitest: huysuz memnun ana cümle "İdare eder. Ama…", gizemli üzgün "Gölgeler bundan hoşlanmadı.", telaşlı mutlu `Harika, hemen gidiyorum! ${mutluSoz}`; ton yok → eski cümleler.
- [ ] Kırmızı e2e: `musteriTonu` sahnede; insan-demirci + 1 iz → balon "İdare eder" ile başlar.
- [ ] FAIL → uygula → PASS → commit.

### Görev 4: Yayın ve kayıt
- [ ] Tam Vitest + Playwright; deneme bağlantısı (önce list_files özetlerini karşılaştır); MEMORY.md; PR 8 açıklaması.
