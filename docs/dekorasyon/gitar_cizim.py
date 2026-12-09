# Gitarlar: duvara asılan süsler (Sueda 2026-12-09; referans dekorasyon/yeni-referanslar/gitar-*.jpg yalnız ilham).
# Yöntem mobilya_cizim.py ile aynı (bölge + malzeme, 3 ton, koyu kontur, ışık sol üstten). Dik durur: üstte duvar
# kancası, sap aşağı, gövde altta. Duvar süsü dönmez (4 yön gerekmez). Tasarım docs/superpowers/specs/2026-12-09-gitar-koltuk-design.md
# Çalıştırma: python3 gitar_cizim.py [hedef_klasör]  ->  oyun/src/veri/susler/gitarlar.js + gitarlar.png (taslak)
import os
import sys
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mobilya_cizim as mc  # noqa: E402
import donus_cizim as dc  # noqa: E402
ec = mc.ec
KOYU = mc.KOYU
ec.M['akustik'] = ((252, 222, 150), (236, 182, 100), (182, 124, 62))
ec.M['buz'] = ((222, 246, 255), (164, 214, 240), (96, 150, 200))
ec.M['gulKurusu'] = ((255, 182, 214), (240, 120, 172), (178, 62, 120))
TEL = (236, 236, 244)


def sap(c, bas='kahve', govde_ust=17):
    """Kanca, baş (akort mandallı), perdeli sap ve tel; gövde ayrıca çizilir."""
    c.rect(9, 0, 11, 0, 'demir', bolge=900)            # duvar kancası
    c.rect(8, 1, 12, 5, bas, bolge=901)                # baş
    for y in (2, 4):
        c.px(8, y, ec.M['gumus'][0]); c.px(12, y, ec.M['gumus'][0])  # mandallar
    c.rect(9, 6, 11, govde_ust + 1, 'ahsap', bolge=902)  # sap


def teller(c, y0, y1):
    for y in range(6, y1 + 1):
        c.px(10, y, TEL)
    for y in range(8, y0, 3):                          # perdeler
        c.px(9, y, ec.M['altin'][0]); c.px(11, y, ec.M['altin'][0])


def manyetik(c, ys, renk=(34, 28, 44)):
    for y in ys:
        for x in (8, 9, 11, 12):
            c.px(x, y, renk)


def simsek(c):
    sap(c, bas='siyah')
    c.poly([(10, 15), (17, 19), (14, 22), (19, 29), (10, 25), (1, 29), (5, 22), (2, 18)], 'kirmizi', bolge=1)
    teller(c, 16, 25)
    manyetik(c, (19, 22))
    for x, y in ((14, 24), (15, 25), (14, 26), (15, 27)):   # küçük şimşek
        c.px(x, y, ec.M['sari'][1])
    c.px(10, 26, KOYU)                                 # köprü


def akustik(c):
    sap(c)
    c.elips(10, 19, 5, 3, 'akustik', bolge=1)
    c.elips(10, 25, 7, 4, 'akustik', bolge=1)
    for x in (9, 10, 11):                              # ses deliği (yuvarlak: köşeler gölgeli)
        for y in (20, 21, 22):
            c.px(x, y, KOYU if x == 10 or y == 21 else ec.M['kahve'][2])
    teller(c, 16, 26)
    for x in range(8, 13):
        c.px(x, 26, ec.M['kahve'][2])                  # köprü
    c.px(13, 23, ec.M['akustik'][0])


def strat(c, mat, koruyucu='kemik', orta=None):
    """Çift boynuzlu klasik gövde (alt elips + iki boynuz); koruyucu levha sağ altta."""
    sap(c)
    c.elips(10, 25, 7, 4, mat, bolge=1)
    c.poly([(4, 23), (5, 17), (8, 21)], mat, bolge=1)  # sol boynuz (uzun)
    c.poly([(13, 21), (15, 18), (16, 23)], mat, bolge=1)
    if orta:
        c.elips(10, 25, 4, 2, orta, bolge=2)           # gün batımı ortası
    c.poly([(11, 22), (15, 24), (14, 28), (11, 27)], koruyucu, bolge=3)
    teller(c, 16, 27)
    manyetik(c, (21, 23), (236, 236, 236))
    c.px(10, 27, KOYU)


