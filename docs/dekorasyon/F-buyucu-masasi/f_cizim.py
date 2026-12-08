# Kategori F · Büyücü masası süsleri — İLK TASLAK (Sueda onayı bekliyor; oyun kodu değil).
# Yöntem: docs/esya-tasarim/esya_cizim.py (bölge + malzeme, 3 ton, kendiliğinden koyu kontur).
# Her süs 32x32 tuvalde sol üstten çizilir, sonra kendi kutusuna (en × boy) kırpılır.
# Kutular ortak-kurallar.md'deki boy sınıflarına uyar (kontur dahil). Kontrol: test_f_cizim.py
# Çalıştırma: python3 f_cizim.py [çıktı klasörü] -> f-katalog.png + f-dukkanda.png
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'esya-tasarim'))
from PIL import Image, ImageDraw, ImageFont  # noqa: E402
from esya_cizim import Cizim, M, BEYAZ, parilti  # noqa: E402

# Süse özel ek malzemeler (3 ton); duvarın mor-gri taşından ayrışan sıcak/pastel renkler.
M.update({
    'iksirPembe': ((255, 200, 230), (240, 130, 190), (176, 70, 140)),
    'iksirYesil': ((210, 255, 150), (150, 220, 70), (80, 150, 50)),
    'kureMor': ((250, 220, 255), (214, 150, 250), (150, 80, 200)),
    'tuy': ((240, 240, 250), (200, 204, 224), (130, 136, 168)),
})

BOY = {'kucuk': (12, 12), 'orta': (16, 24), 'buyuk': (24, 32), 'mobilya': (40, 48)}

def susu_ciz(s):
    """Süsü çizer ve konturuyla birlikte sıkı kutusuna kırpar (en × yükseklik buradan gelir)."""
    c = Cizim()
    s['f'](c)
    r = c.resim()
    return r.crop(r.getbbox())


# (id, ad, boy, yer, çizim); en × yükseklik çizimden ölçülür (kontur dahil)
S = []


def sus(id_, ad, boy, yer):
    def kaydet(f):
        s = dict(id=id_, ad=ad, kategori='F', boy=boy, yer=yer, f=f)
        s['en'], s['yuk'] = susu_ciz(s).size
        S.append(s)
        return f
    return kaydet


# ---------------------------------------------------------------- iksirler
def _iksir_yuvarlak(mat):
    def ciz(c):
        c.rect(4, 1, 5, 2, 'kahve')             # mantar
        c.rect(4, 3, 5, 4, 'camSaydam')         # boyun
        c.elips(4.5, 7.5, 3, 3, mat)            # gövde
        parilti(c, 3, 6)
    return ciz


for _id, _ad, _mat in (('iksir-yuvarlak', 'Mavi iksir', 'camMavi'),
                       ('iksir-yuvarlak-kirmizi', 'Kırmızı iksir', 'camKirmizi'),
                       ('iksir-yuvarlak-mor', 'Mor iksir', 'camMor')):
    sus(_id, _ad, 'kucuk', ['yuzey'])(_iksir_yuvarlak(_mat))


@sus('iksir-kalp', 'Kalp iksiri', 'kucuk', ['yuzey'])
def iksir_kalp(c):
    c.rect(5, 1, 6, 2, 'altin')
    # iki tepe + sivri alt: kalp
    c.elips(3, 6, 2, 2, 'iksirPembe', bolge=90)
    c.elips(8, 6, 2, 2, 'iksirPembe', bolge=90)
    c.poly([(1, 6), (10, 6), (10, 8), (6, 10), (5, 10), (1, 8)], 'iksirPembe', bolge=90)
    c.rect(5, 3, 6, 4, 'camSaydam')
    parilti(c, 2, 5)


@sus('iksir-uzun', 'Yıldız tozu şişesi', 'orta', ['yuzey'])
def iksir_uzun(c):
    c.rect(3, 1, 4, 2, 'kahve')
    c.rect(3, 3, 4, 4, 'camSaydam')
    c.rect(1, 5, 6, 14, 'camYesil')
    for x, y in ((2, 7), (5, 9), (3, 12)):
        c.px(x, y, (255, 240, 150))


@sus('iksir-uclu', 'Minik şişe üçlüsü', 'orta', ['yuzey'])
def iksir_uclu(c):
    for i, mat in enumerate(('iksirPembe', 'camMor', 'camgobegi')):
        x = 1 + i * 5
        c.rect(x + 1, 1, x + 2, 2, 'kahve')
        c.rect(x, 3, x + 3, 8, mat)


