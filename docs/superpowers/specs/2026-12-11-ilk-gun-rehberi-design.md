# İlk gün rehberi + tezgâh tabelaları (tasarım)

Sueda, 2026-12-11: "1 ile başlayalım (ilk gün rehberi), belki tezgâhlara da isim yazmalıyız."
Kural 10 gereği kararlar Claude'un; Sueda denemede beğenmediğini söyler.

## Neden
Oyunu ilk kez açan biri aletleri, raf → tepsi → köşe → hazır → müşteri sırasını bilmiyor. itch.io yayınından önce
ilk tamiri birlikte yaptıran kısa bir giriş gerekiyor.

## Ne
- **Yalnız yeni oyunda** (`baslangicDurumu()` varsayılanı): `dukkan.rehber = true`. Kısayollar ve `?dalga=` rehbersiz.
- İlk müşteri zaten **Yaşlı Orin** ve kristal küresi (dalga 1). Rehber onun ilk ziyareti: Orin yeni dükkâncının
  yanında durur, her adımda tek kısa cümle söyler.
- **Orin kutusu** üst çubukta (adım çubuğunun boş yerinde; dünyaya tıklamayı kapatmaz). Sağında "Rehberi geç ›".
- **Yanıp sönen altın çerçeve** tıklanacak yerin üstünde: penceredeki küre → raftaki küre → bakış düğmesi →
  sıradaki alet (İncele, yarıda bırakıldıysa kaldığı alet) → hazır tepsisi → pencere.
- **Alet ekranlarında** (İncele, Sabitle, Onar, Parlat, Ayak) Orin kutusu aynı yerde, o aletin bir cümlesi.
  Ekrandaki ipuçlarının tekrarı değil, Orin'in ağzından kısa bir yol gösterme.
- **Biter:** Orin'in küresi teslim edilince (`teslimEt`) ya da "Rehberi geç" ile `dukkan.rehber` silinir.
- **Ceza yok:** rehber hiçbir tıklamayı kilitlemez; başka eşyaya geçilirse Orin "önce küremi bitir" der, çerçeve yok.

## Adımlar (saf kural: `src/rehber/rehberKurallari.js`, `rehberAdimi(durum, { eldeki })`)
| Durum | Pencereye bakarken | Tezgâha bakarken |
|---|---|---|
| Küre pencerede | küre (pencereEsya) | bakış düğmesi |
| Küre rafta | raftaki küre | bakış düğmesi |
| Küre tepside | bakış düğmesi | sıradaki alet |
| Küre hazır | bakış düğmesi | hazır tepsisi |
| Küre elde | pencere | bakış düğmesi |

## Tezgâh tabelaları
Dört köşenin üst kenarında, ortada küçük ahşap tabela: köşenin adı (`KOSELER[].ad`). Rehberden bağımsız, hep görünür.

## Yaklaşımlar
1. **Durumdan türeyen adım (seçildi):** adım ayrı saklanmaz, oyun durumundan hesaplanır; geri dönüş, ⌂ Tezgâh,
   yarıda bırakma kendiliğinden doğru adımı gösterir.
2. Sırayla ilerleyen adım sayacı: oyuncu sıra dışı bir şey yapınca rehber yanlış yeri gösterir. ❌
3. Ayrı eğitim sahnesi: gerçek oyundan kopuk, iki kez bakım. ❌

## Sözler (yazım rehberi: konuşur gibi, somut, en çok bir ünlem)
`rehberKurallari.js` içinde; `dilDenetimi` kalıpları bunlara da uygulanır.
