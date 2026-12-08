# G · Sevimli koleksiyon süsleri — piksel taslak (tasarım aşaması; oyun kodu değil).
# esya_cizim.py'nin Cizim sınıfını kullanır: bölge + malzeme, 3 ton, koyu dış çizgi, ışık sol üstten.
# Her süs kendi boy kutusunda çizilir (ortak-kurallar.md: küçük 12x12, orta 16x24). Kutu dış çizgiyi de içerir.
# Çalıştırma: python3 g_cizim.py [hedef_klasor]  ->  G-katalog.png + G-dukkanda.png
import os
import sys
from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True  # esya-tasarim/ içine __pycache__ bırakma
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'esya-tasarim'))
import esya_cizim as ec  # noqa: E402

M = ec.M
M.update({
    'turkuaz': ((120, 230, 214), (52, 178, 170), (24, 110, 120)),
    'lila': ((236, 210, 255), (196, 160, 240), (130, 96, 186)),
    'kar': ((255, 255, 255), (226, 236, 250), (170, 186, 214)),
    'ordek': ((255, 246, 150), (255, 206, 60), (214, 140, 30)),
    'gece': ((92, 96, 120), (60, 60, 84), (40, 38, 58)),
    'gul': ((255, 170, 186), (232, 98, 124), (160, 50, 82)),
})
BEYAZ, KAR, SIYAH = (255, 255, 255), (250, 252, 255), (30, 20, 34)
SARI_GOZ = (255, 222, 80)

S = []  # (kimlik, ad, boy, (w, h), yer, tema, fonksiyon)


def sus(kimlik, ad, boy, wh, yer, tema=None):
    def kaydet(f):
        S.append((kimlik, ad, boy, wh, yer, tema, f))
        return f
    return kaydet


# ------------------------------------------------------------------ küçük (12x12)
@sus('lastik-ordek', 'Lastik ördek', 'kucuk', (12, 12), ['yuzey'])
def ordek(c):
    c.elips(6, 8, 4, 2, 'ordek')
    c.elips(4, 4, 2, 2, 'ordek')
    c.rect(7, 4, 8, 5, 'turuncu')
    c.rect(4, 7, 7, 8, 'ordek')          # kanat ayrı bölge -> kendi gölgesi
    c.px(4, 3, SIYAH)


@sus('buyucu-ordek', 'Büyücü ördek', 'kucuk', (12, 12), ['yuzey'])
def buyucu_ordek(c):
    c.elips(6, 9, 4, 1, 'ordek')
    c.elips(4, 5, 2, 2, 'ordek')
    c.rect(7, 5, 8, 6, 'turuncu')
    c.rect(4, 8, 7, 9, 'ordek')
    c.poly([(2, 3), (6, 3), (4, 0)], 'mor')
    c.rect(1, 3, 7, 3, 'mor')
    c.px(4, 1, (255, 230, 120))
    c.px(4, 5, SIYAH)


@sus('hediye-pembe', 'Hediye kutusu (pembe)', 'kucuk', (12, 12), ['yuzey'], 'kis')
def hediye_pembe(c):
    c.rect(2, 6, 9, 10, 'pembe')
    c.rect(1, 4, 10, 5, 'pembe')
    c.rect(5, 4, 6, 10, 'sari')
    c.elips(4, 2, 1, 1, 'sari')
    c.elips(7, 2, 1, 1, 'sari')


@sus('hediye-ekose', 'Hediye kutusu (ekose)', 'kucuk', (12, 12), ['yuzey'], 'kis')
def hediye_ekose(c):
    c.rect(2, 6, 9, 10, 'yesil')
    c.rect(1, 4, 10, 5, 'yesil')
    for x in (3, 8):
        for y in (7, 9):
            c.px(x, y, (250, 236, 170))
    c.rect(5, 4, 6, 10, 'kirmizi')
    c.elips(4, 2, 1, 1, 'kirmizi')
    c.elips(7, 2, 1, 1, 'kirmizi')


