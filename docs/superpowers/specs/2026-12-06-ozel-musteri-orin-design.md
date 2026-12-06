# Özel müşteri: Yaşlı Orin (7. mekanik, ilk özel müşteri) — kısa tasarım

> Sueda gece yokken projeyi Claude'a bıraktı. Buradaki her karar **Claude'un önerisi**; sabah Sueda bakar (MEMORY.md "Sabah bakılacak").

**Neden:** Özel müşteriler dükkâna hikâye ve tanıdık yüzler getirir (tasarım: 10 özel müşteri, önce Yaşlı Orin).
**Hedef:** Orin 3 kez gelir, her seferinde kristal küresini getirir, hikâyesi ilerler; her teslimde kürede gördüğü bir sonraki müşteriyi söyler (ve o müşteri gerçekten gelir); son gelişinde duvara yıldız haritası bırakır.
**Hedef değil:** Diğer 9 özel müşteri, oyun saati, kayıt/yükleme (sayfa yenilenince hikâye baştan başlar).

## Kurallar
- **Dalga:** pencere ve raf boşalınca yeni müşteriler gelir; her gelişe bir *dalga* denir (bugünkü akış).
- **Ne zaman:** Oyunun ilk dalgasında ve sonra her iki dalgada bir (1., 3., 5. dalga), 3 ziyarete kadar. Kristal kürenin müşterisi o dalgada Orin olur. Sıradaki tılsım müşterisi rastgele kalır.
- **Görünüş:** İnsan · Büyücü "Ak" varyantı (beyaz sakal hazır) + asasının ucunda parlayan küçük mavi küre (yalnız Orin'de).
- **Fiş:** Ziyarete özel cümle eşyanın sözünün yerine geçer; titizlik cümlesi (Orin titiz) yine eklenir.
  1. "Ben Orin. Bu küre yüz yıldır benimle… Düşürdüm, artık geleceği bulanık gösteriyor."
  2. "Yine ben, evlat. Küre bu sefer kendi kendine çatladı… Bir uyarı mı acaba?"
  3. "Son kez geldim. Bu küreyi bir kez daha onar, sonra sana bir şey vereceğim."
- **Teslim:** Tepki bugünkü gibi (ton + titizlik + sabır), sonuna Orin'in sözü eklenir:
  - 1. ve 2. ziyaret: "Kürede yakında gelecek birini görüyorum: bir {tip adı}." Bir sonraki dalganın ilk müşterisi (kristal küreyi getiren) o tip olur.
  - 3. ziyaret: "Bu yıldız haritası artık senin. Dükkânın hep aydınlık olsun." Yıldız haritası pencerenin solunda duvarda görünür, kalır.
- Hikâye `dukkan.hikaye = { dalga, orin, kehanet, hatiralar }` içinde tutulur; yeni dalgaya taşınır. Kısayollarda hikâye yok (Orin gelmez).

## Nerede
- `veri/ozelMusteriler.js` (yeni): `YASLI_ORIN` (tip, varyant, ziyaret sözleri, kehanet ve hatıra sözü).
- `tezgah/dukkan.js`: `yeniHikaye()`, `yeniDukkan(rastgele, simdi, hikaye)`, `teslimEt` hikâyeyi ilerletir; `fisSozu` özel söz.
- `musteri/musteriCiz.js`: `ozel: 'yasli-orin'` → asa ucunda küre.
- `aletler/teslim`: `ozelSoz(durum)` Teslim balonuna eklenir.
- `tezgah/tezgahCiz.js`: `hatiralar` → duvarda yıldız haritası.

## Ek (aynı gece): sistem genelleşti, 3 özel müşteri daha
Hikâye artık `{ dalga, kehanet, hatiralar }`; her özel müşteri veride kendi dalgalarını, eşyasını, 3 fiş ve 3 Teslim sözünü, hatırasını taşır (`veri/ozelMusteriler.js`). Ziyaret sırası dalga numarasından okunur.

| Ad | Tip | Eşya | Dalgalar | Aksesuar | Hatıra (duvarda) |
|---|---|---|---|---|---|
| Yaşlı Orin | İnsan · Büyücü (Ak) | küre | 1, 3, 5 | asasında küre | yıldız haritası (sol üst) |
| Grimsa | Cüce · Demirci | tılsım | 2, 4, 6 | sakalda altın halkalar | nal (sağ üst) |
| Lirael | Elf · Okçu | küre | 7, 9, 11 | saçta gümüş tüy | gümüş tüy (sol alt) |
| Pip | Goblin · Tüccar | tılsım | 8, 10, 12 | omzunda dişli | bakır para (sağ alt) |

Kalan 6 özel müşteri (Morla Teyze, Ser Tüylü, Soluk Hanım, Mırnav, Bay Tak, Yabancı) kendi eşyalarını (süpürge, kalkan, kolye, fener, miğfer, telefon) getirir; eşya tasarımı dalı bu eşyaları ekleyince yapılır.
