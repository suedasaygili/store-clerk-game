# Dekorasyon A · Bitkiler ve mantarlar — piksel çizim taslağı (tasarım aşaması; oyun kodu değil).
# esya_cizim.py'nin Cizim sınıfını kullanır: bölge + malzeme, 3 ton, koyu kontur kendiliğinden.
# Çalıştırma: python3 bitkiler_cizim.py <cikti_klasoru> [pencere_gorunumu.png]
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'esya-tasarim'))
from PIL import Image, ImageDraw, ImageFont  # noqa: E402
import esya_cizim as ec  # noqa: E402
from esya_cizim import Cizim, M  # noqa: E402

M['toprak'] = ((240, 160, 104), (200, 110, 66), (136, 66, 44))     # pişmiş toprak saksı
M['tas'] = ((206, 196, 214), (150, 140, 164), (98, 90, 116))       # taş havan (duvardan açık, sıcak gri)
M['lavanta'] = ((226, 200, 255), (178, 136, 238), (118, 84, 178))
M['hasir'] = ((236, 196, 120), (196, 144, 76), (138, 92, 46))      # asma sepet
M['sap'] = ((250, 236, 214), (226, 206, 180), (172, 148, 124))     # mantar sapı
M['ip'] = ((214, 170, 110), (170, 124, 72), (120, 82, 46))

ISIK = (255, 255, 240)
SARI = (255, 226, 90)
CAMGOBEGI = (190, 255, 250)

S = []  # (id, ad, boy, yer, fonksiyon)


def sus(id_, ad, boy, yer):
    def kaydet(f):
        S.append((id_, ad, boy, yer, f))
        return f
    return kaydet


def saksi(c, x0, x1, y0, y1, mat='toprak'):
    """Ağzı geniş, dibi dar saksı + kenar bandı."""
    c.poly([(x0 + 1, y0 + 2), (x1 - 1, y0 + 2), (x1 - 2, y1), (x0 + 2, y1)], mat)
    c.rect(x0, y0, x1, y0 + 1, mat)


def yaprak(c, x, y, yon, uzun=3, mat='yesil'):
    """Saptan yana çıkan küçük yaprak (yon: -1 sol, 1 sağ)."""
    c.poly([(x, y), (x + yon * uzun, y - 2), (x + yon * (uzun + 1), y - 1), (x + yon, y + 1)], mat)


def cicek(c, cx, cy, mat='pembe', orta=SARI):
    b = c.rect(cx - 1, cy - 2, cx + 1, cy + 2, mat)
    c.rect(cx - 2, cy - 1, cx + 2, cy + 1, mat, b)
    c.px(cx, cy, orta)


# ---------------------------------------------------------------- süsler
@sus('kaktus', 'Çiçekli kaktüs', 'kucuk', ['yuzey'])
def kaktus(c):
    # içerik kutusu x 1-10, y 1-10 (kontur dahil 12x12)
    gov = c.rect(5, 2, 7, 7, 'yesil')
    c.rect(2, 3, 3, 5, 'yesil'); c.rect(3, 5, 4, 5, 'yesil', gov)
    c.rect(9, 2, 10, 4, 'yesil'); c.rect(8, 4, 8, 4, 'yesil', gov)
    c.px(6, 3, (232, 255, 210))
    c.px(6, 1, (255, 150, 190))
    c.poly([(3, 9), (9, 9), (8, 10), (4, 10)], 'toprak')
    c.rect(2, 8, 10, 8, 'toprak')


@sus('mantar_isik', 'Işıyan mantar kümesi', 'kucuk', ['yuzey', 'zemin'])
def mantar_isik(c):
    c.rect(4, 5, 4, 9, 'sap'); c.rect(8, 7, 8, 9, 'sap'); c.rect(2, 8, 2, 9, 'sap')
    c.rect(2, 2, 6, 4, 'camgobegi'); c.rect(3, 1, 5, 1, 'camgobegi', None)
    c.rect(7, 5, 10, 6, 'camgobegi')
    c.rect(1, 7, 3, 7, 'camgobegi')
    c.rect(1, 10, 10, 10, 'koyuYesil')  # yosun taban
    for x, y in ((3, 2), (5, 3), (8, 5)):
        c.px(x, y, CAMGOBEGI)


