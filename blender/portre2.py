exec(open(__file__.replace('portre2.py', 'portre.py')).read()); sys.path.insert(0, str(pathlib.Path(__file__).parent)); import cizim
on = lambda p: p[:, 1] < -.1
def govde_kumas(P, gen=1., yuk=0):  # omuz ve göğüs
    M = ayna(P); d = kaps(M, (.25, .32, -2.0 + yuk), (1.25 * gen, .3, -2.35 + yuk), .5, .42); return bir(d, elip(P, (0, .1, -2.75 + yuk), (1.25 * gen, .75, .95)), .3)
KG = dict(lo=(-2.1, -1.2, -3.4), hi=(2.1, 1.3, -1.0), vx=.026)
def yaka(P, z0, z1, r0, r1, k=.05, ac=0, y=.24):
    q = P - A([0, y, 0]); t = np.clip((P[..., 2] - z0) / (z1 - z0), 0, 1); R = np.hypot(q[..., 0], q[..., 1] * .95) - (r0 + (r1 - r0) * t); d = np.maximum(np.abs(R) - k, np.maximum(z0 - P[..., 2], P[..., 2] - z1 - .18 * q[..., 1]))
    return np.maximum(d, -(q[..., 1] + (np.abs(q[..., 0]) - ac) * 1.6 + .02)) * .8 if ac else d * .8
def orla(kp):
    k = dict(kisa=.04, dolgun=.4, en=.97, cene=.95, kas=1., burun=1.12, dudak=.85, elmacik=.9, tebessum=1.5, goz=.74, boyun=.9, yas=1., ten='#b98060', dudakR='#8a4a3c', iris='#5d7f6a', kasR='#8d877c', kasK=.8, halkaG=.9, leke=[((-.45, -.62, -.42), (.17, .3, .09), .55), ((.3, -.72, .5), (.2, .3, .06), .4)])
    F = kafa(k, kp); b = bos(); alan('deri', F, mat('deri', puruz=.46, sss=.22, renkA='renk'), b, deri(k)); goz(k, b); kas_kirpik(F, k, b, kapali=kp); m = sac_mat('#aaa59b', .38, .45)
    sart = lambda v: (v[:, 2] > .42 + np.clip(-v[:, 1], 0, 1) * .42 - .55 * np.clip(v[:, 1] + .1, 0, .9)) & (np.abs(v[:, 0]) < 1) & (v[:, 2] > -.3); kok = yuzey(F, 5200, sart); T = A((0, .55, 1.28)); teller('sac', tara(F, kok, lambda p, t: (T - p), 1.15, 20, .075, dag=.09), .0068, m, b)
    # topuz ve kaçan teller
    rs = np.random.default_rng(2); L = []
    for i in range(1500): a, e, ph = rs.uniform(0, 6.28), rs.uniform(-1.2, 1.2), rs.uniform(0, 6.28); u = np.linspace(0, 2.6, 14); R = .3 * rs.uniform(.86, 1.03); q = np.c_[np.cos(a + u) * np.cos(e * np.cos(u + ph)), np.sin(a + u) * np.cos(e * np.cos(u + ph)), np.sin(e * np.cos(u + ph)) * .85] * R; L.append(q + A((0, .5, 1.36)))
    teller('topuz', L, .0075, m, b); teller('kacak', tara(F, yuzey(F, 46, lambda v: (np.abs(v[:, 0]) > .55) & (v[:, 2] > .1) & (v[:, 2] < .6) & (v[:, 1] < -.05), 4), lambda p, t: np.c_[p[:, 0] * .2, -.25 + 0 * p[:, 0], -1 + 0 * p[:, 0]], .75, 16, .1, .5, dag=.3, tohum=4, tut=.3), .0045, m, b); halka('bag', (0, .47, 1.17), .15, .035, mat('bag', '#b8431c', puruz=.7), b)
    pr, dm, cam = mat('pirinc', '#b08040', 1, .3, kir=.6), mat('deri2', '#33211a', puruz=.6, cizik=30), mat('cam', '#ff9a3c', puruz=.08, kat=1, isik=.55)
    for s in (1, -1):
        c = Vector((s * .27, -.63, .66)); d = Vector((s * .16, -1, .52)).normalized(); silindir('g', c - d * .12, c + d * .1, .225, dm, b); silindir('g2', c + d * .08, c + d * .17, .215, pr, b, .02); silindir('c', c + d * .16, c + d * .178, .165, cam, b, .008)
        for j in range(6): a = j * 1.047; u, w = d.orthogonal().normalized(), None; w = d.cross(u); top(c + d * .172 + (u * math.cos(a) + w * math.sin(a)) * .19, .014, pr, b)
    silindir('kopru', (-.1, -.8, .72), (.1, -.8, .72), .035, pr, b); halka('kayis', (0, .1, .56), .83, .05, dm, b, (.1, 0, 0), (.99, 1.02, 1.6))
    tu = mat('tulum', '#a8481c', puruz=.8, kir=.6, cizik=40); sekil('govde', lambda P: govde_kumas(P, .86), tu, **KG); sekil('yaka', lambda P: yaka(P, -1.95, -1.45, .56, .66, .045, .2), tu, lo=(-1, -.9, -2.2), hi=(1, 1.2, -1.1)); sekil('atlet', lambda P: yaka(P, -2.1, -1.62, .52, .47, .03), mat('atlet', '#4c4a45', puruz=.9, cizik=60), lo=(-1, -.9, -2.2), hi=(1, 1.2, -1.2))
    gr = mat('gri', '#4b4f52', .8, .4, kir=.5); [boru([(s * .62, -.62, -2.6), (s * .58, -.55, -2.1), (s * .5, -.1, -1.68), (s * .5, .5, -1.6)], .055, gr if s > 0 else dm) for s in (1, -1)]; silindir('toka', (.61, -.68, -2.3), (.61, -.52, -2.28), .1, pr); return b, '#ff9a50', '#3c6fa0', '#2a1710'