@sus('cep-yaratigi', 'Cep yaratığı yumurtası', 'kucuk', (12, 12), ['yuzey', 'duvar'])
def cep_yaratigi(c):
    c.elips(6, 6, 4, 4, 'lila')
    c.rect(4, 4, 7, 7, 'turkuaz')
    c.px(5, 6, SIYAH)                    # minik balçık yaratık: iki göz
    c.px(6, 6, SIYAH)
    c.px(5, 5, (150, 250, 160))
    c.px(6, 5, (150, 250, 160))
    for x in (4, 6, 8):
        c.px(x, 9, (255, 210, 60))


def cep_kedi(c, govde):
    b = c.elips(6, 6, 4, 4, govde)
    c.poly([(3, 3), (3, 1), (5, 2)], govde, bolge=b)   # kedi kulaklı yumurta
    c.poly([(9, 3), (9, 1), (7, 2)], govde, bolge=b)
    c.rect(4, 4, 7, 7, 'turkuaz')
    for x, y in [(4, 4), (7, 4), (4, 5), (5, 5), (6, 5), (7, 5), (4, 6), (5, 6), (6, 6), (7, 6)]:
        c.px(x, y, (250, 250, 255))     # ekranda beyaz kedi yavrusu başı (iki kulak + yüz)
    c.px(5, 5, SIYAH)                   # gözler
    c.px(6, 5, SIYAH)
    for x in (4, 6, 8):
        c.px(x, 9, (255, 255, 240))


@sus('cep-kedi-pembe', 'Cep yaratığı (kedi yavrusu, pembe)', 'kucuk', (12, 12), ['yuzey', 'duvar'])
def cep_kedi_pembe(c):
    cep_kedi(c, 'pembe')


@sus('cep-kedi-sari', 'Cep yaratığı (kedi yavrusu, sarı)', 'kucuk', (12, 12), ['yuzey', 'duvar'])
def cep_kedi_sari(c):
    cep_kedi(c, 'sari')


@sus('sisede-yaratik', 'Şişede minik yaratık', 'kucuk', (12, 12), ['yuzey'])
def sisede_yaratik(c):
    c.rect(4, 1, 7, 2, 'ahsap')                 # mantar tıpa
    c.rect(2, 3, 9, 10, 'camMavi')
    c.elips(6, 7, 2, 2, 'pembe')                # yuvarlak yaratık
    c.px(5, 7, SIYAH)
    c.px(7, 7, SIYAH)
    c.px(6, 8, (180, 84, 126))
    c.px(3, 4, BEYAZ)                           # cam parıltısı
    c.px(3, 5, BEYAZ)


@sus('kara-kedi', 'Kara kedi', 'kucuk', (12, 12), ['yuzey'], 'cadilar')
def kara_kedi(c):
    c.elips(5, 8, 3, 2, 'gece')                 # oturan gövde
    c.cizgi(8, 10, 10, 9, 'gece')               # kuyruk
    c.cizgi(10, 9, 10, 6, 'gece')
    c.elips(5, 4, 2, 2, 'gece', bolge=None)     # baş
    c.px(3, 1, (92, 96, 120))                   # kulaklar
    c.px(7, 1, (92, 96, 120))
    c.px(4, 4, SARI_GOZ)
    c.px(6, 4, SARI_GOZ)


@sus('minik-ufo', 'Minik uçan tabak', 'kucuk', (12, 12), ['tavan'])
def ufo(c):
    c.cizgi(6, 1, 6, 3, 'demir')
    c.elips(6, 6, 2, 2, 'camMavi')
    c.elips(6, 8, 4, 1, 'mor')
    for x in (3, 6, 9):
        c.px(x, 8, (255, 236, 120))


# ------------------------------------------------------------------ orta (en çok 16x24)
def kar_kuresi_tabani(c):
    c.elips(8, 8, 6, 6, 'camMavi')
    c.rect(3, 14, 12, 17, 'ahsap')
    c.rect(4, 14, 11, 14, 'altin')


def kar_taneleri(c, pts):
    for x, y in pts:
        c.px(x, y, KAR)


