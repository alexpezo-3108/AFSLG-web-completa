# Genera src/assets/logos/orquidea-frente.webp y orquidea-canto.webp a partir de orquidea-blanca.png
# Uso: python3 herramientas/orquidea.py ENTRADA.png CARPETA_DE_SALIDA   (necesita numpy y Pillow)
import sys,numpy as np
from PIL import Image,ImageFilter
src,out=sys.argv[1:3]
E=8;M=64 # escala y margen
a=Image.open(src).convert('RGBA').getchannel('A')
w,h=a.width*E,a.height*E
g=a.resize((w,h),Image.BICUBIC).filter(ImageFilter.GaussianBlur(3.2))
c=Image.new('L',(w+2*M,h+2*M));c.paste(g,(M,M))
f=np.asarray(c,float)/255
m=np.clip((f-.5)*9+.5,0,1) # borde limpio
H,W=m.shape
im=lambda x:Image.fromarray((np.clip(x,0,1)*255).astype('uint8'))
bl=lambda x,r:np.asarray(Image.fromarray(x.astype('float32'),'F').resize((W//2,H//2)).filter(ImageFilter.GaussianBlur(r/2)).resize((W,H),Image.BICUBIC)) if False else np.asarray(im(x).filter(ImageFilter.GaussianBlur(r)),float)/255
# silueta sin las líneas entre pétalos: es la placa de atrás
s=im(m)
for _ in range(6): s=s.filter(ImageFilter.MaxFilter(3))
for _ in range(6): s=s.filter(ImageFilter.MinFilter(3))
base=np.asarray(s.filter(ImageFilter.GaussianBlur(1)),float)/255
# volumen inflado: Poisson a media resolución
def resolver(q,u,n):
    lo=np.asarray(im(m).resize((W//q,H//q),Image.BOX),float)/255
    if u is None:u=np.zeros_like(lo)
    else:u=np.asarray(Image.fromarray(u.astype('float32'),'F').resize((W//q,H//q),Image.BICUBIC),float)*4
    for _ in range(n):
        u=lo*(np.roll(u,1,0)+np.roll(u,-1,0)+np.roll(u,1,1)+np.roll(u,-1,1)+1)/4
    return u
u=resolver(8,None,1500);u=resolver(4,u,500);u=resolver(2,u,250);q=2
_=np.asarray(im(m).resize((W//q,H//q),Image.BOX),float)/255;0
u=np.clip(u,0,None);z=np.sqrt(u*2+60)-60**.5
zz=np.asarray(Image.fromarray(z.astype('float32'),'F').resize((W,H),Image.BICUBIC),float)*q
def suave(x,n):
    for _ in range(n):
        x=(x+np.roll(x,1,0)+np.roll(x,-1,0)+np.roll(x,1,1)+np.roll(x,-1,1))/5
    return x
zz=suave(zz,40)*.66
gy,gx=np.gradient(zz)
n=np.stack([-gx,-gy,np.ones_like(gx)]);n/=np.sqrt((n**2).sum(0))
# blanco satinado: luz suave desde arriba a la izquierda, con un brillo leve
L=np.array([-.45,-.60,.66]);L/=np.linalg.norm(L)
luz=np.clip(n[0]*L[0]+n[1]*L[1]+n[2]*L[2],0,1)
v=np.clip(.80+.23*luz**.9+.06*luz**30,0,1)
def color(v,x):return np.dstack([v*255,v*255,v*255,x*255]).clip(0,255)
def capa(abajo,arriba):
    x=arriba[...,3:]/255;return np.dstack([abajo[...,:3]*(1-x)+arriba[...,:3]*x,np.maximum(abajo[...,3],arriba[...,3])])
# canto: gris claro, más oscuro donde el borde mira hacia abajo
gb=bl(base,9);by,bx=np.gradient(gb);mag=np.hypot(bx,by)+1e-6;mira=-by/mag
canto=color(np.interp(mira,[-1,0,1],[.92,.82,.68]),base)
frente=capa(color(np.full((H,W),.66),base),color(v,m))
caja=Image.fromarray((base*255).astype('uint8')).getbbox()
for nombre,x in (('frente',frente),('canto',canto)):
    o=Image.fromarray(x.clip(0,255).astype('uint8'),'RGBA').crop(caja)
    o=o.resize((200,round(o.height*200/o.width)),Image.LANCZOS)
    o.save(f'{out}/orquidea-{nombre}.webp',quality=90,method=6);print(nombre,o.size)
