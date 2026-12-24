# Çizilen portreleri src/portre.js içine koyar. Çalıştır: python blender/portre_paket.py <portre klasörü>
# Sona yeni yazılırsa portre3.py ile çizilenleri src/portre-yeni.js içine koyar
import sys, io, base64, json, pathlib
from PIL import Image, ImageChops, ImageFilter
K = pathlib.Path(sys.argv[1]); R = {}; YENI = 'yeni' in sys.argv[2:]
def yaz(i, q): b = io.BytesIO(); i.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
for ad in ['dask', 'sael', 'oune', 'ozrik'] if YENI else ['nazli', 'selin', 'arikan', 'riza', 'vale']:
    a, b = Image.open(K / f'{ad}.png').convert('RGB'), Image.open(K / f'{ad}_k.png').convert('RGB'); W, H = a.size
    m = ImageChops.difference(a, b).convert('L').filter(ImageFilter.GaussianBlur(2)).point(lambda v: 255 if v > 14 else 0).filter(ImageFilter.MedianFilter(5)); x0, y0, x1, y1 = m.getbbox(); x0, y0, x1, y1 = max(0, x0 - 12), max(0, y0 - 12), min(W, x1 + 12), min(H, y1 + 12)
    al = m.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(4)); g = b.copy(); g.putalpha(al); g = g.crop((x0, y0, x1, y1))
    R[ad] = dict(a=yaz(a, 84), b=yaz(g, 80), yer=[round(v, 2) for v in (x0 / W * 100, y0 / H * 100, (x1 - x0) / W * 100, (y1 - y0) / H * 100)]); print(ad, len(R[ad]['a']) // 1024, len(R[ad]['b']) // 1024, R[ad]['yer'])
kod = f'Object.assign(PORTRE, {json.dumps(R)});' if YENI else f'const PORTRE = {json.dumps(R)};'
(pathlib.Path(__file__).parent.parent / 'src' / ('portre-yeni.js' if YENI else 'portre.js')).write_text('// blender/portre_paket.py üretir, elle değiştirme\n' + kod + '\n')
