# Kategori B · Işıklar — ilk taslak (tasarım aşaması; oyun kodu değil).
# esya_cizim.py'deki Cizim sınıfını kullanır: bölge + malzeme, 3 ton, koyu kontur, ışık sol üstten.
# Çalıştırma (depo kökünden): python3 docs/dekorasyon/isiklar/isik_cizim.py docs/esya-tasarim docs/dekorasyon/isiklar oyun/src/veri/susler/isiklar.js
import os, sys
sys.path.insert(0, sys.argv[1])
from esya_cizim import Cizim, M
from PIL import Image, ImageDraw, ImageFont

M['mum'] = ((255, 246, 222), (240, 222, 180), (198, 170, 128))
M['camAmber'] = ((255, 230, 150), (250, 184, 80), (206, 120, 50))
M['camPembe'] = ((255, 214, 226), (240, 160, 190), (190, 100, 140))

ALEV = [(255, 255, 230), (255, 214, 90), (246, 140, 40), (214, 76, 40)]  # çekirdek → uç


def alev(c, x, y, kare=0):
    """2 karelik titreme: kare 1'de uç bir piksel yana kayar."""
    uc = x + (1 if kare else 0)
    c.px(uc, y - 3, ALEV[3])
    c.px(x, y - 2, ALEV[2]); c.px(uc, y - 2, ALEV[2])
    c.px(x - 1, y - 1, ALEV[2]); c.px(x, y - 1, ALEV[1]); c.px(x + 1, y - 1, ALEV[2])
    c.px(x - 1, y, ALEV[2]); c.px(x, y, ALEV[0]); c.px(x + 1, y, ALEV[2])


def mum(c, x, y0, y1, k):
    c.rect(x - 1, y0, x + 1, y1, 'mum')
    c.px(x, y0 - 1, (60, 40, 40))  # fitil
    alev(c, x, y0 - 2, k)


# Her süs: (id, ad, boy, yer, fiyat önerisi, çizim(c, kare)); ölçü çizimden hesaplanır.
def tek_mum(c, k):        # küçük · yüzey
    c.rect(2, 10, 9, 10, 'bronz')                        # tabak
    c.rect(4, 6, 7, 9, 'mum'); c.rect(8, 7, 8, 8, 'mum')  # akan mum
    c.px(5, 5, (60, 40, 40)); alev(c, 5, 4, k)


def mum_uclu(c, k):       # küçük · yüzey (üç boy)
    c.rect(1, 10, 10, 10, 'kahve')
    mum(c, 3, 7, 9, k); mum(c, 6, 6, 9, 1 - k); mum(c, 9, 8, 9, k)


def samdan(c, k):         # orta · yüzey
    c.rect(4, 21, 11, 22, 'altin'); c.rect(6, 19, 9, 20, 'altin')
    c.rect(7, 9, 8, 18, 'altin')
    c.cizgi(2, 12, 7, 15, 'altin'); c.cizgi(13, 12, 8, 15, 'altin')
    for x in (2, 13):
        c.rect(x - 1, 10, x + 1, 11, 'altin')
    c.rect(6, 7, 9, 8, 'altin')
    mum(c, 2, 6, 9, k); mum(c, 13, 6, 9, 1 - k); mum(c, 8, 3, 6, k)


def aplik(c, k):          # orta · duvar
    c.rect(1, 8, 3, 15, 'bronz')                       # duvar plakası
    c.cizgi(3, 11, 9, 11, 'bronz'); c.cizgi(4, 14, 9, 11, 'bronz')
    c.rect(7, 12, 12, 13, 'demir')                     # çanak
    c.rect(8, 6, 11, 11, 'camAmber')
    c.rect(7, 4, 12, 5, 'demir'); c.px(9, 3, (92, 98, 118))
    alev(c, 9, 10, k)