@sus('kar-kuresi-kule', 'Kar küresi (büyücü kulesi)', 'orta', (16, 19), ['yuzey'])
def kure_kule(c):
    kar_kuresi_tabani(c)
    c.rect(7, 7, 9, 12, 'lacivert')
    c.poly([(6, 7), (10, 7), (8, 3)], 'mor')
    c.px(8, 9, (255, 220, 110))
    c.rect(4, 12, 12, 13, 'kar')
    kar_taneleri(c, [(5, 5), (11, 6), (4, 9), (12, 10), (10, 3)])


@sus('kar-kuresi-kardan', 'Kar küresi (kardan adam)', 'orta', (16, 19), ['yuzey'], 'kis')
def kure_kardan(c):
    kar_kuresi_tabani(c)
    c.elips(8, 10, 2, 2, 'kar')
    c.elips(8, 6, 1, 1, 'kar')
    c.rect(7, 3, 9, 4, 'siyah')
    c.px(9, 6, (255, 150, 60))
    c.rect(4, 12, 12, 13, 'kar')
    kar_taneleri(c, [(5, 5), (11, 7), (4, 9), (12, 10)])


@sus('kar-kuresi-cam', 'Kar küresi (çam)', 'orta', (16, 19), ['yuzey'], 'kis')
def kure_cam(c):
    kar_kuresi_tabani(c)
    c.poly([(5, 11), (11, 11), (8, 3)], 'koyuYesil')
    c.px(8, 3, (255, 230, 90))
    c.px(7, 8, (240, 80, 90))
    c.px(9, 10, (120, 180, 255))
    c.rect(4, 12, 12, 13, 'kar')
    kar_taneleri(c, [(4, 6), (12, 6), (11, 9)])


@sus('kar-kuresi-yumurta', 'Kar küresi (ejderha yumurtası)', 'orta', (16, 19), ['yuzey'])
def kure_yumurta(c):
    kar_kuresi_tabani(c)
    c.rect(5, 11, 11, 12, 'ahsap')              # yuva
    c.elips(8, 8, 2, 3, 'ejderha')
    c.px(7, 7, (255, 226, 120))                 # benekler
    c.px(9, 9, (255, 226, 120))
    c.px(8, 6, (255, 226, 120))
    c.rect(4, 12, 12, 13, 'kar')
    kar_taneleri(c, [(5, 5), (11, 5), (4, 9), (12, 9)])


@sus('peri-biblosu', 'Kanatlı peri biblosu', 'orta', (14, 18), ['yuzey'])
def peri(c):
    c.rect(3, 14, 10, 16, 'ahsap')              # kaide
    c.poly([(1, 4), (5, 7), (2, 10)], 'camgobegi')      # kanatlar
    c.poly([(12, 4), (8, 7), (11, 10)], 'camgobegi')
    c.poly([(6, 8), (7, 8), (9, 13), (4, 13)], 'pembe')  # elbise
    c.elips(6, 5, 1, 1, 'ten')                  # baş
    c.rect(5, 3, 7, 3, 'sari')                  # saç
    c.px(10, 2, (255, 246, 160))                # pırıltı
    c.px(2, 12, (255, 246, 160))


@sus('uyuyan-ejderha', 'Kitaplarda uyuyan yavru ejderha', 'orta', (16, 16), ['yuzey'])
def ejderha(c):
    c.rect(1, 12, 14, 14, 'kirmizi')
    c.rect(2, 9, 13, 11, 'mavi')
    c.rect(13, 12, 14, 14, 'kagit')
    c.rect(2, 9, 2, 11, 'kagit')
    c.elips(9, 6, 5, 2, 'lila')          # kıvrılmış gövde
    c.poly([(9, 4), (13, 1), (14, 5)], 'mor')   # kanat
    c.elips(4, 6, 2, 2, 'lila')          # baş
    c.px(3, 2, (250, 244, 226))         # boynuz
    c.px(4, 3, (250, 244, 226))
    c.px(3, 6, SIYAH)                    # kapalı göz
    c.px(4, 6, SIYAH)
    c.px(13, 8, (130, 96, 186))          # kuyruk ucu


