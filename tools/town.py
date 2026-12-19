"""Layered neighbourhood prints and wind cels. All coordinates are source pixels."""
from PIL import Image,ImageDraw
from random import Random
from math import sin,cos,pi
def start(w,h):
 global im,d
 im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im)
def save(name):im.save('public/pixel/'+name+'.png')
def r(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),c)
def l(c,*p):d.line(p,c)
def a(c,*p):d.polygon(p,c)
def pal(s):return ['#'+x for x in s.split()]
def tree(x,y,z):
 for i in range(z*3):
  dx=rr(-z,z);dy=rr(-z,z)
  if dx*dx+dy*dy>z*z:continue
  u=x+dx;v=y+dy
  j=0 if dy>z//3 else rr(0,1)
  r(u-3,v-3,8,7,leaf[j]);r(u-5,v-1,12,4,leaf[j])
  for _ in range(6):
   b=rr(-5,4);e=rr(-6,1)
   r(u+b,v+e,rr(1,4),rr(1,3),leaf[min(3,j+rr(0,2))])
for night in [0,1]:
 N=str(night)
 rand=Random(72);rr=rand.randint;pick=rand.choice
 start(3072,672)
 sky=pal('13192d 171e35 1a233e 212a49 2d365b 434970 645d80' if night else '559cbd 69afc9 83c2d2 a2d3d7 c4dfd9 f6dfbd ffce9f')
 for y in range(672):
  t=min(5.999,max(0,(y-89)/41));i=int(t)
  c=Image.blend(Image.new('RGB',(1,1),sky[i]),Image.new('RGB',(1,1),sky[i+1]),int(t%1*5)/5).getpixel((0,0))
  r(0,y,3072,1,c)
  if y%8<2:
   for x in range(y%2,3072,4):r(x,y,1,1,sky[i])
 for _ in range(840):
  x=rr(0,3072);y=rr(72,320)
  if night:
   r(x,y,1,1,pick(pal('65759e 8591ae f4d6a1')))
   if rr(0,35)==0:l('#989ec2',x-1,y,x+1,y);l('#fff2ce',x,y-1,x,y+1)
  elif y>248:r(x,y,rr(2,46),1,'#ffeac4')
 for j,c in enumerate(pal('383e67 394779 475791' if night else 'a0b4bb 829aaa 688398')):
  for x in range(0,3072,9):
   y=rr(287,328)+j*14;w=rr(7,26)
   r(x,y,w,120,c);r(x+3,y-3,5,4,c)
   if rr(0,6)==0:r(x+2,y-10,1,10,c)
   for i in range(9):r(x+rr(0,w-2),y+rr(1,19)*3,2,1,pick(pal('ffc87e 8192cc 31395d' if night else 'aec4ca ffe1bf 658098')))
 r(0,369,3072,303,'#283454' if night else '#597181')
 save('sky'+N)
 windows=[]
 start(2048,228)
 ink,pen,shadow,glass,rail,cream,light,brick,pipe=pal('171e37 22284a 313760 425581 686fa1 8e8aad ffcc78 79435c 797c9e' if night else '303549 4c4b5e 897b81 688597 afb8b0 f7debc fff0c5 b65e4c c8b097')
 leaf=pal('19243c 223554 294763 41647a' if night else '264b50 396961 68935e adc266')
 x=-26
 while x<2048:
  w=rr(83,151);y=rr(50,89);kind=rr(0,3);roof=pick([pen,brick,glass])
  wall=pick(pal('484873 53567e 393f6a 665571' if night else 'dbad8b e8d7b7 e8bf96 abc3ba d59578'))
  side=w//4
  r(x,y,w,157,ink);r(x+1,y+1,w-2,149,wall);r(x,y,side,149,shadow)
  for _ in range(68):r(x+rr(side,w-5),rr(y+4,y+96),rr(1,4),1,pick([pipe,cream,shadow]))
  for j in range(y+2,y+123,5 if kind==1 else 27):r(x+1,j,w-2,1,pipe)
  r(x+side,y,2,125,pen)
  # tiled hipped eaves, asymmetric gable or parapet
  r(x,y,w,8,shadow)
  if kind in (0,1):
   for k in range(26):
    u=x-5+int(k*.91);v=w+10-int(k*1.34)
    r(u,y-k,v,1,ink if k%5==0 else roof)
    for b in range(u+1,u+v-1,6):
     r(b,y-k,1,1,pen)
     if k%5==1:r(b+1,y-k,3,1,pipe)
   r(x+15,y-27,w-20,3,pen);r(x+15,y-27,w-20,1,rail)
  elif kind==2:
   m=x+side+15
   a(wall,x,y,m,y-26,x+w,y);a(shadow,x,y,m,y-26,m,y)
   for k in range(6):l(ink if k in (0,5) else roof,x-6,y+1-k,m,y-26-k,x+w+5,y+1-k)
   r(m-5,y-15,11,7,pen);r(m-4,y-12,9,1,rail)
  else:
   r(x+5,y-19,27,21,shadow);r(x+4,y-20,30,3,pen)
   r(x-2,y-6,w+4,10,wall);r(x-3,y-7,w+6,2,ink)
  r(x-3,y+2,w+6,3,pen);r(x-3,y+2,w+6,1,rail)
  if kind!=2:
   u=x+w-26;r(u,y-44,1,28,pen);l(pen,u-10,y-36,u+12,y-39)
   for k in range(5):l(pen,u-9+5*k,y-40,u-8+5*k,y-33)
  for u in [x+3,x+w-6]:
   r(u,y+4,4,110,pen);r(u,y+4,2,110,pipe)
   for k in [19,45,72]:r(u-1,y+k,5,2,shadow)
  for k in range(2):
   h=y+14+47*k
   for j in range(3):
    u=[x+10,x+side+7,x+w-37][j];b=[side-14,rr(19,30),24][j]
    if k and j==2:
     r(u,h,22,42,ink);r(u+2,h+2,18,38,pen);r(u+4,h+4,4,26,glass);r(u+17,h+18,1,6,cream)
     for i in range(3):r(u-2*i,h+41+i*3,23+4*i,2,pipe)
     r(u-6,h+6,4,6,light);continue
    if not k and j==1:windows.append((u+b//2+3,h+9,b//2-7))
    r(u-1,h-1,b+3,26,ink);r(u,h,b,23,glass if not night or rr(0,2) else light)
    r(u,h,b,3,pen);r(u,h+4,3,18,rail);r(u+b-4,h+4,4,18,pipe)
    a(cream,u+2,h+4,u+b//3,h+4,u+2,h+18)
    r(u,h+7,b,1,pen);r(u+b//2,h,2,24,pen);r(u-3,h-3,b+7,2,pen);r(u-2,h+24,b+5,1,rail)
   if not k and kind!=1:
    u=x+side+3;b=w-side-9 if kind!=2 else 39
    r(u,h+20,b,9,shadow);r(u,h+18,b,2,ink)
    for j in range(u,u+b,4):r(j,h+18,1,13,pen)
    r(u-2,h+29,b+4,5,pen);r(u-2,h+29,b+4,2,rail)
  u=x+7;v=y+61
  r(u,v,21,15,ink);r(u+1,v+1,19,12,pipe);d.ellipse((u+2,v+2,u+11,v+11),pen)
  for k in range(3,12,2):r(u+2,v+k,16,1,rail)
  r(x+w-12,v+15,5,8,pen);r(x+w-11,v+16,3,3,cream)
  for k in range(3):
   u=x+rr(0,w//2);r(u,y+94,8,8,brick);tree(u+4,y+90,6)
  if kind!=1:tree(x,y+60,rr(17,34))
  r(x,y+100,w//2,22,pen)
  for u in range(x,x+w//2,5):r(u,y+94,3,26,shadow)
  x+=w+rr(2,13)
 r(0,199,2048,29,pen)
 save('lane'+N)
 if night:
  import json
  with open('components/world/windows.json','w') as out:json.dump(windows,out)
 start(192,68)
 shades=pal('313d62 424f75 59688c 727d9a' if night else '91b5ca b8d1da f3e6d2 fff4db')
 for x,y,z in [(30,49,10),(56,40,18),(84,30,24),(108,38,18),(133,41,14),(151,51,7),(101,51,12)]:
  for k in range(-z,z+1,2):
   w=int((z*z-k*k)**.5*1.28)
   r(x-w,y+k,2*w+2,3,shades[3 if k<-z*.5 else 2 if k<z*.3 else 1])
  for _ in range(10):r(x+rr(-z,z),y+rr(1,z),rr(4,12),2,pick(shades[1:3]))
 for i in range(37):r(rr(3,149),rr(53,64),rr(4,38),rr(1,3),pick(shades[:2]))
 save('cloud'+N)
 start(128,120)
 for i in range(7):l(ink,60,119,64,64,21+i*14,32)
 for x,y,z in [(25,59,19),(91,62,22),(60,53,30),(99,44,18),(38,32,23),(73,29,24)]:tree(x,y,z)
 save('tree'+N)
start(800,500)
def paste(name,x,y,w,h):
 a=Image.open('public/pixel/'+name+'.png')
 if name=='cat':a=a.crop((0,0,80,76))
 im.alpha_composite(a.resize((w,h),0),(x,y))
paste('sky1',-1136,-33,3072,672)
d.ellipse((540,191,603,254),'#ffcb7a')
paste('cloud1',30,34,230,81);paste('cloud1',410,113,140,50);paste('cloud1',580,187,200,71)
paste('lane1',-642,242,2048,228)
paste('tree1',-38,236,205,192);paste('tree1',670,258,170,160)
r(0,395,800,105,ink)
for x in range(0,800,13):r(x,399,11,101,pen)
for y in range(400,500,16):r(0,y,800,2,shadow)
r(0,374,800,9,pen);r(0,373,800,2,rail)
for x in range(0,800,75):r(x,383,5,54,pen)
paste('cat',364,305,80,76)
for w in [640,800,960,1280]:
 p=im.resize((w,w*5//8),0).resize((1920,1200),0)
 g=ImageDraw.Draw(p)
 mask=Image.new('RGBA',p.size);g=ImageDraw.Draw(mask)
 for i in range(0,1920,4):g.line((i,0,i,1200),(10,19,37,31))
 for i in range(0,1200,3):g.line((0,i,1920,i),(14,20,32,32))
 Image.alpha_composite(p,mask).save('review/study-'+str(w)+'.png')
start(394,260)
r(0,0,394,260,'#b77952')
for i in range(17500):
 r(rr(0,393),rr(0,259),rr(1,3),1,pick(pal('965739 d89c63 c08053 aa653e e3ac76')))
for i in range(5):
 l('#844e38',i,i,393,i);l('#844e38',i,i,i,259)
for x,y in [(14,39),(288,125)]:
 r(x+4,y+6,87,102,'#754235');r(x,y,87,102,'#ffebc4')
 photo=Image.open('public/pixel/lane'+str(int(x>20))+'.png').crop((660,10,805,154)).resize((77,77),0)
 r(x+5,y+5,77,77,'#799fba' if x<20 else '#283556')
 im.alpha_composite(photo,(x+5,y+5))
 r(x+24,y-5,42,14,'#e9c186')
 for i in range(11):r(x+12+i*5,y+rr(88,92),5,1,'#685452')
for x,y in [(46,165),(291,28)]:
 r(x+3,y+3,72,62,pen);r(x,y,72,62,'#edc66a')
 for j in range(4):
  for i in range(rr(7,14)):r(x+7+i*4,y+rr(18,21)+j*8,4,1,pen)
 d.ellipse((x+31,y+2,x+39,y+10),'#dd5041',ink);r(x+33,y+3,3,2,cream)
r(105,76,181,116,'#7f4b34');r(101,72,181,116,'#fae5c1')
r(118,94,44,4,brick);r(118,102,149,1,brick)
for i in range(3):r(118,119+i*18,[75,138,93][i],5,pen)
r(170,66,38,14,'#dfb78d')
save('board')
start(52,188)
for y in range(186):
 x=int(13*sin(pi*y/171))
 for i in range(39):
  j=int(i*.71+sin(y/58+i*.11)*2)
  c=pal('994646 b75044 ce644e e48058 ee9965 fbb979')[int(2.51+2.48*cos(j*.63))]
  r(x+i,y,1,1,c if y%147 not in (31,34) else '#ffdf9c')
save('curtain')
start(1,1);r(0,0,1,1,'#efbd68');save('key')
# Pixel foliage, thread, glass and paper tag of a summer wind bell
start(30,108)
r(15,0,1,78,ink)
for i in range(21):
 w=int((196-(i-14)**2)**.5)
 r(15-w,23+i,w*2+1,1,ink)
 if w>1:r(16-w,23+i,w*2-1,1,'#84b6b8ba')
l('#fff6d8',5,36,6,31,10,27);r(6,37,2,2,cream)
r(2,43,27,1,'#f26046');r(13,44,5,6,'#ffb468')
r(10,66,11,41,ink);r(11,67,9,39,'#ffdfae')
for i in range(3):r(13,71+i*9,5,4,brick);r(15,70+i*9,1,7,brick)
save('bell')
start(24,24)
a('#547952',1,23,4,12,10,7,23,2,20,14,14,19)
a('#b2c66b',1,23,10,7,23,2,12,13)
save('leaf')
start(16,16)
r(1,1,14,14,'#ffdf9a');r(3,2,3,4,'#fff8cd')
save('lamp')
