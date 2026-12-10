# D · Mobilya ve büyük parçalar: piksel çizim taslağı (tasarım aşaması; oyun kodu değil).
# Yöntem esya_cizim.py ile aynı (bölge + malzeme, 3 ton, koyu kontur, ışık sol üstten); tuval 48x48, sonra kırpılır.
# Çalıştırma: python3 mobilya_cizim.py [hedef_klasör]  ->  mobilya.png (taslak sayfası)
import os
import sys
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'esya-tasarim'))
import esya_cizim as ec  # noqa: E402

ec.N = 48
ec.M['karton'] = ((228, 186, 132), (196, 148, 96), (146, 104, 64))
ec.M['kabak'] = ((255, 176, 80), (232, 120, 36), (168, 70, 26))
# Cadılar Bayramı koltukları (2026-12-09, yeni referanslar yalnız ilham)
ec.M['hayalet'] = ((252, 252, 255), (222, 224, 238), (168, 166, 194))
ec.M['acikMavi'] = ((206, 236, 248), (150, 204, 226), (92, 146, 184))
ec.M['frank'] = ((170, 222, 110), (116, 182, 74), (64, 122, 56))
Cizim = ec.Cizim
SARI_GOZ = (255, 222, 90)
KOYU = (27, 16, 32)


def koltuk_govde(c, mat, sirt=None, kol=None):
    """Ortak koltuk iskeleti (28x28): sırt, iki kol, minder, ön, ayaklar."""
    sirt = sirt or mat
    kol = kol or mat
    c.elips(14, 7, 9, 6, sirt, bolge=1)
    c.rect(5, 7, 23, 16, sirt, bolge=1)
    c.rect(7, 15, 21, 19, mat)                      # minder
    c.rect(1, 11, 6, 23, kol)                       # sol kol
    c.rect(22, 11, 27, 23, kol)                     # sağ kol
    c.rect(6, 20, 22, 23, mat)                      # ön
    c.rect(2, 24, 3, 25, 'kahve')
    c.rect(25, 24, 26, 25, 'kahve')


def kabak_koltuk(c):
    koltuk_govde(c, 'kabak')
    for x in (9, 14, 19):                           # kabak dilimleri
        for y in range(3 if x == 14 else 4, 15):
            c.px(x, y, ec.M['kabak'][2])
    c.rect(13, 0, 15, 1, 'yesil')                   # sap
    c.elips(19, 1, 3, 1, 'koyuYesil')               # yaprak
    c.rect(9, 15, 19, 18, 'koyuYesil')              # yaprak minder
    c.px(14, 16, ec.M['yesil'][0])


def kedi_koltuk(c):
    koltuk_govde(c, 'siyah')
    c.poly([(5, 4), (7, -2), (11, 2)], 'siyah', bolge=1)   # kulaklar
    c.poly([(17, 2), (21, -2), (23, 4)], 'siyah', bolge=1)
    c.px(7, 1, ec.M['pembe'][1]); c.px(21, 1, ec.M['pembe'][1])
    for x in (10, 17):                              # gözler
        c.px(x, 7, SARI_GOZ); c.px(x + 1, 7, SARI_GOZ); c.px(x, 8, SARI_GOZ); c.px(x + 1, 8, KOYU)
    c.px(13, 10, ec.M['pembe'][1]); c.px(14, 10, ec.M['pembe'][1])  # burun
    c.rect(9, 15, 19, 18, 'mor')                    # minder
    c.cizgi(28, 20, 31, 16, 'siyah', kalin=2)       # kuyruk
    c.cizgi(31, 16, 30, 12, 'siyah', kalin=2)


def hediye_koltuk(c):
    koltuk_govde(c, 'kirmizi')
    c.rect(13, 1, 15, 23, 'altin')                  # kurdele dikey
    c.rect(5, 11, 23, 12, 'altin', bolge=99)        # kurdele yatay
    c.elips(10, 0, 3, 2, 'altin', bolge=98)         # fiyonk
    c.elips(18, 0, 3, 2, 'altin', bolge=98)
    c.rect(13, 0, 15, 1, 'sari')
    c.rect(8, 15, 20, 18, 'yesil')                  # yeşil minder


# --- Cadılar Bayramı koltukları (2026-12-09). Balkabağı ve kara kedi zaten var (kabak-koltuk, kedi-koltuk). ---
def egik_yastik(c, mat, x=9, y=8):
    """Sırta yaslanmış eğik kare yastık (referanstaki gibi), 9x9 kadar."""
    c.poly([(x, y + 2), (x + 7, y), (x + 9, y + 7), (x + 2, y + 9)], mat)


