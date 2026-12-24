# Açılış çizimlerini ve derinlik resimlerini src/giris-resim.js içine koyar. Çalıştır: python blender/giris_paket.py <klasör> [kalite]
import sys, io, base64, json, pathlib
from PIL import Image, ImageFilter
K, kalite = pathlib.Path(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 74
AD = ['cati', 'aurea', 'savas', 'kaeli_lab', 'bos_lab', 'hurdalik', 'kalkis', 'kokpit']
def webp(yol, boy, q, yum=0):
    b = io.BytesIO()
    i = Image.open(yol).convert('RGB').resize(boy, Image.LANCZOS)
    if yum:      # derinlik kenarları yumuşak olmalı, yoksa kamera kayarken resim yırtılır
        i = i.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(yum))
    i.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
R = {a: {'a': webp(K / f'g{a}.png', (1600, 900), kalite - (12 if a == 'aurea' else 0)), 'd': webp(K / f'g{a}_d.png', (400, 225), 60, 3.5)} for a in AD}
(pathlib.Path(__file__).parent.parent / 'src/giris-resim.js').write_text('// blender/giris_paket.py üretir, elle değiştirme\nconst GIRIS = ' + json.dumps(R) + ';\n')
print({a: [len(v) // 1024 for v in r.values()] for a, r in R.items()}, sum(len(v) for r in R.values() for v in r.values()) // 1024, 'KB')
