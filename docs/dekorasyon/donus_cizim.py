# Zemin süslerinin yandan ve arkadan çizimi (Sueda 2026-12-09: "çevirmekten kastım tam 90 derece çevirmekti").
# Dört yön: ön (eski çizim), sağ yan (bu dosya), arka (bu dosya), sol yan (sağın aynası, oyunda).
# Yöntem mobilya_cizim.py ile aynı (bölge + malzeme, 3 ton, koyu kontur, ışık sol üstten).
# Çalıştırma: python3 donus_cizim.py [hedef_klasör]  ->  oyun/src/veri/dekorasyon/donusCiz.js + donus.png (taslak)
import os
import sys
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mobilya_cizim as mc  # noqa: E402
ec = mc.ec
SARI_GOZ = mc.SARI_GOZ
KOYU = mc.KOYU


# --- Koltuklar: yan (oturulacak yer sağa bakar) ve arka ---
def koltuk_yan(c, mat, sirt=None, kol=None):
    sirt = sirt or mat
    kol = kol or mat
    c.elips(4, 6, 3, 5, sirt, bolge=1)            # sırtın yuvarlak üstü (yandan ince)
    c.rect(1, 6, 7, 23, sirt, bolge=1)            # sırt
    c.rect(6, 14, 21, 18, mat)                    # minder (kolun üstünden görünür)
    c.rect(5, 11, 21, 23, kol, bolge=2)           # kolun yan yüzü (minderin önünde)
    c.rect(19, 11, 21, 23, kol, bolge=3)          # kolun ön ucu
    c.rect(2, 24, 3, 25, 'kahve'); c.rect(18, 24, 19, 25, 'kahve')


def koltuk_arka(c, mat, sirt=None, kol=None):
    sirt = sirt or mat
    kol = kol or mat
    c.rect(1, 11, 6, 23, kol); c.rect(22, 11, 27, 23, kol)   # kollar iki yanda
    c.elips(14, 7, 9, 6, sirt, bolge=1)
    c.rect(5, 7, 23, 23, sirt, bolge=1)                       # sırtın arkası: yere kadar
    c.rect(6, 20, 22, 23, sirt, bolge=4)                      # alt kenar gölgesi
    c.rect(2, 24, 3, 25, 'kahve'); c.rect(25, 24, 26, 25, 'kahve')


def kabak_koltuk_yan(c):
    koltuk_yan(c, 'kabak')
    for y in range(3, 15):
        c.px(4, y, ec.M['kabak'][2])              # sırtta tek dilim
    c.rect(3, 0, 5, 1, 'yesil')                   # sap
    c.rect(9, 13, 18, 14, 'koyuYesil')            # yaprak minder kenarı
    for x in (10, 15):
        c.px(x, 17, ec.M['kabak'][2])             # kolda dilimler


def kabak_koltuk_arka(c):
    koltuk_arka(c, 'kabak')
    for x in (9, 14, 19):
        for y in range(3 if x == 14 else 4, 22):
            c.px(x, y, ec.M['kabak'][2])
    c.rect(13, 0, 15, 1, 'yesil')
    c.elips(9, 1, 3, 1, 'koyuYesil')              # yaprak (arkadan bakınca öbür yanda)


def kedi_koltuk_yan(c):
    koltuk_yan(c, 'siyah')
    c.poly([(2, 3), (5, -3), (8, 2)], 'siyah', bolge=1)   # tek kulak (öteki arkasında)
    c.px(5, 0, ec.M['pembe'][1])
    c.px(7, 7, SARI_GOZ); c.px(7, 8, SARI_GOZ)    # gözün kenarı
    c.cizgi(1, 20, -2, 16, 'siyah', kalin=2)      # kuyruk arkada
    c.cizgi(-2, 16, -1, 12, 'siyah', kalin=2)
    c.rect(9, 13, 18, 14, 'mor')                  # minder kenarı


def kedi_koltuk_arka(c):
    koltuk_arka(c, 'siyah')
    c.poly([(5, 4), (7, -2), (11, 2)], 'siyah', bolge=1)
    c.poly([(17, 2), (21, -2), (23, 4)], 'siyah', bolge=1)
    c.cizgi(14, 10, 13, 18, 'siyah', kalin=2)     # kuyruk ortada sarkar
    c.cizgi(13, 18, 15, 24, 'siyah', kalin=2)
    for y in (9, 14, 19):
        c.px(9, y, ec.M['siyah'][0]); c.px(19, y + 1, ec.M['siyah'][0])   # tüy parlaması


