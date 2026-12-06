# Fareyle etrafa bakma — kısa tasarım (2026-12-06)

## Neden
Sueda: ana ekranda fareyle etrafa bakılabilsin (Oturum 8'in 4. maddesi: "fareyle bakma göz önünde"). Amaç dükkânın içinde
duruyormuşsun, başını hafifçe çeviriyormuşsun hissi. Kenardan yarım görünen raflar bu sayede biraz daha görünür.

## Yaklaşımlar
- **A · Kenara yakınken hafif kayma** (Claude'un önerisi, kartta Sueda'ya soruldu): fare ekranın ortasındayken kamera
  durur; sağ ya da sol kenara yaklaştıkça kamera o yöne yumuşakça en fazla 64 px kayar. Ortadaki her şey (pencere,
  tepsiler, fiş) kıpırdamadan tıklanır.
- B · Kenarda geniş kaydırma: dükkân yanlara epey genişler, raflar tamamen görünür. Raflar ekranın kenarında olduğu
  için rafa tıklamaya giderken kamera kendiliğinden kayar, tıklamak zorlaşır.
- C · Sağ tık basılı sürükleyerek bakma: yanlışlıkla kayma yok, ama oyuncunun bunu bilmesi gerekir; hissi "kafa çevirme"
  değil "harita kaydırma".

## Tasarım (A)
- Yalnız **yatay** bakış. Yukarı-aşağı zaten iki bakış var (düğme, ↑↓/W S); dokunulmuyor.
- Fare ekranın orta yarısındayken (x 330–990) hedef 0. Dış çeyreklerde kenara doğru yumuşak artar (smoothstep),
  en kenarda hedef ±64 px (sol kenar → sola bakış, `scrollX = -64`).
- Kamera hedefe yumuşak yaklaşır (zaman sabiti 120 ms), sıçramaz. Fare oyundan çıkınca kamera ortaya döner.
  Fare henüz hiç hareket etmediyse bakış yok (açılışta sola kaymasın).
- Her iki bakışta (pencere ve tezgâh) çalışır; yukarı-aşağı kayma sürerken de.
- Dünya iki yanda 64 px (16 sanat pikseli) genişler: pencere görünümünde duvar ve raflar devam eder, rafın dış dikmesi
  görünür; tezgâh görünümünde tezgâhın koyu yan tahtası. Yeni raf yuvası yok.
- Tıklama her zaman o anki kameraya göre çevrilir (`getWorldPoint`); kutular dışarıya `scrollX` ile verilir.
- Testler: deneme kısayolları gibi bir test anahtarı, `registry.fareBakisi = false`. Tarayıcı testlerinin yardımcısı
  oyunu açınca kapatır; yalnız bakma testleri açar (yoksa fare hedefe giderken kamera kayar, tıklama ıskalar).

## Kapsam dışı
- Dikey hafif bakma, kenarda geniş kaydırma, sağ tık sürükleme, iş ekranlarında (İncele…Teslim) bakma.
- Ayarlardan kapatma düğmesi (gerekirse sonra).
