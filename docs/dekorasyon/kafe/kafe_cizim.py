# Dekorasyon E · Kafe köşesi süsleri — piksel çizim taslağı (tasarım aşaması; oyun kodu değil).
# Yöntem esya_cizim.py ile aynı: bölge + malzeme, 3 ton, ışık sol üstten, kendiliğinden koyu kontur.
# Fark: her süsün kendi tuvali var (boy sınıfına göre G x Y sanat pikseli).
# Çalıştırma: python3 kafe_cizim.py [hedef_klasor]  ->  kafe-katalog.png + kafe-yerlesim.png
import os
import sys
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'esya-tasarim'))
from esya_cizim import M as ESYA_M, KONTUR  # noqa: E402

M = dict(ESYA_M)
M.update({
    'fincan': ((255, 252, 244), (236, 226, 210), (186, 170, 152)),
    'espresso': ((150, 96, 60), (98, 58, 36), (62, 36, 24)),
    'latte': ((240, 214, 170), (206, 160, 110), (150, 104, 66)),
    'cilek': ((255, 160, 170), (232, 84, 104), (160, 40, 70)),
    'krema': ((255, 250, 250), (246, 232, 236), (206, 186, 196)),
    'hamur': ((255, 214, 140), (226, 160, 80), (168, 100, 44)),
    'cikolata': ((140, 90, 70), (100, 60, 46), (64, 36, 30)),
    'pastel_mor': ((226, 206, 255), (186, 156, 236), (124, 96, 186)),
    'pastel_yesil': ((214, 244, 196), (160, 214, 150), (98, 156, 104)),
    'nane': ((200, 250, 230), (130, 220, 190), (60, 150, 130)),
    'buhar_mor': ((210, 170, 255), (170, 110, 230), (110, 60, 170)),
    'yaban': ((140, 150, 236), (80, 88, 190), (44, 46, 120)),
    'surup': ((255, 200, 110), (222, 140, 40), (156, 84, 24)),
})
BEYAZ = (255, 255, 255)
YILDIZ = (255, 214, 90)
BUHAR = (236, 230, 246)


class Tuval:
    def __init__(self, g, y):
        self.G, self.Y = g, y
        self.mat = [[None] * g for _ in range(y)]
        self.bol = [[0] * g for _ in range(y)]
        self.sabit = {}
        self.ust = {}  # konturdan sonra çizilir, kontur almaz (buhar, parıltı)
        self.b = 0

    def _yeni(self, bolge):
        if bolge is None:
            self.b += 1
            return self.b
        return bolge

    def _koy(self, x, y, mat, b):
        if 0 <= x < self.G and 0 <= y < self.Y:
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
        for y in range(self.Y):
            for x in range(self.G):
                if ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1:
                    self._koy(x, y, mat, b)
        return b

    def poly(self, pts, mat, bolge=None):
        b = self._yeni(bolge)
        img = Image.new('L', (self.G, self.Y), 0)
        ImageDraw.Draw(img).polygon(pts, fill=1, outline=1)
        for y in range(self.Y):
            for x in range(self.G):
                if img.getpixel((x, y)):
                    self._koy(x, y, mat, b)
        return b

    def px(self, x, y, renk):
        """Gölgesiz sabit piksel (göz, desen). Dolu bir pikselin üstüne konmalı."""
        if 0 <= x < self.G and 0 <= y < self.Y and self.mat[y][x] is not None:
            self.sabit[(x, y)] = renk

    def hava(self, x, y, renk):
        """Konturdan sonra çizilen, kontur almayan piksel (buhar, yıldız)."""
        if 0 <= x < self.G and 0 <= y < self.Y:
            self.ust[(x, y)] = renk

    def resim(self):
        img = Image.new('RGBA', (self.G, self.Y), (0, 0, 0, 0))
        dolu = lambda x, y: 0 <= x < self.G and 0 <= y < self.Y and self.mat[y][x] is not None
        ayni = lambda x, y, b: dolu(x, y) and self.bol[y][x] == b
        for y in range(self.Y):
            for x in range(self.G):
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
        for (x, y), r in self.ust.items():
            img.putpixel((x, y), r + (255,))
        return img


