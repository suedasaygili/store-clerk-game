# Gün sonu özeti — tasarım (2026-12-11)

Sueda: "2'yi çok iyi fikirmiş, bayıldım" (gün bitince o gün kaç tamir yapıldığı, kaç sikke kazanıldığı, hangi müşterilerin geri döndüğü gösterilsin).

## Neden
Dalgalar şimdi sessizce birbirine bağlanıyor: son eşya teslim edilince yeni müşteriler hemen geliyor. Oyuncu günün ne getirdiğini görmüyor; müşteri hatırlaması da (Oturum 29) fark edilmeden geçip gidiyor. Gün sonu kartı küçük bir "oh, iyi gündü" anı verir.

## Ne
- **Gün = dalga.** Pencere ve raf boşken son eşya teslim edilince gün biter (bugünkü `teslimEt` yeni dalga dalı).
- "Pencereye dön ›" ile Tezgâh'a dönünce ortada bir **kart** açılır (teklif kartı biçiminde):
  ```
  ┌───────────────────────────────────┐
  │ 3. gün bitti                      │
  │ Yorucu ama güzel bir gündü.       │  ← kısa, tamir sayısına göre değişen söz
  │ Tamir edilen eşya          5      │
  │ Kazanılan sikke          +38      │
  │ Geri gelenler                     │
  │ Nirel (iksir şişesi), Orin (...)  │  ← yoksa: "Bugün tanıdık yüz yoktu."
  │            [ Yeni güne başla › ]  │
  └───────────────────────────────────┘
  ```
- **Tamir sayısı:** o gün teslim edilen eşya.
- **Kazanılan sikke:** o gün eline geçen her sikke (teslim ödemesi + paket bahşişi + mini oyun ödülü + evcil hayvanın buluntusu). Harcanan düşülmez: "kazanılan" (Claude'un kararı).
- **Geri gelenler:** o gün eşyasını teslim aldığın, daha önce de gelmiş müşteriler: defterden dönen sıradan müşteriler ve 2. ziyaretindeki özel müşteriler; adı ve bu seferki eşyası.
- Kart açıkken tezgâha tıklama geçmez (öteki kartlar gibi); düğmeye basınca kart kapanır, yeni gün başlar (müşteriler zaten pencerede).
- Sayılar Press Start 2P (KURAL), yazılar Pixelify Sans; sözler `docs/yazim-rehberi.md` tonunda (ünlem en çok bir, süs yok).

## Ne değil
- Ceza ya da puan yok; "kötü gün" denmez (ilke: ceza yok). Az tamirde de söz sıcak.
- Harcama dökümü, grafik, gün içi saat yok.

## Yaklaşımlar
1. **Durumda günlük sayaç (seçilen):** `dukkan.gun = { tamir, sikke, donenler }`, her teslimde/kazançta güncellenir; gün bitince `dukkan.gunSonu` olur, kart onu gösterir. Saf JS, Vitest ile test edilir, yeniden çizimlerde kaybolmaz.
2. Gün başındaki sikkeyi saklayıp farkı almak: harcamalar (süs, yükseltme) farkı bozar. ❌
3. Defterden geriye hesaplamak: defter kişi başına tek kayıt tutar, sikke yok. ❌

## Kod
- `src/tezgah/gunSonu.js` (saf): `yeniGun()`, `gunuIsle(gun, kayit)`, `kazancEkle(dukkan, n)`, `gunSonuSozu(tamir)`, `donenYazisi(donenler)`.
- `dukkan.js teslimEt`: güne işler; yeni dalgada `gunSonu` yazar, `gun` sıfırlanır. `gunSonuKapat(durum)`.
- Mini oyun ödülü ve pet buluntusu `kazancEkle` ile sayılır.
- `src/tezgah/gunSonuKarti.js` (Phaser), Tezgâh'ta `teklifKarti` gibi kurulur; kısayol `?ekran=gun-sonu`.
