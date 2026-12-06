# İksir şişesi + Doldur — uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (Sueda'nın çalışma şekli: Claude görevleri kendisi yürütür). Adımlar `- [ ]` ile işaretlenir.

**Amaç:** Cam köşesine ikinci eşya olarak iksir şişesini koymak; yeni tek mekanik Doldur.

**Mimari:** Şişenin gövdesi küre gibi davranır (aynı `kure {x,y,r}`, boylam/enlem kusurları). Küreye özel kimlikler (`'buyuk-catlak'`, `'dal-catlak'`) kusur verisindeki bayraklara taşınır, böylece İncele/Sabitle/Onar iki eşyada da çalışır. Doldur, Ayak/Rün'deki "aleti al, bas-tut kullan" kalıbıyla yeni bir sahne.

**Teknoloji:** Phaser 4, düz JS, Vite; Vitest (kurallar), Playwright (`PW_CHROMIUM=/opt/pw-browsers/chromium npm run e2e`).

**Tasarım:** `docs/superpowers/specs/2026-12-06-iksir-sisesi-design.md`

## Genel kısıtlar
- Yazılar Pixelify Sans, rakamlar Press Start 2P (`class="sayi"` / `SAYI`).
- Hazırlık eksikse kilitle ve ileti ver; beceri hatası (taşırma) kalıcı hasar.
- Her görevde önce kırmızı test, sonra kod; sonra bir "bilerek boz" denemesi.
- Kristal küre ve tılsımın davranışı değişmez (eski testler yeşil kalır).

## Gözden geçirme odağı
1. Şişede eksik parça yok: Onar'da parça tepsisi/ileti çıkmamalı, iş parçasız bitmeli (Görev 1 testi).
2. Huni takılı değilken kaba basmak: akış yok, ileti var (Görev 4 testi).
3. Taşma birden çok kez sayılmamalı (Görev 3 testi).
4. Fare alandan çıkınca döküş durmalı (Görev 4 testi).
5. Kısayol `?ekran=doldur` şişeyle açılmalı, `?ekran=onar` hâlâ küreyle (Görev 4 testi).

---

### Görev 1: Kusur bayrakları (davranış değişmeden genelleştirme)
**Dosyalar:** `src/veri/esyalar.js`, `src/aletler/onar/onarKurallari.js`, `src/aletler/sabitle/sabitleKurallari.js`, `src/durum/hazirDurumlar.js`, `src/aletler/onar/OnarSahnesi.js`; test `testler/onarKurallari.test.js`, `testler/sabitleKurallari.test.js`.
**Üretir:** kusurda `onarilir`, `eksikParca`, `sikincaBuyur` (boolean). `onarilacaklar(kusurlar) → kusur[]`. `alevUygula`, `onarBittiMi`, `ilerlemeSatirlari`, `buyumusKusurlar` bayraklara bakar; eksik parçası olan kusur yoksa `parcaTakili` gerekmez.
- [ ] Test: bayraklı uydurma eşya (iki `onarilir` çatlak, `eksikParca` yok) → `onarBittiMi` parçasız doğru; `alevUygula` parçasız eritir; `buyumusKusurlar` yalnız `sikincaBuyur`'u büyütür; `ilerlemeSatirlari` parça satırı içermez. Kırmızı gör.
- [ ] Kod; Vitest + tüm Playwright yeşil (küre aynı).
- [ ] Commit.

