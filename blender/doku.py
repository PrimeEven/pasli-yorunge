# Poly Haven'a ulaşılamadığında filo.py ve parca.py için yerine geçen dokuları üretir. python blender/doku.py doku
# Büyük gemiler ve Sael bu dokularla pişirildi.
import os, sys
import numpy as np
from PIL import Image
N = 1024; rng = np.random.default_rng(7); K = np.hypot(np.fft.fftfreq(N)[:, None], np.fft.rfftfreq(N)[None]) * N

def gurultu(alt, ust, egim):  # kenarları birbirine oturan gürültü, 0 ile 1 arası
    f = np.fft.rfft2(rng.standard_normal((N, N))) * np.where((K >= alt) & (K <= ust), np.maximum(K, 1) ** -egim, 0)
    a = np.fft.irfft2(f, (N, N)); a = (a - a.mean()) / a.std(); return np.clip(.5 + a * .2, 0, 1)

def yaz(yol, ad, a): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{yol}/{ad}_1k.jpg', quality=93)

def pas(yol):
    buyuk, orta, ince = gurultu(2, 40, 1.3), gurultu(10, 200, 1.1), gurultu(80, 500, .6)
    v = np.clip(buyuk * .5 + orta * .35 + ince * .15, 0, 1); v = np.clip((v - .3) / .4, 0, 1)[..., None]
    koyu, ara, acik = np.array([.2, .11, .08]), np.array([.46, .24, .13]), np.array([.69, .42, .24])
    r = np.where(v < .5, koyu + (ara - koyu) * v * 2, ara + (acik - ara) * (v * 2 - 1)) * (.82 + .36 * ince[..., None])
    yaz(yol, 'rusty_metal_02_diff', r); yaz(yol, 'rusty_metal_02_disp', orta * .55 + ince * .3 + buyuk * .15)

def levha(yol):  # iki sıra kaydırmalı sac, kenarlarda perçin
    y, x = np.mgrid[0:N, 0:N]; b = N // 4; x = (x + (y // b % 2) * b) % N; u, v = x % (2 * b), y % b
    kenar = np.minimum(np.minimum(u, 2 * b - u), np.minimum(v, b - v)); a = .62 + .12 * (gurultu(3, 60, 1.2) - .5) - .45 * np.clip(1 - kenar / 5, 0, 1)
    d = np.hypot((u - 16 + 32) % 64 - 32, np.minimum(np.abs(v - 16), np.abs(b - 16 - v))); yaz(yol, 'metal_plate_02_disp', a + .3 * np.clip(1 - (d / 7) ** 2, 0, 1))

os.makedirs(sys.argv[1], exist_ok=True); pas(sys.argv[1]); levha(sys.argv[1])