@sus('iksir-kazan-sise', 'Kocaman yeşil iksir', 'orta', ['yuzey'])
def iksir_buyuk(c):
    c.rect(6, 1, 9, 2, 'kahve')
    c.rect(6, 3, 9, 4, 'camSaydam')
    c.elips(7.5, 9.5, 6, 5, 'iksirYesil')
    c.poly([(11, 3), (14, 2), (14, 5), (11, 5)], 'kagit')   # asılı etiket
    parilti(c, 4, 7)
    parilti(c, 5, 6)


# ---------------------------------------------------------------- kitap / kâğıt
@sus('kitap-ay', 'Ay büyü kitabı', 'orta', ['yuzey'])
def kitap_ay(c):
    c.rect(1, 8, 14, 9, 'krem')             # sayfalar
    c.rect(1, 1, 14, 7, 'lacivert')         # kapak
    c.rect(12, 3, 14, 5, 'altin')           # toka
    c.px(6, 3, (255, 226, 120)); c.px(5, 4, (255, 226, 120)); c.px(6, 5, (255, 226, 120))  # hilal
    c.px(9, 2, BEYAZ); c.px(3, 6, BEYAZ)


@sus('kitap-yigin', 'Kitap yığını', 'orta', ['yuzey'])
def kitap_yigin(c):
    c.rect(1, 9, 14, 12, 'mavi')
    c.rect(2, 5, 13, 8, 'kirmizi')
    c.rect(3, 1, 12, 4, 'koyuYesil')
    for y in (10, 6, 2):
        c.px(13 if y == 10 else 12 if y == 6 else 11, y, (255, 226, 120))


@sus('parsomen', 'Kurdeleli parşömen', 'kucuk', ['yuzey'])
def parsomen(c):
    c.rect(2, 1, 9, 6, 'kagit')
    c.elips(1.5, 3.5, 1, 2.5, 'kagit')
    c.elips(9.5, 3.5, 1, 2.5, 'kagit')
    c.rect(5, 1, 6, 6, 'kirmizi')


@sus('tuy-kalem', 'Tüy kalem ve mürekkep', 'kucuk', ['yuzey'])
def tuy_kalem(c):
    c.rect(1, 7, 6, 10, 'siyah')            # hokka
    c.rect(2, 6, 5, 6, 'siyah', bolge=91)
    c.poly([(5, 7), (10, 1), (10, 3), (6, 7)], 'tuy')


# ---------------------------------------------------------------- büyü eşyaları
@sus('kehanet-kuresi', 'Kehanet küresi', 'orta', ['yuzey'])
def kure(c):
    c.poly([(2, 14), (11, 14), (10, 11), (3, 11)], 'altin')   # altlık
    c.elips(6.5, 6, 5, 5, 'kureMor')
    parilti(c, 4, 3); parilti(c, 5, 3); parilti(c, 4, 4)
    c.px(8, 7, BEYAZ)


@sus('kafatasi', 'Kafatası', 'kucuk', ['yuzey'])
def kafatasi(c):
    c.elips(5.5, 4, 4.5, 3.5, 'kemik', bolge=92)
    c.rect(3, 6, 8, 8, 'kemik', bolge=92)
    for x, y in ((3, 4), (4, 4), (7, 4), (8, 4), (5, 6), (6, 6)):
        c.px(x, y, (40, 30, 40))


@sus('kuzgun', 'Kuzgun', 'orta', ['yuzey'])
def kuzgun(c):
    c.poly([(2, 13), (6, 6), (11, 6), (12, 11), (8, 14)], 'mor', bolge=93)   # gövde
    c.elips(9.5, 4, 2.5, 2.5, 'mor', bolge=93)                              # baş
    c.poly([(12, 3), (13, 4), (12, 5)], 'demir')                                # gaga
    c.rect(6, 14, 7, 14, 'turuncu'); c.rect(9, 14, 10, 14, 'turuncu')           # ayak
    c.px(10, 3, (255, 210, 60))                                                 # göz


@sus('cadi-sapkasi', 'Büyücü şapkası', 'orta', ['yuzey', 'duvar'])
def sapka(c):
    c.poly([(5, 10), (8, 1), (12, 2), (10, 4), (11, 10)], 'mor')   # külah, ucu bükük
    c.elips(7.5, 11, 6.5, 1.5, 'mor', bolge=94)                    # kenar
    c.rect(5, 8, 11, 9, 'sari')                                     # bant
    c.px(8, 5, (255, 246, 150))


@sus('asa', 'Ay asası', 'buyuk', ['duvar'])
def asa(c):
    c.rect(4, 8, 5, 28, 'ahsap')
    c.halka(4.5, 4.5, 3.5, 1.2, 'altin')
    c.elips(4.5, 4.5, 1.5, 1.5, 'camgobegi')
    parilti(c, 4, 4)
    c.rect(3, 12, 6, 13, 'altin')