def hediye_koltuk_yan(c):
    koltuk_yan(c, 'kirmizi')
    c.rect(3, 1, 5, 23, 'altin')                  # kurdele sırtta
    c.rect(5, 16, 21, 17, 'altin', bolge=99)      # kurdele kolda
    c.elips(4, 0, 3, 2, 'altin', bolge=98)        # fiyonk yandan
    c.rect(9, 13, 18, 14, 'yesil')


def hediye_koltuk_arka(c):
    koltuk_arka(c, 'kirmizi')
    c.rect(13, 1, 15, 23, 'altin')
    c.rect(5, 11, 23, 12, 'altin', bolge=99)
    c.elips(10, 0, 3, 2, 'altin', bolge=98)
    c.elips(18, 0, 3, 2, 'altin', bolge=98)
    c.rect(13, 0, 15, 1, 'sari')


# --- Cadılar Bayramı koltukları (2026-12-09) ---
def seytan_koltuk_yan(c):
    koltuk_yan(c, 'kirmizi')
    c.poly([(2, 4), (1, -3), (3, -2), (6, 2)], 'siyah', bolge=1001)   # boynuz (öteki arkada)
    c.rect(9, 13, 18, 14, 'deri')                     # yastığın kenarı
    c.cizgi(1, 21, -2, 17, 'kirmizi', kalin=2, bolge=1003)     # kuyruk arkada
    c.cizgi(-2, 17, -1, 13, 'kirmizi', kalin=2, bolge=1003)
    c.poly([(-2, 13), (0, 10), (1, 13)], 'kirmizi', bolge=1004)


def seytan_koltuk_arka(c):
    koltuk_arka(c, 'kirmizi')
    c.poly([(5, 6), (3, -2), (5, -1), (9, 3)], 'siyah', bolge=1001)
    c.poly([(23, 6), (25, -2), (23, -1), (19, 3)], 'siyah', bolge=1002)
    c.cizgi(14, 12, 14, 18, 'kirmizi', bolge=1003)    # kuyruk sırttan sarkar
    c.poly([(12, 19), (14, 16), (16, 19), (14, 22)], 'kirmizi', bolge=1004)


def hayalet_koltuk_yan(c):
    koltuk_yan(c, 'hayalet')
    c.rect(1, 23, 21, 24, 'hayalet', bolge=1)
    for x in range(1, 21, 5):
        c.elips(x + 1, 25, 1, 1, 'hayalet', bolge=1)
    c.px(7, 5, KOYU); c.px(7, 6, KOYU)                # gözün kenarı
    c.rect(9, 13, 18, 14, 'mor')


def hayalet_koltuk_arka(c):
    koltuk_arka(c, 'hayalet')
    mc.hayalet_etek(c, 'hayalet')
    for y in (8, 14, 19):                             # örtünün kıvrımları
        c.px(9, y, ec.M['hayalet'][2]); c.px(19, y + 2, ec.M['hayalet'][2])


def frankenstein_koltuk_yan(c):
    koltuk_yan(c, 'frank')
    c.rect(3, 5, 9, 7, 'demir', bolge=1101)           # cıvata bize doğru
    c.rect(9, 13, 18, 14, 'mor')
    c.px(10, 18, KOYU); c.px(11, 17, KOYU); c.px(12, 18, KOYU); c.px(13, 17, KOYU)   # kolda dikiş


def frankenstein_koltuk_arka(c):
    koltuk_arka(c, 'frank')
    c.rect(0, 5, 4, 7, 'demir', bolge=1101)
    c.rect(24, 5, 28, 7, 'demir', bolge=1102)
    for x in range(7, 22):                            # sırtta enine dikiş
        c.px(x, 13, KOYU)
    for x in range(8, 22, 3):
        c.px(x, 12, KOYU); c.px(x, 14, KOYU)


def goz_koltuk_yan(c):
    koltuk_yan(c, 'acikMavi')
    c.elips(5, 2, 2, 2, 'pembe')                      # beyin yaması
    c.rect(6, 6, 7, 10, 'kemik')                      # gözün yandan görünen kenarı
    c.px(7, 8, ec.M['yesil'][1])
    c.elips(15, 19, 2, 2, 'pembe')
    c.rect(9, 13, 18, 14, 'acikMavi', bolge=2001)


