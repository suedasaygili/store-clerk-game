# Altın sikke (para, 1. adım) — kısa tasarım

> Sueda (2026-12-07): para teslim kalitesine göre gelsin, altın sikke olsun; harcama yeni alet ve dekorasyon (sonraki adım), ileride pet/companion (çok ileri); kaybetme/baskı yok, rahat oyun.

**Hedef:** Teslimde müşteri, işin kalitesine göre altın sikke öder; dükkânda bir sikke sayacı görünür.
**Hedef değil:** Harcama, dükkân, fiyat listesi, kira/borç, sikke kaybetme (ceza yok ilkesi). Sabırsızlık ödemeyi düşürmez.

## Kurallar
- Ödeme müşterinin ruh hâlinden gelir (titizlik zaten ruhu belirliyor): **mutlu 10**, **memnun 6**, **üzgün 3**. Her teslim bir şey kazandırır.
- Sikke `dukkan.sikke` içinde tutulur (başta 0); teslim edip "Pencereye dön ›" denince eklenir, yeni dalgaya geçince de korunur.
- Teslim ekranı sağ panelinde "Ödeme: +10" (sikke resmi + sayı) görünür.
- Tezgâh ekranında (pencere ve tezgâh bakışı, sabit ui kamerada) sağ üstte sikke resmi + toplam sayı. Sayılar Press Start 2P.
- Sikke resmi kodla piksel piksel çizilir (altın, koyu kenar, parıltı pikseli).

## Nerede
- `aletler/teslim/teslimKurallari.js`: `ODEME`, `odeme(ruh)`.
- `tezgah/dukkan.js`: `yeniDukkan` → `sikke: 0`; `teslimEt(durum, …, kazanc)` ekler ve yeni dalgaya taşır.
- `TeslimSahnesi`: panelde ödeme; `this.odeme` (test için).
- `TezgahSahnesi`: sayaç, `this.sikkeSayaci` (test için); çizim `tezgah/sikkeCiz.js`.

## İleride (bu adımda yok)
- Harcama: yeni alet ve dekorasyon (2. adım). Pet/companion sistemi (çok ileri).
