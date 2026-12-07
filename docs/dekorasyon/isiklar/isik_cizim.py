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


SUSLER = [
    ('tek-mum', 'Tek mum', 'kucuk', ['yuzey'], 15, tek_mum),
    ('mum-uclusu', 'Mum üçlüsü', 'kucuk', ['yuzey'], 20, mum_uclu),
    ('uc-kollu-samdan', 'Üç kollu şamdan', 'orta', ['yuzey'], 40, samdan),
    ('aplik', 'Duvar apliği', 'orta', ['duvar'], 35, aplik),
    ('asma-fener', 'Asma fener', 'buyuk', ['tavan'], 60, asma_fener),
    ('cicekli-fener', 'Çiçekli fener', 'buyuk', ['yuzey', 'tavan'], 65, cicekli_fener),
    ('avize', 'Mumlu avize', 'buyuk', ['tavan'], 80, avize),
]
# Varsayılan yer (sanat pikseli, sol üst; oyuncu sonra taşır). Yüzey süsleri tezgâh üstüne (y + h = 118) oturur.
VARSAYILAN = {'asma-fener': (76, 0), 'avize': (216, 0), 'aplik': (100, 40), 'cicekli-fener': (244, None),
              'uc-kollu-samdan': (72, None), 'tek-mum': (92, None), 'mum-uclusu': (104, None)}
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
        L.append(f"  {{ id: '{sid}', ad: '{ad}', fiyat: {fiyat}, yer: {yer!r}, boy: '{boy}', kategori: 'isiklar' }},".replace('"', "'"))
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


def katalog(cikti, olcek=6):
    try:
        yazi = ImageFont.truetype('DejaVuSans.ttf', 13); kucuk = ImageFont.truetype('DejaVuSans.ttf', 11)
        baslik = ImageFont.truetype('DejaVuSans-Bold.ttf', 17)
    except OSError:
        yazi = kucuk = baslik = ImageFont.load_default()
    huc = 34 * olcek
    W = Image.new('RGB', (len(SUSLER) * (huc + 12) + 12, huc * 3 + 160), (37, 30, 52))
    d = ImageDraw.Draw(W)
    d.text((14, 8), 'B · Işıklar — ilk taslak   1-2. satır: alevin iki karesi (titreme)   3. satır: parıltılı seçenek', fill=(255, 214, 90), font=baslik)
    for i, (sid, ad, boy, yer, fiyat, f) in enumerate(SUSLER):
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
    katalog(os.path.join(sys.argv[2], 'isiklar-taslak-1.png'))
    if len(sys.argv) > 3:
        js_yaz(sys.argv[3])
    print(len(SUSLER), 'süs çizildi')