def asma_fener(c, k):     # büyük · tavan
    c.cizgi(8, 0, 8, 3, 'demir')
    c.halka(8, 5, 2, 1, 'bronz')
    c.poly([(3, 9), (8, 6), (13, 9)], 'bronz')
    c.rect(2, 10, 14, 11, 'kahve')
    c.rect(3, 12, 13, 22, 'camAmber')
    for x in (3, 8, 13):
        c.rect(x, 12, x, 22, 'kahve', bolge=900)           # kafes çubukları
    c.cizgi(3, 17, 13, 17, 'kahve', bolge=900)
    c.rect(2, 23, 14, 24, 'kahve'); c.poly([(5, 25), (11, 25), (8, 28)], 'bronz')
    alev(c, 6, 21, k); alev(c, 11, 21, 1 - k)


def cicekli_fener(c, k):  # büyük · yüzey/tavan — renk çeşidi (pembe cam, sarmaşık)
    c.halka(8, 3, 2, 1, 'altin')
    c.poly([(2, 8), (8, 5), (14, 8)], 'altin')
    c.rect(2, 9, 14, 10, 'altin')
    c.rect(3, 11, 13, 22, 'camPembe')
    for x in (3, 13):
        c.rect(x, 11, x, 22, 'altin', bolge=901)
    c.rect(2, 23, 14, 25, 'altin')
    c.rect(4, 11, 4, 14, 'yesil'); c.rect(12, 19, 12, 22, 'yesil'); c.rect(11, 22, 13, 22, 'yesil')
    c.px(5, 12, (255, 196, 214)); c.px(11, 21, (255, 246, 150))
    alev(c, 8, 19, k)


def avize(c, k):          # büyük · tavan
    c.cizgi(11, 0, 11, 6, 'demir')
    c.cizgi(11, 6, 3, 12, 'demir'); c.cizgi(11, 6, 19, 12, 'demir')
    c.rect(2, 13, 20, 14, 'bronz')
    c.poly([(9, 15), (13, 15), (11, 19)], 'bronz')
    for i, x in enumerate((3, 8, 14, 19)):
        mum(c, x, 9, 12, (i + k) % 2)
    c.px(11, 21, (176, 110, 210)); c.px(11, 20, (232, 190, 255))  # sarkan küçük kristal


def renkli_fener(cam):
    """Asma fenerin cam rengi çeşidi (Sueda: ek fikirler, 2026-12-08)."""
    def f(c, k):
        asma_fener(c, k)
        for y in range(12, 23):
            for x in range(3, 14):
                if c.mat[y][x] == 'camAmber':
                    c.mat[y][x] = cam
    return f


def kabak_fener(c, k):    # orta · yüzey · tema: cadilar-bayrami (oyulmuş kabak, içinde mum)
    c.cizgi(4, 3, 12, 3, 'demir'); c.cizgi(3, 4, 3, 7, 'demir'); c.cizgi(13, 4, 13, 7, 'demir')  # sap tutamağı
    c.rect(7, 4, 9, 6, 'yesil')                               # sap
    c.elips(5, 12, 3, 5, 'turuncu'); c.elips(11, 12, 3, 5, 'turuncu'); c.elips(8, 12, 4, 5, 'turuncu')
    oyuk = (110, 40, 24)                                       # oyulmuş yerin koyu kenarı
    isik = ALEV[1] if k == 0 else (255, 240, 150)              # içten gelen ışık titrer
    for x, y in ((4, 9), (5, 9), (6, 9), (5, 8), (10, 9), (11, 9), (12, 9), (11, 8)):   # üçgen gözler
        c.px(x, y, oyuk)
    c.px(5, 9, isik); c.px(11, 9, isik)
    for x in range(4, 13):                                     # dişli ağız
        c.px(x, 13, oyuk); c.px(x, 14, isik if x not in (6, 10) else oyuk); c.px(x, 15, oyuk if x in (4, 12) else isik)
    c.px(5, 13, isik); c.px(8, 13, isik); c.px(11, 13, isik)
    c.px(8, 14, ALEV[0])                                       # içerideki mum