def seytan_koltuk(c):
    koltuk_govde(c, 'kirmizi')
    c.poly([(5, 6), (3, -2), (5, -1), (9, 3)], 'siyah', bolge=1001)     # boynuzlar
    c.poly([(23, 6), (25, -2), (23, -1), (19, 3)], 'siyah', bolge=1002)
    egik_yastik(c, 'deri')
    c.px(13, 12, ec.M['deri'][2]); c.px(15, 11, ec.M['deri'][2]); c.px(14, 14, ec.M['deri'][2])
    c.cizgi(0, 21, -2, 17, 'kirmizi', kalin=2, bolge=1003)    # kuyruk solda
    c.cizgi(-2, 17, -1, 13, 'kirmizi', kalin=2, bolge=1003)
    c.poly([(-2, 13), (0, 10), (1, 13)], 'kirmizi', bolge=1004)          # kuyruk ucu


def hayalet_etek(c, mat):
    """Koltuğu örten dalgalı örtünün alt kenarı (ayaklar görünmez)."""
    c.rect(1, 23, 27, 24, mat, bolge=1)
    for x in range(2, 27, 5):
        c.elips(x + 1, 25, 1, 1, mat, bolge=1)


def hayalet_koltuk(c):
    koltuk_govde(c, 'hayalet', sirt='hayalet', kol='hayalet')
    hayalet_etek(c, 'hayalet')
    for x in (10, 17):                               # kara gözler
        c.px(x, 5, KOYU); c.px(x + 1, 5, KOYU); c.px(x, 6, KOYU); c.px(x + 1, 6, KOYU)
    c.px(14, 9, KOYU); c.px(14, 10, KOYU)            # "Bööö" ağzı
    c.px(9, 8, ec.M['pembe'][1]); c.px(19, 8, ec.M['pembe'][1])
    c.rect(9, 15, 19, 18, 'mor')                     # mor minder


def frankenstein_koltuk(c):
    koltuk_govde(c, 'frank')
    c.rect(0, 5, 4, 7, 'demir', bolge=1101)          # boyun cıvataları
    c.rect(24, 5, 28, 7, 'demir', bolge=1102)
    egik_yastik(c, 'mor', x=10, y=7)
    c.px(14, 11, ec.M['mor'][2]); c.px(15, 12, ec.M['mor'][2]); c.px(16, 11, ec.M['mor'][2])
    for i in range(6):                               # çapraz dikiş izi (sağ omuz)
        c.px(17 + i, 3 + i, KOYU)
    for x, y in ((18, 3), (20, 5), (22, 7)):
        c.px(x + 1, y - 1, KOYU)
    c.px(3, 15, KOYU); c.px(4, 16, KOYU); c.px(3, 17, KOYU)   # kolda dikiş


def goz_koltuk(c):
    koltuk_govde(c, 'acikMavi')
    c.elips(14, 8, 4, 4, 'kemik')                    # kocaman göz
    c.elips(14, 8, 2, 2, 'yesil')
    c.px(14, 8, KOYU); c.px(13, 7, (255, 255, 255))
    for x, y in ((9, 6), (19, 10), (10, 11)):        # kırmızı damarcıklar
        c.px(x, y, ec.M['kirmizi'][1])
    c.elips(7, 2, 3, 2, 'pembe')                     # pembe beyin yamaları
    c.elips(24, 19, 2, 2, 'pembe')
    c.px(7, 2, ec.M['pembe'][2]); c.px(24, 19, ec.M['pembe'][2])


def duvar_rafi(c, dolu=False):
    y0 = 14 if dolu else 0
    c.rect(0, y0, 25, y0 + 3, 'ahsap')              # tahta
    for x in (3, 20):                               # dirsekler
        c.poly([(x, y0 + 4), (x + 3, y0 + 4), (x, y0 + 8)], 'kahve')
    c.px(4, y0 + 1, ec.M['altin'][1]); c.px(21, y0 + 1, ec.M['altin'][1])  # çivi
    if dolu:                                        # örnek: üstünde küçük süsler (başka kategoriden)
        c.rect(3, 7, 7, 13, 'camMor'); c.rect(4, 5, 6, 6, 'camMor', bolge=None); c.rect(4, 3, 6, 4, 'mantar' if 'mantar' in ec.M else 'kahve')
        c.elips(13, 10, 3, 3, 'camYesil'); c.rect(12, 5, 14, 7, 'camYesil'); c.rect(12, 3, 14, 4, 'kahve')
        c.rect(19, 9, 23, 13, 'krem'); c.rect(20, 7, 22, 8, 'sari')       # mum
        c.px(21, 5, (255, 236, 140)); c.px(21, 6, (255, 170, 60))
        ec.parilti(c, 4, 8); ec.parilti(c, 11, 9)


