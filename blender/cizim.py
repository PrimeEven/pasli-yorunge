# Blender karesini çizime çevirir: boya darbeleri, mürekkep çizgisi, kâğıt dokusu.
import bpy, numpy as np, pathlib, OpenEXR
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, zoom, minimum_filter, maximum_filter
A = np.array
def cek(yol, en, boy, orn):
    """Sahneyi çizer, renk (0-1), derinlik, normal ve düz renk döndürür."""
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = orn; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.seed = 4; s.render.resolution_x, s.render.resolution_y = en, boy
    v = s.view_layers[0]; v.use_pass_z = v.use_pass_normal = v.use_pass_diffuse_color = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    i = s.render.image_settings; i.media_type = 'MULTI_LAYER_IMAGE'; i.file_format = 'OPEN_EXR_MULTILAYER'; i.color_depth = '16'; e = str(yol) + '.exr'; s.render.filepath = e; bpy.ops.render.render(write_still=True)
    i.media_type = 'IMAGE'; i.file_format = 'PNG'; i.color_depth = '8'; bpy.data.images['Render Result'].save_render(str(yol) + '_ham.png')
    return oku(yol)
def oku(yol):
    k = {n: v for p in OpenEXR.File(str(yol) + '.exr', separate_channels=True).parts for n, v in p.channels.items()}; al = lambda a: next(v.pixels for n, v in k.items() if n.lower().endswith(a.lower())).astype(np.float32)
    return (np.asarray(Image.open(str(yol) + '_ham.png').convert('RGB'), np.float32) / 255, al('Depth.Z'), np.stack([al('Normal.' + c) for c in 'XYZ'], -1), np.stack([al('Diffuse Color.' + c) for c in 'RGB'], -1))
