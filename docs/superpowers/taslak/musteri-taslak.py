from PIL import Image, ImageDraw, ImageFont
import math
W,H=40,46
OUT='#1a1424'
def yeni(): return Image.new('RGBA',(W,H),(0,0,0,0))
def hx(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))+(255,)
def px(im,c,x,y,w=1,h=1):
    for j in range(y,y+h):
        for i in range(x,x+w):
            if 0<=i<W and 0<=j<H: im.putpixel((i,j),hx(c))
def daire(im,c,cx,cy,r,ry=None):
    ry=ry or r
    for y in range(H):
        for x in range(W):
            if ((x+.5-cx)/r)**2+((y+.5-cy)/ry)**2<=1: px(im,c,x,y)
def govde(im,c,koyu,genis=12,y0=30):
    for y in range(y0,H):
        g=genis+(y-y0)*0.6
        for x in range(W):
            if abs(x+.5-20)<g: px(im,koyu if abs(x+.5-20)>g-2 else c,x,y)
def cerceve(im):
    a=im.copy(); 
    for y in range(H):
        for x in range(W):
            if im.getpixel((x,y))[3]==0:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    i,j=x+dx,y+dy
                    if 0<=i<W and 0<=j<H and im.getpixel((i,j))[3]>0 and im.getpixel((i,j))[:3]!=hx(OUT)[:3]:
                        a.putpixel((x,y),hx(OUT)); break
    return a
