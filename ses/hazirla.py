# Kenney seslerini kısaltıp src/sesler.js içine gömer. Çalıştır: python3 ses/hazirla.py <zip'in açıldığı klasör>
import sys, subprocess, base64, json, pathlib
K = pathlib.Path(sys.argv[1]); B, U = K / 'kenney_impact-sounds/Audio', K / 'kenney_sci-fi-sounds/Audio'
# ad: (dosyalar, süre, bit hızı)
L = {
  'barut': ([B / f'impactPunch_medium_00{i}.ogg' for i in (0, 1, 3)], .2, 48), 'top': ([U / 'lowFrequency_explosion_001.ogg'], .7, 48),
  'lazer': ([U / f'laserSmall_00{i}.ogg' for i in (0, 1, 3)], .3, 48), 'plazma': ([U / f'laserLarge_00{i}.ogg' for i in (0, 3)], .6, 48), 'ray': ([U / 'laserLarge_002.ogg'], .75, 48),
  'patla': ([U / f'explosionCrunch_00{i}.ogg' for i in range(5)], 1.6, 56), 'nuk': ([U / 'lowFrequency_explosion_000.ogg'], 2, 48),
  'vur': ([U / f'impactMetal_00{i}.ogg' for i in (0, 1, 2, 4)], .4, 48), 'kalkan': ([U / f'forceField_00{i}.ogg' for i in (0, 2)], .4, 48),
  'kaya': ([B / f'impactMining_00{i}.ogg' for i in range(3)], .4, 48), 'carp': ([B / f'impactPlate_heavy_00{i}.ogg' for i in (0, 2)], .5, 48),
  'yanas': ([U / 'doorOpen_000.ogg'], .55, 48), 'kalkis': ([U / 'doorClose_000.ogg'], .55, 48), 'yol': ([U / 'thrusterFire_001.ogg'], 1.6, 48), 'motor': ([U / 'spaceEngineLow_002.ogg'], 0, 48),
}
o = {}
for ad, (F, s, k) in L.items():
    o[ad] = []
    for f in F:
        if ad == 'motor': a = ['-stream_loop', '1', '-i', f, '-t', '5.6']  # tarayıcı 0.3 ile 5.3 arasını döndürür, ek yeri duyulmaz
        else: a = ['-i', f, '-t', str(s), '-af', f'afade=t=out:st={s * .6:.3f}:d={s * .4:.3f}']
        o[ad].append(base64.b64encode(subprocess.run(['ffmpeg', '-v', 'error', *a, '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', f'{k}k', '-map_metadata', '-1', '-f', 'mp3', '-'], capture_output=True, check=True).stdout).decode())
p = pathlib.Path(__file__).parent.parent / 'src/sesler.js'
p.write_text('// Kenney (kenney.nl), CC0. ses/hazirla.py üretir\nconst SESLER = ' + json.dumps(o, separators=(',', ':')) + ';\n'); print(p.stat().st_size // 1024, 'KB')
