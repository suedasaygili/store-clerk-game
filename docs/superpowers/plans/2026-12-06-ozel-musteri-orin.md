# Yaşlı Orin — uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** Yaşlı Orin 3 ziyaretlik hikâyesiyle gelir, kehanetleri gerçekleşir, sonunda duvara yıldız haritası bırakır.
**Spec:** `docs/superpowers/specs/2026-12-06-ozel-musteri-orin-design.md`

## Global Constraints
- Orin = `{ tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' }`. Dalga 1, 3, 5'te kürenin müşterisi; 3 ziyaret.
- Hikâye yoksa (kısayollar, eski testler) bugünkü davranış birebir sürer.

## Review Focus
1. Kısayol durumunda `hikaye` yok → Orin gelmez, çökmez (Görev 1 Vitest).
2. Kehanet bir sonraki dalganın kürenin müşterisi olur (Görev 2).
3. Orin'in eşyası teslim edilmeden dalga bitmez; tılsım önce teslim edilirse hikâye bozulmaz (Görev 2).
4. Orin'in doku anahtarı sıradan İnsan · Büyücü Ak'la karışmaz (Görev 1 e2e).
5. 4. ve sonraki ziyaret yok; hatıra bir kez eklenir (Görev 3).

### Görev 1: Orin gelir — veri, `yeniHikaye`, `yeniDukkan(..., hikaye)`, fiş sözü, görünüş (asa küresi), doku anahtarına `ozel`.
### Görev 2: Kehanet — `teslimEt` Orin'in teslimini sayar; dalga biterken kehanet yeni dalganın kürenin müşterisi; Teslim balonuna Orin sözü.
### Görev 3: Hatıra — 3. ziyarette `hatiralar: ['yildiz-haritasi']`; Tezgâh duvarında çizim; 4. ziyaret yok.
### Görev 4: Tam test, yayın, MEMORY.md.
