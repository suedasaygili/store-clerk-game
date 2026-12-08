# Kategori C · Duvar süsleri — tasarım (ilk taslak, 2026-12-07 gece)

> Sueda (20:42): "çok tatlı olmuşlaaarrr" → görünüş ✅; gece kararları sabah gözden geçirilecek. Öneri ✅: tüm kategoriler bitince her birinden 2-3 süs tek bir "duvarda" görselinde birleştirilip stil tutarlılığına bakılacak.

> Ortak kurallara uyar (`../ortak-kurallar.md`). İlham: 2 (vitray), 19 (harita), 42 (arma), 63 (pullar), 71 (palet), 81 (tablo). Kopya yok: yalnız fikir.
> Çizim kodu: depoda `docs/dekorasyon/duvar_susleri.py` (eşya taslak aracını kullanır). Görseller: `C-duvar-susleri.png` (katalog), `C-duvarda.png` (pencere yanındaki duvarda gerçek ölçek).

## Süs listesi (13)
| id | Ad | Boy | Ölçü | tema |
|---|---|---|---|---|
| vitray-cicek | Çiçekli vitray | büyük | 24×31 | — |
| vitray-ay | Ay ve yıldız vitrayı | büyük | 24×31 | — |
| vitray-gul | Gül pencere (yuvarlak vitray) | büyük | 24×27 | — |
| vitray-balkabagi | Balkabağı vitrayı | büyük | 24×31 | cadilar |
| vitray-kar | Kar tanesi vitrayı | büyük | 24×31 | kis |
| harita | Hazine haritası | orta (yatay) | 24×16 | — |
| arma | Dükkân arması (kalkan + çapraz asalar) | orta | 17×22 | — |
| palet | Ressam paleti | orta | 17×17 | — |
| tablo-manzara | Küçük tablo: gece dağı | orta | 18×15 | — |
| tablo-iksir | Küçük tablo: iksir natürmort | orta | 14×18 | — |
| pul-kedi | Pul: aydaki kedi | küçük | 12×12 | — |
| pul-mantar | Pul: mantar | küçük | 12×12 | — |
| pul-yildiz | Pul: kayan yıldız | küçük | 12×12 | — |

Veri (ortak biçim): `{ id, ad, kategori: 'C', boy, yer: ['duvar'], tema? }` — fiyat Katalog birleşiminde.

## Gece verilen kararlar (🌙 sabah bakılacak)
1. **Vitray = duvara asılan çerçeveli cam pano** (gerçek pencere değil); her biri büyük boy. Mevsim vitrayları aynı çerçeveyi kullanır, yalnız deseni değişir → tema setleri ucuza çoğalır.
2. **Orta boy yatay da olabilir** (harita 24×16): kural "en çok 16×24" yerine "en uzun kenar 24, kısa kenar 16" okunur. Ortak kurala tek satır öneri.
3. **Arma, hatıradaki kırmızı-sarı haçlı kalkandan farklı**: mor kalkan, altın kenar, hilal; arkada çapraz asalar. 42'deki kalp-kanat deseni kopyalanmadı.
4. **Pullar küçük boy ve diş diş kenarlı** (krem kenar, birer piksel boşluk). Hatıralardaki tek pul gibi durmasın diye iç renkleri parlak.
5. **Hatıralar ile çakışma**: özel müşteri hatıraları da pencere yanındaki duvarda (sabit yerlerde). Öneri: hatıra yerleri "dolu" sayılır, oyuncu süsü oraya konamaz; hatıra gelince yerinde süs varsa süs envantere döner (ceza yok, ileti söyler).
6. **Duvar kapasitesi**: bugünkü iki duvar şeridi (48×100 sanat px ×2) ≈ 2 vitray + 4 orta + 4 küçük alır (bkz. `C-duvarda.png`). Dükkân büyüyünce yeni duvar şeridi eklenir; süs verisi değişmez.
7. **Asma**: her süsün üst ortasında 2×2 çivi (hatıralardaki gibi) oyunda kendiliğinden çizilir; taslakta yok.

## Bilinen zayıf yanlar (2026-12-08 düzeltildi)
- Pul-kedi: mor gökte küçük dolunay + oturan kara kedi silüeti (kulak, yeşil göz, genişleyen gövde); eski hâli (kedi büyük ayın önünde, lacivert zeminde) okunmuyordu.
- Arma hilali elle piksel piksel çizildi, yanında küçük yıldız (iki elips kesişimi bulanıktı).
- Gül penceredeki alt kanca kaldırıldı (asma çivisi oyunda zaten çiziliyor).
- Daha sonra eklenebilir: duvar halısı/flama (uzun ince), duvar saati, ay takvimi, çerçeveli rün tabelası.

## Süs sözleşmesi çıktısı
`susler-C.js` (betik üretir): `SUSLER_C` satırları `{ id, ad, fiyat: null, yer: ['duvar'], boy, kategori: 'C', tema? }` + `SUS_YERLERI_C[id] = { x, y, w, h, test: [x, y], ciz(px) }` (x, y varsayılan yer: duvar şeridinde, 4'lük ızgarada); `px(renk, x, y, w, h)` (w, h verilmezse 1). Birleşimi ana dekorasyon konusu yapar (`src/veri/susler.js`, `src/tezgah/susCiz.js`); bu konu o dosyalara dokunmaz. Denetim: 13 süs, her `px` çağrısı kutu içinde, test pikseli dolu, varsayılan yer duvar şeridinde ve 4'lük ızgarada (node betiği, hata 0).