def kar_mumu(c, k):       # küçük · yüzey · tema: kis (kırmızı mum, karlı tabak, çobanpüskülü)
    c.rect(1, 10, 10, 10, 'kemik')                             # karlı tabak
    c.rect(4, 5, 7, 9, 'kirmizi')
    c.rect(4, 5, 7, 5, 'krem', bolge=950); c.px(4, 6, (255, 248, 230)); c.px(7, 7, (255, 248, 230))  # akan kar/mum
    c.rect(1, 8, 2, 9, 'koyuYesil'); c.rect(9, 8, 10, 9, 'koyuYesil')
    c.px(3, 9, (236, 90, 90)); c.px(8, 9, (236, 90, 90))      # kırmızı meyveler
    c.px(5, 4, (60, 40, 40)); alev(c, 5, 3, k)


SUSLER = [
    ('tek-mum', 'Tek mum', 'kucuk', ['yuzey'], 15, tek_mum),
    ('mum-uclusu', 'Mum üçlüsü', 'kucuk', ['yuzey'], 20, mum_uclu),
    ('uc-kollu-samdan', 'Üç kollu şamdan', 'orta', ['yuzey'], 40, samdan),
    ('aplik', 'Duvar apliği', 'orta', ['duvar'], 35, aplik),
    ('asma-fener', 'Asma fener', 'buyuk', ['tavan'], 60, asma_fener),
    ('cicekli-fener', 'Çiçekli fener', 'buyuk', ['yuzey', 'tavan'], 65, cicekli_fener),
    ('avize', 'Mumlu avize', 'buyuk', ['tavan'], 80, avize),
    # Ek fikirler (Sueda 2026-12-08: "ek fikirlerden devam"): renk çeşitleri ve tema süsleri
    ('asma-fener-mavi', 'Mavi camlı asma fener', 'buyuk', ['tavan'], 60, renkli_fener('camMavi')),
    ('asma-fener-yesil', 'Yeşil camlı asma fener', 'buyuk', ['tavan'], 60, renkli_fener('camYesil')),
    ('kabak-fener', 'Kabak fener', 'orta', ['yuzey'], 35, kabak_fener),
    ('kar-mumu', 'Karlı mum', 'kucuk', ['yuzey'], 15, kar_mumu),
]
TEMA = {'kabak-fener': 'cadilar-bayrami', 'kar-mumu': 'kis'}
# Varsayılan yer (sanat pikseli, sol üst; oyuncu sonra taşır). Yüzey süsleri tezgâh üstüne (y + h = 118) oturur.
VARSAYILAN = {'asma-fener': (76, 0), 'avize': (216, 0), 'aplik': (100, 40), 'cicekli-fener': (244, None),
              'uc-kollu-samdan': (72, None), 'tek-mum': (92, None), 'mum-uclusu': (104, None),
              'asma-fener-mavi': (96, 0), 'asma-fener-yesil': (244, 0), 'kabak-fener': (212, None),
              'kar-mumu': (232, None)}
TEZGAH_UST = 118
BOYLAR = {'kucuk': (12, 12), 'orta': (16, 24), 'buyuk': (24, 32), 'mobilya': (40, 48)}
BOY_AD = {'kucuk': 'küçük', 'orta': 'orta', 'buyuk': 'büyük'}
YER_AD = {'yuzey': 'yüzey', 'duvar': 'duvar', 'tavan': 'tavan'}

DUVAR, HARC, TUGLA = (0x2a, 0x24, 0x40), (0x1c, 0x17, 0x30), (0x33, 0x2b, 0x4a)


def ciz(f, k):
    c = Cizim(); f(c, k)
    return c.resim()


HALE_YAKIN, HALE_UZAK = (92, 62, 78), (62, 46, 72)


