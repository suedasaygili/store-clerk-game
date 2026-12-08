# Dekorasyon: ortak kurallar + yerleştirme yapısı (Sueda onayladı, 2026-12-07)

> Sueda: "oyuncu kendi dizsin, ona da alan ayarlayalım"; "kuralların uygun"; "son hâline odaklanma, önce yapıyı kur". Gece modu: kararlar Claude'un önerisi, sabah listesine yazılır.
> Ortak kurallar (stil, boy, alanlar): proje klasörü `dekorasyon/ortak-kurallar.md` (onaylı). Kategoriler: `dekorasyon/kategoriler.md`.

**Hedef:** Satın alınan süsleri oyuncu "Dükkânı düzenle" ekranında sürükleyip izinli alanlara koyar; konum kalıcıdır ve Tezgâh'ta o yerde çizilir.
**Hedef değil:** Süslerin son çizimleri (kategori konuları), Katalog/fiyat (ekonomi konusu, PR 15), zemin (dükkân büyüyünce), kutuya kaldırma.

## Sözleşme (ekonomi konusuyla)
- `src/veri/susler.js` (ekonominin): SUSLER satırı `{ id, ad, fiyat, yer: [...] }`, `YERLER = ['duvar','tavan','yuzey','zemin']`.
- `src/tezgah/susCiz.js` (dekorun): `SUS_YERLERI[id] = { x, y, w, h, test, ciz(px) }` → x, y **varsayılan yer**; `susOnizle(id, px) -> {w,h}` Katalog küçük resmi için.
- `dukkan.yerlesim = { [id]: {x, y} }` oyuncunun koyduğu yer (sanat pikseli, sol üst). Yoksa varsayılan.

## Kurallar
- Alanlar (sanat pikseli, pencere görünümü): duvar iki sütun x 70–118 ve 212–260, y 10–110; tavan x 68–262, süsün üstü y = 1'e asılı; yüzey x 68–262, süsün altı y = 118 (tezgâh) üstünde durur; zemin yok (boş liste).
- Izgara 4 sanat pikseli (alanın sol kenarından sayılır). Sürüklenen süs en yakın izinli alana çekilir, içine sığdırılır, ızgaraya oturur.
- Konamaz (ceza yok, yönlendirme): pencerenin içini (x 121–209, y 12–112), "+N" rozetini ya da hatıraları örterse "Pencerenin önünü kapatır" / "Hatıranın üstüne gelir"; başka süse binerse "Başka bir süsün üstüne gelir". Bırakılınca eski yerine döner, ileti nedenini söyler.
- Kabul edilen bırakış `dukkan.yerlesim`'e yazılır; Tezgâh süsü oradan çizer.

## Ekran (deneme)
- `?ekran=duzenle` (deneme kısayollarında da): pencere görünümü, alanlar yarı saydam renkli (duvar sarı, tavan mavi, yüzey yeşil), süslerin hepsi alınmış sayılır. Süse bas-sürükle-bırak; sürüklerken gölge yeşil (konur) / kırmızı (konamaz). Altta ileti ve "Bitti ›" (Tezgâh'a, pencere bakışı).
- Oyuna giriş düğmesi (şeritte "Düzenle") Katalog birleşiminde eklenir.

## Yaklaşımlar
1. **Ayrı "Düzenle" ekranı (seçilen):** Tezgâh koduna (ekonomi konusunun) dokunmaz, alanlar yalnız düzenlerken görünür; test kolay.
2. Tezgâh'ta her an sürükleme: süs ile eşya tıklamaları karışır, Tezgâh sahnesi bu gece başka konuda değişiyor.
3. Sabit yuvalar (tıkla-seç): basit ama Sueda "oyuncu kendi dizsin" dedi; serbest ızgara daha yakın.
