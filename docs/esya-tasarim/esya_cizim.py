# Kalan 48 eşyanın piksel çizim taslağı (tasarım aşaması; oyun kodu değil).
# Konsept görsellerdeki tarz: kalın koyu kontur, üç tonlu gölge, ışık sol üstten.
# Her eşya 32x32 sanat pikseli; şekiller bölge bölge çizilir, gölge ve kontur kendiliğinden eklenir.
# Çalıştırma: python3 esya_cizim.py  ->  esyalar.png (katalog) + tek tek esya-XX.png
import os
import sys
from PIL import Image, ImageDraw, ImageFont

N = 32
KONTUR = (27, 16, 32)

# Malzeme: (açık, ana, koyu)
M = {
    'ahsap': ((176, 116, 66), (133, 82, 45), (88, 52, 30)),
    'kahve': ((150, 96, 60), (110, 68, 42), (72, 42, 28)),
    'gumus': ((230, 236, 245), (172, 182, 200), (104, 112, 136)),
    'altin': ((255, 226, 120), (232, 168, 48), (164, 98, 30)),
    'bronz': ((228, 160, 98), (184, 112, 60), (120, 68, 40)),
    'demir': ((140, 148, 166), (92, 98, 118), (58, 60, 78)),
    'camMavi': ((214, 244, 255), (126, 200, 236), (60, 124, 180)),
    'camYesil': ((200, 246, 190), (110, 200, 110), (50, 128, 76)),
    'camKirmizi': ((255, 160, 150), (222, 60, 70), (138, 28, 52)),
    'camMor': ((232, 190, 255), (170, 110, 230), (100, 56, 160)),
    'camSaydam': ((240, 248, 255), (196, 214, 232), (128, 150, 180)),
    'kagit': ((252, 240, 210), (232, 206, 156), (186, 150, 100)),
    'deri': ((196, 120, 70), (150, 84, 48), (100, 52, 34)),
    'kirmizi': ((236, 90, 90), (186, 44, 58), (116, 24, 42)),
    'mavi': ((110, 150, 236), (60, 92, 190), (36, 52, 120)),
    'lacivert': ((84, 82, 150), (54, 50, 110), (32, 28, 70)),
    'mor': ((176, 110, 210), (124, 64, 168), (78, 36, 112)),
    'yesil': ((120, 200, 100), (66, 146, 72), (36, 92, 56)),
    'koyuYesil': ((80, 140, 90), (48, 100, 64), (28, 64, 44)),
    'siyah': ((86, 80, 100), (54, 48, 66), (34, 28, 44)),
    'pembe': ((255, 196, 214), (236, 140, 172), (180, 84, 126)),
    'krem': ((255, 248, 230), (236, 220, 190), (190, 164, 130)),
    'ten': ((255, 214, 176), (234, 172, 130), (180, 118, 90)),
    'sari': ((255, 246, 150), (255, 210, 60), (210, 140, 30)),
    'turuncu': ((255, 186, 90), (240, 128, 40), (180, 72, 30)),
    'kemik': ((250, 244, 226), (220, 210, 186), (164, 150, 126)),
    'camgobegi': ((180, 255, 248), (80, 220, 220), (30, 140, 160)),
    'ejderha': ((150, 220, 140), (86, 170, 110), (40, 108, 84)),
}