def hale(img):
    """Işık parıltısı (seçenek): alev çekirdeğinin çevresindeki boş duvara dama (dither) deseninde
    sıcak pikseller. Yarı saydamlık yok; yalnız 2 düz renk."""
    w, h = img.size
    merkez = [(x, y) for y in range(h) for x in range(w) if img.getpixel((x, y))[:3] == ALEV[0]]
    out = img.copy()
    for y in range(h):
        for x in range(w):
            if img.getpixel((x, y))[3]:
                continue
            d = min(((x - a) ** 2 + (y - b) ** 2) ** 0.5 for a, b in merkez) if merkez else 99
            if d <= 3.5 and (x + y) % 2 == 0:
                out.putpixel((x, y), HALE_YAKIN + (255,))
            elif d <= 6 and (x % 2 == 0 and y % 2 == 0):
                out.putpixel((x, y), HALE_UZAK + (255,))
    return out


def kirp(f):
    """İki kareyi çizer, ikisini de içine alan en küçük kutuya kırpar (kontur dahil)."""
    ham = [ciz(f, k) for k in (0, 1)]
    kutu = [img.getbbox() for img in ham]
    x0, y0 = min(b[0] for b in kutu), min(b[1] for b in kutu)
    x1, y1 = max(b[2] for b in kutu), max(b[3] for b in kutu)
    return [img.crop((x0, y0, x1, y1)) for img in ham], (x0, y0, x1 - x0, y1 - y0)


def satirlar(img):
    """Aynı renkte yan yana piksel dizileri: (renk, x, y, uzunluk)."""
    w, h = img.size
    out = []
    for y in range(h):
        x = 0
        while x < w:
            p = img.getpixel((x, y))
            if p[3] == 0:
                x += 1; continue
            bas = x
            while x < w and img.getpixel((x, y)) == p:
                x += 1
            out.append((p[:3], bas, y, x - bas))
    return out


def hex6(r):
    return '0x%02x%02x%02x' % r


def js_yaz(cikti):
    """Oyunun süs sözleşmesine uygun JS: satır { id, ad, fiyat, yer, boy, kategori } + çizim { x, y, w, h, test, alevler, ciz(px, kare) }."""
    L = ['// OTOMATİK ÜRETİLDİ: docs/dekorasyon/isiklar/isik_cizim.py — elle değiştirme, betiği çalıştır.',
         '// Kategori B · Işıklar. Süs sözleşmesi (ortak-kurallar 4): satır { id, ad, fiyat, yer: [...] } + çizim { x, y, w, h, test, ciz(px) }.',
         '// Ek: boy, kategori; çizimde alevler (alev çekirdekleri) ve ciz(px, kare): kare 0/1 alevin titreme karesi.',
         '// fiyat: öneri (Katalog birleşiminde kesinleşir).', '',
         'export const ISIK_SUSLERI = [']
    for sid, ad, boy, yer, fiyat, f in SUSLER:
        tema = f", tema: '{TEMA[sid]}'" if sid in TEMA else ''
        L.append(f"  {{ id: '{sid}', ad: '{ad}', fiyat: {fiyat}, yer: {yer!r}, boy: '{boy}', kategori: 'isiklar'{tema} }},".replace('"', "'"))
    L += ['];', '', 'export const ISIK_CIZIMLERI = {']
    for sid, ad, boy, yer, fiyat, f in SUSLER:
        kareler, (bx, by, w, h) = kirp(f)
        a, b = kareler
        ortak = [(r, x, y, n) for r, x, y, n in satirlar(a)]
        # kareler arasında farklı pikseller: yalnız alev bölgesi
        fark = {(x, y) for y in range(h) for x in range(w) if a.getpixel((x, y)) != b.getpixel((x, y))}
        alevler = [[x, y] for y in range(h) for x in range(w) if a.getpixel((x, y))[:3] == ALEV[0]]
        test = next([x, y] for y in range(h - 1, -1, -1) for x in range(w)
                     if a.getpixel((x, y))[3] and (x, y) not in fark and a.getpixel((x, y))[:3] not in (ALEV + [(27, 16, 32)]))
        def runs(img, sadece_fark):
            out = []
            for r, x, y, n in satirlar(img):
                hucre = {(x + i, y) for i in range(n)}
                if sadece_fark and not (hucre & fark):
                    continue
                out.append(f'px({hex6(r)}, {x}, {y}, {n}, 1);')
            return out
        sabit = [s for s in runs(a, False)]
        vx, vy = VARSAYILAN[sid]
        vy = TEZGAH_UST - h if vy is None else vy
        L.append(f"  '{sid}': {{ x: {vx}, y: {vy}, w: {w}, h: {h}, test: {test}, alevler: {alevler}, ciz(px, kare = 0) {{")
        for i in range(0, len(sabit), 6):
            L.append('    ' + ' '.join(sabit[i:i + 6]))
        k1 = runs(b, True)
        L.append('    if (kare !== 1) return;')
        L.append('    // 2. kare: alev bir piksel kayar (üstüne boyanır)')
        for i in range(0, len(k1), 6):
            L.append('    ' + ' '.join(k1[i:i + 6]))
        L.append('  } },')
    L += ['};', '', "export const isikBul = (id) => ISIK_SUSLERI.find((s) => s.id === id);", '']
    open(cikti, 'w').write('\n'.join(L))