@sus('havan_lavanta', 'Havanda lavanta', 'kucuk', ['yuzey'])
def havan_lavanta(c):
    for x in (3, 5, 7):
        c.cizgi(x, 3, x, 5, 'koyuYesil')
    for x, y in ((3, 1), (5, 2), (7, 1), (4, 3), (6, 3)):
        c.rect(x, y, x, y + 1, 'lavanta')
    c.cizgi(10, 1, 8, 5, 'ahsap')  # tokmak
    c.poly([(1, 6), (10, 6), (9, 9), (2, 9)], 'tas')
    c.rect(3, 10, 8, 10, 'tas')


@sus('saksi_cicek', 'Pembe saksı çiçeği', 'orta', ['yuzey'])
def saksi_cicek(c):
    c.cizgi(8, 7, 8, 16, 'koyuYesil')
    yaprak(c, 7, 13, -1, 3); yaprak(c, 9, 12, 1, 3); yaprak(c, 7, 10, -1, 2)
    cicek(c, 8, 5)
    c.rect(11, 8, 11, 9, 'pembe')  # tomurcuk
    saksi(c, 3, 13, 17, 22)


@sus('mantar_yildiz', 'Yıldızlı büyü mantarı', 'orta', ['yuzey', 'zemin'])
def mantar_yildiz(c):
    # içerik kutusu x 1-14, y 1-22
    c.poly([(5, 10), (8, 10), (9, 19), (4, 19)], 'sap')
    c.rect(3, 20, 10, 20, 'sap')
    c.poly([(1, 10), (2, 5), (4, 3), (9, 3), (11, 5), (12, 10)], 'mor')
    c.rect(2, 10, 11, 11, 'mor')
    for x, y in ((4, 5), (8, 5), (10, 8), (6, 8)):
        c.px(x, y, SARI)
    c.px(3, 5, (230, 190, 255))
    c.rect(13, 17, 13, 20, 'sap')  # küçük yavru mantar
    c.rect(12, 15, 14, 16, 'mor')
    c.px(12, 15, SARI)


