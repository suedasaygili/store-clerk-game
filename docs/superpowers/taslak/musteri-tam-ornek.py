import sys
sys.path.insert(0,'/tmp/taslak')
from parcalar import *
from PIL import Image, ImageDraw, ImageFont
GOZ='#2a2030'
def yuz(im,ifade):
    ten='#f2c39b'
    px(im,ten,14,16,12,7)  # yüz bölgesini temizle (saç dışında)
    if ifade=='normal':
        px(im,GOZ,16,17,2,2); px(im,GOZ,22,17,2,2); px(im,'#b06a50',19,20,2,1)
    if ifade=='mutlu':
        for x0 in (16,22): px(im,GOZ,x0,18); px(im,GOZ,x0+1,17); px(im,GOZ,x0+2,18)
        px(im,'#b03a3a',18,20); px(im,'#b03a3a',21,20); px(im,'#b03a3a',19,21,2,1)
        px(im,'#f08a8a',14,19,2,1); px(im,'#f08a8a',24,19,2,1)
    if ifade=='memnun':
        px(im,GOZ,16,17,2,2); px(im,GOZ,22,17,2,2)
        px(im,'#b06a50',18,20); px(im,'#b06a50',19,21,2,1); px(im,'#b06a50',21,20)
    if ifade=='uzgun':
        px(im,GOZ,16,18,2,1); px(im,GOZ,22,18,2,1)
        px(im,'#6a4a3a',15,16); px(im,'#6a4a3a',16,16) ; px(im,'#6a4a3a',23,16); px(im,'#6a4a3a',24,16)
        px(im,'#b06a50',19,20,2,1); px(im,'#b06a50',18,21); px(im,'#b06a50',21,21)
        px(im,'#80c0f0',15,19,1,2)
    if ifade=='sabirsiz':
        px(im,'#6a4a3a',15,16,3,1); px(im,'#6a4a3a',22,16,3,1)
        px(im,GOZ,16,18,2,1); px(im,GOZ,22,18,2,1)
        px(im,'#b06a50',18,21,4,1)
        px(im,'#1a1424',27,20,9,7); px(im,'#f4f0e8',28,21,7,5); px(im,'#1a1424',28,27,2,1)
        for x in (29,31,33): px(im,'#1a1424',x,23)
def cadi(v,ifade='normal'):
    im=yeni(); govde(im,v['giysi'],v['koyu']); bas(im,'insan')
    sac(im,v['sac'],True); sapka_cadi(im,v['sapka'],v['bant'])
    yuz(im,ifade)
    return cerceve(im)
VARYANT=[
 dict(ad='Mor',giysi='#7a3a8a',koyu='#5a2868',sac='#e88050',sapka='#7a3a8a',bant='#c03048'),
 dict(ad='Yosun',giysi='#3a7a40',koyu='#285a2c',sac='#202830',sapka='#2c3848',bant='#60a070'),
 dict(ad='Kabak',giysi='#2a2430',koyu='#1a1620',sac='#3a2418',sapka='#d87028',bant='#a04818'),
]
S=4
def buyut(im,s=S): return im.resize((im.width*s,im.height*s),Image.NEAREST)
def kutu(im,zemin='#2f5a8a',s=S):
    b=buyut(im,s); z=Image.new('RGB',b.size,zemin); z.paste(b,(0,0),b); return z
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=ImageFont.truetype(F,15); fk=ImageFont.truetype(F,13); fb=ImageFont.truetype(FB,24); fh=ImageFont.truetype(FB,17)
KAH='#3a2818'; CER='#a0683a'
sheet=Image.new('RGB',(1500,1180),'#efe6d6'); d=ImageDraw.Draw(sheet)
d.text((30,20),'Tam örnek: İnsan × Cadı  (tip 1 / 130)',fill=KAH,font=fb)
d.text((30,54),'Pencerede nasıl görünür, renk varyantları, yüz ifadeleri, oyun özellikleri ve sözleri',fill='#6a5038',font=f)
# 1) Pencere görünümü (kemerli, tek müşteri + sıra sayısı)
d.text((30,95),'1 · Pencerede (sırada 3 kişi daha var)',fill=KAH,font=fh)
PW,PH=64,64; pen=Image.new('RGBA',(PW,PH),(0,0,0,0))
for y in range(PH):
    for x in range(PW):
        r=PW/2; ust = y<r and math.hypot(x+.5-r,y+.5-r)>r
        if ust: continue
        kenar = x<3 or x>=PW-3 or (y<r and math.hypot(x+.5-r,y+.5-r)>r-3)
        pen.putpixel((x,y),hx(CER if kenar else '#2f5a8a'))
