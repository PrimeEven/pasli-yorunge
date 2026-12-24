# Açılış çizimlerini src/giris-resim.js içine koyar. Çalıştır: python blender/giris_paket.py <klasör>
import sys, io, base64, json, pathlib
from PIL import Image
R = []
for i in range(1, 7): b = io.BytesIO(); Image.open(pathlib.Path(sys.argv[1]) / f'g{i}.png').convert('RGB').resize((1440, 810), Image.LANCZOS).save(b, 'WEBP', quality=80, method=6); R.append('data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode())
(pathlib.Path(__file__).parent.parent / 'src/giris-resim.js').write_text('// blender/giris_paket.py üretir, elle değiştirme\nconst GIRIS = ' + json.dumps(R) + ';\n'); print([len(r) // 1024 for r in R], 'KB')