def iksir_dolabi(c):
    c.rect(2, 4, 33, 44, 'ahsap', bolge=1)          # gövde
    c.poly([(0, 4), (4, 0), (31, 0), (35, 4)], 'kahve')    # taç
    c.elips(17, 1, 3, 2, 'altin')                   # taç süsü (ay)
    c.px(18, 0, ec.M['ahsap'][1])
    # iki camlı raf bölmesi
    raflar = [(6, 7, 29, 16), (6, 19, 29, 28)]
    renkler = ['camMor', 'camYesil', 'camKirmizi', 'camMavi', 'camgobegi', 'camMor']
    for i, (x0, y0, x1, y1) in enumerate(raflar):
        c.rect(x0, y0, x1, y1, 'lacivert')
        c.rect(x0, y1 - 1, x1, y1, 'kahve')         # raf tahtası
        for j, x in enumerate(range(x0 + 1, x1 - 2, 6)):
            m = renkler[(i * 3 + j) % len(renkler)]
            h = 4 + (j + i) % 3
            c.rect(x, y1 - 1 - h, x + 3, y1 - 2, m)
            c.rect(x + 1, y1 - 3 - h, x + 2, y1 - 2 - h, m, bolge=None)
            ec.parilti(c, x, y1 - h)
    # çekmeceler
    for y in (31, 37):
        c.rect(5, y, 30, y + 4, 'kahve')
        c.rect(16, y + 2, 19, y + 2, 'altin')
    c.rect(3, 45, 6, 47, 'kahve'); c.rect(29, 45, 32, 47, 'kahve')


def hazine_sandigi(c):
    c.elips(12, 5, 11, 5, 'kirmizi', bolge=1)       # açık kapak (arkada)
    c.elips(12, 6, 9, 3, 'lacivert')                # kapağın içi
    c.rect(1, 6, 23, 8, 'lacivert')                 # içi
    for x, m in ((4, 'camgobegi'), (9, 'camMavi'), (14, 'camgobegi'), (19, 'camMor')):
        c.poly([(x - 2, 9), (x, 2), (x + 2, 9)], m)  # kristaller
    c.rect(0, 9, 24, 21, 'kirmizi')                 # gövde
    for x in (3, 20):
        c.rect(x, 9, x + 1, 21, 'altin')            # bantlar
    c.rect(0, 9, 24, 10, 'altin', bolge=77)
    c.rect(10, 12, 14, 16, 'altin')                 # kilit
    c.px(12, 14, KOYU)
    ec.parilti(c, 5, 3); ec.parilti(c, 14, 4)


def tasinma_kutusu(c):
    c.poly([(1, 7), (10, 7), (7, 3), (-1, 3)], 'karton')  # sol kapak (dışa açık)
    c.poly([(12, 7), (21, 7), (23, 3), (15, 3)], 'karton')   # sağ kapak
    c.rect(1, 7, 21, 21, 'karton')                  # gövde
    c.rect(1, 7, 21, 8, 'kahve', bolge=55)          # ağız gölgesi
    c.rect(4, 12, 9, 17, 'kagit')                   # etiket
    c.px(6, 14, ec.M['kahve'][2]); c.px(7, 14, ec.M['kahve'][2]); c.px(6, 15, ec.M['kahve'][2])
    ok = [(17, 11), (16, 12), (17, 12), (18, 12), (15, 13), (16, 13), (17, 13), (18, 13), (19, 13), (17, 14), (17, 15), (17, 16)]
    for x, y in ok:                                 # "bu taraf yukarı" oku
        c.px(x, y, ec.M['karton'][2])


def ciz(f, *a):
    c = Cizim()
    # tuvalin kenarından kurtulmak için 2 piksel içeri kaydır
    orj = Cizim._koy
    Cizim._koy = lambda s, x, y, m, b: orj(s, x + 2, y + 3, m, b)
    orjpx = Cizim.px
    Cizim.px = lambda s, x, y, r: orjpx(s, x + 2, y + 3, r)
    try:
        f(c, *a)
    finally:
        Cizim._koy = orj
        Cizim.px = orjpx
    img = c.resim()
    return img.crop(img.getbbox())


