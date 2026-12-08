# f_cizim.py'deki süsleri oyunun süs sözleşmesine çevirir -> f-susler.js
# SUSLER satırı { id, ad, fiyat, yer: [...], boy, kategori } ve çizim kaydı { x, y, w, h, test:[x,y], ciz(px) } (ortak-kurallar §4).
# px(renk, x, y, w, h): yatay aynı renkli koşular tek dikdörtgen olur. Birleşimi dekorasyon ana konusu yapar.
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from f_cizim import S, susu_ciz  # noqa: E402
from esya_cizim import KONTUR  # noqa: E402


def kosular(img):
    w, h = img.size
    for y in range(h):
        x = 0
        while x < w:
            p = img.getpixel((x, y))
            if p[3] == 0:
                x += 1
                continue
            bas = x
            while x < w and img.getpixel((x, y)) == p:
                x += 1
            yield p[:3], bas, y, x - bas


def test_pikseli(img):
    """Kontur olmayan, merkeze en yakın dolu piksel (renk testi için)."""
    w, h = img.size
    adaylar = [(abs(x - w / 2) + abs(y - h / 2), x, y) for y in range(h) for x in range(w)
               if img.getpixel((x, y))[3] and img.getpixel((x, y))[:3] != KONTUR]
    _, x, y = min(adaylar)
    return x, y


def varsayilan_yer(s, img):
    """Varsayılan yer (ortak-kurallar §3): yüzey süsü tezgâh üstüne (y 118) oturur, sol duvar şeridinin başında;
    yalnız duvara konan süs sol duvar şeridinin üstünde. Oyuncu sonra kendisi taşır."""
    if 'yuzey' in s['yer']:
        return 70, 118 - img.height
    return 74, 30


def js(cikti):
    sat = ['// OTOMATİK: python3 f_disa_aktar.py (kaynak f_cizim.py). Elle değiştirme.',
           '// Kategori F · Büyücü masası. Fiyatlar Katalog birleşiminde belirlenir (null).', '']
    sat.append('export const SUSLER_F = [')
    for s in S:
        yer = ', '.join(f"'{y}'" for y in s['yer'])
        sat.append(f"  {{ id: '{s['id']}', ad: '{s['ad']}', fiyat: null, yer: [{yer}], boy: '{s['boy']}', kategori: 'F' }},")
    sat += ['];', '', 'export const CIZIM_F = {']
    for s in S:
        img = susu_ciz(s)
        tx, ty = test_pikseli(img)
        komut = ' '.join(f"px(0x{r:02x}{g:02x}{b:02x}, {x}, {y}, {n}, 1);" for (r, g, b), x, y, n in kosular(img))
        vx, vy = varsayilan_yer(s, img)
        sat.append(f"  '{s['id']}': {{ x: {vx}, y: {vy}, w: {img.width}, h: {img.height}, test: [{tx}, {ty}], ciz(px) {{ {komut} }} }},")
    sat.append('};')
    open(cikti, 'w').write('\n'.join(sat) + '\n')


if __name__ == '__main__':
    hedef = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    js(os.path.join(hedef, 'f-susler.js'))
    print(len(S), 'süs dışa aktarıldı')