@sus('anahtar-yaprak', 'Yapraklı anahtar', 'orta', ['duvar', 'yuzey'])
def anahtar(c):
    c.halka(5.5, 5, 4, 1.2, 'altin')
    c.elips(5.5, 5, 1.5, 1.5, 'yesil')                 # zümrüt
    c.rect(5, 9, 6, 20, 'altin')
    c.rect(7, 16, 9, 17, 'altin'); c.rect(7, 19, 8, 20, 'altin')   # dişler
    c.px(1, 2, (120, 200, 100)); c.px(10, 2, (120, 200, 100))       # yaprak uçları


# ---------------------------------------------------------------- ikinci sıra (2026-12-08)
@sus('kum-saati', 'Kum saati', 'orta', ['yuzey'])
def kum_saati(c):
    c.rect(1, 1, 10, 2, 'altin', bolge=95)
    c.rect(1, 15, 10, 16, 'altin', bolge=95)
    c.rect(1, 3, 1, 14, 'ahsap'); c.rect(10, 3, 10, 14, 'ahsap')   # direkler
    c.poly([(3, 3), (8, 3), (6, 8), (5, 8)], 'camSaydam', bolge=96)
    c.poly([(5, 9), (6, 9), (8, 14), (3, 14)], 'camSaydam', bolge=96)
    c.rect(4, 4, 7, 5, 'sari', bolge=97)       # üstte kalan kum
    c.rect(4, 12, 7, 14, 'sari', bolge=97)     # altta biriken kum
    c.px(5, 8, (255, 210, 60)); c.px(5, 10, (255, 210, 60))


@sus('kitap-acik', 'Açık büyü kitabı', 'orta', ['yuzey'])
def kitap_acik(c):
    c.poly([(1, 9), (7, 8), (8, 8), (14, 9), (14, 10), (1, 10)], 'kirmizi')   # kapak
    c.poly([(1, 3), (7, 4), (7, 8), (1, 8)], 'krem', bolge=98)
    c.poly([(8, 4), (14, 3), (14, 8), (8, 8)], 'krem', bolge=99)
    for y in (5, 7):
        c.px(3, y, (150, 110, 160)); c.px(4, y, (150, 110, 160)); c.px(5, y, (150, 110, 160))
    c.px(11, 5, (220, 80, 120)); c.px(10, 6, (220, 80, 120)); c.px(12, 6, (220, 80, 120)); c.px(11, 7, (220, 80, 120))  # rün


@sus('kitap-goz', 'Göz kapaklı kitap', 'orta', ['yuzey'])
def kitap_goz(c):
    c.rect(1, 9, 14, 10, 'krem')
    c.rect(1, 1, 14, 8, 'mor')
    c.elips(7.5, 4.5, 3, 1.5, 'altin')
    c.px(7, 4, (40, 30, 40)); c.px(8, 4, (40, 30, 40)); c.px(7, 5, (40, 30, 40)); c.px(8, 5, (40, 30, 40))
    c.px(2, 2, (255, 226, 120)); c.px(13, 2, (255, 226, 120))


@sus('muhurlu-mektup', 'Mühürlü mektup', 'kucuk', ['yuzey'])
def mektup(c):
    c.rect(1, 1, 10, 7, 'kagit')
    c.px(2, 2, (186, 150, 100)); c.px(9, 2, (186, 150, 100)); c.px(3, 3, (186, 150, 100)); c.px(8, 3, (186, 150, 100))
    c.elips(5.5, 4.5, 1.5, 1.5, 'kirmizi')    # balmumu mühür


@sus('kristal-kavanoz', 'Kristal kavanozu', 'kucuk', ['yuzey'])
def kavanoz(c):
    c.rect(2, 1, 8, 2, 'kahve')
    c.rect(1, 3, 9, 10, 'camSaydam')
    c.poly([(3, 9), (4, 5), (5, 9)], 'camgobegi')
    c.poly([(5, 9), (6, 4), (7, 9)], 'camMor')
    c.px(2, 4, (255, 255, 240))


@sus('anahtar-kanat', 'Kanatlı anahtar', 'orta', ['duvar', 'yuzey'])
def anahtar_kanat(c):
    c.poly([(1, 3), (5, 2), (5, 6), (2, 5)], 'tuy', bolge=100)     # sol kanat
    c.poly([(10, 2), (14, 3), (13, 5), (10, 6)], 'tuy', bolge=101)  # sağ kanat
    c.halka(7.5, 4, 2.5, 1.2, 'gumus')
    c.rect(7, 7, 8, 19, 'gumus')
    c.rect(9, 15, 10, 16, 'gumus'); c.rect(9, 18, 10, 19, 'gumus')
    c.px(7, 4, (126, 200, 236)); c.px(8, 4, (126, 200, 236))