def buhar(t, x, y):
    for dx, dy in ((0, 0), (1, -1), (0, -2), (1, -3)):
        t.hava(x + dx, y + dy, BUHAR)


# ---------------------------------------------------------------- süsler
# (kimlik, ad, boy, G, Y, yer, tema, fonksiyon)
S = []


def sus(kimlik, ad, boy, g, y, yer=('yuzey',), tema=None):
    def kaydet(f):
        S.append(dict(id=kimlik, ad=ad, boy=boy, G=g, Y=y, yer=list(yer), tema=tema, f=f))
        return f
    return kaydet


@sus('kafe_fincan', 'Kahve fincanı', 'kucuk', 12, 12)
def fincan(t):
    t.elips(5, 10, 5, 1, 'fincan')
    t.rect(10, 5, 10, 7, 'fincan')
    t.rect(2, 4, 8, 9, 'fincan')
    t.rect(3, 4, 7, 4, 'espresso')
    buhar(t, 4, 2)


@sus('kafe_kis_kupasi', 'Kış kupası', 'kucuk', 12, 12, tema='kis')
def kis_kupasi(t):
    t.rect(9, 4, 10, 8, 'kirmizi')
    t.rect(1, 3, 8, 10, 'kirmizi')
    t.rect(2, 3, 7, 3, 'krema')
    for x in (2, 4, 6):
        t.px(x, 7, BEYAZ)
    for x in (3, 5, 7):
        t.px(x, 6, BEYAZ)
        t.px(x, 8, BEYAZ)
    t.hava(4, 1, BUHAR); t.hava(5, 0, BUHAR); t.hava(6, 1, BUHAR)


@sus('kafe_cilekli_sut', 'Çilekli süt kutusu', 'kucuk', 12, 12)
def cilekli_sut(t):
    t.poly([(2, 4), (5, 1), (8, 4)], 'pembe')
    t.rect(2, 4, 8, 10, 'krema')
    t.rect(8, 1, 8, 1, 'pembe')
    t.elips(5, 7, 1, 1, 'cilek')
    t.px(5, 6, (120, 200, 100))
    t.px(5, 7, (255, 240, 150))


@sus('kafe_donut', 'Pembe donut', 'kucuk', 12, 12)
def donut(t):
    t.elips(5, 7, 4, 3, 'hamur')
    t.elips(5, 6, 4, 2, 'pembe')
    t.rect(5, 6, 5, 6, 'hamur')
    t.px(5, 6, (130, 80, 50))
    for x, y, r in ((3, 5, (120, 200, 255)), (7, 5, (255, 240, 120)), (8, 7, (140, 230, 140)), (2, 7, BEYAZ)):
        t.px(x, y, r)


@sus('kafe_kruvasan', 'Kruvasan', 'kucuk', 12, 12)
def kruvasan(t):
    t.poly([(1, 9), (2, 6), (4, 4), (7, 4), (9, 6), (10, 9), (8, 8), (6, 7), (4, 7), (3, 8)], 'hamur')
    for x, y0 in ((4, 4), (7, 4)):
        for y in range(y0, y0 + 3):
            t.px(x, y, (168, 100, 44))


@sus('kafe_cupcake', 'Cupcake', 'kucuk', 12, 12)
def cupcake(t):
    t.poly([(2, 7), (8, 7), (7, 10), (3, 10)], 'pastel_mor')
    t.elips(5, 5, 3, 2, 'krema')
    t.elips(5, 2, 1, 1, 'cilek')
    t.px(3, 8, BEYAZ); t.px(5, 8, BEYAZ); t.px(7, 8, BEYAZ)


@sus('kafe_pasta_dilimi', 'Çilekli pasta dilimi', 'kucuk', 12, 12)
def pasta(t):
    t.poly([(1, 6), (9, 3), (9, 9), (1, 10)], 'krema')
    t.rect(1, 7, 9, 7, 'cilek')
    t.elips(7, 2, 1, 1, 'cilek')