# ---- TÜRLER (baş) ----
def bas(im,tur):
    T={'insan':('#f2c39b','#d39a70'),'elf':('#f6d2b4','#d8a888'),'cuce':('#e8b088','#c08060'),
       'ork':('#6fa04a','#4d7a32'),'goblin':('#9cb846','#748a30'),'iskelet':('#ece6cf','#b8b096'),
       'kertenkele':('#c8483a','#902e26'),'hayalet':('#b8d8e8','#88aec0'),'kedi':('#e0a050','#b07830')}[tur]
    ten,koyu=T
    if tur=='kertenkele':
        daire(im,ten,19,17,8,8); px(im,ten,24,17,6,4); px(im,koyu,28,18,1,1)
        px(im,'#f0d040',17,15,2,2); px(im,koyu,12,10,2,3); px(im,koyu,23,10,2,3); return ten
    daire(im,ten,20,17,8,8.5)
    if tur in('elf','goblin'):
        u=5 if tur=='goblin' else 3
        for k in range(u): px(im,ten,11-k,15-k//1,2,2); px(im,ten,27+k,15-k,2,2)
    if tur=='kedi':
        px(im,ten,13,7,3,3); px(im,ten,24,7,3,3)
    if tur=='iskelet':
        px(im,'#2a2030',16,15,3,3); px(im,'#2a2030',22,15,3,3); px(im,'#2a2030',20,19,1,1)
        for i in range(17,24,2): px(im,'#2a2030',i,22,1,2)
        return ten
    if tur=='hayalet':
        px(im,'#2a3a50',16,16,2,3); px(im,'#2a3a50',22,16,2,3); px(im,'#2a3a50',19,21,2,1); return ten
    goz='#2a2030' if tur!='ork' else '#d03020'
    px(im,goz,16,17,2,2); px(im,goz,22,17,2,2)
    px(im,koyu,19,20,2,1)
    if tur=='ork': px(im,'#fff8e0',16,22,1,2); px(im,'#fff8e0',23,22,1,2)
    if tur=='kedi': px(im,'#2a2030',19,21,2,1); px(im,'#f0e0c0',11,20,3,1); px(im,'#f0e0c0',26,20,3,1)
    return ten
# ---- KAFA GİYSİSİ / AKSESUAR ----
def sac(im,c,uzun=False):
    daire(im,c,20,12,9,5)
    if uzun: px(im,c,11,12,3,16); px(im,c,26,12,3,16)
def sapka_cadi(im,c,bant):
    px(im,c,6,10,28,2)
    for i in range(12):
        w=12-i; px(im,c,20-w//2+i//3,9-i,w,1)
    px(im,bant,14,8,12,1)
def sapka_buyucu(im,c):
    px(im,c,8,10,24,2)
    for i in range(14):
        w=max(1,13-i); px(im,c,20-w//2-(i//5),9-i,w,1)
    px(im,'#f0e070',18,5,1,1); px(im,'#f0e070',21,2,1,1)
def sakal(im,c,uzun=10):
    for y in range(20,20+uzun):
        w=max(2,10-(y-20)//2); px(im,c,20-w//2,y,w,1)
def migfer(im,c,koyu,tuy=None):
    daire(im,c,20,15,9.5,9); px(im,koyu,13,16,14,2); px(im,'#1a1424',14,16,12,1)
    for x in range(14,27,3): px(im,koyu,x,18,1,4)
    if tuy: 
        for i in range(8): px(im,tuy,20+i//2,6-i//3,3,2)
def kapusonlu(im,c,koyu,yuz='#120c18',goz=None):
    daire(im,c,20,17,11,12); daire(im,yuz,20,19,6.5,7)
    if goz: px(im,goz,16,19,3,1); px(im,goz,22,19,3,1)
def tac(im):
    px(im,'#e8b830',14,7,12,3); 
    for x in (14,18,22,25): px(im,'#e8b830',x,5,1,2)
    px(im,'#3060c0',19,8,2,1)
def hasir(im):
    px(im,'#d8b060',6,10,28,2); daire(im,'#d8b060',20,9,7,4); px(im,'#a07830',13,10,14,1)
def veba(im):
    kapusonlu(im,'#5a5040','#3a3428',yuz='#d8ceb0')
    px(im,'#d8ceb0',24,19,7,3); px(im,'#d8ceb0',28,21,4,2); px(im,'#1a1424',17,17,2,2)
def kulaklik(im):
    px(im,'#e0e0e8',10,8,20,1); px(im,'#e0e0e8',10,9,1,6); px(im,'#e0e0e8',29,9,1,6)
    px(im,'#c0c0d0',9,14,3,5); px(im,'#c0c0d0',28,14,3,5)
def ninja(im):
    px(im,'#2a2a30',12,19,16,7); px(im,'#2a2a30',11,7,18,7)
def evcil(im,tur):
    if tur=='karga':
        px(im,'#202030',31,28,5,4); px(im,'#202030',33,26,3,3); px(im,'#f0c040',36,27,2,1); px(im,'#f0f0f0',34,27,1,1)
    if tur=='kedi':
        px(im,'#e09040',2,30,6,6); px(im,'#e09040',2,28,2,2); px(im,'#e09040',6,28,2,2); px(im,'#202020',3,31,1,1); px(im,'#202020',6,31,1,1)
def asa(im,isik='#f0e070'):
    px(im,'#7a5030',35,14,2,32); daire(im,isik,36,12,2.5)
def mesale(im):
    px(im,'#7a5030',4,22,2,24); px(im,'#f09020',3,17,4,5); px(im,'#f8e040',4,19,2,2)
# ---- TİPLER ----
def tip(ad,tur,giysi,koyu,ek):
    im=yeni(); govde(im,giysi,koyu); bas(im,tur); ek(im); return ad,cerceve(im)
TIPLER=[
 tip('İnsan · Gezgin Cadı','insan','#7a3a8a','#5a2868',lambda im:(sac(im,'#e88050',True),sapka_cadi(im,'#7a3a8a','#c03048'))),
 tip('İnsan · Kargalı Cadı','insan','#3a7a40','#285a2c',lambda im:(sac(im,'#202830',True),sapka_cadi(im,'#2c3848','#405060'),evcil(im,'karga'))),
 tip('İnsan · Kedili Cadı','insan','#2a2430','#1a1620',lambda im:(sac(im,'#3a2418',True),sapka_cadi(im,'#d87028','#a04818'),evcil(im,'kedi'))),
 tip('İnsan · Yaşlı Büyücü','insan','#2c4a60','#1c3448',lambda im:(sapka_buyucu(im,'#2c4a60'),sakal(im,'#e0e0d8',14),asa(im))),
 tip('Cüce · Demirci','cuce','#8a5a30','#64401e',lambda im:(sac(im,'#c05020'),sakal(im,'#c05020',12))),
 tip('İnsan · Şövalye','insan','#9aa4b0','#6a7480',lambda im:migfer(im,'#a8b0bc','#6a7480','#d03028')),
 tip('İnsan · Prenses','insan','#9a9aa8','#6e6e7c',lambda im:(sac(im,'#8a5028',True),tac(im))),
 tip('Elf · Okçu','elf','#4a7a38','#345a26',lambda im:sac(im,'#f0d070',True)),
 tip('Ork · Savaşçı','ork','#6a4a30','#4a321e',lambda im:sac(im,'#202018')),
 tip('Goblin · Hurdacı','goblin','#7a6a40','#5a4c2c',lambda im:None),
 tip('İskelet · Muhafız','iskelet','#5a4030','#3e2c20',lambda im:None),
 tip('Kertenkele · Tüccar','kertenkele','#a03030','#782020',lambda im:None),
 tip('Gölge · Kapüşonlu','insan','#5a2a90','#3e1a68',lambda im:kapusonlu(im,'#5a2a90','#3e1a68',goz='#e040f0')),
 tip('Veba Doktoru','insan','#5a5040','#3a3428',lambda im:veba(im)),
 tip('İnsan · Ninja','insan','#2a2a30','#18181c',lambda im:ninja(im)),
 tip('İnsan · Bahçıvan','insan','#6a7a40','#4c5a2c',lambda im:(sac(im,'#8a5028'),hasir(im))),
 tip('İnsan · Kulaklıklı Genç','insan','#5a3428','#40241c',lambda im:(sac(im,'#4a2c1c',True),kulaklik(im))),
 tip('Hayalet · Kayıp Ruh','hayalet','#a8c8d8','#78a0b4',lambda im:None),
 tip('İskelet · Ateşli Büyücü','iskelet','#8a2020','#601414',lambda im:(kapusonlu(im,'#8a2020','#601414',yuz='#ece6cf'),px(im,'#2a2030',16,18,2,2),px(im,'#2a2030',22,18,2,2),mesale(im))),
 tip('Kedi · Postacı','kedi','#3a5a8a','#284068',lambda im:None),
]
S=4; KW=W*S+40; KH=H*S+44; cols=5
rows=math.ceil(len(TIPLER)/cols)
sheet=Image.new('RGB',(cols*KW+20,rows*KH+70),'#efe6d6')
d=ImageDraw.Draw(sheet)
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
except: f=fb=None
d.text((20,18),'Müşteri taslağı: parçalardan kurulan örnekler (tür × kıyafet × aksesuar)',fill='#3a2818',font=fb)
for i,(ad,im) in enumerate(TIPLER):
    x=10+(i%cols)*KW+20; y=60+(i//cols)*KH
    pen=Image.new('RGB',(W*S,H*S),'#2f5a8a')
    pen.paste(im.resize((W*S,H*S),Image.NEAREST),(0,0),im.resize((W*S,H*S),Image.NEAREST))
    sheet.paste(pen,(x,y)); d.rectangle([x-4,y-4,x+W*S+3,y+H*S+3],outline='#a0683a',width=4)
    d.text((x,y+H*S+10),ad,fill='#3a2818',font=f)
sheet.save('/tmp/taslak/musteri-taslak.png')
print(sheet.size)