def goz_koltuk_arka(c):
    koltuk_arka(c, 'acikMavi')
    c.elips(21, 2, 3, 2, 'pembe')                     # yama arkadan öbür yanda
    c.elips(4, 19, 2, 2, 'pembe')
    for x, y in ((10, 9), (17, 15), (12, 18)):        # damarcıklar
        c.px(x, y, ec.M['kirmizi'][1])


# --- İksir dolabı ---
def dolap_yan(c):
    c.rect(1, 4, 12, 44, 'ahsap', bolge=1)        # yan tahta (dolabın derinliği)
    c.poly([(0, 4), (2, 0), (12, 0), (14, 4)], 'kahve')
    for y in (12, 22, 32):
        c.rect(2, y, 11, y, 'ahsap', bolge=5)     # tahta ekleri
    c.rect(11, 5, 12, 43, 'kahve', bolge=6)       # ön kenar (kapı pervazı)
    c.rect(1, 45, 3, 47, 'kahve'); c.rect(10, 45, 12, 47, 'kahve')


def dolap_arka(c):
    c.rect(2, 4, 33, 44, 'ahsap', bolge=1)
    c.poly([(0, 4), (4, 0), (31, 0), (35, 4)], 'kahve')
    for x in (9, 17, 25):
        c.rect(x, 5, x, 43, 'ahsap', bolge=5)     # arka tahtalar
    c.rect(3, 23, 32, 23, 'kahve', bolge=6)       # çapraz kuşak
    c.rect(3, 45, 6, 47, 'kahve'); c.rect(29, 45, 32, 47, 'kahve')


# --- Hazine sandığı ---
def sandik_yan(c):
    c.rect(0, 0, 3, 9, 'kirmizi', bolge=1)        # açık kapak arkada dik durur
    c.rect(0, 0, 3, 1, 'altin', bolge=2)
    c.poly([(4, 9), (6, 4), (8, 9)], 'camgobegi') # kristal kenardan görünür
    c.poly([(8, 9), (10, 5), (12, 9)], 'camMor')
    c.rect(0, 9, 14, 21, 'kirmizi')
    c.rect(0, 9, 14, 10, 'altin', bolge=77)
    c.rect(6, 9, 7, 21, 'altin')                  # yan bant
    c.rect(11, 14, 12, 16, 'altin')               # kilidin kenarı
    ec.parilti(c, 6, 5)


def sandik_arka(c):
    c.elips(12, 5, 11, 5, 'kirmizi', bolge=1)     # kapağın dışı (açık, bize dönük)
    c.rect(1, 5, 23, 9, 'kirmizi', bolge=1)
    for x in (3, 20):
        c.rect(x, 0, x + 1, 9, 'altin', bolge=2)  # kapak bantları
    c.rect(0, 9, 24, 21, 'kirmizi')
    for x in (3, 20):
        c.rect(x, 9, x + 1, 21, 'altin')
    c.rect(0, 9, 24, 10, 'altin', bolge=77)
    c.rect(9, 13, 15, 13, 'kirmizi', bolge=3)     # menteşe çizgisi


# --- Taşınma kutusu ---
def kutu_yan(c):
    c.poly([(1, 7), (6, 7), (4, 2), (0, 3)], 'karton')     # kapak yandan
    c.poly([(9, 7), (15, 7), (17, 3), (12, 3)], 'karton')
    c.rect(1, 7, 15, 21, 'karton')
    c.rect(1, 7, 15, 8, 'kahve', bolge=55)
    c.rect(7, 9, 8, 20, 'karton', bolge=56)       # bant
    ok = [(4, 12), (3, 13), (4, 13), (5, 13), (4, 14), (4, 15), (4, 16)]
    for x, y in ok:
        c.px(x, y, ec.M['karton'][2])


def kutu_arka(c):
    c.poly([(1, 7), (10, 7), (7, 3), (-1, 3)], 'karton')
    c.poly([(12, 7), (21, 7), (23, 3), (15, 3)], 'karton')
    c.rect(1, 7, 21, 21, 'karton')
    c.rect(1, 7, 21, 8, 'kahve', bolge=55)
    c.rect(10, 9, 12, 20, 'karton', bolge=56)     # koli bandı
    c.px(5, 16, ec.M['karton'][2]); c.px(16, 13, ec.M['karton'][2])   # ezik


