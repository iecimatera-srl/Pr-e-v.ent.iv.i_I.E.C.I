# Ricava i contorni del logo IECI (logo-ieci-1200.webp) per il logo 3D di IECI world.
# Uso: python3 vettorizza.py ../logo-ieci-1200.webp   -> scrive contorni.json (serve opencv-python e numpy)
# Le immagini m_*.png che scrive servono solo per controllare le maschere: non vanno nel repository.
import cv2, numpy as np, json, sys
im=cv2.imread(sys.argv[1],cv2.IMREAD_UNCHANGED)  # BGRA
H,W=im.shape[:2]
b,g,r,a=[im[...,i].astype(int) for i in range(4)]
sil=(a>128).astype(np.uint8)
blue=((b-r>45)&(b>90)&(a>128)).astype(np.uint8)
lum=(0.3*r+0.59*g+0.11*b)
dark=((lum<150)&(blue==0)&(a>128)).astype(np.uint8)
def clean(m,k=3):
    m=cv2.GaussianBlur(m*255,(k,k),0); return (m>127).astype(np.uint8)
blue=clean(blue); dark=clean(dark)
white=((sil==1)&(blue==0)&(dark==0)).astype(np.uint8)
white=cv2.morphologyEx(white,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
cv2.imwrite('m_blue.png',blue*255); cv2.imwrite('m_dark.png',dark*255); cv2.imwrite('m_white.png',white*255); cv2.imwrite('m_sil.png',sil*255)
S=1.0/W  # normalizza: larghezza 1
def shapes(m,eps=0.9,minA=30):
    cs,h=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    out=[]; 
    if h is None: return out
    h=h[0]
    for i,c in enumerate(cs):
        if h[i][3]!=-1: continue
        if cv2.contourArea(c)<minA: continue
        ap=cv2.approxPolyDP(c,eps,True).reshape(-1,2)
        holes=[]
        j=h[i][2]
        while j!=-1:
            if cv2.contourArea(cs[j])>=minA/2:
                holes.append(cv2.approxPolyDP(cs[j],eps,True).reshape(-1,2).tolist())
            j=h[j][0]
        out.append([ap.tolist(),holes])
    return out
n_,lab,st,_=cv2.connectedComponentsWithStats(blue,8)
big=np.zeros_like(blue); small=np.zeros_like(blue)
for i in range(1,n_):
    (big if st[i,cv2.CC_STAT_AREA]>3000 else small)[lab==i]=1
plate=np.zeros_like(blue)
cs,_=cv2.findContours(big,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
cv2.drawContours(plate,cs,-1,1,-1)
cv2.imwrite('m_plate.png',plate*255); cv2.imwrite('m_text.png',small*255)
D={'w':W,'h':H,'white':shapes(white),'ring':shapes(big),'plate':shapes(plate),'text':shapes(small,0.6,4),'dark':shapes(dark,0.7,12)}
blue=big
# percorsi per la "corrente": contorni esterni del blu, campionati ogni ~4px
cs,_=cv2.findContours(blue,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)
paths=[]
for c in cs:
    if cv2.arcLength(c,True)<120: continue
    p=c.reshape(-1,2)[::5]
    paths.append(p.tolist())
D['paths']=paths
n=lambda L:sum(len(s[0])+sum(len(x) for x in s[1]) for s in L)
print({k:n(D[k]) for k in ['white','ring','plate','text','dark']},'paths',sum(len(p) for p in paths), len(paths))
json.dump(D,open('contorni.json','w'),separators=(',',':'))