for (x,y) in ((14,14),(48,18),(22,24),(52,30)): pen.putpixel((x,y),hx('#cfe8f0'))
m=cadi(VARYANT[0]); pen.alpha_composite(m,(12,PH-46))
for x in range(0,PW): 
    for y in range(PH-3,PH): pen.putpixel((x,y),hx('#5a3820'))
P=buyut(pen,5); bg=Image.new('RGB',(P.width+150,P.height+20),'#3a2a22'); bg.paste(P,(10,10),P)
bd=ImageDraw.Draw(bg); 
# sıra sayısı rozeti
bd.rounded_rectangle([P.width+30,P.height-110,P.width+130,P.height-50],radius=8,fill='#efe0c0',outline='#5a3820',width=4)
bd.text((P.width+48,P.height-100),'+3',fill='#5a3820',font=ImageFont.truetype(FB,34))
bd.text((P.width+30,P.height-40),'sırada',fill='#efe0c0',font=f)
sheet.paste(bg,(30,125))
# 2) Renk varyantları
X2=560; d.text((X2,95),'2 · Renk varyantları (aynı tip, tekrar gelince farklı görünsün)',fill=KAH,font=fh)
for i,v in enumerate(VARYANT):
    k=kutu(cadi(v)); x=X2+i*(k.width+40); sheet.paste(k,(x,130))
    d.rectangle([x-4,126,x+k.width+3,130+k.height+3],outline=CER,width=4); d.text((x,135+k.height+4),v['ad'],fill=KAH,font=f)
# 3) Yüz ifadeleri
Y3=400; d.text((X2,Y3),'3 · Yüz ifadeleri (Teslim\'de ve beklerken)',fill=KAH,font=fh)
IF=[('normal','Normal'),('mutlu','Mutlu (0 iz)'),('memnun','Memnun (1-2 iz)'),('uzgun','Üzgün (3+ iz)'),('sabirsiz','Sabırsız')]
for i,(k_,ad) in enumerate(IF):
    im=cadi(VARYANT[0],k_).crop((4,0,38,32)); k=kutu(im,s=5); x=X2+i*(k.width+18); sheet.paste(k,(x,Y3+32))
    d.rectangle([x-3,Y3+29,x+k.width+2,Y3+32+k.height+2],outline=CER,width=3); d.text((x,Y3+38+k.height),ad,fill=KAH,font=fk)
# 4) Özellikler
Y4=650; d.text((30,Y4),'4 · Oyun özellikleri',fill=KAH,font=fh)
OZ=[('Bekleme','Bırakır: eşyayı rafa bırakıp gider, 2-3 müşteri sonra döner'),
    ('Sabır','— (yalnız bekleyen müşterilerde; cadı beklemez)'),
    ('Titizlik','Normal: 0 iz mutlu · 1-2 memnun · 3+ üzgün'),
    ('Eşya ailesi','Büyülü eşyalar ve iksirler: kristal küre, süpürge, iksir şişesi, büyü kitabı, mum'),
    ('Konuşma tonu','Neşeli-gizemli: kısa, cana yakın, arada bir büyü lafı'),
    ('Nadirlik','Sık (insan türü)')]
for i,(a,b) in enumerate(OZ):
    y=Y4+34+i*30; d.text((40,y),a,fill='#7a3a8a',font=ImageFont.truetype(FB,15)); d.text((190,y),b,fill=KAH,font=f)
# 5) Sözler
Y5=Y4+230; d.text((30,Y5),'5 · Sözleri (konuşma tonundan)',fill=KAH,font=fh)
SZ=[('Fişte','"Süpürgemin sapı çatladı, uçarken hep sola çekiyor."'),
    ('Bırakırken','"Acelem yok canım, birkaç müşteri sonra uğrarım."'),
    ('Döndüğünde, hazır değilse','"Daha kaynatıyor musun? Peki, sonra yine uğrarım."'),
    ('Teslim · mutlu','"Ooo, yepyeni gibi! Kazanıma bir tutam şans atacağım senin için."'),
    ('Teslim · memnun','"Fena değil, teşekkürler. Ama…" + gözlemler'),
    ('Teslim · üzgün','"Hmm… Uçar ama kedim pek binmek istemeyecek." + gözlemler')]
for i,(a,b) in enumerate(SZ):
    y=Y5+34+i*30; d.text((40,y),a,fill='#7a3a8a',font=ImageFont.truetype(FB,15)); d.text((290,y),b,fill=KAH,font=f)
sheet.save('/tmp/taslak/musteri-tam-ornek.png'); print('ok')
