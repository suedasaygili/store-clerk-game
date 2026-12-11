# Arşiv 20 — Oturum 29-31 (MEMORY.md'den 2026-12-11'de taşındı, 25 KB sınırı)

## Oturum günlüğü 29-30
### 2026-12-11 — Oturum 29: Müşteri hatırlaması (dal `claude/project-thread-l7heqw`)
- Herkese türüne göre ad; teslim deftere yazılır, yeni dalgada bazıları geri gelip geçen tamiri anar; özel müşteriler Teslim'de anar. Köpek ve kurbağa ✅.
- Ek: pencere balonu (PR 47).
- Sıradaki adım: Sueda `?ekran=donen-musteri` ve pencere balonunu dener, adları ve sözleri beğenmezse söyler.

### 2026-12-11 — Oturum 30: Samimi yazılar (dal `claude/project-thread-mt9bgh`, PR 45)
- 1-2. adım ✅ (müşteri konuşmaları, alet/eşya ipuçları; Sueda "iyi olmuş"); 3. adım mini oyun/dükkân/Düzenle/pet yazıları (34 satır); denetim `dilDenetimi.test.js` 8 test.
- Sıradaki adım: Sueda 3. adımı dener; yazılar bitti, yeni iş Sueda'nın seçimi.

## Kod haritası satırları
- Hatırlama: `src/musteri/hatirlama.js` (ISIMLER, adlariVer, teslimKaydi, defteriGuncelle, geriGelenleriSec, hatirlamaSozu, ozelHatirlamaEki); `dukkan.defter`; `dukkan.js` `konusanAdi`; testler `hatirlama.test.js`, `e2e/hatirlama.spec.js`.
- Telefon: `src/telefon/telefon.js` (`telefonKabugunuKur`: stil, #yanCevir, ilk dokunuşta `tamEkranIste`), main.js'te çağrılır; pet ismi gizli `#petAdi` input; testler `telefon.test.js`, `e2e/dokunmatik.spec.js`.
- Yazılar: `musteriTipleri.js` `TON_SOZLERI` (ton × 3, `tonSozleri(ton, varyant)`), fiş `dukkan.js` `fisSozu`, hatırlama `musteri/hatirlama.js`; denetim `testler/dilDenetimi.test.js`.
## Test sayıları
- Son test sayıları (Oturum 31): Vitest 960/960; e2e sandık/teslim/kısayol/tezgâh/sikke/eşya akışı/hatırlama yeşil, sandık parmakla da. Önceki (Oturum 30): Vitest 937/937, tam e2e yeşil (yeniRun/yeniMetal/parlat/kısayol ~11 test 6 işçide yalnız 30 sn sınırında; `--timeout 120000` ile geçer); önceki (Oturum 29): Vitest 928/928; e2e hatırlama/teslim/kısayol/tezgâh/müşteri/eşya akışı ve 9 alet dosyası 155/155; tam Playwright koşulmadı (Oturum 24b: 438/444, yeniRun/yeniMetal 30 sn sınırı, main'de de).
## Kararlar ve bekleyenler (taşınan tam satırlar)
- Deneme bağlantısı: https://claude.ai/artifact/LB2yB6KRwswbyPkQxwMWdk (kodu değiştirince yeniden yayınla; Vite'sız `index.html` + `src/`, Phaser jsDelivr'den). Özel eşyalar dalı (PR 12) kendi bağlantısında: https://claude.ai/artifact/QWUqEwkcj3VvvxsguRaGmV
- **Müşteri hatırlaması** (Sueda kartta seçti 2026-12-11: herkese isim, bazıları geri gelir): türe göre ad, teslim deftere yazılır, yeni dalgada yer başına %25 defterden biri döner ve geçen tamiri anar; yalnız söz, ödeme aynı. Tasarım `2026-12-11-musteri-hatirlama-design.md`.
- **Pencere balonu** (Sueda 2026-12-11 "penceredeyken de balonda yazsın"): eşyasını uzatan müşterinin fiş sözü pencerenin solunda balonda; ilk gelişte 7 sn, sonra fare/parmak müşterinin üstündeyken (duvardaki süsleri kapatmasın, Claude'un kararı).
- 🧪 **TEST EDİLMEDİ** Müşteri hatırlaması (adlar ve sözler Claude'un): fiş "Nirel: Yine ben! İksir şişesi hâlâ pırıl pırıl."; özel müşteri 2-3. ziyarette Teslim'de geçen tamiri anar. `?ekran=donen-musteri`, `kontroller/donen-musteri-*.png`.
