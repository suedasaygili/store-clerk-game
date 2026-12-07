# Kategori F süslerinin ortak kurallara uyduğunu sınar: python3 test_f_cizim.py
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from f_cizim import S, BOY, susu_ciz  # noqa: E402

YERLER = {'duvar', 'tavan', 'yuzey', 'zemin'}
hatalar = []
idler = set()
for s in S:
    ad = s['id']
    if ad in idler:
        hatalar.append(f'{ad}: aynı id iki kez')
    idler.add(ad)
    en, yuk = BOY[s['boy']]
    if s['en'] > en or s['yuk'] > yuk:
        hatalar.append(f"{ad}: kutu {s['en']}x{s['yuk']} '{s['boy']}' sınırını ({en}x{yuk}) aşıyor")
    if not s['yer'] or not set(s['yer']) <= YERLER:
        hatalar.append(f"{ad}: geçersiz yer {s['yer']}")
    if s['boy'] == 'mobilya' and s['yer'] != ['zemin']:
        hatalar.append(f'{ad}: mobilya yalnız zemine konur')
    img = susu_ciz(s)
    # Yarı saydam piksel yok (yumuşatma yasak)
    if set(img.getchannel('A').histogram()[1:255]) != {0}:
        hatalar.append(f'{ad}: yarı saydam piksel var')

print(f'{len(S)} süs, {len(hatalar)} hata')
for h in hatalar:
    print(' -', h)
sys.exit(1 if hatalar else 0)
