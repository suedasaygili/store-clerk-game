# Kategori C · Duvar süsleri — piksel çizim taslağı (tasarım aşaması; oyun kodu değil).
# Ortak kurallar: docs/dekorasyon (proje klasöründe dekorasyon/ortak-kurallar.md): 3 ton + koyu kontur, ışık sol üstten.
# Bölge/malzeme çizim aracı eşya taslağından gelir (docs/esya-tasarim/esya_cizim.py).
# Çalıştırma: python3 duvar_susleri.py [hedef_klasor] -> C-duvar-susleri.png (katalog) + C-duvarda.png (duvarda ölçek denemesi) + susler-C.js (süs sözleşmesi)
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'esya-tasarim'))
from PIL import Image, ImageDraw, ImageFont  # noqa: E402
import esya_cizim as ec  # noqa: E402
from esya_cizim import Cizim, M, BEYAZ  # noqa: E402

KURSUN = 'siyah'  # vitraydaki kurşun çizgiler
M['gece'] = ((70, 92, 160), (44, 60, 120), (28, 36, 84))

BOY = {'kucuk': (12, 12), 'orta': (16, 24), 'buyuk': (24, 32)}
S = []  # (id, ad, boy, tema, fonksiyon)


def sus(id_, ad, boy, tema=None):
    def kaydet(f):
        S.append((id_, ad, boy, tema, f))
        return f
    return kaydet


def kemer(c, x0, x1, y0, y1, mat, bolge=None):
    """Üstü yarım daire kemer (vitray çerçevesi)."""
    r = (x1 - x0) / 2
    b = c.elips(x0 + r, y0 + r, r - 0.5, r - 0.5, mat, bolge)
    c.rect(x0, int(y0 + r), x1, y1, mat, b)
    return b


def kemer_ic(c, x0, x1, y0, y1, mat):
    return kemer(c, x0, x1, y0, y1, mat)


def kursun_kafes(c, x0, x1, y0, y1, xs=(), ys=()):
    for x in xs:
        c.cizgi(x, y0, x, y1, KURSUN)
    for y in ys:
        c.cizgi(x0, y, x1, y, KURSUN)


def delikli_kenar(c, x0, y0, x1, y1):
    """Pul kenarı: kenar piksellerini birer atlayarak boşalt (diş diş görünüm)."""
    for x in range(x0, x1 + 1):
        if (x - x0) % 2 == 1:
            c.mat[y0][x] = None
            c.mat[y1][x] = None
    for y in range(y0, y1 + 1):
        if (y - y0) % 2 == 1:
            c.mat[y][x0] = None
            c.mat[y][x1] = None


# ------------------------------------------------------------ büyük: vitraylar (24 × 32)
def vitray_cerceve(c):
    kemer(c, 1, 22, 1, 30, 'ahsap')          # dış ahşap çerçeve
    kemer(c, 3, 20, 3, 28, KURSUN)           # kurşun zemin; camlar üstüne


@sus('vitray-cicek', 'Çiçekli vitray', 'buyuk')
def vitray_cicek(c):
    vitray_cerceve(c)
    kemer(c, 4, 19, 4, 27, 'camMavi')
    kursun_kafes(c, 4, 19, 4, 27, xs=(8, 15), ys=(12, 20))
    c.cizgi(11, 15, 11, 26, 'camYesil', 2)
    c.poly([(13, 20), (17, 17), (16, 22)], 'camYesil')
    c.poly([(10, 22), (6, 19), (7, 24)], 'camYesil')
    for cx, cy in ((11, 7), (14, 10), (11, 13), (8, 10)):
        c.elips(cx, cy, 2, 2, 'camKirmizi')
    c.elips(11, 10, 1, 1, 'sari')