# (oyundaki kimlik, yan, arka). Büyük bitki her yandan aynı görünür: dönüşü ön çizimiyle (oyunda).
DONUS = [
    ('kabak-koltuk', kabak_koltuk_yan, kabak_koltuk_arka),
    ('kedi-koltuk', kedi_koltuk_yan, kedi_koltuk_arka),
    ('hediye-koltuk', hediye_koltuk_yan, hediye_koltuk_arka),
    ('iksir-dolabi', dolap_yan, dolap_arka),
    ('hazine-sandigi', sandik_yan, sandik_arka),
    ('tasinma-kutusu', kutu_yan, kutu_arka),
    ('seytan-koltuk', seytan_koltuk_yan, seytan_koltuk_arka),
    ('hayalet-koltuk', hayalet_koltuk_yan, hayalet_koltuk_arka),
    ('frankenstein-koltuk', frankenstein_koltuk_yan, frankenstein_koltuk_arka),
    ('goz-koltuk', goz_koltuk_yan, goz_koltuk_arka),
]


def kayit(img):
    """Resmi oyunun süs çizim kaydına çevirir: { w, h, test:[x,y], ciz(p) } (mobilya_cizim.js_disa_aktar ile aynı)."""
    img = img.convert('RGBA')
    w, h = img.size
    cagrilar = []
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
            cagrilar.append(f'p(0x{r[0]:02x}{r[1]:02x}{r[2]:02x},{x0},{y},{x - x0},1)')

    def iyi(x, y):
        r = img.getpixel((x, y))
        return r[3] and all(0 <= x + dx < w and 0 <= y + dy < h and img.getpixel((x + dx, y + dy)) == r
                            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    aday = sorted(((x - w // 2) ** 2 + (y - h // 2) ** 2, x, y) for y in range(h) for x in range(w) if iyi(x, y))
    tx, ty = aday[0][1], aday[0][2]
    satir = [f'{{ w: {w}, h: {h}, test: [{tx}, {ty}], ciz(p) {{']
    for i in range(0, len(cagrilar), 8):
        satir.append('      ' + '; '.join(cagrilar[i:i + 8]) + ';')
    satir.append('    } }')
    return '\n'.join(satir)


def disa_aktar(cikti):
    s = ['// ÜRETİLDİ: docs/dekorasyon/donus_cizim.py (elle düzenleme; betiği değiştirip yeniden çalıştır).',
         '// Zemin süslerinin sağ yandan (yan) ve arkadan (arka) çizimi; sol yan oyunda yanın aynası.',
         '/* eslint-disable */', 'export const DONUS_CIZIM = {']
    for id_, yan, arka in DONUS:
        s.append(f"  '{id_}': {{")
        s.append(f'    yan: {kayit(mc.ciz(yan))},')
        s.append(f'    arka: {kayit(mc.ciz(arka))},')
        s.append('  },')
    s.append('};')
    open(cikti, 'w').write('\n'.join(s) + '\n')


def taslak(cikti, olcek=6):
    try:
        yazi = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    except OSError:
        yazi = ImageFont.load_default()
    onler = {mc.JS_ID[no]: mc.ciz(f[0], *f[1:]) for no, _a, _b, _c, _d, f in mc.D if no in mc.JS_ID}
    satirlar = []
    for id_, yan, arka in DONUS:
        y = mc.ciz(yan)
        satirlar.append((id_, [onler[id_], y, mc.ciz(arka), y.transpose(Image.FLIP_LEFT_RIGHT)]))
    hw, hh = 52 * olcek, 54 * olcek
    W = Image.new('RGB', (4 * hw, len(satirlar) * (hh + 24) + 30), (0x1c, 0x17, 0x30))
    d = ImageDraw.Draw(W)
    for i, ad in enumerate(['ön', 'sağ yan', 'arka', 'sol yan']):
        d.text((i * hw + 10, 6), ad, fill=(240, 192, 64), font=yazi)
    for r, (id_, resimler) in enumerate(satirlar):
        y0 = 30 + r * (hh + 24)
        for i, img in enumerate(resimler):
            x0 = i * hw
            d.rectangle([x0 + 4, y0, x0 + hw - 4, y0 + hh - 4], fill=(0x2a, 0x24, 0x40))
            b = img.resize((img.width * olcek, img.height * olcek), Image.NEAREST)
            W.paste(b, (x0 + (hw - b.width) // 2, y0 + hh - 14 - b.height), b)
        d.text((8, y0 + hh), id_, fill=(236, 227, 208), font=yazi)
    W.save(cikti)


if __name__ == '__main__':
    kok = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
    disa_aktar(os.path.join(kok, 'oyun', 'src', 'veri', 'dekorasyon', 'donusCiz.js'))
    hedef = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    taslak(os.path.join(hedef, 'donus.png'))
    print(len(DONUS), 'süsün yan ve arka çizimi')