def kaeli(kp):
    k = dict(kisa=.07, dolgun=.35, en=.92, cene=.82, kas=.72, burun=.86, dudak=1.02, elmacik=.5, tebessum=1.6, goz=.9, boyun=.78, yas=.0, ten='#c98f70', dudakR='#ab6656', iris='#2fa7b0', kasR='#1c1a22', kasK=.42, cil=1, kirpik=1.6, halkaG=.4)
    F = kafa(k, kp); b = bos(); alan('deri', F, mat('deri', puruz=.42, sss=.25, renkA='renk'), b, deri(k)); goz(k, b); kas_kirpik(F, k, b, kapali=kp); m = sac_mat('#16323c', .28, .5)
    sart = lambda v: (v[:, 2] > .5 + np.clip(-v[:, 1], 0, 1) * .36 - .95 * np.clip(v[:, 1] + .25, 0, .8)) & (v[:, 2] > -.35) & (np.abs(v[:, 0]) < .95)
    def yon(p, t): s = np.where(p[:, 0] > -.2 + .012 * np.sin(p[:, 1] * 31 + p[:, 2] * 57), 1., -1.); return np.c_[s * (1.0 if t < .35 else .05), np.where(p[:, 1] < -.2, -.12 + .5 * t, .15), np.full(len(p), .1 - 1.6 * t)]
    teller('sac', tara(F, yuzey(F, 9000, sart), yon, 1.5, 24, .15, .8, dag=.1, tut=.8), .0066, m, b)
    be, ca, me = mat('beyaz', '#d9dcd8', 0, .35, kir=.18), mat('cizgi', '#39e0d8', isik=5), mat('metal', '#59636b', .9, .3)
    for s in (1, -1): silindir('kulak', (s * .8, .02, .02), (s * .93, .0, .02), .19, be, b, .03); silindir('k2', (s * .925, 0, .02), (s * .945, 0, .02), .12, me, b); halka('k3', (s * .945, 0, .02), .095, .01, ca, b, (0, 1.57, 0))
    boru([(.9, -.08, -.05), (.86, -.5, -.3), (.62, -.86, -.5), (.4, -.98, -.56)], .018, me, b); top((.37, -.99, -.565), .035, mat('mik', '#15181b', puruz=.7), b); halka('bant', (0, .03, .06), .93, .03, be, b, (1.57, 0, 0), (.99, 1.04, 1.5))
    sekil('govde', lambda P: govde_kumas(P, .76), mat('takim', '#1d5560', puruz=.62, cizik=55, kir=.3), **KG); sekil('yaka', lambda P: yaka(P, -1.95, -1.32, .6, .53, .05, .1), be, lo=(-1, -.9, -2.2), hi=(1, 1.2, -1)); sekil('ic', lambda P: yaka(P, -2.1, -1.5, .46, .4, .03), mat('ic', '#15262b', puruz=.7), lo=(-1, -.9, -2.2), hi=(1, 1.2, -1.2))
    sekil('omuz', lambda P: np.maximum(np.abs(govde_kumas(P, .76)) - .045, .52 - np.abs(P[..., 0]) + .35 * (P[..., 2] + 2)), be, **KG); [boru([(s * .3, -.72, -2.9), (s * .33, -.6, -2.35), (s * .4, -.42, -2.0)], .014, ca) for s in (1, -1)]; silindir('rozet', (.62, -.62, -2.5), (.62, -.5, -2.48), .07, ca); return b, '#8fe8ff', '#ff8a5c', '#0c2329'
