# Ricava i contorni del logo IECI (logo-ieci-1200.webp) per il logo 3D di IECI world.
# Uso: python3 vettorizza.py ../logo-ieci-1200.webp   -> scrive contorni.json (serve opencv-python e numpy)
# Il disegno viene ingrandito 3 volte e i contorni vengono lisciati prima di semplificarli: bordi morbidi, niente scalini.
# Le immagini m_*.png che scrive servono solo per controllare le maschere: non vanno nel repository.
import cv2, numpy as np, json, sys

F = 3  # ingrandimento
src = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED)  # BGRA
im = cv2.resize(src, None, fx=F, fy=F, interpolation=cv2.INTER_CUBIC)
H, W = im.shape[:2]
b, g, r, a = [im[..., i].astype(int) for i in range(4)]
sil = (a > 128).astype(np.uint8)
blue = ((b - r > 45) & (b > 90) & (a > 128)).astype(np.uint8)
lum = 0.3 * r + 0.59 * g + 0.11 * b
dark = ((lum < 150) & (blue == 0) & (a > 128)).astype(np.uint8)

def liscia(m, k):
    m = cv2.GaussianBlur(m * 255, (k, k), 0)
    return (m > 127).astype(np.uint8)

blue = liscia(blue, 7); dark = liscia(dark, 5); sil = liscia(sil, 7)
white = ((sil == 1) & (blue == 0) & (dark == 0)).astype(np.uint8)
white = cv2.morphologyEx(white, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))

def contorno_liscio(c, sigma):
    p = c.reshape(-1, 2).astype(np.float32)
    n = len(p)
    if n < 12 or sigma <= 0: return p
    k = int(sigma * 3) | 1
    q = np.concatenate([p[-k:], p, p[:k]])
    ker = cv2.getGaussianKernel(2 * k + 1, sigma).ravel()
    x = np.convolve(q[:, 0], ker, 'same')[k:-k]; y = np.convolve(q[:, 1], ker, 'same')[k:-k]
    return np.stack([x, y], 1)

def semplifica(c, sigma, eps):
    p = contorno_liscio(c, sigma).reshape(-1, 1, 2).astype(np.float32)
    ap = cv2.approxPolyDP(p, eps, True).reshape(-1, 2)
    return [[round(float(x) / F, 2), round(float(y) / F, 2)] for x, y in ap]

def forme(m, sigma=2.2, eps=0.9, minA=30):
    cs, h = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    if h is None: return out
    h = h[0]; minA *= F * F
    for i, c in enumerate(cs):
        if h[i][3] != -1 or cv2.contourArea(c) < minA: continue
        buchi = []; j = h[i][2]
        while j != -1:
            if cv2.contourArea(cs[j]) >= minA / 2: buchi.append(semplifica(cs[j], sigma, eps))
            j = h[j][0]
        out.append([semplifica(c, sigma, eps), buchi])
    return out

# bordi blu delle lettere (grandi) e scritte IMPIANTI / ELETTRICI (piccole)
n_, lab, st, _ = cv2.connectedComponentsWithStats(blue, 8)
big = np.zeros_like(blue); small = np.zeros_like(blue)
for i in range(1, n_):
    (big if st[i, cv2.CC_STAT_AREA] > 3000 * F * F else small)[lab == i] = 1
plate = np.zeros_like(blue)
cs, _ = cv2.findContours(big, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
cv2.drawContours(plate, cs, -1, 1, -1)
for nome, m in [('blue', blue), ('dark', dark), ('white', white), ('plate', plate), ('text', small)]:
    cv2.imwrite('m_' + nome + '.png', cv2.resize(m * 255, None, fx=1 / F, fy=1 / F))

D = {'w': W / F, 'h': H / F,
     'white': forme(white), 'ring': forme(big), 'plate': forme(plate),
     'text': forme(small, 1.0, 0.6, 4), 'dark': forme(dark, 1.2, 0.8, 12)}
# percorsi della «corrente»: i bordi blu delle lettere, un punto ogni ~3 px del disegno originale
cs, _ = cv2.findContours(big, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
paths = []
for c in cs:
    if cv2.arcLength(c, True) < 120 * F: continue
    p = contorno_liscio(c, 3)[::3 * F]
    paths.append([[round(float(x) / F, 1), round(float(y) / F, 1)] for x, y in p])
D['paths'] = paths
conta = lambda L: sum(len(s[0]) + sum(len(x) for x in s[1]) for s in L)
print({k: conta(D[k]) for k in ['white', 'ring', 'plate', 'text', 'dark']}, 'scintille', sum(len(p) for p in paths))
json.dump(D, open('contorni.json', 'w'), separators=(',', ':'))
