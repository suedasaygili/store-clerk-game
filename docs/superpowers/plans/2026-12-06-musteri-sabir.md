# Müşteri sabrı — uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** Uzun bekleyen müşteri penceredeyken sabırsız yüz, Teslim'de "Nihayet…".
**Spec:** `docs/superpowers/specs/2026-12-06-musteri-sabir-design.md`

## Global Constraints
- SABIR_SURESI = { kisa: 120000, orta: 240000, uzun: 360000 }. Tepki ruhu değişmez. Kayıtsız müşteri sabırsızlanmaz.

## Review Focus
1. Kısayol/eski durumda `gelis` yok → çökmez, sabırsız olmaz (Görev 2 Vitest, Görev 3 e2e).
2. Teslim'deki "Nihayet…" eşyanın sahibinden okunur (Görev 3).
3. Sahne yeniden çizilince doku anahtarı ifadeye göre (normal/sabirsiz) karışmaz (Görev 3 e2e).

### Görev 1: Sabır verisi — `sabir(tipId)`; testler: insan-postaci kisa, insan-gezgin uzun, insan-cadi orta, elf-cadi uzun, ork-cadi kisa, hayalet-tuccar orta, goblin-postaci kisa (sınır), bilinmeyen → uzun (gezgin); 3 değerin her biri ≥ 15 tipte.
### Görev 2: Bekleyiş — `yeniDukkan(rastgele, simdi)` her eşyaya `gelis = simdi`; `sabirsizMi(durum, esyaId, simdi)`; `penceredenAl`/`raftanSec`/`teslimEt` `gelis`'i korur; `musteriTepkisi(h, e, t, ton, true)` ilk cümle "Nihayet… ".
### Görev 3: Ekranda — Tezgâh müşteri ifadesi (canlı), Teslim "Nihayet…"; e2e: postacı + 10 dk önce geldi → `musteriIfadesi` 'sabirsiz', Teslim balonu "Nihayet…" ile başlar; gezgin + 3 dk → normal.
### Görev 4: Tam test, yayın, MEMORY.md.