def dravik(kp):
    k = dict(en=1.06, cene=1.28, kas=1.3, burun=1.16, dudak=.8, elmacik=1., tebessum=-.8, goz=.66, boyun=1.22, yas=.8, ten='#8d5c40', dudakR='#6b3d30', iris='#6e4a22', kasR='#17130f', kasK=1.35, kasE=.6, yara=1, sakalG=.55)
    F = kafa(k, kp); b = bos(); alan('deri', F, mat('deri', puruz=.48, sss=.18, renkA='renk'), b, deri(k)); goz(k, b); kas_kirpik(F, k, b, kapali=kp); m = sac_mat('#1b1815', .45, .5)
    teller('sac', tara(F, yuzey(F, 5200, lambda v: (v[:, 2] > .3 + np.clip(-v[:, 1], 0, 1) * .3 - .7 * np.clip(v[:, 1], 0, .8)) & (v[:, 2] < .9) & (v[:, 2] > -.5) & (np.abs(v[:, 0]) < .92)), lambda p, t: np.c_[p[:, 0] * .3, .5 + 0 * p[:, 0], -.7 + 0 * p[:, 0]], .12, 4, .03, dag=.3), .0058, m, b)
    teller('biyik', tara(F, yuzey(F, 1100, lambda v: (np.abs(v[:, 0]) < .23) & (v[:, 2] > -.5 - np.abs(v[:, 0]) * .3) & (v[:, 2] < -.375 - np.abs(v[:, 0]) * .35) & (v[:, 1] < -.7), 3), lambda p, t: np.c_[np.sign(p[:, 0]) * .9, -.2 + 0 * p[:, 0], -.75 + 0 * p[:, 0]], .15, 6, .035, dag=.22), .0052, m, b); teller('kirli', tara(F, yuzey(F, 3400, lambda v: (v[:, 2] < -.45 - .25 * np.clip(v[:, 1] + .5, 0, .6) * -1) & (v[:, 2] > -1.12) & (v[:, 1] < .05) & ~((np.abs(v[:, 0]) < .2) & (v[:, 2] > -.72) & (v[:, 1] < -.6)), 6), lambda p, t: np.c_[0 * p[:, 0], -.3 + 0 * p[:, 0], -.8 + 0 * p[:, 0]], .035, 2, .012, dag=.4), .0045, m, b)
    ku, si, al = mat('kumas', '#4b5a34', puruz=.75, cizik=70), mat('siper', '#0d0e0c', puruz=.18, kat=1), mat('altin', '#d8a93e', 1, .25)
    def sapka(P): q = P - A((0, .08, 1.02)); d = elip(q, (0, .02, .16), (1.12, 1.16, .26)); d = np.maximum(bir(d, elip(q, (0, -.35, .32), (.65, .5, .22)), .25), -(P[..., 2] - .88)); return d
    sekil('sapka', sapka, ku, b, (-1.3, -1.4, .6), (1.3, 1.45, 1.75)); sekil('serit', lambda P: np.maximum(np.abs(np.hypot(P[..., 0] / .98, (P[..., 1] - .1) / 1.09) - .86) - .04, np.abs(P[..., 2] - .75 - .1 * (P[..., 1] * -1) * .6) - .17), mat('serit', '#23291a', puruz=.8, cizik=80), b, (-1.2, -1.2, .4), (1.2, 1.3, 1.2)); sekil('siperlik', lambda P: np.maximum(np.maximum(np.abs(P[..., 2] - .66 - .42 * (P[..., 1] + .75) + .28 * P[..., 0] ** 2) - .022, np.hypot(P[..., 0] / .92, (P[..., 1] + .3) / 1.) - .92), P[..., 1] + .45 + .4 * (1 - P[..., 0] ** 2)), si, b, (-1.2, -1.5, .1), (1.2, 0, 1))
    top((0, -.93, .87), .085, al, b, (1, .4, 1.1)); [boru([(0, -.92, .87), (s * .12, -.93, .9), (s * .25, -.88, 1.0)], .02, al, b) for s in (1, -1)]; halka('kordon', (0, .1, .67), .87, .018, al, b, (.06, 0, 0), (1, 1.08, 1))
    zr = mat('zirh', '#5a6942', .35, .45, kir=.55); sekil('govde', lambda P: govde_kumas(P, 1.02), mat('uni', '#39452a', puruz=.8, cizik=60), **KG); sekil('yaka', lambda P: yaka(P, -1.95, -1.4, .62, .6, .06, .1), zr, lo=(-1, -.9, -2.2), hi=(1, 1.2, -1.1)); sekil('omuz', lambda P: np.maximum(np.abs(govde_kumas(P, 1.05, .03)) - .07, .66 - np.abs(P[..., 0]) + .3 * (P[..., 2] + 2.1)), zr, **KG)
    [silindir('n', (.38 + i * .13, -.74, -2.62), (.38 + i * .13, -.66, -2.6), .05, al if i < 2 else mat('kir', '#a02818', puruz=.4)) for i in range(3)]; [boru([(s * .2, -.62, -2.0), (s * .52, -.66, -2.2)], .02, al) for s in (1, -1)]; return b, '#ffd9a0', '#7fd06a', '#141a0e'