@sus('vitray-ay', 'Ay ve yıldız vitrayı', 'buyuk')
def vitray_ay(c):
    vitray_cerceve(c)
    kemer(c, 4, 19, 4, 27, 'camMor')
    kursun_kafes(c, 4, 19, 4, 27, ys=(18,))
    c.rect(4, 19, 19, 27, 'gece')
    c.elips(11, 11, 4, 4, 'sari')
    c.elips(13, 10, 3, 3, 'camMor')
    for x, y in ((16, 7), (6, 15), (17, 15)):
        c.px(x, y, (255, 246, 150))
    c.poly([(5, 27), (9, 21), (13, 27)], 'koyuYesil')
    c.poly([(10, 27), (15, 22), (19, 27)], 'koyuYesil')


@sus('vitray-gul', 'Gül pencere (yuvarlak vitray)', 'buyuk')
def vitray_gul(c):
    c.elips(11, 12, 11, 11, 'ahsap')
    c.elips(11, 12, 9, 9, KURSUN)
    c.elips(11, 12, 8, 8, 'camMavi')
    for i, (dx, dy) in enumerate(((0, -5), (4, -3), (5, 1), (3, 5), (-1, 6), (-5, 3), (-5, -2), (-3, -5))):
        c.elips(11 + dx, 12 + dy, 2, 2, 'camKirmizi' if i % 2 else 'camMor')
    c.elips(11, 12, 2, 2, 'sari')


@sus('vitray-balkabagi', 'Balkabağı vitrayı', 'buyuk', tema='cadilar')
def vitray_balkabagi(c):
    vitray_cerceve(c)
    kemer(c, 4, 19, 4, 27, 'camMor')
    c.elips(11, 18, 6, 5, 'turuncu')
    c.rect(10, 11, 12, 13, 'camYesil')
    c.poly([(8, 16), (10, 16), (9, 18)], 'siyah')
    c.poly([(13, 16), (15, 16), (14, 18)], 'siyah')
    c.rect(8, 20, 15, 21, 'siyah')
    c.px(10, 21, (240, 128, 40))
    c.px(13, 21, (240, 128, 40))


@sus('vitray-kar', 'Kar tanesi vitrayı', 'buyuk', tema='kis')
def vitray_kar(c):
    vitray_cerceve(c)
    kemer(c, 4, 19, 4, 27, 'camMavi')
    for a, b in (((11, 9), (11, 23)), ((5, 16), (17, 16)), ((7, 12), (15, 20)), ((15, 12), (7, 20))):
        c.cizgi(*a, *b, 'camSaydam')
    c.elips(11, 16, 1, 1, 'krem')


# ------------------------------------------------------------ orta (≤ 16 × 24, yatay da olabilir)
@sus('harita', 'Hazine haritası', 'orta')
def harita(c):
    c.rect(3, 2, 20, 13, 'kagit')
    c.rect(1, 1, 3, 14, 'kemik')       # sol rulo
    c.rect(20, 1, 22, 14, 'kemik')     # sağ rulo
    c.rect(4, 3, 19, 12, 'camMavi')    # deniz
    c.poly([(6, 5), (11, 4), (13, 7), (10, 11), (6, 10)], 'yesil')
    c.poly([(14, 6), (18, 5), (18, 9), (15, 10)], 'yesil')
    for x, y in ((8, 7), (10, 8), (12, 9), (14, 9)):
        c.px(x, y, (186, 44, 58))
    c.px(16, 7, (186, 44, 58)); c.px(17, 8, (186, 44, 58)); c.px(17, 6, (186, 44, 58)); c.px(15, 8, (186, 44, 58))


@sus('arma', 'Dükkân arması (kalkan)', 'orta')
def arma(c):
    c.cizgi(1, 3, 14, 20, 'ahsap', 2)     # arkada çapraz iki asa
    c.cizgi(14, 3, 1, 20, 'ahsap', 2)
    c.poly([(2, 2), (13, 2), (13, 12), (8, 19), (7, 19), (2, 12)], 'altin')
    c.poly([(4, 4), (11, 4), (11, 12), (8, 16), (7, 16), (4, 12)], 'mor')
    # Hilal elle piksel piksel (iki elips kesişimi küçük boyda bulanık kalıyordu)
    acik, ana = (255, 246, 150), (255, 210, 60)
    for x, y in ((7, 5), (8, 5), (6, 6), (7, 6), (5, 7), (6, 7), (5, 8), (6, 8), (5, 9), (6, 9),
                 (6, 10), (7, 10), (7, 11), (8, 11)):
        c.px(x, y, acik if x <= 5 or y <= 6 else ana)
    c.px(10, 7, acik)                                   # yıldız
    c.px(9, 7, ana); c.px(10, 6, ana); c.px(10, 8, ana)


