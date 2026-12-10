# Hediye paketi — uygulama planı

**Amaç:** Katalog › Alet'ten 128 sikkeye alınan Paketle aleti; hazır eşya kurdeleyle paketlenir, Teslim'de +4 bahşiş.
**Tasarım:** `docs/superpowers/specs/2026-12-09-hediye-paketi-design.md`

## Genel kısıtlar
- Fiyat 128, bahşiş 4. Paket isteğe bağlı; paketsiz teslim aynen.
- Yükseltmeler listesi (`YUKSELTMELER`) dördüncü satırı alır: `{ id: 'hediye-paketi', alet: 'paket', yeni: true }`; `aletAyari` etkilenmez.

## Gözden geçirme odağı
1. Paketli eşya yeni dalgada/yeni eşyada `paket` bayrağı taşınmamalı (gelen yeni kurulur) → Görev 1 testi.
2. Yatay kurdele yalnız bir kenarı geçen kısa sürüşte sayılmamalı → Görev 2 testi.
3. Paketlemeden "Hazır tepsisine ›" ile dönünce bahşiş yok → Görev 2 testi.
4. Satın alınmadan tezgâhta paket yok, tıklama boşa gider → Görev 4 e2e.
5. Eşya hazır değilken pakete tıklamak ileti verir → Görev 4 e2e.

### Görev 1: Veri + bahşiş
- `YUKSELTMELER`'e hediye paketi; `paketKurallari.js`'te `PAKET = { bahsis: 4 }`, `teslimBahsisi(durum)`; `teslimEt` sikkeye ekler.
- Testler: paketli teslim sikke +ödeme+4; paketsiz +ödeme; Katalog'da 4 kart.

### Görev 2: Paket kuralları (saf)
- `yeniPaket()`, `kurdeleSur(paket, a, b, kutu)` → yatay/dikey, `fiyonkBagla(paket, nokta, kutu)`, `paketBittiMi`.
- Testler: kenarları geçen yatay sürüş yatay kurdele; kısa sürüş sayılmaz; dikey önce olabilir; fiyonk iki kurdeleden sonra; ileti.

### Görev 3: Paketle ekranı + kısayol `paket`
- `aletler/paket/PaketSahnesi.js`, `paketCiz.js`; `main.js`; `hazirDurumlar` (`paket`).
- e2e: makaraya tıkla, yatay + dikey sürükle, ortaya tıkla → bitti, "Hazır tepsisine ›" → `gelen.paket`.

### Görev 4: Tezgâh'ta paket aleti + Teslim satırı
- Tezgâh: alındıysa hazır tepsisinin yanında çizim + tıklama kutusu; paketli eşya kutu olarak; Teslim panelinde "Bahşiş: +4".
- e2e: alınmadan yok; hazır değilken ileti; paketli teslimde bahşiş.

### Görev 5: Doğrulama, MEMORY, PR