@sus('asma_sarmasik', 'Asma sarmaşık', 'orta', ['tavan'])
def asma_sarmasik(c):
    c.rect(7, 1, 8, 1, 'demir')
    c.cizgi(7, 2, 3, 9, 'ip'); c.cizgi(8, 2, 12, 9, 'ip')
    saksi(c, 2, 13, 9, 13)
    for x, y in ((3, 7), (6, 6), (9, 7), (11, 6)):  # saksıdan taşan yapraklar
        c.rect(x, y, x + 1, y + 2, 'yesil')
    for x, top, boy in ((1, 10, 10), (14, 11, 8), (5, 14, 6), (10, 14, 8)):
        c.cizgi(x, top, x, top + boy, 'yesil')
        for k in range(top + 2, top + boy, 3):
            dx = 1 if x < 14 and (k // 3) % 2 else -1
            if x == 1: dx = 1
            c.rect(x + dx, k, x + dx, k + 1, 'ejderha')


@sus('asma_sepet', 'Çiçekli asma sepet', 'orta', ['tavan'])
def asma_sepet(c):
    c.rect(7, 1, 8, 1, 'demir')
    c.cizgi(7, 2, 2, 10, 'ip'); c.cizgi(8, 2, 13, 10, 'ip')
    yap = c.elips(7.5, 11, 6, 2, 'yesil')
    cicek(c, 4, 10, 'pembe'); cicek(c, 8, 9, 'sari', (255, 255, 255)); cicek(c, 11, 11, 'lavanta')
    c.poly([(1, 13), (14, 13), (12, 18), (3, 18)], 'hasir')
    c.cizgi(3, 15, 12, 15, 'ahsap')  # örgü çizgisi
    c.cizgi(1, 14, 1, 20, 'yesil'); c.rect(2, 18, 2, 19, 'ejderha')


@sus('buyuk_saksi', 'Ay meyveli büyük bitki', 'buyuk', ['zemin'])
def buyuk_saksi(c):
    c.cizgi(12, 10, 12, 23, 'kahve', 2)
    c.cizgi(12, 18, 7, 14, 'kahve'); c.cizgi(13, 16, 18, 12, 'kahve')
    for pts in (
        [(3, 12), (8, 9), (10, 13), (6, 16)],
        [(17, 10), (22, 7), (23, 12), (19, 14)],
        [(9, 4), (13, 1), (16, 4), (13, 9)],
        [(4, 20), (9, 17), (11, 20), (7, 22)],
        [(15, 19), (20, 16), (22, 20), (17, 22)],
        [(8, 8), (11, 5), (12, 10)],
        [(14, 8), (18, 5), (17, 10)],
    ):
        c.poly(pts, 'yesil')
    for x, y in ((6, 12), (20, 10), (12, 4), (18, 19)):  # parlayan ay meyveleri
        c.elips(x, y, 1, 1, 'sari')
        c.px(x - 1, y - 1, ISIK)
    saksi(c, 5, 20, 24, 30, 'toprak')
    c.cizgi(8, 27, 17, 27, 'kahve')  # saksı deseni


# ---------------------------------------------------------------- çıktı
def ciz(f):
    c = Cizim()
    f(c)
    img = c.resim()
    return img.crop(img.getbbox())


SINIR = {'kucuk': (12, 12), 'orta': (16, 24), 'buyuk': (24, 32), 'mobilya': (40, 48)}
BOY_AD = {'kucuk': 'Küçük', 'orta': 'Orta', 'buyuk': 'Büyük'}
YER_AD = {'yuzey': 'yüzey', 'tavan': 'tavan', 'zemin': 'zemin', 'duvar': 'duvar'}


def denetle():
    hatalar = 0
    for id_, ad, boy, yer, f in S:
        w, h = ciz(f).size
        sw, sh = SINIR[boy]
        tamam = w <= sw and h <= sh
        print(f'{"✓" if tamam else "✗"} {id_:15s} {w:2d}x{h:2d}  ({boy} ≤ {sw}x{sh})  yer={yer}')
        hatalar += 0 if tamam else 1
    assert not hatalar, f'{hatalar} süs boy sınırını aşıyor'


def katalog(cikti, olcek=6):
    try:
        yazi = ImageFont.truetype('DejaVuSans.ttf', 13)
        baslik = ImageFont.truetype('DejaVuSans-Bold.ttf', 17)
    except OSError:
        yazi = baslik = ImageFont.load_default()
    hw, hh = 24 * olcek + 30, 32 * olcek + 56
    W = Image.new('RGB', (len(S) * hw + 20, hh + 50), (42, 36, 64))
    d = ImageDraw.Draw(W)
    d.text((12, 10), 'A · Bitkiler ve mantarlar — taslak (gerçek boy oranında, 1 sanat pikseli = 6 px)', fill=(240, 200, 130), font=baslik)
    for i, (id_, ad, boy, yer, f) in enumerate(S):
        x, y = 10 + i * hw, 44
        d.rectangle([x + 3, y, x + hw - 3, y + hh - 4], fill=(58, 50, 80))
        img = ciz(f)
        big = img.resize((img.width * olcek, img.height * olcek), Image.NEAREST)
        W.paste(big, (x + (hw - big.width) // 2, y + 8 + 32 * olcek - big.height), big)
        d.text((x + 10, y + 32 * olcek + 14), f'{i + 1}. {ad}', fill=(236, 227, 208), font=yazi)
        d.text((x + 10, y + 32 * olcek + 32), f'{BOY_AD[boy]} {img.width}×{img.height} · {", ".join(YER_AD[t] for t in yer)}', fill=(170, 160, 200), font=yazi)
    W.save(cikti)


# Pencere görünümünde örnek dizilim (sanat pikseli; oyuncu kendisi dizer, burası yalnız örnek).
# Yüzey = tezgâh üst kenarı y 118; tavan = duvar tepesi y 8'den asılı. Yan raflar (x<66, x>264) boş kalır.
# Sol üst köşeler 4'lük ızgarada; üst üste binmez. Büyük saksı zemin süsü: bugün zemin görünmediği için duvarın önünde örnek.
ORNEK = [
    ('asma_sarmasik', 76, 8, 'ust'), ('asma_sepet', 236, 8, 'ust'),
    ('saksi_cicek', 72, 118, 'alt'), ('buyuk_saksi', 92, 118, 'alt'), ('kaktus', 212, 118, 'alt'),
    ('havan_lavanta', 224, 118, 'alt'), ('mantar_isik', 236, 118, 'alt'), ('mantar_yildiz', 248, 118, 'alt'),
]


def varsayilan_yer(id_, h):
    for i, x, y, hiza in ORNEK:
        if i == id_:
            return x, (y - h if hiza == 'alt' else y)
    raise KeyError(id_)


def dukkanda(arka, cikti, oy=73):
    W = Image.open(arka).convert('RGBA')
    ciz_ = {id_: f for id_, _, _, _, f in S}
    for id_, x, y, hiza in ORNEK:
        img = ciz(ciz_[id_])
        big = img.resize((img.width * 4, img.height * 4), Image.NEAREST)
        py = y * 4 + oy - (big.height if hiza == 'alt' else 0)
        W.alpha_composite(big, (x * 4, py))
    W.convert('RGB').save(cikti)


# ---------------------------------------------------------------- oyuna aktarım (süs sözleşmesi)
# SUSLER satırı { id, ad, fiyat, yer } + çizim kaydı { x, y, w, h, test: [x, y], ciz(px) }; px(renk, x, y, w, h). yer her zaman dizi.
# Birleşimi ana dekorasyon konusu yapar; bu dosya yalnız A kategorisinin önerisidir. Fiyat Katalog'da belirlenir (şimdilik null).
def js_aktar(cikti):
    satir, kayit = [], []
    for id_, ad, boy, yer, f in S:
        img = ciz(f)
        w, h = img.size
        calls = []
        for y in range(h):
            x = 0
            while x < w:
                r = img.getpixel((x, y))
                if r[3] == 0:
                    x += 1
                    continue
                x0 = x
                while x < w and img.getpixel((x, y)) == r:
                    x += 1
                renk = '#%02x%02x%02x' % r[:3]
                calls.append(f"px('{renk}', {x0}, {y}, {x - x0}, 1);")
        # test pikseli: ortaya en yakın, kontur olmayan dolu piksel
        aday = [(abs(x - w // 2) + abs(y - h // 2), x, y) for y in range(h) for x in range(w)
                if img.getpixel((x, y))[3] and img.getpixel((x, y))[:3] != ec.KONTUR]
        _, tx, ty = min(aday)
        vx, vy = varsayilan_yer(id_, h)
        satir.append(f"  {{ id: '{id_}', ad: '{ad}', fiyat: null, yer: {yer!r}, boy: '{boy}', kategori: 'A' }},".replace('"', "'"))
        kayit.append(f"  {id_}: {{\n    x: {vx}, y: {vy}, w: {w}, h: {h}, test: [{tx}, {ty}],\n    ciz(px) {{\n      " + '\n      '.join(calls) + "\n    },\n  },")
    with open(cikti, 'w') as d:
        d.write('// Dekorasyon A · Bitkiler ve mantarlar — bitkiler_cizim.py ile üretildi, elle değiştirme.\n')
        d.write('// SUSLER satırları (src/veri/susler.js) ve SUS_YERLERI kayıtları (src/tezgah/susCiz.js) için öneri; biçim ortak-kurallar.md 4.\n\n')
        d.write('export const SUSLER_A = [\n' + '\n'.join(satir) + '\n];\n\n')
        d.write('export const SUS_CIZIM_A = {\n' + '\n'.join(kayit) + '\n};\n')


if __name__ == '__main__':
    hedef = sys.argv[1] if len(sys.argv) > 1 else '.'
    denetle()
    katalog(os.path.join(hedef, 'A-bitkiler-taslak.png'))
    js_aktar(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'A-bitkiler-susler.js'))
    if len(sys.argv) > 2:
        dukkanda(sys.argv[2], os.path.join(hedef, 'A-bitkiler-dukkanda.png'))