def katalog(cikti, olcek=6, secili=None, baslik_yazi=None):
    liste = [x for x in SUSLER if secili is None or x[0] in secili]
    try:
        yazi = ImageFont.truetype('DejaVuSans.ttf', 13); kucuk = ImageFont.truetype('DejaVuSans.ttf', 11)
        baslik = ImageFont.truetype('DejaVuSans-Bold.ttf', 17)
    except OSError:
        yazi = kucuk = baslik = ImageFont.load_default()
    huc = 34 * olcek
    W = Image.new('RGB', (max(len(liste), 4) * (huc + 12) + 12, huc * 3 + 160), (37, 30, 52))
    d = ImageDraw.Draw(W)
    d.text((14, 8), baslik_yazi or 'B · Işıklar — ilk taslak   1-2. satır: alevin iki karesi (titreme)   3. satır: parıltılı seçenek', fill=(255, 214, 90), font=baslik)
    for i, (sid, ad, boy, yer, fiyat, f) in enumerate(liste):
        kareler, (bx, by, w, h) = kirp(f)
        x = 12 + i * (huc + 12)
        for satir in (0, 1, 2):
            y = 40 + satir * (huc + 6)
            # Dükkân duvarı: taş + harç
            d.rectangle([x, y, x + huc, y + huc], fill=DUVAR)
            for ty in range(0, huc, 8 * olcek):
                d.line([x, y + ty, x + huc, y + ty], fill=HARC, width=olcek)
            img = kareler[satir % 2]
            if satir == 2:
                img = hale(img)
            img = img.resize((w * olcek, h * olcek), Image.NEAREST)
            W.paste(img, (x + (huc - img.width) // 2, y + huc - img.height - 4), img)
        y = 40 + 3 * (huc + 6)
        d.text((x + 4, y), ad, fill=(236, 227, 208), font=yazi)
        d.text((x + 4, y + 18), f'{BOY_AD[boy]} · {w}×{h} · {fiyat} sikke', fill=(180, 170, 200), font=kucuk)
        d.text((x + 4, y + 34), 'yer: ' + ', '.join(YER_AD[v] for v in yer), fill=(180, 170, 200), font=kucuk)
    W.save(cikti)


if __name__ == '__main__':
    ILK = ['tek-mum', 'mum-uclusu', 'uc-kollu-samdan', 'aplik', 'asma-fener', 'cicekli-fener', 'avize']
    katalog(os.path.join(sys.argv[2], 'isiklar-taslak-1.png'), secili=ILK)
    katalog(os.path.join(sys.argv[2], 'isiklar-taslak-2.png'), secili=[x[0] for x in SUSLER if x[0] not in ILK],
            baslik_yazi='B · Işıklar — ek fikirler   1-2. satır: iki kare   3. satır: parıltılı')
    if len(sys.argv) > 3:
        js_yaz(sys.argv[3])
    print(len(SUSLER), 'süs çizildi')