@sus('kafe_kurabiye', 'Damla çikolatalı kurabiye', 'kucuk', 12, 12)
def kurabiye(t):
    t.elips(5, 6, 4, 4, 'hamur')
    for x, y in ((3, 4), (6, 5), (4, 7), (7, 8), (2, 7)):
        t.px(x, y, (90, 54, 40))


@sus('kafe_buyulu_kupa', 'Büyülü kupa (yıldızlı buhar)', 'orta', 16, 20)
def buyulu_kupa(t):
    t.poly([(5, 2), (8, 1), (10, 3), (8, 6), (10, 8), (7, 11), (5, 9), (7, 7), (5, 5)], 'buhar_mor')
    t.rect(13, 13, 14, 16, 'latte')
    t.poly([(2, 12), (13, 12), (12, 17), (10, 18), (5, 18), (3, 17)], 'latte')
    t.rect(3, 12, 12, 12, 'espresso')
    for x, y in ((7, 3), (8, 8)):
        t.px(x, y, YILDIZ)
    for x, y in ((12, 2), (3, 6), (12, 8)):
        t.hava(x, y, YILDIZ)


@sus('kafe_bubble_tea', 'Bubble tea (taro)', 'orta', 12, 20)
def bubble(t):
    t.rect(7, 1, 7, 5, 'pembe')
    t.elips(5, 6, 4, 1, 'krema')
    t.poly([(1, 6), (9, 6), (8, 18), (2, 18)], 'pastel_mor')
    t.rect(7, 1, 7, 6, 'pembe')
    for x, y in ((3, 16), (5, 17), (7, 16), (4, 15), (6, 15), (3, 17)):
        t.px(x, y, (70, 40, 60))


@sus('kafe_kahve_makinesi', 'Kahve makinesi', 'orta', 16, 20)
def makine(t):
    t.rect(1, 1, 13, 4, 'nane')
    t.rect(10, 4, 13, 17, 'nane')
    t.rect(1, 16, 13, 18, 'nane')
    t.rect(4, 5, 7, 6, 'demir')
    t.rect(4, 11, 7, 15, 'fincan')
    t.rect(5, 11, 6, 11, 'espresso')
    t.px(11, 2, (255, 90, 90))
    t.px(12, 6, (255, 240, 150))
    t.hava(5, 8, (98, 58, 36)); t.hava(5, 9, (98, 58, 36))


@sus('kafe_pankek', 'Yaban mersinli pankek', 'orta', 16, 16)
def pankek(t):
    for i, y in enumerate((13, 11, 9, 7)):
        t.elips(7, y, 6, 1, 'hamur')
    t.poly([(2, 6), (12, 6), (11, 9), (10, 8), (8, 10), (6, 8), (4, 9), (3, 7)], 'surup')
    t.rect(5, 3, 9, 4, 'yaban')
    t.rect(6, 2, 8, 2, 'yaban')
    t.px(6, 3, (180, 190, 255)); t.px(8, 3, (180, 190, 255))
    t.px(13, 12, (80, 88, 190))


@sus('kafe_cekirdek_kavanozu', 'Kahve çekirdeği kavanozu', 'orta', 12, 16)
def kavanoz(t):
    t.rect(2, 1, 8, 2, 'ahsap')
    t.rect(1, 3, 9, 14, 'camSaydam')
    t.rect(2, 7, 8, 13, 'espresso')
    t.rect(3, 9, 7, 11, 'kagit')
    t.px(5, 10, (98, 58, 36))


@sus('kafe_demlik', 'Demlik', 'orta', 16, 14)
def demlik(t):
    t.poly([(10, 7), (14, 4), (14, 5), (11, 9)], 'pastel_yesil')
    t.rect(0, 6, 1, 9, 'pastel_yesil')
    t.elips(6, 8, 5, 4, 'pastel_yesil')
    t.elips(6, 3, 1, 1, 'ahsap')
    t.rect(3, 4, 9, 4, 'pastel_yesil')
    for x in (3, 6, 9):
        t.px(x, 8, BEYAZ)


