# Ekip adaylarının yüzleri. Çalıştır: python blender/yuz.py <klasör> 300 20 y0 y1 ... ; sonra: python blender/yuz.py paket <klasör>
import sys, pathlib
if sys.argv[1] == 'paket':
    import io, base64, json; from PIL import Image; R = []
    for p in sorted(pathlib.Path(sys.argv[2]).glob('y[0-9].png')): b = io.BytesIO(); Image.open(p).convert('RGB').resize((144, 144), Image.LANCZOS).save(b, 'WEBP', quality=82, method=6); R.append('data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode())
    (pathlib.Path(__file__).parent.parent / 'src/portre-ekip.js').write_text('// blender/yuz.py üretir, elle değiştirme\nconst YUZLER = ' + json.dumps(R) + ';\n'); print(len(R), sum(map(len, R)) // 1024, 'KB'); sys.exit()
__file__ = str(pathlib.Path(__file__).with_name('portre2.py')); AD = sys.argv[4:]; exec(open(__file__).read().split("if __name__ ==")[0])
def sac(s, b, tip, renk):
    F, yz = s.F, s.yuzey; m = sac_mat(renk, .35, .45); tepe = lambda e, a: lambda v: (v[:, 2] > e + np.clip(-v[:, 1], 0, 1) * .36 - a * np.clip(v[:, 1] + .3, 0, .85)) & (v[:, 2] > -.42) & (np.abs(v[:, 0]) < .78)
    if tip == 'kisa': teller('sac', tara(F, yz(7000, tepe(.46, .9)), lambda p, t: np.c_[p[:, 0] * .4, .3 - .8 * (p[:, 2] > .75), np.where(p[:, 2] > .75, .5, -.5) * np.ones(len(p))], .2, 6, .045, dag=.3), .0062, m, b)
    if tip == 'kut': teller('sac', tara(F, yz(9500, tepe(.5, .95)), lambda p, t: np.c_[np.sign(p[:, 0] + .02) * (1. if t < .35 else .02), np.where(p[:, 1] < -.2, .12, .12), np.full(len(p), .1 - 1.7 * t)], 1.4, 22, .12, .8, dag=.08, tut=.85), .0064, m, b)
    if tip == 'arka': teller('sac', tara(F, yz(8500, tepe(.52, .95)), lambda p, t: np.c_[p[:, 0] * .2, 1 + 0 * p[:, 0], np.where(p[:, 1] < .3, .25, -1.) - .8 * t], 1.1, 18, .08, .5, dag=.06, tut=1), .006, m, b)
    if tip == 'ibik': teller('sac', tara(F, yz(5200, lambda v: (np.abs(v[:, 0]) < .15) & (v[:, 2] > .66)), lambda p, t: np.c_[p[:, 0] * .4, .45 * t + 0 * p[:, 0], 1 - .4 * t + 0 * p[:, 0]], .5, 12, .4, dag=.12), .007, m, b); teller('kazi', tara(F, yz(4600, lambda v: (np.abs(v[:, 0]) >= .15) & tepe(.46, .9)(v), 3), lambda p, t: np.c_[p[:, 0] * .2, .4 + 0 * p[:, 0], -.7 + 0 * p[:, 0]], .05, 2, .012, dag=.3), .0048, sac_mat('#1a1715', .5, .4), b)
    if tip == 'bukle': teller('sac', tara(F, yz(7000, tepe(.5, .95)), lambda p, t: p / np.linalg.norm(p, axis=1, keepdims=True) * (1 - t) + np.c_[p[:, 0] * .4, .1 + 0 * p[:, 0], -.6 * t + 0 * p[:, 0]], .6, 18, .15, .8, dag=.35, kivrim=.3, tut=.9), .0074, m, b)
def ek(s, b, tip, isikr):
    me, dm = mat('metal', '#6b7076', 1, .32, kir=.4), mat('deri2', '#2c211c', puruz=.6, cizik=30); ca = mat('isik', isikr, isik=5)
    if 'kulak' in tip: kulaklik(s, b, me, me, ca)
    if 'gozluk' in tip: gozluk(s, b, me, dm, mat('cam', isikr, puruz=.08, kat=1, isik=.5))
    if 'vizor' in tip:
        on_ = min(s.on(x, z)[1] for x in (0, .12, .25, .35) for z in (.05, .13, .2)) - .06
        sekil('vz', lambda P: np.maximum((np.abs(np.hypot(P[..., 0] / .86, (P[..., 1] + .1) / (-on_ - .1)) - 1) - .022) * .8, np.maximum(np.abs(P[..., 2] - .07) - .14, P[..., 1] + .35)), mat('vizor', isikr, .1, .06, isik=.9, kat=1), b, (-1.1, -1.3, -.3), (1.1, 0, .5), .015); kemer(s, b, dm, .1, .0, .05)
        [silindir('vk', (q * .76, -.3, .08), (q * .91, -.3, .08), .15, me, b, .02) for q in (1, -1)]
    if 'bere' in tip:
        k = mat('bere', isikr, puruz=.9, cizik=70, kir=.5); B = lambda P: elip(P, (0, .08, .46), (.84, 1.05, .82))
        sekil('bere', lambda P: np.maximum(B(P), -(P[..., 2] - .5 + .1 * P[..., 1])), k, b, (-1.2, -1.3, .2), (1.2, 1.4, 1.6)); sekil('kat', lambda P: np.maximum(np.abs(B(P) - .02) - .05, np.abs(P[..., 2] - .56 + .1 * P[..., 1]) - .12), k, b, (-1.2, -1.3, .2), (1.2, 1.4, 1.2))
    if 'implant' in tip:
        h, n, *_ = s.bvh.ray_cast(Vector((-3, -.45, .32)), Vector((1, 0, 0))); silindir('i', h - n * .05, h + n * .05, .11, me, b, .02); r = n.to_track_quat('Z', 'Y').to_euler(); halka('ih', h + n * .052, .06, .012, ca, b, r); e = s.kulak_yer; boru([tuple(h + n * .04 + Vector((0, .08, 0))), (-.8, -.2, .3), (-.78, .1, .12)], .025, me, b)
def kisi(i, o):
    def f(kp):
        s, b = bas(dict(dict(kasR=o['sacR'], halkaG=.4, kol=42, ifade={'mouth-corner-puller': .25}), **o['k']), kp); m = sac_mat(o['sacR'], .45, .5)
        sac(s, b, o.get('sac'), o['sacR']); ek(s, b, o.get('ek', ()), o['isik'])
        if 'sakal' in o: sakal_(s, b, m, 6500, o['sakal'], .05, 1); biyik(s, b, m, 1500, .15, .03)
        if 'kirli' in o: sakal_(s, b, sac_mat(o['kirli'], .5, .4), 3600, .035, .01, 0); biyik(s, b, sac_mat(o['kirli'], .5, .4), 900, .05, .012)
        r = .62 + .14 * o['k']['erkek']; tu, ya = mat('tulum', o['kum'], puruz=.75, kir=.5, cizik=45), mat('yaka', o['yakaR'], .2, .5, kir=.4)
        sekil('ic', ust_(s, .035, r - .08), mat('ic', '#26282b', puruz=.8), **GK); sekil('govde', ust_(s, .1, r, .08), tu, **GK); sekil('yaka', yaka_(s, -2.05, -1.28, r + .03, r + .11, .045, .14), ya, **YK)
        if i % 2: U = s.govde(.14, .09); sekil('omuz', lambda P: np.maximum(np.abs(U(P)) - .045, .75 - np.abs(P[..., 0]) + .3 * (P[..., 2] + 2)), ya, **GK)
        c = cep(s, .7, -2.35, .12); silindir('rozet', tuple(c + A([0, .04, 0])), tuple(c - A([0, .03, 0])), .07, mat('rz', o['isik'], isik=4)); return b, o['ana'], o['kenar'], o['zemin']
    return f
AF, AS = dict(african=1), dict(asian=.6, caucasian=.4)
Y = [dict(sac='kisa', sacR='#1c1512', sakal=.1, ek=('kulak',), isik='#56c8ff', kum='#3d5468', yakaR='#8d9499', ana='#cfe6ff', kenar='#ff9a5c', zemin='#111c28', k=dict(erkek=1, yasli=.12, kasli=.65, ten='#8f5d40', dudakR='#6f4033', iris='#5a7a4a', kasK=1.2, kirpik=.6, koken=dict(caucasian=.6, african=.4), ayar={'head/head-square': .3})),
 dict(sac='kut', sacR='#a33a1c', isik='#ffb03a', kum='#7a4a1e', yakaR='#4a4038', ana='#ffdcae', kenar='#5aa0ff', zemin='#26170c', k=dict(erkek=0, kilo=.4, ten='#e0b596', dudakR='#b5675a', cil=1, kasK=.55, iris='#3f8f5a', kirpik=1.2, ayar={'chin/chin-triangle': .4, 'cheek/cheek-bones-incr': .3})),
 dict(sac='', sacR='#5a554e', sakal=.3, ek=('gozluk',), isik='#ff9a3c', kum='#5a5f4a', yakaR='#7a4a2a', ana='#ffc890', kenar='#6ab0c8', zemin='#1c1a12', k=dict(erkek=1, yasli=.65, kilo=.7, kasli=.6, ten='#c08a68', dudakR='#8a4a3c', iris='#5d7f6a', kirisik=.8, kasK=1.2, kirpik=.6, ayar={'nose/nose-volume-incr': .4, 'head/head-round': .4}, ifade={'mouth-corner-puller': .5})),
 dict(sac='ibik', sacR='#2fb8a0', ek=('implant',), isik='#5affc8', kum='#2a2d33', yakaR='#a03a2a', ana='#d0fff0', kenar='#ff5a8a', zemin='#0c1c1c', k=dict(erkek=.1, yasli=.05, kilo=.4, kasli=.6, ten='#6f4732', dudakR='#5e322c', kasR='#14100e', iris='#a8742a', koken=AF, ayar={'cheek/cheek-bones-incr': .4})),
 dict(sac='arka', sacR='#c8c2b4', isik='#a58aff', kum='#3a3450', yakaR='#b0a070', ana='#e6dcff', kenar='#ffb060', zemin='#181426', k=dict(erkek=.1, yasli=.9, kilo=.4, ten='#d8b090', dudakR='#a8685c', dudakG=.6, iris='#5d7f6a', kasR='#8f8878', kasK=.7, kirisik=.9, koken=dict(caucasian=.8, asian=.2), ayar={'cheek/cheek-bones-incr': .5, 'nose/nose-hump-incr': .3})),
 dict(sac='bukle', sacR='#120e0c', isik='#ffcf4a', kum='#a06a1c', yakaR='#3a3c40', ana='#ffe2b0', kenar='#4ab0a0', zemin='#22180a', k=dict(erkek=0, kilo=.5, ten='#5c3a28', dudakR='#5c2c26', iris='#5a3418', kasK=.7, kirpik=1.2, koken=AF, ifade={'mouth-corner-puller': .5})),
 dict(sac='', sacR='#2a201a', ek=('vizor',), isik='#ff4a2a', kum='#3a3d42', yakaR='#6d3a2a', ana='#ffd0c0', kenar='#4a8aff', zemin='#1c0f0c', k=dict(erkek=1, kasY=.27, yasli=.2, kasli=.95, kilo=.6, ten='#a87456', dudakR='#7d4a3c', dudakG=.6, iris='#5d4a3a', kasK=1.1, sakalG=.3, ayar={'head/head-square': .6, 'chin/chin-width-incr': .5, 'chin/chin-prominent-incr': .4}, ifade={'mouth-depression': .2})),
 dict(sac='kisa', sacR='#c8963c', kirli='#b07c34', ek=('kulak', 'implant'), isik='#7ad0ff', kum='#c8ccd0', yakaR='#2f6f9a', ana='#e0f2ff', kenar='#ff8a5c', zemin='#0f1c26', k=dict(erkek=1, sert=1.4, sakalG=.42, kilo=.4, ten='#e2b89c', dudakR='#b57566', dudakG=.6, iris='#4a8ac8', kasR='#a87a30', kirpik=.6, ayar={'head/head-oval': .3}, ifade={'mouth-corner-puller': .5})),
 dict(sac='', sacR='#3a2a20', sakal=.2, ek=('bere',), isik='#8f2f24', kum='#4a5a44', yakaR='#33383a', ana='#ffd8b8', kenar='#6ac08a', zemin='#141c14', k=dict(erkek=1, yasli=.35, kilo=.6, ten='#cf9c7a', dudakR='#9a5a4a', iris='#5d7f6a', kasK=1.1, kirpik=.6, kirisik=.4, ayar={'nose/nose-hump-incr': .4}, ifade={'mouth-corner-puller': .4})),
 dict(sac='arka', sacR='#171a24', ek=('gozluk',), isik='#5ae0ff', kum='#7c2f3a', yakaR='#c8b890', ana='#d8f4ff', kenar='#ff6a5a', zemin='#1c0f18', k=dict(erkek=0, kilo=.45, ten='#d2a27c', dudakR='#b0665a', iris='#3a2a1c', kasK=.7, kirpik=1.2, koken=AS, ifade={'mouth-corner-puller': .35}))]
KISI.update({f'y{i}': (kisi(i, o), (-.38, .36)[i % 2], (.02, -.02)[i % 2], (.03, -.03)[i % 3 == 0]) for i, o in enumerate(Y)}); UST.update(y3=.16)
for a in AD: ciz(a, False); print(a, flush=True)
