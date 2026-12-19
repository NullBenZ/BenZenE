"""Rebuild the seaside pixel prints with Pillow. Run from the repo root."""
from PIL import Image, ImageDraw
from math import sin, pi
from random import Random
def start(w,h):
 global img,d
 img=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(img)
def rect(x,y,w,h,c):
 d.rectangle((x,y,x+w-1,y+h-1),c)
def colors(s):return ['#'+x for x in s.split()]
def save(name):img.save('public/pixel/'+name+'.png',optimize=True)
for n in range(2):
 rng=Random(544); pick=rng.choice; rand=rng.randrange
 start(3072,768)
 sky=colors('10162f 152040 233463 555685 916e91' if n else '367faa 549fc5 80c4d8 b6dfdf ffd6ac')
 for i in range(385):
  u=max(0,i-104)/70
  k=min(3,int(u))
  c=Image.blend(Image.new('RGB',(1,1),sky[k]),Image.new('RGB',(1,1),sky[k+1]),int((u-k)*8)/8).getpixel((0,0))
  rect(0,i,3072,1,c)
  if i%8==0:
   for x in range(i%3,3072,4):rect(x,i,1,1,sky[k])
 for i in range(1440):
  x=rand(3072);y=rand(105,375)
  if n:
   rect(x,y,1,1,pick(colors('ffe3af 858ab9 838bc6')))
   if i%39==0:rect(x-1,y,3,1,'#93a8ce');rect(x,y-1,1,3,'#ffe5bb')
  elif y>330:rect(x,y,rand(3,40),1,'#ffe6c7')
 rect(0,384,3072,384,sky[-1])
 save('air'+str(n))
 start(3072,320)
 sea=colors('273861 25385c 254572 285079 365d80 416786 7292a4' if n else '397393 3688ac 3199b4 37a9ba 61c5c3 94d9ce c3ebd4')
 sand=colors('75637c 635773 544e68 454463' if n else 'deac91 f2c49c ffdbaf ffe2b1')
 foam='#b5cce1' if n else '#fffbe4'
 for y in range(320):
  rect(0,y,3072,1,sea[min(6,y//15)] if y<94 else sand[min(3,(y-94)//10)])
  for j in range(92 if y<90 else 23):
   x=rand(3072)
   if y<94:
    rect(x,y,rand(1,5+y//8),1,sea[min(6,max(0,y//15+pick([-1,1,1,2])))])
   else:rect(x,y,rand(1,9),1,pick(sand))
 for x in range(3072):
  y=int(91+6*sin(x*.032)+5*sin(x*.061)+2*sin(x*.14))
  rect(x,78,1,y-77,sea[5])
  rect(x,y,1,19,sand[0]);rect(x,y+12,1,9,sand[1]);rect(x,y+17,1,9,sand[2])
  rect(x,y-4,1,6,sea[6]);rect(x,y+1,1,rand(2,6),foam)
  if rand(6)==0:rect(x,y-rand(7,16),rand(2,7),1,foam)
 for i in range(680):
  y=rand(1,80);x=round(rng.gauss(1730,12+y*.56))
  rect(x,y,rand(2,13),1,pick([foam,sea[6],'#7f92bf' if n else '#fff0bf']))
 for i in range(870):
  x=rand(3072);y=rand(4,70);rect(x,y,rand(2,10),1,sea[6] if n else foam)
 for i in range(290):
  x=rand(3072);y=rand(115,205);rect(x,y,rand(1,5),2,sand[0]);rect(x,y-1,2,1,sand[3])
 save('sea'+str(n))
# The marigold cutter, two striped sails and a sunrise figurehead
start(46,38)
ink='#412d42'; ivory='#fff3ca';red='#c14637';gold='#fcb64e'
rect(19,2,2,30,ink);rect(32,10,1,20,ink)
for x,y,w in [(20,8,13),(33,15,8)]:
 for k in range(w):
  half=w//2+int(3*sin(k*pi/w))
  rect(x-half,y+k,half*2,1,red if k%6<2 else ivory)
 rect(x-w//2-2,y-1,w+5,1,ink)
d.polygon([(3,24),(16,27),(34,26),(42,22),(38,33),(31,36),(10,35)],ink)
rect(9,29,30,3,red);rect(10,29,27,1,gold)
for x in range(13,37,5):rect(x,32,2,2,ivory)
d.ellipse((1,21,10,30),gold,ink);rect(5,24,3,3,red)
d.polygon([(19,1),(9,3),(19,5)],red)
save('cutter')
# Two shelf miniatures, an orange-cloaked courier and an indigo swordswoman
start(58,40)
for x,hair,coat in [(12,'#513444','#ef843e'),(43,'#aa573d','#282743')]:
 rect(x-10,37,21,3,ink);rect(x-8,36,17,2,'#b69372')
 rect(x-5,29,4,7,ink);rect(x+2,29,4,7,ink)
 d.polygon([(x-5,17),(x+5,17),(x+9,30),(x-8,30)],coat,ink)
 rect(x-7,6,15,13,'#f8bf8b');rect(x-9,4,18,7,hair)
 for j in range(-9,8,4):d.polygon([(x+j,6),(x+j+3,1+abs(j)//3),(x+j+5,7)],hair)
 rect(x-8,8,3,8,hair);rect(x+5,7,4,9,hair)
 for j in [-3,3]:rect(x+j,13,2,3,ink)
 rect(x-5,19,11,2,ivory);rect(x-6,25,13,2,'#903e39')
d.line((35,30,56,8),'#d9ecff',2);rect(37,22,8,2,gold)
rect(5,9,15,2,'#345065');rect(10,9,4,2,ivory)
save('keepsakes')
