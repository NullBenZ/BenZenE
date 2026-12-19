"""Draw original indexed cels. Run from the project root with Pillow."""
from PIL import Image,ImageDraw
def begin(w,h):
 global im,d
 im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im)
ink='#1b2035';slate='#39405b';rim='#6a7190';milk='#fff1d4';blue='#a0acc3';gold='#ffbf60'
def shape(c,*pts,o=None):d.polygon(pts,c,o)
def line(c,*pts,w=1):d.line(pts,c,w,joint='curve')
def box(c,x,y,w,h):d.rectangle((x,y,x+w-1,y+h-1),c)
# Seal point and cream. Keep the feet registered at row 71.
smoke='#765e63';dark='#463845';taupe='#a78a83';fur='#ddc2ae';lit='#fff4dc';ivory='#f4deca';pink='#e5988d'
def cat(f):
 begin(80,76)
 asleep=f in [10,11];stretch=f in [8,9];b=f%2
 # Sweeping plume and ringed tip
 y=[39,38,40,42,44,46,48,46,42,39,46,45,41,39][f]
 shape(dark,47,67,56,56,66,54,65,y+6,63,y+3,68,y+4,69,y,75,y+5,77,y+10,79,y+8,77,59,72,66,63,70,50,70,o=ink)
 shape(smoke,54,67,65,56,70,55,69,50,75,55,76,53,75,60,70,63,72,63,65,67)
 shape(fur,64,y+4,69,y+6,70,y+2,75,y+6,76,y+12,73,y+10,72,y+14,67,y+10)
 line(lit,68,y+6,70,y+3,74,y+6)
 # haunch
 h=43-b if asleep else 29-b
 shape(fur,16,67,12,50,23,h+3,39,h,50,h+3,58,h+8,62,h+16,65,h+14,63,56,65,59,62,65,56,70,32,71,o=dark)
 shape(lit,39,h+1,50,h+4,57,h+9,61,h+19,56,h+14,58,h+20,50,h+12,42,h+11)
 shape(taupe,39,46,54,51,51,52,59,57,54,56,58,61,55,60,55,65,49,68,37,68)
 shape(smoke,38,51,52,55,46,55,51,61,43,59,44,64,39,66)
 shape(ivory,38,69,44,63,49,61,54,65,56,70,46,71,o=dark)
 line(fur,45,70,48,65,50,64)
 if not asleep:
  for x in [20,33]:
   shape(dark,x-6,45,x+11,46,x+8,59,x+6,68,x-1,69,x-3,58,o=ink)
   shape(smoke,x-5,49,x+8,51,x+8,56,x+3,62,x+3,59,x,62)
   shape(taupe,x-5,47,x+6,47,x+8,54,x+2,58,x+1,55,x-2,57)
  shape(ivory,14,27,36,25,46,31,50,39,54,42,49,42,51,48,48,47,43,54,39,54,32,61,31,58,27,60,20,56,17,56,10,50,7,51,9,46,5,45,10,38,7,38,o=smoke)
  shape(fur,9,46,18,49,14,44,25,51,23,47,36,51,44,47,37,55,32,59,32,56,26,58,15,53)
  shape(lit,13,36,21,33,31,33,38,30,46,35,52,41,46,39,48,44,44,43,41,48,37,46,35,51,29,46,29,49,22,44,25,45,21,40,15,43,16,39,10,42)
  line('#794361',15,32,25,36,38,34,44,31,w=3)
  line('#c4819b',17,32,25,35,38,33)
  d.ellipse((21,36,29,44),blue,dark);box(lit,23,37,3,2);box(smoke,24,41,3,1)
 def paw(x,y):
  shape(ivory,x-6,y,x-5,y-4,x-2,y-6,x+3,y-6,x+6,y-3,x+6,y,x+4,y+1,x-4,y+1,o=dark)
  shape(lit,x-3,y-4,x+2,y-5,x+5,y-2,x+4,y,x,y)
  box(taupe,x-2,y-1,1,2);box(fur,x+2,y-1,1,2)
 if stretch:
  shape(fur,10,47,37,46,42,56,39,66,27,70,9,70,18,61,o=smoke)
  paw(10,70);paw(24,70)
 elif not asleep:
  paw(21,70);paw(34,70)
 else:paw(16,70)
 body=im
 begin(49,36)
 ear=4 if f in (5,13) else 0
 shape(smoke,6,18,5,6+ear,7,1+ear,11,3+ear,19,10,26,8,32,9,41,0,43,4,44,16,48,23,45,22,48,28,43,26,39,31,27,35,13,32,6,29,1,30,5,24,1,25,o=dark)
 shape(pink,7,5+ear,10,5+ear,16,12,8,16);shape(dark,8,10+ear,14,13,8,16)
 shape(lit,33,10,41,1,43,7,43,15);shape(dark,36,10,41,5,41,13)
 shape(taupe,5,21,13,14,9,14,18,11,17,9,25,10,21,14,24,16,12,19,16,20,6,25,10,20)
 shape(dark,8,20,16,15,23,16,19,19,12,21,15,19)
 shape(fur,5,27,17,22,25,16,34,17,45,21,42,22,46,26,39,25,38,30,28,34,15,31,11,27,8,29)
 q=20 if f in (0,1,13) else 29 if f==12 else 24
 shape(lit,q-2,10,q+3,8,q+10,10,q+13,16,43,20,41,21,45,24,38,24,39,27,q+4,31,q-6,29,q-12,25,q-5,22,q,16)
 shape(ivory,q,10,q-6,8,q-3,11,q-10,10,q-3,13,q+3,16)
 line(fur,18,9,16,5,17,2,21,1,24,2)
 for x in (q-8,q+7):
  if f in (3,5,6,7,8,9,10,11):line(ink,x-3,21,x-1,19,x+1,19,x+3,21,w=2)
  elif f==4:line(ink,x-3,19,x+3,19,w=2);box('#5887b7',x-1,20,4,2)
  else:
   shape(ink,x-4,18,x-3,15,x,14,x+3,16,x+4,21,x+1,23,x-2,22,o=dark)
   shape('#5875a7',x-2,18,x+1,19,x+2,17,x+3,21,x,22,x-2,21)
   line('#91e5ee',x-2,20,x,22,x+3,21,w=2)
   box('#fffefa',x-2,16,2,2);box(lit,x+1,18,1,1)
 line(smoke,q-1,22,q+2,22,q,24,q-1,22);box(pink,q,22,2,1)
 line(dark,q-2,26,q,25,q+2,26)
 for i in [0,1]:
  line(ivory,1,24+i*5,11,23+i*2);line(ivory,38,23+i*2,48,22+i*5)
 x=[5,5,6,6,5,3,6,6,0,1,4,4,7,5][f]
 y=[1,0,1,1,3,4,9,12,20,23,35,34,1,1][f]
 body.alpha_composite(im,(x,y))
 if f in (6,7):
  d2=ImageDraw.Draw(body);h=43+2*b
  d2.polygon([(30,64),(25,h),(28,h-3),(33,h-2),(38,59)],taupe,dark)
  d2.ellipse((24,h-3,33,h+5),lit,smoke);d2.rectangle((28,h-3,30,h-2),pink)
 return body
frames=[cat(i) for i in range(14)]
sheet=Image.new('RGBA',(80*14,76))
for i,frame in enumerate(frames):sheet.paste(frame,(80*i,0))
sheet.save('public/pixel/cat.png')
preview=Image.new('RGB',(320,152),'#8dacc0')
for i,j in enumerate([0,2,4,5,7,9,10,12]):
 if i>=4:ImageDraw.Draw(preview).rectangle((0,76,319,151),'#393f69') if i==4 else None
 preview.paste(frames[j],(80*(i%4),i//4*76),frames[j])
preview.resize((1280,608),0).save('review/cat.png')