# (no, ad, boy sınıfı, yer, tema, çizim)
D = [
    ('D1', 'Kabak koltuk', 'mobilya', 'zemin', 'cadılar', (kabak_koltuk,)),
    ('D2', 'Kara kedi koltuk', 'mobilya', 'zemin', '', (kedi_koltuk,)),
    ('D3', 'Hediye koltuk', 'mobilya', 'zemin', 'kış', (hediye_koltuk,)),
    ('D4', 'Duvar rafı', 'büyük', 'duvar', '', (duvar_rafi,)),
    ('D4b', 'Duvar rafı (üstü dizili)', 'büyük', 'duvar', '', (duvar_rafi, True)),
    ('D5', 'İksir dolabı', 'mobilya', 'zemin', '', (iksir_dolabi,)),
    ('D6', 'Hazine sandığı', 'büyük', 'zemin', '', (hazine_sandigi,)),
    ('D7', 'Taşınma kutusu', 'büyük', 'zemin', '', (tasinma_kutusu,)),
    ('D8', 'Şeytan koltuk', 'mobilya', 'zemin', 'cadılar', (seytan_koltuk,)),
    ('D9', 'Hayalet koltuk', 'mobilya', 'zemin', 'cadılar', (hayalet_koltuk,)),
    ('D10', 'Frankenstein koltuk', 'mobilya', 'zemin', 'cadılar', (frankenstein_koltuk,)),
    ('D11', 'Göz koltuk', 'mobilya', 'zemin', 'cadılar', (goz_koltuk,)),
]