def morrok(kp):
    k = dict(en=1.1, cene=1.32, kas=1.45, burun=1.3, dudak=.95, elmacik=1.15, tebessum=1.8, goz=.76, boyun=1.35, yas=1., ten='#a06a4c', dudakR='#7d4336', iris='#a8641c', kasR='#20130c', kasK=1.5, kasE=.4, leke=[((-.35, -.7, .55), (.12, .3, .16), .3)])
    F = kafa(k, kp); b = bos(); alan('deri', F, mat('deri', puruz=.38, sss=.18, renkA='renk'), b, deri(k)); goz(k, b, (-1,)); kas_kirpik(F, k, b, (-1,), kp); m = sac_mat('#5a2410', .4, .6)
    sk = lambda v: (v[:, 2] < -.36 - .5 * np.clip(-v[:, 1] - .35, 0, .45) + .12 * np.clip(v[:, 1] + .3, 0, .5)) & (v[:, 2] > -1.2) & (v[:, 1] < .06) & ~((np.abs(v[:, 0]) < .19) & (v[:, 2] > -.7) & (v[:, 1] < -.6)); teller('sakal', tara(F, yuzey(F, 7000, sk, 3), lambda p, t: np.c_[p[:, 0] * -.35 * t, -.45 + .3 * t + 0 * p[:, 0], -1 + 0 * p[:, 0]], .85, 16, .12, .3, dag=.2, kivrim=.12, tut=.35), .0072, m, b)
    teller('biyik', tara(F, yuzey(F, 1500, lambda v: (np.abs(v[:, 0]) < .26) & (v[:, 2] > -.52 - np.abs(v[:, 0]) * .3) & (v[:, 2] < -.36 - np.abs(v[:, 0]) * .35) & (v[:, 1] < -.68), 5), lambda p, t: np.c_[np.sign(p[:, 0]) * 1., -.25 + 0 * p[:, 0], -.75 + .5 * t + 0 * p[:, 0]], .36, 9, .06, dag=.14, kivrim=.05), .0066, m, b)
    pas, ce, kz = mat('pas', '#8a4a26', .85, .42, kir=.75), mat('celik', '#6d6a66', 1, .33, kir=.55), mat('kizil', '#ff2a14', isik=9)
    FD = lambda P: ornek(F, P.reshape(-1, 3)).reshape(P.shape[:-1]); sekil('plaka', lambda P: np.maximum(np.abs(FD(P) - .028) - .03, np.maximum(elip(P, (-.42, -.55, .13), (.4, .6, .44)), .045 + P[..., 0])), pas, b, (-1.1, -1.3, -.6), (.1, .5, .8), .015)
    c, d = Vector((-.285, -.8, .03)), Vector((-.05, -1, 0)).normalized(); silindir('y', c - d * .1, c + d * .1, .17, ce, b, .02); silindir('y2', c + d * .09, c + d * .16, .125, pas, b, .015); silindir('y3', c + d * .15, c + d * .175, .08, kz, b, .01); [top(q, .024, ce, b) for q in ((-.12, -.85, .36), (-.38, -.76, .47), (-.6, -.58, .3), (-.64, -.5, .02), (-.52, -.66, -.2))]; boru([(-.45, -.74, .08), (-.72, -.62, .2), (-.9, -.2, .25), (-.84, .3, .1)], .03, ce, b); [halka('kupe', (.84, -.02, -.3 + i * .05), .075, .014, mat('altin', '#d8a03a', 1, .2), b, (1.57, .2, 0)) for i in range(2)]
    dk = mat('kaban', '#3a1512', puruz=.55, cizik=22, kir=.6); sekil('govde', lambda P: govde_kumas(P, 1.14, .1), dk, **KG); rs = np.random.default_rng(8); L = []
    for i in range(6500): a = rs.uniform(-2.65, 2.65); q = A([math.sin(a) * .86 * rs.uniform(.85, 1.12), .28 + math.cos(a) * .72 * rs.uniform(.85, 1.1), -1.72 + rs.uniform(-.17, .17) + .16 * math.cos(a)]); y = A([math.sin(a), math.cos(a), .25]) + rs.normal(size=3) * .55; y /= np.linalg.norm(y); L.append(A([q + y * u * .2 + A([0, 0, -.14 * u * u]) for u in np.linspace(0, 1, 5)]))
    teller('kurk', L, .0075, sac_mat('#4a3a2e', .6, .6)); sekil('omuz', lambda P: np.maximum(np.abs(govde_kumas(P, 1.17, .13)) - .06, .85 - P[..., 0] + .3 * (P[..., 2] + 2.1)), pas, **KG); [silindir('diken', (1.05 + i * .2, .1, -1.8 - i * .1), (1.12 + i * .26, .05, -1.45 - i * .12), .05, ce) for i in range(3)]; return b, '#ff7a4a', '#4a8aff', '#240c08'