### Görev 2: İksir şişesi verisi ve çizimi
**Dosyalar:** `src/veri/esyalar.js` (`IKSIR_SISESI`), `src/aletler/incele/pikselSanat.js` (`kureyiBoya(R, aci, { sise })`), `src/aletler/incele/kureCiz.js` (`alaniCiz` + `kureSanati` eşyaya göre; `boynuCiz`), `src/tezgah/tezgahCiz.js` (`siseyiCiz`), `src/aletler/teslim/TeslimSahnesi.js`, `src/tezgah/dukkan.js` (müşteriler).
**Veri:** `id 'iksir-sisesi'`, `ad 'İksir şişesi'`, `kose 'cam'`, `cizim 'sise'`, `musteriSozu '"Sızdırıyor, yarısı gitti."'`, `mutluSoz 'Tek damla kaçmıyor, üstelik ağzına kadar dolu!'`, `kure {x:420, y:280, r:148}`, `seviye 0.5`, kusurlar: `boyun-catlak` (boylam 10, enlem 50, r 36, onarilir, sikincaBuyur), `arka-catlak` (boylam 170, enlem -10, r 30, onarilir). Akış bu görevde Gelen › İncele › Sabitle › Onar › Hazır (Doldur Görev 4'te girer).
**Çizim:** şişe gövdesi küre camı + seviyenin altında kırmızı iksir (yatay yüzey, dönmez); sis ve yıldız yok. Boyun + mantar tıpa gövdenin üstünde, her ekranda (Sabitle/Onar dahil).
- [ ] Test (Vitest): `kureyiBoya(R,0,{sise:{seviye:0.5}})` alt yarıda iksir rengi, üst yarıda yok, sis/yıldız rengi yok; `sise` olmadan çıktı eskisiyle aynı. (Playwright): şişe pencerede → raf → tepsi; İncele açılır, boyun pikselinin rengi tıpa/cam; iki kusur İncele'de bulunur (arkadaki çevirerek); Sabitle + Onar ile Hazır'a kadar gider. Kırmızı gör.
- [ ] Kod; tüm testler yeşil; ekran görüntüsüne bak (`kontroller/iksir-incele.png`).
- [ ] Commit.

### Görev 3: Doldur kuralları
**Dosyalar:** yeni `src/aletler/doldur/doldurKurallari.js`, `src/durum/oyunDurumu.js` (`doldur` alanı, `doldurGuncelle`), `src/aletler/teslim/teslimKurallari.js` (gözlem); test `testler/doldurKurallari.test.js`.
**Üretir:** `DOLDUR = { hiz: 0.2, bant: { alt: 0.8, ust: 0.9 }, tasmaSonrasi: 0.88 }`; `dok(seviye, { akiyor, huni }, dtSaniye) → { seviye, tasti }` (huni yoksa/akmıyorsa değişmez; 1'e ulaşınca `tasti: true`, seviye `tasmaSonrasi`); `bantta(seviye)`; `doldurBittiMi({ seviye, huni })`; durumda `doldur: { seviye: esya.seviye ?? 1, huni: false }`; hasar `{ tur: 'tasma' }`; Teslim gözlemi `'Şişenin dışı biraz yapış yapış.'`.
- [ ] Test: hız (1 sn = +0,2), huni yokken akış yok, bant sınırları dahil, taşma bir kez ve seviye 0,88, bitti koşulu; Teslim gözlemi. Kırmızı gör.
- [ ] Kod; Vitest yeşil; bilerek boz.
- [ ] Commit.

### Görev 4: Doldur ekranı + Tezgâh aleti + kısayol
**Dosyalar:** yeni `src/aletler/doldur/DoldurSahnesi.js`, `doldurCiz.js`; `src/main.js`, `src/veri/esyalar.js` (akışa Doldur), `src/durum/hazirDurumlar.js` (kısayol `doldur`, hazır durum eşyanın akışına göre), `src/tezgah/tezgahCiz.js` (cam köşesinde huni aleti → `Doldur`); test `testler/e2e/doldur.spec.js`, `testler/hazirDurumlar.test.js`.
**Davranış:** sol: şişe (Görev 2 çizimi, dönmez), huni, iksir kabı. Huni: tıkla al, şişenin ağzına tıkla tak (`huni: true`). Kap: basılıyken akar (ancak huni takılıysa; değilse ileti "Önce huniyi şişenin ağzına tak"), bırakınca durur, alandan çıkınca durur. Panel: "Doldurma" + seviye çubuğu, yeşil bant. Taşınca hasar + ileti "İksir taştı!". İleri ("Hazır tepsisine ›") yalnız `doldurBittiMi`.
- [ ] Test (Playwright): kısayol şişeyle açılır; hunisiz basınca seviye değişmez + ileti; huni takılı basılı tut → seviye artar, bırakınca durur; bantta bırakınca İleri açık; taşırınca 1 hasar; alandan çıkınca akış durur; `?ekran=onar` hâlâ küre. Kırmızı gör.
- [ ] Kod; tüm testler yeşil; ekran görüntüsü (`kontroller/doldur-cizim.png`); bilerek boz.
- [ ] Commit.

### Görev 5: Teslim, deneme bağlantısı, MEMORY
- [ ] Teslim'de şişe (dolu, tıpalı) + taşma gözlemi testi; yeşil.
- [ ] Deneme bağlantısını güncelle (Vite'sız klasör, yerelde konsol hatasız aç).
- [ ] MEMORY.md: denenenler, test sonuçları, mekanikler, oturum günlüğü. Push.
