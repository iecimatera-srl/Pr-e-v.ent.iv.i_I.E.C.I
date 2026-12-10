from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np, sys
src=Image.open(sys.argv[1]).convert('RGBA'); src=src.crop(src.split()[-1].getbbox())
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
def icona(S, frac, raggio=None, dy=0.0):
    bg=sfondo(S,raggio)
    w=int(S*frac); h=int(src.height*w/src.width); lg=src.resize((w,h),Image.LANCZOS)
    x=(S-w)//2; y=(S-h)//2+int(dy*S)
    # alone blu e ombra morbida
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
dest=sys.argv[2]
icona(512,0.84,0.22).save(dest+'/any-512.png',optimize=False)
icona(192,0.84,0.22).save(dest+'/any-192.png')
icona(512,0.66).convert('RGB').save(dest+'/mask-512.png')
icona(192,0.66).convert('RGB').save(dest+'/mask-192.png')
icona(180,0.8).convert('RGB').save(dest+'/apple-180.png')
icona(64,0.9,0.2).save(dest+'/fav-64.png')