def vale(kp):
    k = dict(kisa=.06, dolgun=.6, en=.93, cene=.98, kas=.85, burun=.98, dudak=.95, elmacik=1., tebessum=1.3, goz=.7, boyun=.88, yas=.28, ten='#e0bda6', dudakR='#b27a72', iris='#8f7fe0', kasR='#cfc4a8', kasK=.6, kasE=1.35, halkaG=.8)
    F = kafa(k, kp); b = bos(); alan('deri', F, mat('deri', puruz=.36, sss=.3, renkA='renk'), b, deri(k)); goz(k, b); kas_kirpik(F, k, b, kapali=kp); m = sac_mat('#e9dfc4', .25, .25)
    sart = lambda v: (v[:, 2] > .5 + np.clip(-v[:, 1], 0, 1) * .36 - .9 * np.clip(v[:, 1] + .2, 0, .8) - .25 * (np.abs(v[:, 0]) < .12)) & (v[:, 2] > -.45) & (np.abs(v[:, 0]) < .95)
    teller('sac', tara(F, yuzey(F, 8500, sart), lambda p, t: np.c_[p[:, 0] * .25, 1 + 0 * p[:, 0], np.where(p[:, 1] < .3, .22, -1.) - .9 * t], 1.35, 22, .1, .5, dag=.045, tut=1), .0062, m, b)
    al, mo, ka = mat('altin', '#e0b04c', 1, .18), mat('mor', '#a58aff', isik=4), mat('kadife', '#2c1a4a', puruz=.7, cizik=60)
    boru([(.93 * .8, -.05, .06), (.66, -.62, .1), (.47, -.82, .08)], .014, al, b); halka('monokl', (.29, -.93, .035), .185, .017, al, b, (1.57 + .05, 0, .16)); c = silindir('mc', (.29, -.925, .035), (.29, -.932, .035), .178, mat('mcam', '#cbb8ff', puruz=.03), b, .001); q = c.data.materials[0].node_tree.nodes['Principled BSDF']; q.inputs['Alpha'].default_value = .16; boru([(.47, -.9, -.03), (.6, -.75, -.6), (.55, -.6, -1.3)], .007, al, b)
    [halka('c', (.79, .02, -.02 + i * .16 - .16), .05, .012, al, b, (0, 1.57, 0)) for i in range(3)]; sekil('govde', lambda P: govde_kumas(P, .88), ka, **KG)
    def yk(P): q = P - A((0, .3, 0)); t = np.clip((P[..., 2] + 1.95) / 1.5, 0, 1); R = np.hypot(q[..., 0], q[..., 1]) - (.56 + .5 * t ** 1.3); d = np.maximum(np.abs(R) - .03, np.maximum(-1.95 - P[..., 2], P[..., 2] + .62 - .42 * np.clip(q[..., 1] + .2, -1, 1))); return np.maximum(d, -(q[..., 1] - .12 + np.abs(q[..., 0]) * .3)) * .8
    sekil('yaka', yk, mat('fildis', '#e9dfc8', puruz=.5, cizik=50), lo=(-1.3, -1.1, -2.2), hi=(1.3, 1.6, .2)); sekil('yakaK', lambda P: np.maximum(np.abs(yk(P)) - .0, np.abs(P[..., 2] + .62 - .42 * np.clip(P[..., 1] - .1, -1, 1)) - .03) - .022, al, lo=(-1.3, -1.1, -2.2), hi=(1.3, 1.6, .2)); sekil('ic', lambda P: yaka(P, -2.1, -1.35, .47, .4, .035), mat('ic', '#f0e8d8', puruz=.6, cizik=60), lo=(-1, -.9, -2.2), hi=(1, 1.2, -1.1))
    top((0, -.27, -1.62), .085, mo, None, (1, .5, 1.2)); halka('bros', (0, -.27, -1.62), .1, .02, al, None, (1.57, 0, 0), (1, 1.2, 1)); [boru([(s * .1, -.62, -2.9), (s * .22, -.52, -2.3), (s * .5, -.25, -1.95)], .03, al) for s in (1, -1)]; return b, '#e8d6ff', '#ffb84a', '#1c1230'