@sus('palet', 'Ressam paleti', 'orta')
def palet(c):
    c.elips(8, 9, 7, 6, 'ahsap')
    c.elips(11, 12, 1, 1, 'ahsap')
    c.mat[12][11] = None                    # başparmak deliği
    for (x, y), mat in zip(((5, 6), (9, 5), (13, 7), (4, 10), (7, 13)), ('kirmizi', 'sari', 'mavi', 'yesil', 'krem')):
        c.elips(x, y, 1, 1, mat)
    c.cizgi(15, 2, 7, 12, 'kahve', 1)       # fırça sapı
    c.rect(14, 1, 15, 2, 'pembe')           # fırça ucu


@sus('tablo-manzara', 'Küçük tablo: gece dağı', 'orta')
def tablo_manzara(c):
    c.rect(1, 1, 16, 13, 'ahsap')
    c.rect(3, 3, 14, 11, 'gece')
    c.poly([(3, 11), (7, 6), (10, 9), (12, 7), (14, 10), (14, 11)], 'koyuYesil')
    c.elips(12, 5, 1, 1, 'sari')
    c.px(5, 4, (255, 246, 150))
    c.px(9, 3, (255, 246, 150))


@sus('tablo-iksir', 'Küçük tablo: iksir natürmort', 'orta')
def tablo_iksir(c):
    c.rect(1, 1, 12, 16, 'altin')
    c.rect(3, 3, 10, 14, 'krem')
    c.rect(6, 5, 7, 7, 'camSaydam')
    c.elips(6, 11, 3, 3, 'camYesil')
    c.rect(3, 14, 10, 14, 'kahve')


# ------------------------------------------------------------ küçük: pullar (12 × 12)
def pul(c, ic):
    c.rect(1, 1, 10, 10, 'krem')
    c.rect(2, 2, 9, 9, ic)
    delikli_kenar(c, 1, 1, 10, 10)


@sus('pul-kedi', 'Pul: aydaki kedi', 'kucuk')
def pul_kedi(c):
    # Büyük sarı dolunayın önünde kara kedi silüeti (küçük boyda okunsun diye zıt renk)
    pul(c, 'mor')
    c.elips(4, 4, 1, 1, 'sari')                     # sol üstte dolunay
    K = (24, 18, 32)
    kedi = ['....#.#.',   # x 2..9, y 4..9: kulaklar, baş, gövde genişleyerek oturur
            '....###.',
            '....###.',
            '.....#..',
            '...####.',
            '..#####.']
    pts = [(2 + i, 4 + j) for j, r in enumerate(kedi) for i, ch in enumerate(r) if ch == '#']
    for x, y in pts:
        c.px(x, y, K)
    c.px(6, 5, (150, 230, 110)); c.px(8, 5, (150, 230, 110))   # yeşil gözler


@sus('pul-mantar', 'Pul: mantar', 'kucuk')
def pul_mantar(c):
    pul(c, 'yesil')
    c.elips(5, 5, 3, 2, 'kirmizi')
    c.rect(4, 7, 6, 9, 'krem')
    c.px(4, 4, BEYAZ); c.px(7, 5, BEYAZ)


@sus('pul-yildiz', 'Pul: kayan yıldız', 'kucuk')
def pul_yildiz(c):
    pul(c, 'camMor')
    c.cizgi(2, 8, 6, 5, 'camMavi')
    c.poly([(7, 2), (8, 4), (9, 4), (8, 6), (7, 5), (6, 6), (6, 4)], 'sari')


