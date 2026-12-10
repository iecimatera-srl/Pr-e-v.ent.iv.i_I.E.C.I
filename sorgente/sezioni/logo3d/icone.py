# Icone di IECI world dal logo 3D: Android, PC, iPhone, Windows (.ico) e scheda del browser.
# 1. Rendi il logo con logo3d.js (fermo, sfondo trasparente): una volta con l'orbita e una senza (opzione orbita:false).
# 2. python3 icone.py logo3d.png logo3d-senza-orbita.png cartella  -> any-*.png, mask-*.png, apple-180.png, icona.ico, fav.b64
# Poi copia i file in statici/icone/.
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np, sys
def carica(p):
    im=Image.open(p).convert('RGBA'); return im.crop(im.split()[-1].getbbox())
src=None
def sfondo(S, raggio=None):
    y,x=np.mgrid[0:S,0:S]/S
    # base notte con luce blu in alto a destra (come la testata di IECI world)
    top=np.array([16,34,59]); bot=np.array([8,17,32])
    base=top*(1-y[...,None])+bot*y[...,None]
    d=np.sqrt((x-0.72)**2+(y-0.18)**2)
    glow=np.clip(1-d/0.75,0,1)**2
    col=base+glow[...,None]*np.array([31,79,143])*0.9
    d2=np.sqrt((x-0.5)**2+(y-0.5)**2); col=col*(1-0.25*np.clip(d2-0.35,0,1))[...,None]
    im=Image.fromarray(np.clip(col,0,255).astype('uint8'),'RGB').convert('RGBA')
    if raggio:
        m=Image.new('L',(S*4,S*4),0); ImageDraw.Draw(m).rounded_rectangle([0,0,S*4-1,S*4-1],radius=int(raggio*S*4),fill=255)
        im.putalpha(m.resize((S,S),Image.LANCZOS))
    return im
def icona(S, frac, raggio=None, dy=0.0, sorgente=None):
    src_=sorgente or src
    bg=sfondo(S,raggio)
    w=int(S*frac); h=int(src_.height*w/src_.width); lg=src_.resize((w,h),Image.LANCZOS)
    x=(S-w)//2; y=(S-h)//2+int(dy*S)
    # alone blu e ombra morbida (pianeta e logo arrivano già resi in 3D)
    a=lg.split()[-1]
    alone=Image.new('RGBA',(S,S),(0,0,0,0)); tinta=Image.new('RGBA',lg.size,(70,130,255,255)); tinta.putalpha(a)
    alone.paste(tinta,(x,y),tinta); alone=alone.filter(ImageFilter.GaussianBlur(S*0.06))
    alone.putalpha(alone.split()[-1].point(lambda v:int(v*0.75)))
    ombra=Image.new('RGBA',(S,S),(0,0,0,0)); nero=Image.new('RGBA',lg.size,(0,0,0,255)); nero.putalpha(a)
    ombra.paste(nero,(x,y+int(S*0.02)),nero); ombra=ombra.filter(ImageFilter.GaussianBlur(S*0.018))
    ombra.putalpha(ombra.split()[-1].point(lambda v:int(v*0.55)))
    out=bg.copy()
    for L in (alone,ombra):
        out=Image.alpha_composite(out,L)
    out.alpha_composite(lg,(x,y))
    if raggio: out.putalpha(ImageChops.multiply(out.split()[-1],bg.split()[-1]))
    return out

if __name__=='__main__':
    # uso: python3 icone.py logo3d.png logo3d-senza-orbita.png cartella
    import base64, io, os
    src=carica(sys.argv[1]); piccolo=carica(sys.argv[2]); dest=sys.argv[3]
    icona(512,0.92,0.22).save(dest+'/any-512.png')
    icona(192,0.92,0.22).save(dest+'/any-192.png')
    icona(512,0.7).convert('RGB').save(dest+'/mask-512.png')
    icona(192,0.7).convert('RGB').save(dest+'/mask-192.png')
    icona(180,0.88).convert('RGB').save(dest+'/apple-180.png')
    # icona di Windows (.ico): fino a 48 px senza orbita e con il logo più grande, così si legge anche piccola
    misure=[256,128,64,48,32,24,16]
    imm=[icona(s,0.92,0.22) if s>48 else icona(s*4,1.0,0.2,sorgente=piccolo).resize((s,s),Image.LANCZOS) for s in misure]
    imm[0].save(dest+'/icona.ico',format='ICO',sizes=[(s,s) for s in misure],append_images=imm[1:])
    # icona della scheda del browser (128 px)
    b=io.BytesIO(); icona(128,0.92,0.22).save(b,'PNG'); open(dest+'/fav.b64','w').write(base64.b64encode(b.getvalue()).decode())