@sus('gezgin-cantasi', 'Gezgin sırt çantası (iksirli)', 'orta', (16, 18), ['duvar', 'zemin'])
def sirt(c):
    c.halka(8, 3, 2, 1, 'kahve')
    c.rect(2, 4, 13, 16, 'deri')
    c.rect(2, 4, 13, 8, 'yesil')         # kapak
    c.rect(5, 7, 5, 9, 'altin')
    c.rect(10, 7, 10, 9, 'altin')
    c.rect(4, 11, 11, 15, 'kahve')       # ön cep
    c.px(5, 12, (230, 90, 140))          # cepten taşan iksir şişeleri
    c.px(7, 12, (110, 210, 120))
    c.px(9, 12, (130, 170, 255))


@sus('evrak-cantasi', 'Çıkartmalı deri çanta', 'orta', (16, 12), ['yuzey', 'zemin'])
def evrak(c):
    c.halka(8, 2, 2, 1, 'kahve')
    c.rect(1, 3, 14, 10, 'deri')
    c.rect(1, 3, 14, 5, 'kahve')
    c.rect(4, 5, 4, 6, 'altin')
    c.rect(11, 5, 11, 6, 'altin')
    c.px(3, 8, (120, 200, 255))          # çıkartmalar
    c.px(6, 8, (255, 210, 60))
    c.px(12, 8, (255, 140, 170))


@sus('bavul', 'Gezgin bavulu', 'orta', (16, 14), ['zemin', 'yuzey'])
def bavul(c):
    c.rect(6, 1, 9, 2, 'kahve')
    c.rect(1, 3, 14, 12, 'gul')
    c.rect(4, 3, 4, 12, 'kahve')
    c.rect(11, 3, 11, 12, 'kahve')
    c.px(4, 5, (255, 226, 120))
    c.px(11, 5, (255, 226, 120))


@sus('gomlek-turkuaz', 'Askıda çiçekli gömlek (turkuaz)', 'orta', (16, 20), ['duvar'])
def gomlek_t(c):
    gomlek(c, 'turkuaz', [(5, 9, 'g'), (10, 12, 'g'), (6, 15, 's'), (11, 7, 's'), (3, 7, 'g')])


@sus('gomlek-kirmizi', 'Askıda çiçekli gömlek (kırmızı)', 'orta', (16, 20), ['duvar'])
def gomlek_k(c):
    gomlek(c, 'kirmizi', [(5, 9, 's'), (10, 12, 'b'), (6, 15, 'b'), (11, 7, 's'), (3, 7, 'b')])


def gomlek(c, mat, cicekler):
    c.cizgi(8, 1, 8, 2, 'demir')
    c.cizgi(3, 4, 8, 2, 'demir')
    c.cizgi(13, 4, 8, 2, 'demir')
    c.poly([(5, 4), (11, 4), (14, 7), (12, 9), (12, 18), (4, 18), (4, 9), (2, 7)], mat)
    c.poly([(6, 4), (8, 7), (10, 4)], 'krem')    # yaka
    renk = {'g': (255, 170, 200), 's': (255, 226, 90), 'b': (255, 255, 240)}
    for x, y, r in cicekler:
        c.px(x, y, renk[r])
    for y in (9, 12, 15):
        c.px(8, y, (250, 244, 226))     # düğmeler


# ------------------------------------------------------------------ çıktı
def susu_ciz(f, wh):
    c = ec.Cizim()
    f(c)
    w, h = wh
    img = c.resim()
    dolu = img.getbbox()
    assert dolu and dolu[2] <= w and dolu[3] <= h, f'{f.__name__}: {dolu} kutuyu ({w}x{h}) taşıyor'
    return img.crop((0, 0, w, h))


SINIR = {'kucuk': (12, 12), 'orta': (16, 24)}
YER_AD = {'yuzey': 'yüzey', 'duvar': 'duvar', 'tavan': 'tavan', 'zemin': 'zemin'}
TEMA_AD = {'kis': 'kış', 'cadilar': 'cadılar'}


