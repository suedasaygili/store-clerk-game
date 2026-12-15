# Arşiv 22 — Oturum 32 günlüğü (MEMORY.md'den taşındı, 2026-12-15)

### 2026-12-11 — Oturum 32: Gün sonu özeti (dal `claude/project-thread-i2097o`, PR 49)
- Günün son teslimiyle Tezgâh'a dönünce kart: kaçıncı gün, tamir, kazanılan sikke, geri gelenler; kart açıkken tıklama/tuş/teker geçmez. Sandık (PR 48) ile birleştirildi.
- Sıradaki adım: Sueda PR 49'u birleştirir, `…/deneme/?ekran=gun-sonu` ile dener.

## 🧪 Denemesi bekleyen satırlar (MEMORY.md'den taşındı, 2026-12-15)
- 🧪 Tuhaf telefon (Yabancı): Sil ekranında ekrandaki kahverengi leke; kısayol `?ekran=telefon`; görüntüler `kontroller/telefon-*.png`.
- 🧪 Büyülü fener (Mırnav): yeni **Işık** ekranı; ağı al, uçan ateşböceğine tıkla, fenere bırak (5 böcek); kısayol `?ekran=fener`; görüntüler `kontroller/fener-*.png`.
- 🧪 Uçan süpürge (Morla Teyze): Dikiş ekranında çalı demetinin yarığı zikzak bağlanır; kısayol `?ekran=supurge`; görüntüler `kontroller/supurge-*.png`.
- 🧪 **TEST EDİLMEDİ** Büyülü hançer + Bile: taşta basılı sürt, yükseklik = açı, dik = çentik. `?ekran=bile`, `kontroller/hancer-*.png`.
- 🧪 Altın sikke: Teslim'de "Ödeme: +10", Pencereye dön › sonrası sağ üstte sayaç (`kontroller/sikke-teslim.png`, `sikke-sayac.png`).
- 🧪 **TEST EDİLMEDİ** Sandık (Sueda 2026-12-11 onayladı; ayrıntılar Claude'un): Orin 2. gelişinde anahtar, 3 yuvada yarım iş, teslimde %30 malzeme, 3 malzeme → tılsım, pencere sağındaki vitrinde satılır (raf yerine süs konmaz, anahtar gelince oradaki süs boş yere taşınır). `?ekran=sandik`, `sandik-dolu`; `kontroller/sandik-*.png`.

## Taşınan satırlar (2026-12-15)
- ✅ İlk gün rehberi + köşe tabelaları (Sueda 2026-12-12 "güzel olmuş", PR 50): yeni oyunda Orin şeritte konuşur, tıklanacak yer altın çerçeveyle yanıp söner, alet ekranlarında üst çubukta Orin kutusu; küre teslim edilince ya da "Rehberi geç" ile kapanır. `?ekran=rehber`, `rehber-hazir`; `kontroller/rehber-*.png`.
- İlk gün rehberi: `src/rehber/rehberKurallari.js` (`rehberAdimi` durumdan türer, `rehberSahneSozu`, `rehberiKapat`), `dukkan.rehber` (yalnız `baslangicDurumu()` varsayılanı), Tezgâh `rehberiKur`/çerçeve, `AletEkrani.rehberiKur`, köşe tabelaları `koseTabelalariniKur`; testler `rehber.test.js`, `e2e/rehber.spec.js`.

## Oturum 33 günlüğü (MEMORY.md'den taşındı, 2026-12-15)
### 2026-12-11 — Oturum 33: İlk gün rehberi + köşe tabelaları (dal `claude/project-thread-bqvf02`)
- Orin'in ilk ziyareti rehber: şeritte Orin'in sözü + yanıp sönen çerçeve, 5 alet ekranında Orin kutusu, "Rehberi geç"; dört köşeye ahşap tabela. Kısayollar 8 sütun.
- Sıradaki adım: PR 50 birleşti (Sueda "güzel olmuş"); sıradaki iş ses ve müzik (2. madde).
