# Arşiv 8 — Test dersleri: Phaser/tarayıcı ve ortam ayrıntıları (2026-12-07'de MEMORY.md'den taşındı)

> MEMORY.md 25 KB'ı geçtiği için taşındı. Phaser sahnesi, e2e testi ya da deneme bağlantısı yayını üstünde çalışmadan önce bu dosyayı oku.

**Phaser / tarayıcı**
- Phaser 4'te maske WebGL'de filtre: `katman.enableFilters(); katman.filters.external.addMask(daire)`. Phaser belgeleri `node_modules/phaser/skills/`.
- `scene.start(key)` veri vermeden çağrılınca eski `restart({…})` verisi kalır: tek seferlik veriyi okuyunca sıfırla.
- Sınıfta aynı adlı iki yöntem: sonraki öncekini sessizce ezer; yenisini eklerken eskisini sil.
- Bir aleti "fareyle hep elde" yapma; basılı tutma = kullan, bırakma = el boş.
- Tekerlek: `input.on('wheel', (p, nesneler, dx, dy) => …)`, dy > 0 aşağı.
- Görsel hatalar için `renderer.snapshotPixel(x,y)` ile renk testi; işaretlerin test pikselini kod dışarı versin. Piksel sanatında renk testleri sınıra duyarlı, ortak noktaları (ipucu altı) seçme.
- Fareye bağlı kamera tüm testleri bozar: `testler/e2e/temel.js` bakmayı kapatır, yalnız bakma testlerinde `bakmayiAc`. Yeni spec `test`'i `./temel.js`'den alır.
- Vitest'te test edilecek yardımcıyı Phaser içe aktaran dosyaya koyma ("window is not defined").
- Boş favicon koy (`<link rel="icon" href="data:,">`), yoksa "konsol temiz" testi kırılır. Yazı tipi yüklü mü: `[...document.fonts].some(f => f.family===… && f.status==='loaded')`.
- Ortak ekranlar sabit adım yerine eşyanın `akis` listesinden okur; yeni eşya = veri + kendi ekranları.
- Eşya verisindeki bir alan yeni bir hasar türüyle karşılaşınca çizen her yeri ara (Teslim, taşma `{tur:'tasma'}`'yı küre izi sanıp çöktü).

**Ortam**
- Playwright bulutta: `PW_CHROMIUM=/opt/pw-browsers/chromium npm run e2e`; kendi betikte `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Sueda kendi bilgisayarında bir kez `npx playwright install chromium`.
- "Found another Vite dev process" → kendi Vite'ını kapat / `pkill -f vite`. Uzun e2e komutlarını böl ya da `timeout` ver. Arka planda `git stash` ile test çalıştırma.
- Deneme bağlantısı: paketlenmiş Phaser'ı yayınlama; kendi dosyalarını `mode: replace` ile yayınla, yeni dosyaları unutma, sha256 özetlerini karşılaştır. Artifact yüklemesi /tmp'den kabul edilmez.
- Superdesign CLI bulutta çalışmaz (403); web arayüzü Sueda'nın tarayıcısında çalışır, her üretim kredi harcar → önce sor.
- Yeni depoda Claude GitHub App erişimi verilmeli. SVG → PNG için `pip install cairosvg`.