# ------------------------------------------------------------ çıktı
def resim(f):
    c = Cizim()
    f(c)
    img = c.resim()
    return img.crop(img.getbbox())


def yazi_tipleri():
    try:
        return ImageFont.truetype('DejaVuSans.ttf', 12), ImageFont.truetype('DejaVuSans-Bold.ttf', 16)
    except OSError:
        f = ImageFont.load_default()
        return f, f


DUVAR = (42, 36, 64)
HARC = (28, 23, 48)
TUGLA = (51, 43, 74)
GRUP = [('buyuk', 'Büyük (≤ 24 × 32): vitraylar'), ('orta', 'Orta (≤ 16 × 24): harita, arma, palet, tablolar'),
        ('kucuk', 'Küçük (≤ 12 × 12): pullar')]
TEMA = {'cadilar': 'tema: Cadılar B.', 'kis': 'tema: Kış'}


def katalog(cikti, olcek=4, sutun=5):
    yazi, baslik = yazi_tipleri()
    kutu = 32 * olcek
    hw, hh = kutu + 40, kutu + 60
    satir = sum((len([s for s in S if s[2] == g]) + sutun - 1) // sutun for g, _ in GRUP)
    W = Image.new('RGB', (sutun * hw + 16, satir * hh + len(GRUP) * 34 + 16), (37, 30, 52))
    d = ImageDraw.Draw(W)
    y = 8
    for g, gad in GRUP:
        d.text((12, y + 6), gad, fill=(240, 200, 130), font=baslik)
        y += 34
        liste = [s for s in S if s[2] == g]
        for i, (id_, ad, boy, tema, f) in enumerate(liste):
            x = 8 + (i % sutun) * hw
            yy = y + (i // sutun) * hh
            d.rectangle([x + 4, yy + 2, x + hw - 4, yy + hh - 4], fill=DUVAR)
            img = resim(f)
            bw, bh = BOY[boy]
            assert img.width <= max(bw, bh) and img.height <= max(bw, bh), f'{id_} boyu aşıyor: {img.size}'
            buyuk = img.resize((img.width * olcek, img.height * olcek), Image.NEAREST)
            W.paste(buyuk, (x + (hw - buyuk.width) // 2, yy + 8 + (kutu - buyuk.height) // 2), buyuk)
            etiket = f'{ad}\n{img.width}×{img.height}' + (f' · {TEMA[tema]}' if tema else '')
            d.multiline_text((x + 10, yy + kutu + 14), etiket, fill=(236, 227, 208), font=yazi, spacing=2)
        y += ((len(liste) + sutun - 1) // sutun) * hh
    W.save(cikti)


def duvarda(cikti, olcek=4):
    """Pencere görünümünün bir parçası: pencerenin solunda/sağında duvar, süsler gerçek ölçekte (4 sanat px ızgara)."""
    w, h = 200, 118
    W = Image.new('RGB', (w, h), DUVAR)
    d = ImageDraw.Draw(W)
    for r, y in enumerate(range(0, h, 6)):  # taş sıraları
        d.line([(0, y), (w, y)], fill=HARC)
        for x in range(-12 + (r % 2) * 6, w, 12):
            d.rectangle([x + 1, y + 1, x + 10, y + 4], fill=TUGLA)
    # yan raf (tamir eşyaları; süs konmaz) ve pencere
    d.rectangle([0, 0, 15, h], fill=(58, 40, 24))
    for y in range(10, h, 26):
        d.rectangle([0, y, 15, y + 2], fill=(122, 78, 44))
    d.rectangle([66, 6, 153, 111], fill=(160, 104, 58))
    d.rectangle([70, 10, 149, 111], fill=(47, 90, 138))
    yer = {'vitray-ay': (22, 10), 'pul-kedi': (50, 12), 'pul-mantar': (50, 28), 'palet': (22, 50),
           'tablo-manzara': (40, 50), 'harita': (24, 76), 'vitray-cicek': (160, 10), 'arma': (164, 48),
           'tablo-iksir': (162, 76), 'pul-yildiz': (182, 76)}
    for id_, ad, boy, tema, f in S:
        if id_ in yer:
            img = resim(f)
            W.paste(img, yer[id_], img)
    W = W.resize((w * olcek, h * olcek), Image.NEAREST)
    yazi, _ = yazi_tipleri()
    ImageDraw.Draw(W).text((8, h * olcek - 18), 'yan raf: yalnız tamir eşyası', fill=(236, 227, 208), font=yazi)
    W.save(cikti)


# Varsayılan yer (sanat pikseli, sol üst; 4'lük ızgara): C-duvarda.png denemesindeki dizilim, gerçek duvar şeritlerine
# (x 70–118 sol, 212–260 sağ) taşındı. Mevsim vitrayları sol vitray yerini paylaşır (aynı anda bir tema asılı).
YER = {'vitray-ay': (76, 12), 'vitray-gul': (76, 12), 'vitray-balkabagi': (76, 12), 'vitray-kar': (76, 12),
       'pul-kedi': (104, 12), 'pul-mantar': (104, 28), 'palet': (76, 48), 'tablo-manzara': (96, 48), 'harita': (76, 76),
       'vitray-cicek': (220, 12), 'arma': (224, 48), 'tablo-iksir': (220, 76), 'pul-yildiz': (240, 76)}


def varsayilan_yer(id_):
    return YER[id_]


def js_ciktisi(cikti):
    """Süs sözleşmesi biçimi: SUSLER satırı { id, ad, fiyat, yer } + çizim kaydı { w, h, test:[x,y], ciz(px) }.
    Birleşimi ana dekorasyon konusu yapar; bu dosya yalnız kategori C'nin hazır parçasıdır."""
    satir, kayit = [], []
    for id_, ad, boy, tema, f in S:
        img = resim(f).convert('RGBA')
        w, h = img.size
        cagri = []
        for y in range(h):
            x = 0
            while x < w:
                r, g, b, a = img.getpixel((x, y))
                if a == 0:
                    x += 1
                    continue
                x0 = x
                while x < w and img.getpixel((x, y)) == (r, g, b, a):
                    x += 1
                n = x - x0
                cagri.append(f'0x{r:02x}{g:02x}{b:02x}, {x0}, {y}' + (f', {n}, 1' if n > 1 else ''))
        tx, ty = w // 2, h // 2
        if img.getpixel((tx, ty))[3] == 0:
            tx, ty = next((x, y) for y in range(h) for x in range(w) if img.getpixel((x, y))[3])
        tema_s = f", tema: '{tema}'" if tema else ''
        satir.append(f"  {{ id: '{id_}', ad: '{ad}', fiyat: null, yer: ['duvar'], boy: '{boy}', kategori: 'C'{tema_s} }},")
        govde = '\n'.join(f'    px({c});' for c in cagri)
        vx, vy = varsayilan_yer(id_)
        kayit.append(f"  '{id_}': {{ x: {vx}, y: {vy}, w: {w}, h: {h}, test: [{tx}, {ty}], ciz(px) {{\n{govde}\n  }} }},")
    with open(cikti, 'w', encoding='utf-8') as d:
        d.write('// Kategori C · Duvar süsleri — duvar_susleri.py üretir, elle değiştirme.\n')
        d.write('// Sözleşme: SUSLER satırı (src/veri/susler.js) + çizim kaydı (src/tezgah/susCiz.js). fiyat Katalog birleşiminde.\n')
        d.write('export const SUSLER_C = [\n' + '\n'.join(satir) + '\n];\n\n')
        d.write('export const SUS_YERLERI_C = {\n' + '\n'.join(kayit) + '\n};\n')


if __name__ == '__main__':
    hedef = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    os.makedirs(hedef, exist_ok=True)
    katalog(os.path.join(hedef, 'C-duvar-susleri.png'))
    duvarda(os.path.join(hedef, 'C-duvarda.png'))
    js_ciktisi(os.path.join(hedef, 'susler-C.js'))
    print(len(S), 'duvar süsü çizildi')