UST = dict(arikan=.2, riza=-.06)
FON = dict(nazli='#7fa6b8', selin='#6cc3c0', arikan='#b9b068', riza='#d08a4a', vale='#a893d8')
KISI = dict(nazli=(orla, -.42, .03, 0), selin=(kaeli, .4, -.02, .05), arikan=(dravik, -.34, .0, 0), riza=(morrok, .36, .04, -.05), vale=(vale, -.44, -.07, .04))
def bos(): o = bpy.data.objects.new('kafa', None); bpy.context.collection.objects.link(o); return o
def isik(c, h, g, boy, r): l = bpy.data.lights.new('i', 'AREA'); l.energy = g; l.size = boy; l.color = lin(r)[:3]; o = bpy.data.objects.new('i', l); o.location = c; o.rotation_euler = (Vector(h) - Vector(c)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
def ciz(ad, kp):
    bpy.ops.wm.read_factory_settings(use_empty=True); f, don, eg, yat = KISI[ad]; b, ana, kenar, zemin = f(kp); b.rotation_euler = (eg, yat, don); s = bpy.context.scene
    for o in list(bpy.context.collection.objects):
        if o.parent is None and o is not b: o.location.z += .24
    H = (0, -.3, -.28)
    yon = 1 if don < 0 else -1; isik((-2.6 * yon, -4.2, 2.6), H, 290, 1.9, '#fff0e0'); isik((3.4 * yon, -2.4, .2), H, 38, 3, ana); isik((2.6 * yon, 2.4, 1.6), H, 330, 1.2, kenar); isik((-3 * yon, 2.2, .6), H, 150, 1.4, ana); isik((0, -3, -3), H, 14, 2, '#9ab0d0')
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#39424f'); w.node_tree.nodes['Background'].inputs[1].default_value = .22
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = (0, -9.2, .12 + UST.get(ad, 0)); o.rotation_euler = (Vector((0, 0, -.42 + UST.get(ad, 0))) - o.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = 102; bpy.context.collection.objects.link(o); s.camera = o
    s.view_settings.exposure = .55; ham = CIK / f'{ad}{"_k" if kp else ""}'; I, z, n, al = cizim.cek(ham, BOY * 2, BOY * 2, ORN)
    # resim çizime döner, arkasına karakterin kendi renginde boyanmış bir ışık gelir
    k = A(lin(zemin)[:3]) ** .45; ac = A(lin(FON.get(ad, kenar))[:3]) ** .45; g = ac @ A([.3, .59, .11]); ac = np.clip((g + (ac - g) * .72) * .8, 0, 1)
    cizim.yaz(cizim.ciz_(I, z, n, al, arka=(cizim.fon(BOY * 2, BOY * 2, k * .9, ac), 1e6)), f'{ham}.png', BOY); [pathlib.Path(f'{ham}{u}').unlink() for u in ('.exr', '_ham.png')]
if __name__ == '__main__':
    L = sys.argv[4:] or list(KISI)
    for a in L: ciz(a.rstrip('+'), a.endswith('+'))