def kuwahara(I, r):
    """Kenarı koruyan boya darbesi: sekiz dilimden en düzgün olanlar ağır basar."""
    n = int(r * 2) * 2 + 1; h = n // 2; y, x = np.mgrid[-h:h + 1, -h:h + 1]; a = np.arctan2(y, x); g = np.exp(-(x * x + y * y) / (2 * (r * .8) ** 2)); H, W = I.shape[:2]; T = (H + n, W + n)
    P = np.pad(I, ((h, h + 1), (h, h + 1), (0, 0)), 'reflect'); FI = np.fft.rfft2(P, axes=(0, 1)); FJ = np.fft.rfft2(P * P, axes=(0, 1)); top = 0; ag = 0
    for i in range(8):
        d = np.abs((a - i * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi); k = g * np.clip(1.25 - d / (np.pi / 8) * .62, 0, 1) ** 2 + g * (x * x + y * y < 2) * .1; k /= k.sum(); K = np.zeros(P.shape[:2]); K[:n, :n] = k; FK = np.fft.rfft2(K)[..., None]
        kes = lambda F: np.fft.irfft2(F * FK, s=P.shape[:2], axes=(0, 1))[2 * h:2 * h + H, 2 * h:2 * h + W]; m = kes(FI); v = np.clip(kes(FJ) - m * m, 0, None).sum(-1, keepdims=True); w = 1 / (1e-5 + v) ** 2.2; top = top + m * w; ag = ag + w
    return np.clip(top / ag, 0, 1).astype(np.float32)
lum = lambda I: I @ A([.3, .59, .11], np.float32)
def yumusak(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def doku(H, W, olcek, tohum): r = np.random.default_rng(tohum); return gf(r.normal(size=(H, W)), olcek) * olcek * 3.5
def ciz_(I, z, n, al, kalin=1., firca=5, kat=5, doy=1.18, murekkep=(.055, .045, .07), arka=None, tara=.5, tohum=1, sis=None):
    """kalin çizgi kalınlığı, firca darbe boyu, kat ton sayısı. arka verilirse derinliği boş yerlere o konur."""
    H, W = z.shape; b = H / 960; bos = z > 1e6 if arka is None else z > arka[1]
    if arka is not None: m = gf(bos.astype(np.float32), .8 * b)[..., None]; I = I * (1 - m) + arka[0] * m
    # el titremesi: çizgi ve boya hafifçe kayar
    P = kuwahara(I, firca * b); P = kuwahara(P, firca * .55 * b); L = lum(P); q = L * kat; f = np.floor(q); Lq = (f + yumusak(.32, .68, q - f)) / kat; Lh = L * .45 + Lq * .55
    P = P * ((Lh + .015) / (L + .015))[..., None]; g = lum(P)[..., None]; P = np.clip(g + (P - g) * doy, 0, 1)
    golge = 1 - yumusak(.0, .5, L)[..., None]; P = P * (1 - golge * A([.02, .06, -.10]) * 1.6); P = np.clip(P, 0, 1)      # gölgeler moraçalar
    # mürekkep: derinlik, yüzey dönüşü, düz renk ve ışık farkı
    zz = np.minimum(z, 400); s = kalin * b; w = 1 / np.maximum(zz, .1); e = yumusak(.003, .011, np.abs(gf(w, 1.7 * s) - gf(w, .7 * s)) * gf(zz, 1.2 * s))   # 1/z düz yüzeylerde doğrusaldır, yalnızca gerçek kenarlar çizilir
    N = gf(n, (1.1 * s, 1.1 * s, 0)); gy, gx = np.gradient(N, axis=(0, 1)); en = np.sqrt((gx ** 2 + gy ** 2).sum(-1)) * s; e = np.maximum(e, yumusak(.16, .42, en) * .9)
    for F, t0, t1, k in ((lum(I), .012, .05, .95), (gf(lum(al), 1.), .02, .07, .7)): dg = gf(F, 1.5 * s) - gf(F, .85 * s); e = np.maximum(e, yumusak(t0, t1, dg / (gf(F, 9 * b) + .12)) * k)
    if arka is not None: ic = 1 - gf(minimum_filter(bos.astype(np.float32), int(4 * s) | 1), .6 * b); e = e * ic   # arka planda çizgi olmasın
    e = gf(e, .55 * b); e = e * np.clip(1 + doku(H, W, 5 * b, tohum) * .22, .5, 1.1)
    # koyu yerlerde taralı gölge
    y, x = np.mgrid[:H, :W] / b; ti = doku(H, W, 14 * b, tohum + 1); t = np.sin((x * .8 + y * 1.0 + ti * 3) * .78); ko = 1 - yumusak(.05, .3, gf(L, 3 * b)); e = np.maximum(e, yumusak(.55 - ko * .35, .95, t) * yumusak(.35, .9, ko) * tara * (1 - bos * .6))
    if sis is not None: e = e * (1 - .8 * sis)   # uzaktaki çizgi incelir
    P = P * (1 - e[..., None]) + A(murekkep) * e[..., None]
    kg = doku(H, W, .8 * b, tohum + 2) * .014 + doku(H, W, 3 * b, tohum + 3) * .008 + doku(H, W, 26 * b, tohum + 4) * .01; return np.clip(P * (1 + kg[..., None] * 1.3) + kg[..., None] * .25, 0, 1)
def yaz(I, yol, en=None):
    i = Image.fromarray((I * 255 + .5).astype(np.uint8)); i = i.resize((en, round(i.height * en / i.width)), Image.LANCZOS) if en else i; i.save(yol)
def fon(H, W, koyu, acik, tohum=3, merkez=(.5, .42)):
    """Portrenin arkasındaki boyanmış ışık."""
    y, x = np.mgrid[:H, :W] / H; d = np.hypot(x - merkez[0], y - merkez[1]) + doku(H, W, 60 * H / 960, tohum) * .022; g = 1 - yumusak(.12, .8, d); f = np.floor(g * 5); g = (f + yumusak(.3, .7, g * 5 - f)) / 5
    c = np.sin((x * .9 + y * .5 + doku(H, W, 24 * H / 960, tohum + 1) * .02) * 90) * .035; return np.clip((A(koyu) * (1 - g[..., None]) + A(acik) * g[..., None]) * (1 + c[..., None]), 0, 1).astype(np.float32)
