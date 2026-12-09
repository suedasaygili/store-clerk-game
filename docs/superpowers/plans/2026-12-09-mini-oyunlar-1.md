# Mini oyunlar 1. adım — uygulama planı
**Tasarım:** `docs/superpowers/specs/2026-12-09-mini-oyunlar-design.md`

## Genel kısıtlar
- Ödül: kazan 12, berabere 4, kaybet 0. Taşlar 1-11, her değerden 2. Ziyaretçi 17'de durur.
- Ceza yok: reddetmek/kaçırmak/kaybetmek sikke düşürmez.

## Gözden geçirme odağı
1. Ziyaretçi yeni dalgada yenilenir, eski `gitti` kalmaz → Görev 1 testi.
2. Hazır eşyanın sahibi beklerken ziyaretçi pencereyi kapmaz → Görev 4 testi.
3. Oyun bittikten sonra "Taş çek" bir şey yapmaz → Görev 2 testi.
4. Torba biterse (çok çekiş) hata olmaz → Görev 2 testi.
5. Eski kayıt (ziyaretci/oyunSirasi yok) → `?? ` ile çalışır → Görev 1 testi.

### Görev 1: Sıra ve ziyaretçi (saf) — `src/miniOyun/ziyaretciKurallari.js`
`MINI_OYUNLAR` (12 satır, `yapildi`), `oyunSirasi(rastgele)`, `dalganinOyunu(dukkan)`, `yeniZiyaretci(dukkan, rastgele)`, `ziyaretciGorunurMu(durum)`, `teklifiReddet(durum)`, `oyunaBasla(durum)`, `oduluVer(durum, sonuc)`; `yeniDukkan`/`teslimEt` entegrasyonu.

### Görev 2: Rün 21 kuralları (saf) — `src/miniOyun/run21/run21Kurallari.js`
`yeniTorba(rastgele)`, `yeniEl(rastgele)`, `toplam(taslar)`, `tasCek(el)`, `dur(el)`, `sonuc(el)`, `RUN21`.

### Görev 3: Rün 21 ekranı + `?ekran=run21`
`Run21Sahnesi.js`, `run21Ciz.js`; e2e: çek/dur, sonuç, ödül, tezgâha dönüş.

### Görev 4: Tezgâh'ta ziyaretçi + teklif kartı + `?ekran=ziyaretci`
e2e: pencerede ziyaretçi, kart, reddet → gider, oyna → Rün 21.

### Görev 5: Doğrulama, MEMORY, PR