def ciz(s):
    t = Tuval(s['G'], s['Y'])
    s['f'](t)
    return t.resim()


BOYLAR = {'kucuk': (12, 12), 'orta': (16, 24)}
BOY_AD = {'kucuk': 'Küçük', 'orta': 'Orta'}


def yazi_tipi(k, kalin=False):
    try:
        return ImageFont.truetype('DejaVuSans-Bold.ttf' if kalin else 'DejaVuSans.ttf', k)
    except OSError:
        return ImageFont.load_default()


def katalog(cikti, olcek=6, sutun=7):
    for s in S:
        g, y = BOYLAR[s['boy']]
        assert s['G'] <= g and s['Y'] <= y, f"{s['id']} boy sınıfını aşıyor"
    yazi, baslik = yazi_tipi(12), yazi_tipi(16, True)
    hucW, hucH = 16 * olcek + 44, 24 * olcek + 52
    gruplar = [(b, [s for s in S if s['boy'] == b]) for b in ('kucuk', 'orta')]
    satir = sum((len(l) + sutun - 1) // sutun for _, l in gruplar)
    W = Image.new('RGB', (sutun * hucW + 16, satir * hucH + len(gruplar) * 34 + 16), (37, 30, 52))
    d = ImageDraw.Draw(W)
    y0 = 8
    for b, liste in gruplar:
        g, h = BOYLAR[b]
        d.text((12, y0 + 6), f'{BOY_AD[b]} (en çok {g}×{h})  ·  {len(liste)} süs', fill=(240, 200, 130), font=baslik)
        y0 += 34
        for i, s in enumerate(liste):
            x = 8 + (i % sutun) * hucW
            yy = y0 + (i // sutun) * hucH
            d.rectangle([x + 4, yy + 2, x + hucW - 4, yy + hucH - 4], fill=(58, 50, 80))
            img = ciz(s).resize((s['G'] * olcek, s['Y'] * olcek), Image.NEAREST)
            alt = yy + 8 + 24 * olcek
            W.paste(img, (x + (hucW - img.width) // 2, alt - img.height), img)
            etiket = f"{i + 1 + (0 if b == 'kucuk' else len(gruplar[0][1]))}. {s['ad']}"
            if s['tema']:
                etiket += f" [{s['tema']}]"
            if len(etiket) > 20:
                kes = etiket.rfind(' ', 0, 20)
                etiket = etiket[:kes] + '\n   ' + etiket[kes + 1:]
            d.multiline_text((x + 10, alt + 6), etiket, fill=(236, 227, 208), font=yazi, spacing=1)
        y0 += ((len(liste) + sutun - 1) // sutun) * hucH
    W.save(cikti)


def js_yaz(cikti):
    """Süs sözleşmesi biçiminde JS: KAFE_SUSLER satırları + KAFE_CIZIMLER {w, h, test, ciz(px)}.
    Çizim, piksel satırlarından aynı renkli yatay şeritlerle px(renk, x, y, w, 1) çağrılarına dönüşür."""
    sat = ['// ÜRETİLMİŞ DOSYA: docs/dekorasyon/kafe/kafe_cizim.py yazar, elle değiştirme.',
           '// Dekor E · Kafe köşesi. Sözleşme: SUSLER satırı { id, ad, fiyat, yer } + çizim { w, h, test, ciz(px) }.',
           '// Birleşimi dekorasyon ana konusu yapar (src/veri/susler.js, src/tezgah/susCiz.js).', '',
           'export const KAFE_SUSLER = [']
    for s in S:
        tema = f", tema: '{s['tema']}'" if s['tema'] else ''
        yer = ', '.join(f"'{y}'" for y in s['yer'])
        sat.append(f"  {{ id: '{s['id']}', ad: '{s['ad']}', fiyat: null, yer: [{yer}], boy: '{s['boy']}', kategori: 'E'{tema} }},")
    sat += ['];', '', 'function serit(px, renkler, satirlar) {',
            "  satirlar.forEach((satir, y) => { for (const [x, n, r] of satir) px(renkler[r], x, y, n, 1); });",
            '}', '', 'export const KAFE_CIZIMLER = {']
    for s in S:
        img = ciz(s)
        renkler, satirlar, test = [], [], None
        for y in range(img.height):
            seritler, x = [], 0
            while x < img.width:
                p = img.getpixel((x, y))
                if p[3] == 0:
                    x += 1
                    continue
                n = 1
                while x + n < img.width and img.getpixel((x + n, y)) == p:
                    n += 1
                rgb = p[:3]
                if rgb not in renkler:
                    renkler.append(rgb)
                seritler.append([x, n, renkler.index(rgb)])
                if test is None and rgb != KONTUR and n >= 2 and y >= img.height // 2:
                    test = [x, y]
                x += n
            satirlar.append(seritler)
        hex_ = ', '.join('0x%02x%02x%02x' % r for r in renkler)
        sat.append(f"  {s['id']}: {{ w: {img.width}, h: {img.height}, test: {test}, ciz(px) {{")
        sat.append(f"    serit(px, [{hex_}],")
        sat.append(f"      {satirlar});")
        sat.append('  } },')
    sat.append('};')
    # Varsayılan yer (x, y; sanat pikseli, sol üst): yüzey çizgisi y=118, pencerenin iki yanı (70–118, 212–260),
    # 4'lük ızgara. Yer dolunca baştan döner (üst üste binebilir); oyuncu zaten kendisi dizer.
    sat.append('')
    sat.append('// Varsayılan yerler (yüzey y=118 üstüne oturur; pencere iki yanı, 4 piksel ızgara).')
    sat.append('for (const [id, x] of Object.entries({')
    bolgeler, i, x = [(72, 120), (212, 260)], 0, 72
    for s in S:
        g = (s['G'] + 3) // 4 * 4
        if x + g > bolgeler[i][1]:
            i = (i + 1) % 2
            x = bolgeler[i][0]
        sat.append(f"  {s['id']}: {x},")
        x += g
    sat.append('})) Object.assign(KAFE_CIZIMLER[id], { x, y: 118 - KAFE_CIZIMLER[id].h });')
    with open(cikti, 'w', encoding='utf-8') as f:
        f.write('\n'.join(sat) + '\n')


def yerlesim(arka, cikti, dizi, olcek=4):
    """Ön izleme: süsleri dükkânın yüzey çizgisine (ekran y≈516) oyunun ölçeğinde koyar."""
    W = Image.open(arka).convert('RGB')
    adlar = {s['id']: s for s in S}
    for kimlik, x in dizi:
        img = ciz(adlar[kimlik])
        img = img.resize((img.width * olcek, img.height * olcek), Image.NEAREST)
        W.paste(img, (x, 516 - img.height), img)
    W.save(cikti)


if __name__ == '__main__':
    hedef = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    katalog(os.path.join(hedef, 'kafe-katalog.png'))
    arka = '/mnt/project-files/store-clerk-game/dekorasyon/yerlesim-alanlari.png'
    if os.path.exists(arka):
        yerlesim(arka, os.path.join(hedef, 'kafe-yerlesim.png'), [
            ('kafe_kahve_makinesi', 288), ('kafe_fincan', 360), ('kafe_donut', 400),
            ('kafe_buyulu_kupa', 880), ('kafe_bubble_tea', 950), ('kafe_cekirdek_kavanozu', 1000),
        ])
    js_yaz(os.path.join(hedef, 'kafeSusler.js'))
    import json
    with open(os.path.join(hedef, 'kafe-susler.json'), 'w', encoding='utf-8') as f:
        json.dump([{k: s[k] for k in ('id', 'ad', 'boy', 'yer', 'tema')} | {'kategori': 'E', 'fiyat': None}
                   for s in S], f, ensure_ascii=False, indent=1)
    print(len(S), 'süs çizildi')