def taslak(cikti, olcek=6):
    try:
        yazi = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    except OSError:
        yazi = ImageFont.load_default()
    resimler = [(no, ad, boy, yer, tema, ciz(f[0], *f[1:])) for no, ad, boy, yer, tema, f in D]
    huc_w, huc_h = 50 * olcek // 1 // 1, 52 * olcek
    sutun = 4
    satir = (len(resimler) + sutun - 1) // sutun
    W = Image.new('RGB', (sutun * huc_w, satir * (huc_h + 46)), (0x1c, 0x17, 0x30))
    d = ImageDraw.Draw(W)
    for i, (no, ad, boy, yer, tema, img) in enumerate(resimler):
        x = (i % sutun) * huc_w
        y = (i // sutun) * (huc_h + 46)
        d.rectangle([x + 4, y + 4, x + huc_w - 4, y + huc_h - 4], fill=(0x2a, 0x24, 0x40))  # dükkân duvarı
        b = img.resize((img.width * olcek, img.height * olcek), Image.NEAREST)
        W.paste(b, (x + (huc_w - b.width) // 2, y + huc_h - 10 - b.height), b)
        d.text((x + 8, y + huc_h), f'{no}. {ad}', fill=(236, 227, 208), font=yazi)
        etiket = f'{img.width}×{img.height} · {boy} · {yer}' + (f' · tema: {tema}' if tema else '')
        d.text((x + 8, y + huc_h + 18), etiket, fill=(170, 160, 200), font=yazi)
    W.save(cikti)
    for no, ad, boy, yer, tema, img in resimler:
        lim = {'küçük': (12, 12), 'orta': (16, 24), 'büyük': (24, 32), 'mobilya': (40, 48)}[boy]
        uzun, kisa = max(img.size), min(img.size)
        assert kisa <= min(lim) and uzun <= max(lim), f'{no} boy sınırını aşıyor: {img.size} > {lim}'


def yerlesim_ornegi(cikti, olcek=4):
    """Dükkân büyüyünce açılacak bir köşe (taslak): taş duvar, tahta zemin; mobilya zeminde, raf duvarda."""
    W, H = 170, 92
    img = Image.new('RGB', (W, H), (0x2a, 0x24, 0x40))
    d = ImageDraw.Draw(img)
    for y in range(0, 66, 8):                       # taş sıraları (oyundaki duvar renkleri)
        d.line([(0, y), (W, y)], fill=(0x1c, 0x17, 0x30))
        for x in range((y // 8) % 2 * 10, W, 20):
            d.line([(x, y), (x, y + 7)], fill=(0x1c, 0x17, 0x30))
            d.rectangle([x + 2, y + 2, x + 6, y + 3], fill=(0x33, 0x2b, 0x4a))
    d.rectangle([0, 66, W, H], fill=(88, 52, 30))   # zemin tahtası (ızgara 4 sanat pikseli)
    for y in range(66, H, 6):
        d.line([(0, y), (W, y)], fill=(60, 34, 22))
    d.line([(0, 66), (W, 66)], fill=(27, 16, 32))
    parca = {no: ciz(f[0], *f[1:]) for no, *_, f in D}
    def koy(no, x, taban):
        p = parca[no]
        img.paste(p, (x, taban - p.height), p)
    koy('D4b', 64, 40)                              # duvar rafı (üstü dizili) duvarda
    koy('D5', 8, 72)                                # dolap zeminde
    koy('D1', 52, 76)
    koy('D6', 92, 80)
    koy('D2', 124, 74)
    koy('D7', 140, 88)
    img.resize((W * olcek, H * olcek), Image.NEAREST).save(cikti)


JS_ID = {'D1': 'kabak-koltuk', 'D2': 'kedi-koltuk', 'D3': 'hediye-koltuk', 'D4': 'duvar-rafi',
         'D5': 'iksir-dolabi', 'D6': 'hazine-sandigi', 'D7': 'tasinma-kutusu',
         'D8': 'seytan-koltuk', 'D9': 'hayalet-koltuk', 'D10': 'frankenstein-koltuk', 'D11': 'goz-koltuk'}


# Varsayılan yer (pencere görünümü sanat pikseli, sol üst). Zemin henüz görünmediği için zemin süslerinde yok (null).
VARSAYILAN = {'duvar-rafi': (76, 60)}


def js_disa_aktar(cikti):
    """Çizimleri oyunun süs çizim kaydı biçimine çevirir: { w, h, test:[x,y], ciz(px) }, px(renk, x, y, w, h).
    Her satırdaki aynı renkli komşu pikseller tek px çağrısı olur. Dosya üretilir, elle düzenlenmez."""
    satirlar = ['// ÜRETİLDİ: docs/dekorasyon/mobilya_cizim.py (elle düzenleme; betiği değiştirip yeniden çalıştır).',
                '// Süs çizim kaydı biçimi (ortak-kurallar 4): { x, y, w, h, test:[x,y], ciz(px) }; px(renk, x, y, w, h). x,y null = zemin henüz yok.',
                '/* eslint-disable */', 'export const MOBILYA_CIZIM = {']
    for no, ad, boy, yer, tema, f in D:
        if no not in JS_ID:
            continue
        img = ciz(f[0], *f[1:]).convert('RGBA')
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
        # test pikseli: ortaya en yakın, dört komşusu da aynı renkte olan opak piksel
        def iyi(x, y):
            r = img.getpixel((x, y))
            return r[3] and all(0 <= x + dx < w and 0 <= y + dy < h and img.getpixel((x + dx, y + dy)) == r
                                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        aday = sorted(((x - w // 2) ** 2 + (y - h // 2) ** 2, x, y) for y in range(h) for x in range(w) if iyi(x, y))
        if not aday:  # ince parça (raf tahtası): dış çizgi olmayan herhangi bir opak piksel
            aday = sorted(((x - w // 2) ** 2 + (y - h // 2) ** 2, x, y) for y in range(h) for x in range(w)
                          if img.getpixel((x, y))[3] and img.getpixel((x, y))[:3] != ec.KONTUR)
        tx, ty = aday[0][1], aday[0][2]
        vx, vy = VARSAYILAN.get(JS_ID[no], ('null', 'null'))
        satirlar.append(f"  '{JS_ID[no]}': {{ x: {vx}, y: {vy}, w: {w}, h: {h}, test: [{tx}, {ty}], ciz(p) {{")
        for i in range(0, len(cagrilar), 8):
            satirlar.append('    ' + '; '.join(cagrilar[i:i + 8]) + ';')
        satirlar.append('  } },')
    satirlar.append('};')
    open(cikti, 'w').write('\n'.join(satirlar) + '\n')


if __name__ == '__main__':
    kok = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
    js_disa_aktar(os.path.join(kok, 'oyun', 'src', 'veri', 'dekorasyon', 'mobilyaCiz.js'))
    hedef = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    taslak(os.path.join(hedef, 'mobilya.png'))
    yerlesim_ornegi(os.path.join(hedef, 'mobilya-yerlesim.png'))
    print(len(D), 'mobilya çizildi')