class Cizim:
    def __init__(self):
        self.mat = [[None] * N for _ in range(N)]
        self.bol = [[0] * N for _ in range(N)]
        self.sabit = {}  # (x,y) -> renk; gölgeden etkilenmez (parıltı, göz vb.)
        self.b = 0

    def _yeni(self, bolge):
        if bolge is None:
            self.b += 1
            return self.b
        return bolge

    def _koy(self, x, y, mat, b):
        if 0 <= x < N and 0 <= y < N:
            self.mat[y][x] = mat
            self.bol[y][x] = b
            self.sabit.pop((x, y), None)

    def rect(self, x0, y0, x1, y1, mat, bolge=None):
        b = self._yeni(bolge)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self._koy(x, y, mat, b)
        return b

    def elips(self, cx, cy, rx, ry, mat, bolge=None):
        b = self._yeni(bolge)
        for y in range(N):
            for x in range(N):
                if ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1:
                    self._koy(x, y, mat, b)
        return b

    def halka(self, cx, cy, r, kalin, mat, bolge=None):
        b = self._yeni(bolge)
        for y in range(N):
            for x in range(N):
                d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
                if r - kalin < d <= r + 0.5:
                    self._koy(x, y, mat, b)
        return b

    def poly(self, pts, mat, bolge=None):
        b = self._yeni(bolge)
        img = Image.new('L', (N, N), 0)
        ImageDraw.Draw(img).polygon(pts, fill=1, outline=1)
        for y in range(N):
            for x in range(N):
                if img.getpixel((x, y)):
                    self._koy(x, y, mat, b)
        return b

    def cizgi(self, x0, y0, x1, y1, mat, kalin=1, bolge=None):
        b = self._yeni(bolge)
        adim = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(adim + 1):
            x = round(x0 + (x1 - x0) * i / adim)
            y = round(y0 + (y1 - y0) * i / adim)
            for dx in range(kalin):
                for dy in range(kalin):
                    self._koy(x + dx, y + dy, mat, b)
        return b

    def px(self, x, y, renk):
        """Gölgesiz tek piksel (parıltı, göz, yazı). Altında dolu piksel olmalı ya da kontur sayılmaz."""
        if 0 <= x < N and 0 <= y < N:
            if self.mat[y][x] is None:
                self.mat[y][x] = 'sabit'
                self.b += 1
                self.bol[y][x] = self.b
            self.sabit[(x, y)] = renk

    def resim(self):
        img = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        dolu = lambda x, y: 0 <= x < N and 0 <= y < N and self.mat[y][x] is not None
        ayni = lambda x, y, b: dolu(x, y) and self.bol[y][x] == b
        for y in range(N):
            for x in range(N):
                if not dolu(x, y):
                    if any(dolu(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                        img.putpixel((x, y), KONTUR + (255,))
                    continue
                if (x, y) in self.sabit:
                    img.putpixel((x, y), self.sabit[(x, y)] + (255,))
                    continue
                acik, ana, koyu = M[self.mat[y][x]]
                b = self.bol[y][x]
                if not ayni(x + 1, y, b) or not ayni(x, y + 1, b):
                    r = koyu
                elif not ayni(x - 1, y, b) or not ayni(x, y - 1, b):
                    r = acik
                else:
                    r = ana
                img.putpixel((x, y), r + (255,))
        return img


BEYAZ = (255, 255, 255)
PARILTI = (255, 255, 240)


def parilti(c, x, y):
    c.px(x, y, PARILTI)


# ---------------------------------------------------------------- eşyalar
E = []  # (no, ad, fonksiyon)


def esya(no, ad):
    def kaydet(f):
        E.append((no, ad, f))
        return f
    return kaydet


@esya(1, 'Asa')
def asa(c):
    c.cizgi(6, 26, 21, 11, 'ahsap', 2)
    c.cizgi(5, 27, 8, 24, 'kahve', 2)
    c.poly([(24, 3), (26, 8), (31, 9), (27, 12), (28, 17), (24, 14), (20, 17), (21, 12), (17, 9), (22, 8)], 'sari')
    parilti(c, 23, 8)


@esya(2, 'Değnek')
def degnek(c):
    c.cizgi(8, 30, 19, 11, 'ahsap', 2)
    c.halka(21, 8, 6, 2, 'kahve')
    c.elips(21, 8, 3, 3, 'camMor')
    parilti(c, 20, 7)


@esya(3, 'Büyü kitabı')
def buyu_kitabi(c):
    c.rect(6, 5, 26, 27, 'kirmizi')
    c.rect(24, 7, 27, 27, 'kagit')
    c.rect(6, 5, 8, 27, 'kahve')
    c.poly([(16, 10), (18, 14), (22, 15), (18, 17), (19, 21), (16, 18), (13, 21), (14, 17), (10, 15), (14, 14)], 'altin')


@esya(4, 'Kara kitap (grimoire)')
def grimoire(c):
    c.rect(6, 5, 26, 27, 'siyah')
    c.rect(24, 7, 27, 27, 'kagit')
    c.rect(6, 5, 26, 7, 'demir')
    c.rect(6, 25, 26, 27, 'demir')
    c.elips(16, 15, 5, 3, 'krem')
    c.elips(16, 15, 2, 2, 'camKirmizi')
    c.px(16, 15, (30, 10, 20))
    c.rect(25, 14, 28, 18, 'altin')


@esya(5, 'Büyülü ayna')
def ayna(c):
    c.rect(14, 22, 17, 30, 'altin')
    c.elips(16, 12, 9, 11, 'altin')
    c.elips(16, 12, 6, 8, 'camMavi')
    parilti(c, 13, 8)
    parilti(c, 14, 9)


@esya(7, 'Büyülü muska')
def muska(c):
    c.cizgi(8, 2, 16, 12, 'altin')
    c.cizgi(24, 2, 16, 12, 'altin')
    c.poly([(16, 11), (24, 19), (16, 29), (8, 19)], 'altin')
    c.poly([(16, 15), (20, 19), (16, 24), (12, 19)], 'camYesil')
    parilti(c, 15, 17)


@esya(8, 'Lanetli kolye')
def lanetli_kolye(c):
    c.halka(16, 10, 9, 1, 'demir')
    c.poly([(16, 17), (22, 23), (16, 30), (10, 23)], 'siyah')
    c.elips(16, 23, 3, 4, 'camMor')
    c.px(16, 23, (40, 10, 50))
    parilti(c, 15, 21)


@esya(9, 'Büyülü yüzük')
def yuzuk(c):
    c.halka(16, 19, 9, 3, 'altin')
    c.elips(16, 8, 5, 4, 'camKirmizi')
    c.rect(11, 11, 21, 12, 'altin')
    parilti(c, 14, 6)


@esya(10, 'Büyülü kum saati')
def kum_saati(c):
    c.rect(6, 3, 26, 5, 'ahsap')
    c.rect(6, 26, 26, 28, 'ahsap')
    c.rect(7, 6, 8, 25, 'kahve')
    c.rect(24, 6, 25, 25, 'kahve')
    c.poly([(10, 6), (22, 6), (17, 15), (17, 16), (22, 25), (10, 25), (15, 16), (15, 15)], 'camSaydam')
    c.poly([(12, 20), (20, 20), (22, 25), (10, 25)], 'sari')
    c.poly([(12, 7), (20, 7), (17, 12), (15, 12)], 'sari')


@esya(11, 'Büyülü kılıç')
def kilic(c):
    c.poly([(27, 2), (29, 4), (14, 19), (12, 17)], 'gumus')
    c.cizgi(9, 16, 16, 23, 'altin', 2)
    c.cizgi(5, 26, 11, 20, 'deri', 2)
    c.elips(4, 27, 2, 2, 'camMavi')


@esya(12, 'Büyülü hançer')
def hancer(c):
    c.poly([(23, 5), (26, 8), (16, 19), (13, 16)], 'gumus')
    c.cizgi(11, 15, 17, 21, 'mor', 2)
    c.cizgi(7, 24, 12, 19, 'siyah', 2)
    c.elips(6, 25, 2, 2, 'camMor')


@esya(13, 'Yay')
def yay(c):
    c.cizgi(8, 3, 8, 28, 'krem')
    b = c.cizgi(8, 3, 16, 7, 'ahsap', 2)
    c.cizgi(16, 7, 20, 15, 'ahsap', 2, b)
    c.cizgi(20, 15, 16, 24, 'ahsap', 2, b)
    c.cizgi(16, 24, 8, 28, 'ahsap', 2, b)
    c.rect(19, 13, 21, 17, 'deri')


@esya(14, 'Büyülü oklar')
def oklar(c):
    for dx in (0, 6):
        c.cizgi(4 + dx, 28, 22 + dx, 8, 'ahsap')
        c.poly([(21 + dx, 6), (26 + dx, 3), (24 + dx, 9)], 'camgobegi')
        c.poly([(3 + dx, 25), (7 + dx, 29), (4 + dx, 31), (1 + dx, 28)], 'kirmizi')


@esya(15, 'Büyülü kalkan')
def kalkan(c):
    c.poly([(5, 4), (27, 4), (27, 16), (16, 29), (5, 16)], 'demir')
    c.poly([(8, 7), (24, 7), (24, 15), (16, 25), (8, 15)], 'mavi')
    c.elips(16, 14, 3, 3, 'altin')


@esya(16, 'Büyü eldiveni')
def eldiven(c):
    c.rect(9, 20, 22, 29, 'demir')
    c.rect(8, 10, 22, 20, 'gumus')
    for i, x in enumerate((9, 13, 17)):
        c.rect(x, 3 + (i % 2), x + 3, 11, 'gumus')
    c.rect(21, 8, 25, 15, 'gumus')
    c.elips(15, 15, 2, 2, 'camKirmizi')


@esya(17, 'Büyülü zırh')
def zirh(c):
    c.poly([(4, 6), (11, 4), (16, 7), (21, 4), (28, 6), (28, 13), (24, 14), (24, 28), (8, 28), (8, 14), (4, 13)], 'gumus')
    c.rect(14, 9, 17, 26, 'altin')
    c.elips(16, 16, 2, 2, 'camMavi')


@esya(18, 'Uçan süpürge')
def supurge(c):
    c.cizgi(26, 3, 12, 19, 'ahsap', 2)
    c.poly([(12, 16), (16, 20), (10, 30), (4, 30), (3, 24)], 'sari')
    c.cizgi(10, 18, 15, 22, 'kirmizi', 2)
    c.cizgi(6, 27, 9, 22, 'turuncu')


@esya(19, 'Büyülü pelerin')
def pelerin(c):
    c.poly([(11, 4), (21, 4), (27, 28), (5, 28)], 'mor')
    c.poly([(11, 4), (21, 4), (19, 9), (13, 9)], 'lacivert')
    c.elips(16, 7, 2, 2, 'altin')
    c.cizgi(16, 11, 16, 27, 'lacivert')


@esya(20, 'Çağırma çanı')
def can(c):
    c.rect(15, 2, 17, 6, 'ahsap')
    c.poly([(11, 7), (21, 7), (23, 22), (27, 25), (5, 25), (9, 22)], 'altin')
    c.elips(16, 27, 2, 2, 'bronz')
    parilti(c, 12, 10)


@esya(21, 'İksir şişesi')
def iksir(c):
    c.rect(13, 2, 19, 5, 'kahve')
    c.rect(14, 6, 18, 10, 'camSaydam')
    c.elips(16, 20, 9, 9, 'camSaydam')
    c.elips(16, 22, 8, 7, 'camKirmizi')
    parilti(c, 12, 16)
    parilti(c, 12, 17)


@esya(22, 'Simya şişesi')
def simya(c):
    c.rect(13, 2, 19, 4, 'krem')
    c.rect(14, 5, 18, 12, 'camSaydam')
    c.poly([(14, 12), (18, 12), (27, 28), (5, 28)], 'camSaydam')
    c.poly([(10, 20), (22, 20), (27, 28), (5, 28)], 'camYesil')
    c.px(13, 23, PARILTI)
    c.px(18, 25, PARILTI)


@esya(23, 'Büyülü mürekkep şişesi')
def murekkep(c):
    c.rect(10, 6, 22, 9, 'siyah')
    c.rect(7, 10, 25, 27, 'camSaydam')
    c.rect(8, 15, 24, 26, 'lacivert')
    c.cizgi(19, 1, 25, 7, 'kemik', 2)
    c.px(10, 12, PARILTI)


@esya(24, 'Büyü parşömeni')
def parsomen(c):
    c.rect(7, 6, 25, 26, 'kagit')
    c.elips(6, 6, 2, 3, 'kagit')
    c.rect(5, 3, 27, 6, 'ahsap')
    c.rect(5, 26, 27, 29, 'ahsap')
    for y in (10, 14, 18):
        c.cizgi(10, y, 22, y, 'kahve')
    c.elips(19, 22, 2, 2, 'kirmizi')


@esya(25, 'Büyülü mum')
def mum(c):
    c.elips(16, 28, 10, 2, 'bronz')
    c.rect(11, 12, 21, 27, 'krem')
    c.rect(15, 9, 16, 11, 'siyah')
    c.poly([(16, 1), (19, 6), (16, 9), (13, 6)], 'turuncu')
    c.px(16, 6, (255, 250, 200))


@esya(26, 'Kristal parçaları')
def kristal_parca(c):
    c.poly([(6, 28), (9, 10), (13, 6), (15, 28)], 'camMor')
    c.poly([(14, 28), (17, 4), (21, 3), (23, 28)], 'camgobegi')
    c.poly([(22, 28), (25, 14), (28, 15), (29, 28)], 'camMor')
    parilti(c, 18, 8)


@esya(27, 'Büyülü değerli taş')
def degerli_tas(c):
    c.poly([(9, 6), (23, 6), (29, 13), (16, 29), (3, 13)], 'camKirmizi')
    c.poly([(9, 6), (23, 6), (20, 13), (12, 13)], 'kirmizi')
    parilti(c, 11, 9)
    parilti(c, 12, 10)


@esya(28, 'Büyü malzemeleri kesesi')
def kese(c):
    c.elips(16, 20, 11, 9, 'deri')
    c.poly([(10, 6), (22, 6), (19, 12), (13, 12)], 'deri')
    c.rect(11, 11, 21, 13, 'krem')
    c.elips(14, 5, 2, 2, 'yesil')
    c.elips(19, 4, 2, 2, 'camMor')


@esya(29, 'İksir kazanı')
def kazan(c):
    c.halka(16, 8, 9, 1, 'demir')
    c.elips(16, 19, 13, 10, 'siyah')
    c.rect(3, 9, 29, 12, 'demir')
    c.elips(16, 10, 11, 2, 'camYesil')
    c.rect(7, 28, 9, 30, 'siyah')
    c.rect(23, 28, 25, 30, 'siyah')
    c.elips(20, 6, 2, 2, 'camYesil')


@esya(30, 'Büyülü fener')
def fener(c):
    c.halka(16, 5, 4, 1, 'demir')
    c.rect(9, 8, 23, 11, 'demir')
    c.rect(10, 12, 22, 25, 'camSaydam')
    c.elips(16, 19, 3, 4, 'sari')
    c.rect(15, 12, 16, 25, 'demir')
    c.rect(9, 26, 23, 29, 'demir')


@esya(31, 'Işınlanma kolyesi')
def isinlanma(c):
    c.cizgi(7, 2, 16, 11, 'gumus')
    c.cizgi(25, 2, 16, 11, 'gumus')
    c.halka(16, 20, 9, 2, 'gumus')
    c.halka(16, 20, 6, 2, 'camgobegi')
    c.elips(16, 20, 3, 3, 'mor')


@esya(32, 'Büyülü bilezik')
def bilezik(c):
    c.halka(16, 16, 13, 4, 'gumus')
    for x, y in ((16, 4), (5, 16), (27, 16), (16, 28)):
        c.elips(x, y, 2, 2, 'camMavi')


@esya(33, 'Büyülü küpe')
def kupe(c):
    for dx in (0, 14):
        c.halka(8 + dx, 6, 3, 1, 'altin')
        c.cizgi(8 + dx, 10, 8 + dx, 14, 'altin')
        c.poly([(8 + dx, 14), (12 + dx, 21), (8 + dx, 28), (4 + dx, 21)], 'camYesil')
        parilti(c, 7 + dx, 19)


@esya(34, 'Ruh bağı yüzüğü')
def ruh_yuzugu(c):
    c.halka(16, 17, 10, 3, 'gumus')
    c.elips(16, 6, 4, 4, 'camgobegi')
    c.px(16, 6, BEYAZ)


@esya(36, 'Büyülü saç tokası')
def toka(c):
    c.cizgi(5, 28, 22, 11, 'altin', 2)
    c.elips(23, 8, 6, 5, 'pembe')
    c.elips(23, 8, 2, 2, 'camMor')
    c.elips(17, 5, 2, 2, 'pembe')


@esya(37, 'Dönüşüm maskesi')
def maske(c):
    c.poly([(4, 8), (16, 5), (28, 8), (27, 20), (21, 28), (11, 28), (5, 20)], 'krem')
    c.poly([(8, 12), (14, 12), (14, 16), (8, 16)], 'siyah')
    c.poly([(18, 12), (24, 12), (24, 16), (18, 16)], 'siyah')
    c.cizgi(10, 22, 22, 22, 'kirmizi')
    c.poly([(3, 6), (8, 1), (10, 7)], 'mor')
    c.poly([(29, 6), (24, 1), (22, 7)], 'mor')


@esya(38, 'Büyülü çizme')
def cizme(c):
    c.poly([(9, 3), (19, 3), (19, 21), (28, 22), (28, 29), (9, 29)], 'deri')
    c.rect(8, 3, 20, 6, 'kahve')
    c.rect(9, 27, 28, 29, 'kahve')
    c.poly([(6, 8), (9, 10), (6, 13)], 'kemik')
    c.poly([(3, 9), (7, 10), (4, 14)], 'kemik')


@esya(39, 'Görünmezlik peçesi')
def pece(c):
    c.poly([(6, 4), (26, 4), (29, 27), (22, 24), (16, 28), (10, 24), (3, 27)], 'camSaydam')
    c.rect(6, 4, 26, 6, 'gumus')
    c.cizgi(11, 8, 9, 23, 'krem')
    c.cizgi(21, 8, 23, 23, 'krem')


@esya(40, 'Büyülü el çantası')
def canta(c):
    c.halka(16, 10, 7, 2, 'kahve')
    c.poly([(5, 12), (27, 12), (29, 28), (3, 28)], 'mor')
    c.rect(5, 12, 27, 17, 'lacivert')
    c.rect(14, 15, 18, 19, 'altin')


@esya(41, 'Ejderha yumurtası')
def yumurta(c):
    c.elips(16, 17, 10, 13, 'ejderha')
    for x, y in ((12, 10), (19, 14), (13, 21), (20, 23)):
        c.elips(x, y, 2, 1, 'koyuYesil')
    parilti(c, 11, 7)


@esya(42, 'Kavanozda peri kanadı')
def peri(c):
    c.rect(9, 3, 23, 6, 'ahsap')
    c.rect(7, 7, 25, 29, 'camSaydam')
    c.poly([(16, 18), (10, 11), (9, 18)], 'pembe')
    c.poly([(16, 18), (22, 11), (23, 18)], 'pembe')
    c.poly([(16, 19), (11, 25), (14, 26)], 'camMor')
    c.poly([(16, 19), (21, 25), (18, 26)], 'camMor')
    c.px(10, 9, PARILTI)


@esya(43, 'Minyatür büyülü şato')
def sato(c):
    c.rect(4, 14, 28, 29, 'gumus')
    c.rect(3, 8, 9, 29, 'gumus')
    c.rect(23, 8, 29, 29, 'gumus')
    c.poly([(2, 8), (6, 1), (10, 8)], 'mavi')
    c.poly([(22, 8), (26, 1), (30, 8)], 'mavi')
    c.rect(13, 21, 19, 29, 'kahve')
    c.rect(15, 15, 17, 17, 'sari')


@esya(44, 'Cep boyutu')
def cep(c):
    c.elips(16, 19, 11, 10, 'lacivert')
    c.rect(11, 6, 21, 10, 'lacivert')
    c.elips(16, 19, 6, 6, 'mor')
    c.elips(16, 19, 3, 3, 'siyah')
    for x, y in ((13, 16), (19, 21), (16, 22)):
        c.px(x, y, BEYAZ)


@esya(45, 'Şişelenmiş anı')
def ani(c):
    c.rect(13, 1, 19, 4, 'kahve')
    c.rect(14, 5, 18, 8, 'camSaydam')
    c.poly([(14, 8), (18, 8), (25, 14), (25, 28), (7, 28), (7, 14)], 'camSaydam')
    c.elips(14, 20, 3, 3, 'pembe')
    c.elips(19, 22, 2, 2, 'camgobegi')
    c.elips(17, 16, 2, 1, 'sari')


@esya(46, 'Yakalanmış yıldız')
def yildiz(c):
    c.rect(9, 3, 23, 6, 'gumus')
    c.elips(16, 18, 11, 11, 'camSaydam')
    c.poly([(16, 10), (18, 15), (23, 16), (19, 19), (20, 25), (16, 22), (12, 25), (13, 19), (9, 16), (14, 15)], 'sari')
    c.px(16, 17, BEYAZ)


@esya(47, 'Büyülü müzik kutusu')
def muzik(c):
    c.poly([(4, 8), (28, 8), (25, 2), (7, 2)], 'kirmizi')
    c.rect(4, 9, 28, 27, 'ahsap')
    c.rect(4, 15, 28, 16, 'altin')
    c.cizgi(28, 20, 31, 20, 'altin')
    c.rect(30, 17, 31, 23, 'altin')
    c.poly([(14, 20), (18, 20), (18, 24), (14, 24)], 'altin')


@esya(48, 'Konuşan bebek')
def bebek(c):
    c.elips(16, 9, 6, 6, 'ten')
    c.poly([(9, 4), (23, 4), (24, 12), (8, 12)], 'turuncu')
    c.elips(16, 10, 5, 4, 'ten')
    c.poly([(9, 15), (23, 15), (26, 29), (6, 29)], 'mavi')
    c.rect(4, 16, 8, 19, 'ten')
    c.rect(24, 16, 28, 19, 'ten')
    c.px(14, 10, (30, 20, 30))
    c.px(18, 10, (30, 20, 30))
    c.px(16, 12, (200, 60, 70))


@esya(49, 'Büyülü pusula')
def pusula(c):
    c.halka(16, 4, 3, 1, 'bronz')
    c.elips(16, 18, 12, 12, 'bronz')
    c.elips(16, 18, 9, 9, 'krem')
    c.poly([(16, 10), (18, 18), (16, 18)], 'kirmizi')
    c.poly([(16, 26), (14, 18), (16, 18)], 'demir')
    c.px(16, 18, (40, 30, 40))


@esya(50, 'Tanıdık bağlama kristali')
def bag_kristali(c):
    c.poly([(16, 2), (23, 12), (16, 26), (9, 12)], 'camgobegi')
    c.poly([(16, 2), (23, 12), (16, 14), (9, 12)], 'camMavi')
    c.rect(8, 25, 24, 29, 'bronz')
    c.elips(16, 15, 2, 2, 'sari')
    c.px(16, 15, BEYAZ)


def esyayi_ciz(f):
    c = Cizim()
    f(c)
    return c.resim()


# Önerilen köşe (bkz. esya-katalogu.md)
KOSE = {
    'cam': ('Cam ve kristal', (120, 200, 236), [5, 10, 21, 22, 23, 26, 27, 30, 41, 42, 45, 46]),
    'run': ('Büyü ve rün', (200, 150, 255), [1, 2, 7, 8, 9, 25, 31, 32, 33, 34, 36, 37, 44, 50]),
    'kagit': ('Kâğıt ve kumaş', (240, 200, 130), [3, 4, 18, 19, 24, 28, 38, 39, 40, 48]),
    'mekanik': ('Metal ve mekanik', (190, 196, 210), [11, 12, 13, 14, 15, 16, 17, 20, 29, 43, 47, 49]),
}


def katalog(cikti, olcek=4, sutun=7):
    try:
        yazi = ImageFont.truetype('DejaVuSans.ttf', 12)
        baslik = ImageFont.truetype('DejaVuSans-Bold.ttf', 16)
    except OSError:
        yazi = baslik = ImageFont.load_default()
    kutu = N * olcek
    hucW, hucH = kutu + 40, kutu + 48
    ciz = {no: (ad, f) for no, ad, f in E}
    assert sorted(ciz) == sorted(n for _, _, l in KOSE.values() for n in l), 'köşe listesi eşyalarla uyuşmuyor'
    satirlar = sum((len(l) + sutun - 1) // sutun for _, _, l in KOSE.values())
    W = Image.new('RGB', (sutun * hucW + 16, satirlar * hucH + len(KOSE) * 34 + 16), (37, 30, 52))
    d = ImageDraw.Draw(W)
    y = 8
    for kose, (kad, renk, liste) in KOSE.items():
        d.text((12, y + 6), f'{kad}  ({len(liste)} eşya)', fill=renk, font=baslik)
        y += 34
        for i, no in enumerate(liste):
            ad, f = ciz[no]
            x = 8 + (i % sutun) * hucW
            yy = y + (i // sutun) * hucH
            d.rectangle([x + 4, yy + 2, x + hucW - 4, yy + hucH - 4], fill=(58, 50, 80))
            d.rectangle([x + 4, yy + 2, x + hucW - 4, yy + 5], fill=renk)
            img = esyayi_ciz(f).resize((kutu, kutu), Image.NEAREST)
            W.paste(img, (x + 20, yy + 8), img)
            etiket = f'{no}. {ad}'
            if len(etiket) > 21:
                kes = etiket.rfind(' ', 0, 21)
                etiket = etiket[:kes] + '\n   ' + etiket[kes + 1:]
            d.multiline_text((x + 10, yy + kutu + 10), etiket, fill=(236, 227, 208), font=yazi, spacing=1)
        y += ((len(liste) + sutun - 1) // sutun) * hucH
    W.save(cikti)


if __name__ == '__main__':
    hedef = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    katalog(os.path.join(hedef, 'esyalar.png'))
    print(len(E), 'eşya çizildi')