def katalog(cikti, olcek=6, sutun=5):
    yazi = ImageFont.truetype('DejaVuSans.ttf', 12)
    kucuk = ImageFont.truetype('DejaVuSans.ttf', 11)
    baslik = ImageFont.truetype('DejaVuSans-Bold.ttf', 18)
    hucW, hucH = 16 * olcek + 70, 24 * olcek + 62
    satir = (len(S) + sutun - 1) // sutun
    W = Image.new('RGB', (sutun * hucW + 16, satir * hucH + 50), (37, 30, 52))
    d = ImageDraw.Draw(W)
    d.text((12, 12), f'G · Sevimli koleksiyon — {len(S)} süs (taslak, {olcek}× büyütülmüş)', fill=(255, 196, 214), font=baslik)
    for i, (kim, ad, boy, wh, yer, tema, f) in enumerate(S):
        sw, sh = SINIR[boy]
        assert wh[0] <= sw and wh[1] <= sh, f'{kim} boy sınıfını aşıyor'
        x = 8 + (i % sutun) * hucW
        y = 44 + (i // sutun) * hucH
        d.rectangle([x + 4, y + 2, x + hucW - 4, y + hucH - 4], fill=(58, 50, 80))
        img = susu_ciz(f, wh).resize((wh[0] * olcek, wh[1] * olcek), Image.NEAREST)
        W.paste(img, (x + (hucW - img.width) // 2, y + 8 + 24 * olcek - img.height), img)
        d.text((x + 10, y + 24 * olcek + 14), ad if len(ad) < 25 else ad[:24] + '…', fill=(236, 227, 208), font=yazi)
        bilgi = f'{boy} {wh[0]}×{wh[1]} · ' + ', '.join(YER_AD[y_] for y_ in yer)
        if tema:
            bilgi += f' · {TEMA_AD[tema]}'
        d.text((x + 10, y + 24 * olcek + 32), bilgi, fill=(170, 160, 200), font=kucuk)
    W.save(cikti)


def dukkanda(cikti, olcek=4):
    """Süsleri gerçek ölçekte, gece taş duvar + tezgâh önünde gösterir (okunurluk denemesi)."""
    w, h = 150, 64
    img = Image.new('RGB', (w, h), (44, 40, 70))
    d = ImageDraw.Draw(img)
    for yy in range(0, 50, 6):                      # taş sıraları
        kay = 0 if (yy // 6) % 2 == 0 else 6
        for xx in range(-kay, w, 12):
            d.rectangle([xx + 1, yy + 1, xx + 11, yy + 5], fill=(56, 52, 88))
    d.rectangle([0, 50, w, 53], fill=(150, 96, 52))  # tezgâh üst kenarı
    d.rectangle([0, 54, w, h], fill=(120, 76, 42))
    ciz = {k: (f, wh) for k, _, _, wh, _, _, f in S}

    def koy(k, x, alt):
        f, wh = ciz[k]
        s = susu_ciz(f, wh)
        img.paste(s, (x, alt - wh[1]), s)
    # tavan
    d.line([(0, 2), (w, 2)], fill=(90, 60, 40))
    koy('minik-ufo', 8, 16)
    # duvar
    koy('gomlek-turkuaz', 26, 34)
    koy('gezgin-cantasi', 46, 32)
    koy('cep-yaratigi', 66, 22)
    koy('cep-kedi-pembe', 82, 22)
    # yüzey (tezgâh üst kenarı y=51)
    x = 4
    for k in ['lastik-ordek', 'sisede-yaratik', 'hediye-pembe', 'kar-kuresi-kule', 'peri-biblosu', 'uyuyan-ejderha',
              'kara-kedi', 'kar-kuresi-yumurta', 'cep-kedi-sari', 'evrak-cantasi']:
        koy(k, x, 51)
        x += ciz[k][1][0] + 1
    img.resize((w * olcek, h * olcek), Image.NEAREST).save(cikti)


if __name__ == '__main__':
    hedef = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    katalog(os.path.join(hedef, 'G-katalog.png'))
    dukkanda(os.path.join(hedef, 'G-dukkanda.png'))
    print(len(S), 'süs çizildi')


# Varsayılan yer (sanat pikseli, sol üst; ortak-kurallar 4): ilk `yer`e göre, 4'lük ızgarada.
# Yalnız başlangıç önerisi; oyuncu süsü kendisi dizer (dukkan.yerlesim). Aynı alandakiler sırayla yana dizilir.
VARSAYILAN_ALAN = {'yuzey': (72, 118, 'alt'), 'duvar': (72, 40, 'ust'), 'tavan': (72, 10, 'ust'), 'zemin': (72, 118, 'alt')}


def varsayilan_yerler():
    """Aynı alandaki süsler sol duvar şeridine (x 72-118), dolunca sağına (x 212-260) dizilir; taşan başa döner (üst üste binebilir)."""
    sira, yerler = {}, {}
    for k, _, _, (w, h), yer, _, _ in S:
        alan = yer[0]
        _, y0, hiza = VARSAYILAN_ALAN[alan]
        yuvalar = list(range(72, 118 - w + 1, 4)) + list(range(212, 260 - w + 1, 4))
        i = sira.get(alan, 0)
        # bir öncekinin genişliği kadar ilerle: yuvalar 4'lük, süs w/4 yuva kaplar
        x = yuvalar[i % len(yuvalar)]
        sira[alan] = i + (w + 3) // 4
        y = y0 - h if hiza == 'alt' else y0
        yerler[k] = (x, y)
    return yerler


def js_disa_aktar(cikti):
    """Süs sözleşmesi biçiminde JS: G_SUSLER satırları + G_SUS_CIZIMLERI { w, h, test, ciz(px) }.
    Her satırdaki aynı renkli ardışık pikseller tek px(renk, x, y, w, 1) çağrısı olur."""
    satirlar = ['// G · Sevimli koleksiyon — g_cizim.py ÜRETTİ, elle düzenleme (python3 g_cizim.py).',
                '// Süs sözleşmesi: SUSLER satırı { id, ad, fiyat, yer: [...] } + çizim { x, y, w, h, test:[x,y], ciz(px) }.',
                '// Birleşimi dekorasyon ana konusu yapar; fiyat Katalog birleşiminde belirlenir.', '',
                'export const G_SUSLER = [']
    for k, ad, boy, wh, yer, tema, f in S:
        t = f", tema: '{tema}'" if tema else ''
        satirlar.append(f"  {{ id: '{k}', ad: '{ad}', fiyat: null, yer: {yer!r}, boy: '{boy}', kategori: 'G'{t} }},".replace('"', "'"))
    satirlar += ['];', '', '// x, y: varsayılan yer (oyuncu yerleştirince dukkan.yerlesim[id] geçerli).', 'export const G_SUS_CIZIMLERI = {']
    vy = varsayilan_yerler()
    for k, ad, boy, wh, yer, tema, f in S:
        img = susu_ciz(f, wh).convert('RGBA')
        w, h = wh
        cagri, test = [], None
        for y in range(h):
            x = 0
            while x < w:
                r = img.getpixel((x, y))
                if r[3] == 0:
                    x += 1
                    continue
                x2 = x
                while x2 + 1 < w and img.getpixel((x2 + 1, y)) == r:
                    x2 += 1
                renk = '0x%02x%02x%02x' % r[:3]
                cagri.append(f'px({renk}, {x}, {y}, {x2 - x + 1}, 1);')
                x = x2 + 1
        # test pikseli: merkeze en yakın, dış çizgi olmayan dolu piksel
        aday = [(abs(x - w // 2) + abs(y - h // 2), x, y) for y in range(h) for x in range(w)
                if img.getpixel((x, y))[3] and img.getpixel((x, y))[:3] != ec.KONTUR]
        _, tx, ty = min(aday)
        govde = '\n'.join('    ' + ' '.join(cagri[i:i + 6]) for i in range(0, len(cagri), 6))
        satirlar.append(f"  '{k}': {{ x: {vy[k][0]}, y: {vy[k][1]}, w: {w}, h: {h}, test: [{tx}, {ty}], ciz(px) {{\n{govde}\n  }} }},")
    satirlar += ['};', '']
    open(cikti, 'w').write('\n'.join(satirlar))


if __name__ == '__main__':
    js_disa_aktar(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'G-susler.js'))