@sus('run-taslari', 'Rün taşları', 'kucuk', ['yuzey'])
def run_taslari(c):
    c.elips(2.5, 6, 2, 2, 'gumus', bolge=102)
    c.elips(7.5, 6, 2.5, 2, 'gumus', bolge=103)
    c.px(2, 6, (124, 64, 168)); c.px(2, 5, (124, 64, 168))
    c.px(7, 5, (124, 64, 168)); c.px(8, 6, (124, 64, 168)); c.px(7, 7, (124, 64, 168))


# ---------------------------------------------------------------- çıktı
def katalog(cikti, olcek=6):
    try:
        yazi = ImageFont.truetype('DejaVuSans.ttf', 13)
        kucuk = ImageFont.truetype('DejaVuSans.ttf', 11)
    except OSError:
        yazi = kucuk = ImageFont.load_default()
    sutun, hucW, hucH = 5, 170, 250
    sat = (len(S) + sutun - 1) // sutun
    W = Image.new('RGB', (sutun * hucW + 16, sat * hucH + 16), (37, 30, 52))
    d = ImageDraw.Draw(W)
    for i, s in enumerate(S):
        x = 8 + (i % sutun) * hucW
        y = 8 + (i // sutun) * hucH
        d.rectangle([x + 4, y + 2, x + hucW - 4, y + hucH - 4], fill=(58, 50, 80))
        img = susu_ciz(s).resize((s['en'] * olcek, s['yuk'] * olcek), Image.NEAREST)
        W.paste(img, (x + (hucW - img.width) // 2, y + 10 + (190 - img.height)), img)
        d.text((x + 10, y + 206), f"{i + 1}. {s['ad']}", fill=(236, 227, 208), font=yazi)
        d.text((x + 10, y + 224), f"{s['boy']} {s['en']}×{s['yuk']} · {'/'.join(s['yer'])}",
               fill=(190, 180, 210), font=kucuk)
    W.save(cikti)


def dukkanda(cikti, olcek=4):
    """Dükkân duvarının bir dilimi: taş duvar + tezgâh yüzeyi; süsler ortak ölçekte (1 sanat pikseli = 4 px)."""
    G, Y = 360, 60
    img = Image.new('RGB', (G, Y), (58, 52, 72))
    d = ImageDraw.Draw(img)
    for sy in range(0, 44, 6):                      # taş sıraları
        kay = 0 if (sy // 6) % 2 == 0 else 6
        for sx in range(-kay, G, 12):
            d.rectangle([sx, sy, sx + 11, sy + 5], fill=(70, 64, 88), outline=(48, 42, 62))
    d.rectangle([0, 44, G, 46], fill=(176, 116, 66))  # tezgâh üst kenarı
    d.rectangle([0, 47, G, Y], fill=(133, 82, 45))
    yerlesim = {  # id -> (x, alt kenar y)  duvar süsleri asılı, diğerleri yüzeyde
        'asa': (4, 40), 'anahtar-yaprak': (18, 30), 'cadi-sapkasi': (34, 24), 'anahtar-kanat': (52, 28),
    }
    yuzey = ['kitap-yigin', 'kitap-ay', 'iksir-yuvarlak', 'kehanet-kuresi', 'kafatasi', 'kuzgun',
             'iksir-kalp', 'tuy-kalem', 'parsomen', 'iksir-uzun', 'iksir-uclu', 'iksir-kazan-sise',
             'kum-saati', 'kitap-acik', 'kitap-goz', 'muhurlu-mektup', 'kristal-kavanoz', 'run-taslari',
             'iksir-yuvarlak-kirmizi', 'iksir-yuvarlak-mor']
    x = 52
    for id_ in yuzey:
        s = next(s for s in S if s['id'] == id_)
        yerlesim[id_] = (x, 45)
        x += s['en'] - 1
    for s in S:
        if s['id'] in yerlesim:
            px_, alt = yerlesim[s['id']]
            r = susu_ciz(s)
            img.paste(r, (px_, alt - s['yuk']), r)
    img.crop((0, 0, x + 3, Y)).resize(((x + 3) * olcek, Y * olcek), Image.NEAREST).save(cikti)


if __name__ == '__main__':
    hedef = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    katalog(os.path.join(hedef, 'f-katalog.png'))
    dukkanda(os.path.join(hedef, 'f-dukkanda.png'))
    print(len(S), 'süs çizildi')