def buz(c):
    strat(c, 'buz')
    for x, y in ((5, 27), (3, 25), (6, 19)):            # buz parıltıları
        c.px(x, y, (255, 255, 255))


def gunbatimi(c):
    strat(c, 'kahve', orta='turuncu')


def altin_ok(c):
    sap(c)
    c.poly([(8, 16), (12, 16), (18, 29), (14, 29), (10, 23), (6, 29), (2, 29)], 'sari', bolge=1)
    c.poly([(9, 18), (11, 18), (12, 22), (8, 22)], 'kemik', bolge=3)
    teller(c, 16, 23)
    manyetik(c, (19, 21))
    c.px(10, 23, KOYU)


def yildiz(c):
    sap(c, bas='gulKurusu')
    import math
    noktalar = []
    for i in range(10):
        r = 8 if i % 2 == 0 else 3.6
        a = -math.pi / 2 + i * math.pi / 5
        noktalar.append((10 + r * math.cos(a) * 1.05, 23 + r * math.sin(a)))
    c.poly(noktalar, 'gulKurusu', bolge=1)
    teller(c, 16, 26)
    manyetik(c, (21, 24), (240, 240, 240))
    c.px(10, 26, KOYU)
    c.px(3, 20, (255, 255, 255)); c.px(17, 20, (255, 255, 255))


# (oyundaki kimlik, ad, çizim)
GITARLAR = [
    ('gitar-simsek', 'Şimşek gitar', simsek),
    ('gitar-akustik', 'Akustik gitar', akustik),
    ('gitar-buz', 'Buz mavisi gitar', buz),
    ('gitar-altin-ok', 'Altın ok gitar', altin_ok),
    ('gitar-gunbatimi', 'Gün batımı gitar', gunbatimi),
    ('gitar-yildiz', 'Pembe yıldız gitar', yildiz),
]


def disa_aktar(cikti):
    s = ['// ÜRETİLDİ: docs/dekorasyon/gitar_cizim.py (elle düzenleme; betiği değiştirip yeniden çalıştır).',
         '// Gitarlar: duvara asılır (Katalog\'da Duvar, boy büyük). Satır biçimi src/veri/susler.js, çizim kaydı susCiz.js.',
         '/* eslint-disable */', 'export const GITAR_SUSLERI = [']
    for id_, ad, _f in GITARLAR:
        s.append(f"  {{ id: '{id_}', ad: '{ad}', fiyat: null, yer: ['duvar'], boy: 'buyuk', kategori: 'C' }},")
    s += ['];', '', 'export const GITAR_CIZIMLERI = {']
    for id_, _ad, f in GITARLAR:
        img = mc.ciz(f)
        assert img.width <= 24 and img.height <= 32, f'{id_} büyük boyu aşıyor: {img.size}'
        s.append(f"  '{id_}': {dc.kayit(img)},")
    s.append('};')
    open(cikti, 'w').write('\n'.join(s) + '\n')


def taslak(cikti, olcek=8):
    try:
        yazi = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    except OSError:
        yazi = ImageFont.load_default()
    hw, hh = 30 * olcek, 38 * olcek
    W = Image.new('RGB', (len(GITARLAR) * hw, hh + 30), (0x1c, 0x17, 0x30))
    d = ImageDraw.Draw(W)
    for i, (id_, ad, f) in enumerate(GITARLAR):
        img = mc.ciz(f)
        x0 = i * hw
        d.rectangle([x0 + 4, 4, x0 + hw - 4, hh - 4], fill=(0x2a, 0x24, 0x40))
        b = img.resize((img.width * olcek, img.height * olcek), Image.NEAREST)
        W.paste(b, (x0 + (hw - b.width) // 2, 20), b)
        d.text((x0 + 8, hh + 4), f'{ad} {img.width}×{img.height}', fill=(236, 227, 208), font=yazi)
    W.save(cikti)


if __name__ == '__main__':
    kok = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
    disa_aktar(os.path.join(kok, 'oyun', 'src', 'veri', 'susler', 'gitarlar.js'))
    hedef = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    taslak(os.path.join(hedef, 'gitarlar.png'))
    print(len(GITARLAR), 'gitar çizildi')
