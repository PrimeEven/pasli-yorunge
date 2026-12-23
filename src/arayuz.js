// ---------- Arayüz ve ana döngü ----------
const kac = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function bildir(m, tur = '') { const k = $('bildir'), p = document.createElement('p'); p.textContent = m; p.className = tur; k.append(p); while (k.children.length > 4) k.firstChild.remove(); setTimeout(() => p.classList.add('git'), 3600); setTimeout(() => p.remove(), 4200); }

const Arayuz = (() => {
  let liman = null, sekme = 'pazar', adet = 1, resim = null, onayT = 0;
  const ekranlar = ['menu', 'duraklat', 'harita', 'liman', 'teslim', 'olumE'];
  function goster(d) { for (const e of ekranlar) $(e).hidden = e != (d == 'olum' ? 'olumE' : d); $('gosterge').hidden = d == 'menu' || d == 'liman' || d == 'harita'; document.body.dataset.durum = d; if (d == 'harita') haritaAc(); if (d == 'teslim') $('teslimMetin').textContent = `${gemim().ad}, ambarındaki yük ve üzerindeki ${para(D.kredi)} kredi gider. Paslı Teneke ile Dünya'dan yeniden başlarsın. Sığınaktakiler sende kalır.`; const o = $(d == 'olum' ? 'olumE' : d); o?.querySelector?.('.odak')?.focus({ preventScroll: true }); }

  // --- İstasyon ---
  function limanAc(i) { liman = i; D.govde = ben.govde; if (hedefYol === i) hedefYol = null; sekme = i === SIGINAK ? 'depo' : D.ceza ? 'hizmet' : 'pazar'; durum = 'liman'; if (i !== SIGINAK) for (const m in MALLAR) (D.fiyat[m] ||= {})[i.id] = satis(i, m); goster('liman'); ciz(); $('icerik').scrollTop = 0; }
  function enIyi(m) { let b = null; for (const [id, f] of Object.entries(D.fiyat[m] || {})) if (id != liman.id && (!b || f > b.f)) b = { id, f }; return b && { f: b.f, yer: ISTASYONLAR.find(i => i.id == b.id).yer }; }
  function ciz() {
    const sg = liman === SIGINAK; $('limanAd').textContent = liman.ad; $('limanNot').textContent = sg ? 'Burayı senden başka bilen yok.' : `${liman.yer}. ${liman.not}`; $('limanKredi').textContent = para(D.kredi); $('limanYuk').textContent = `${yukTop()} / ${gemim().yuk}`;
    const S = sg ? [['depo', 'Depo'], ['kasa', 'Kasa']] : [['pazar', 'Pazar'], ['tersane', 'Tersane'], ['hizmet', 'Bakım']]; $('sekmeler').innerHTML = S.map(([k, a]) => `<button role="tab" data-s="${k}" aria-selected="${k == sekme}">${a}</button>`).join('');
    $('icerik').innerHTML = ({ pazar, tersane, hizmet, depo, kasa })[sekme]();
  }
  const adetler = () => `<div class="adet" role="group" aria-label="Adet">${[1, 10, 'hepsi'].map(a => `<button data-adet="${a}" aria-pressed="${a == adet}">${a == 'hepsi' ? 'Hepsi' : a}</button>`).join('')}</div>`;
  const engel = () => D.ceza && !liman.kara ? `<div class="kutu kotu"><p>Aranıyorsun. ${para(D.ceza)} kredi cezanı ödemeden burada iş yapamazsın.</p><button data-is="ceza" ${D.kredi < D.ceza ? 'disabled' : ''}>Cezayı öde</button></div>` : '';
  function pazar() {
    const e = engel(); if (e) return e;
    return adetler() + `<div class="liste">${Object.keys(MALLAR).map(m => { const f = fiyat(liman, m), o = f / MALLAR[m].baz, b = enIyi(m), v = D.yuk[m] || 0; return `<div class="mal"><div class="mad"><b>${MALLAR[m].ad}</b>${b ? `<small>${b.yer} ${para(b.f)} veriyor</small>` : ''}</div><div class="mf ${o < .85 ? 'ucuz' : o > 1.2 ? 'pahali' : ''}"><b>${para(f)}</b><small>${o < .85 ? 'Ucuz' : o > 1.2 ? 'Pahalı' : 'Normal'}</small></div><div class="mv"><b>${v}</b><small>ambarda</small></div><button data-al="${m}" ${D.kredi < f || bosYer() < 1 ? 'disabled' : ''}>Al</button><button class="ikinci" data-sat="${m}" ${v ? '' : 'disabled'}>Sat ${para(satis(liman, m))}</button></div>`; }).join('')}</div>`;
  }
  const EN = k => Math.max(...GEMILER.map(k)), dps = g => SILAH[g.silah].hasar * SILAH[g.silah].hiz + g.taret * SILAH.taret.hasar * 2.4, takas = () => Math.round(gemim().fiyat * .7);
  function tersane() {
    const e = engel(); if (e) return e; resim ||= Sahne.kucukResimler(); const bar = (a, v, m) => `<div class="oz"><span>${a}</span><i><u style="width:${Math.max(3, Math.sqrt(v / m) * 100)}%"></u></i></div>`;
    return `<div class="gemiler">${GEMILER.map((g, n) => { const bu = n == D.gemi, var_ = n < liman.gemi, net = g.fiyat - takas(), yer = ISTASYONLAR.filter(i => i.gemi > n && !i.kara).map(i => i.yer); return `<article class="${bu ? 'benim' : ''}"><img src="${resim[n]}" alt="${g.ad}"><h3>${g.ad}</h3><p>${g.not}</p>${bar('Dayanıklılık', g.govde + g.kalkan, EN(q => q.govde + q.kalkan))}${bar('Ateş gücü', dps(g), EN(dps))}${bar('Hız', (g.hiz - 45) ** 2, EN(q => (q.hiz - 45) ** 2))}<p class="alt">${SILAH[g.silah].ad}${g.taret ? `, ${g.taret} taret` : ''}. Ambar ${g.yuk}.</p>${bu ? '<strong>Senin gemin</strong>' : !var_ ? `<strong class="sonuk">${yer[0]} tersanesinde</strong>` : n == 0 ? '<strong class="sonuk">Satılık değil</strong>' : `<button data-gemi="${n}" ${D.kredi < net || yukTop() > g.yuk ? 'disabled' : ''}>${yukTop() > g.yuk ? 'Yükün sığmıyor' : net >= 0 ? `${para(net)} krediye al` : `Al, ${para(-net)} kredi üste kalsın`}</button>`}</article>`; }).join('')}</div>${D.gemi ? `<p class="dipnot">Fiyatlardan ${gemim().ad} için ${para(takas())} kredi takas düşüldü.</p>` : ''}`;
  }
  const onarim = () => Math.ceil((gemim().govde - D.govde) * (1.2 + D.gemi * .45));
  function hizmet() {
    const e = engel(), o = onarim(), y = Math.round(D.govde / gemim().govde * 100), kis = Math.min(o, D.kredi);
    return (e || '') + (e ? '' : `<div class="kutu"><div><h3>Onarım</h3><p>${o ? `Gövde yüzde ${y} sağlam.` : 'Geminin bir şeyi yok.'}</p></div>${o ? `<button data-is="onar" ${kis < 1 ? 'disabled' : ''}>${kis < o ? `${para(kis)} kredilik onar` : `${para(o)} krediye onar`}</button>` : ''}</div>`) + (liman.kara || e ? '' : `<div class="kutu"><div><h3>Aurea VIP izni</h3><p>${D.vip ? 'İznin var. Aurea kapıları sana açık.' : 'Aurea gezegenine girmek ve orada alışveriş yapmak için gerekli.'}</p></div>${D.vip ? '' : `<button data-is="vip" ${D.kredi < VIP_FIYAT ? 'disabled' : ''}>${para(VIP_FIYAT)} krediye al</button>`}</div>`);
  }
  function depo() {
    const M = Object.keys(MALLAR).filter(m => D.yuk[m] || D.depo[m]); if (!M.length) return '<p class="bos">Depo da ambar da boş. Getirdiğin yükü burada saklayabilirsin.</p>';
    return adetler() + `<div class="liste">${M.map(m => `<div class="mal depo"><div class="mad"><b>${MALLAR[m].ad}</b></div><div class="mv"><b>${D.yuk[m] || 0}</b><small>ambarda</small></div><button data-koy="${m}" ${D.yuk[m] ? '' : 'disabled'}>Depoya koy</button><div class="mv"><b>${D.depo[m] || 0}</b><small>depoda</small></div><button class="ikinci" data-cek="${m}" ${D.depo[m] && bosYer() > 0 ? '' : 'disabled'}>Gemiye al</button></div>`).join('')}</div>`;
  }
  const kasa = () => `<div class="kasa"><div><small>Üzerinde</small><b>${para(D.kredi)}</b></div><div><small>Kasada</small><b>${para(D.kasa)}</b></div></div><div class="kutu"><label for="tutar">Tutar</label><input id="tutar" type="number" inputmode="numeric" min="1" step="1" placeholder="1000"><button data-is="yatir">Kasaya koy</button><button class="ikinci" data-is="cekp">Kasadan al</button></div><div class="kutu"><button data-is="yatirH" ${D.kredi ? '' : 'disabled'}>Hepsini kasaya koy</button><button class="ikinci" data-is="cekH" ${D.kasa ? '' : 'disabled'}>Hepsini kasadan al</button></div>`;
  const kac_ = (m, max) => Math.max(0, Math.min(adet == 'hepsi' ? 1e9 : adet, max)), tasi = (a, b, m, n) => { a[m] = (a[m] || 0) - n; if (!a[m]) delete a[m]; b[m] = (b[m] || 0) + n; };
  $('liman').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; let ses = 'tik';
    if (b.id == 'ayril') return ayril(); if (d.s) { sekme = d.s; ciz(); $('icerik').scrollTop = 0; return Ses.cal('tik'); } if (d.adet) adet = d.adet == 'hepsi' ? 'hepsi' : +d.adet;
    if (d.al) { const n0 = kac_(d.al, bosYer()); let n = 0; const f = fiyat(liman, d.al); n = Math.min(n0, Math.floor(D.kredi / f)); D.kredi -= f * n; D.yuk[d.al] = (D.yuk[d.al] || 0) + n; oynat(liman, d.al, n); ses = 'al'; }
    if (d.sat) { const n = kac_(d.sat, D.yuk[d.sat] || 0); D.kredi += satis(liman, d.sat) * n; D.yuk[d.sat] -= n; if (!D.yuk[d.sat]) delete D.yuk[d.sat]; oynat(liman, d.sat, -n); ses = 'al'; }
    if (d.koy) tasi(D.yuk, D.depo, d.koy, kac_(d.koy, D.yuk[d.koy] || 0)); if (d.cek) tasi(D.depo, D.yuk, d.cek, kac_(d.cek, Math.min(bosYer(), D.depo[d.cek] || 0)));
    if (d.gemi) { D.kredi -= GEMILER[d.gemi].fiyat - takas(); D.gemi = +d.gemi; D.govde = gemim().govde; ses = 'yanas'; }
    if (d.is == 'ceza') cezaOde(); if (d.is == 'onar') { const o = onarim(), k = Math.min(o, D.kredi); D.govde += (gemim().govde - D.govde) * k / o; D.kredi -= k; ses = 'yanas'; } if (d.is == 'vip') { D.kredi -= VIP_FIYAT; D.vip = 1; ses = 'al'; }
    if (d.is == 'yatir' || d.is == 'cekp') { const v = Math.floor(+$('tutar').value) || 0, ust = d.is == 'yatir' ? D.kredi : D.kasa, n = sinirla(v, 0, ust); if (d.is == 'yatir') { D.kredi -= n; D.kasa += n; } else { D.kasa -= n; D.kredi += n; } } if (d.is == 'yatirH') { D.kasa += D.kredi; D.kredi = 0; } if (d.is == 'cekH') { D.kredi += D.kasa; D.kasa = 0; }
    Ses.cal(ses); kaydet(); const st = $('icerik').scrollTop, sec_ = ['al', 'sat', 'koy', 'cek', 'adet', 'is'].find(k => d[k]), dg = sec_ && d[sec_]; ciz(); $('icerik').scrollTop = st; if (sec_) $('icerik').querySelector(`[data-${sec_}="${dg}"]`)?.focus({ preventScroll: true });
  });

  // --- Harita ---
  const hk = $('haritaT'), hx = hk.getContext('2d'); let ho = null; const noktalar = () => [...ISTASYONLAR, SIGINAK];
  function haritaAc() {
    const o = noktalar().map(i => ({ i, d: uzak(i, ben) })).sort((a, b) => a.d - b.d); $('haritaL').innerHTML = o.map(({ i, d }) => `<button data-git="${i.id}" aria-pressed="${hedefYol === i}"><span>${i.ad}<small>${i === SIGINAK ? 'Yalnız sen biliyorsun' : i.yer + (i.vip && !D.vip ? ', VIP izni gerekli' : '')}</small></span><b>${para(d)} km</b></button>`).join(''); haritaCiz();
  }
  function haritaCiz() {
    const r = hk.getBoundingClientRect(), dp = Math.min(2, devicePixelRatio || 1); if (!r.width) return; hk.width = r.width * dp; hk.height = r.height * dp; hx.setTransform(dp, 0, 0, dp, 0, 0); const x0 = -3500, x1 = 8000, y0 = -5300, y1 = 3300, s = Math.min(r.width / (x1 - x0), r.height / (y1 - y0)), ox = (r.width - (x1 - x0) * s) / 2, oy = (r.height - (y1 - y0) * s) / 2; ho = { X: x => ox + (x - x0) * s, Y: y => oy + (y1 - y) * s, x: q => (q - ox) / s + x0, y: q => y1 - (q - oy) / s, s };
    hx.clearRect(0, 0, r.width, r.height); hx.textAlign = 'center'; hx.strokeStyle = '#e9e4d614'; hx.lineWidth = 1; for (let x = -3000; x <= 8000; x += 1000) { hx.beginPath(); hx.moveTo(ho.X(x), 0); hx.lineTo(ho.X(x), r.height); hx.stroke(); } for (let y = -5000; y <= 3000; y += 1000) { hx.beginPath(); hx.moveTo(0, ho.Y(y)); hx.lineTo(r.width, ho.Y(y)); hx.stroke(); }
    const yazi = (t, x, y, c, b = 13) => { hx.font = `600 ${b}px "Saira Semi Condensed",sans-serif`; hx.lineWidth = 4; hx.strokeStyle = '#0c0d0fcc'; hx.strokeText(t, x, y); hx.fillStyle = c; hx.fillText(t, x, y); };
    for (const b of BOLGELER) { hx.beginPath(); hx.arc(ho.X(b.x), ho.Y(b.y), b.r * s, 0, TAU); hx.fillStyle = '#ff4b3e26'; hx.fill(); hx.strokeStyle = '#ff4b3e'; hx.setLineDash([4, 4]); hx.lineWidth = 1.2; hx.stroke(); hx.setLineDash([]); }
    { hx.beginPath(); hx.arc(ho.X(6800), ho.Y(-4200), AUREA_R * s, 0, TAU); hx.fillStyle = '#c79bff22'; hx.fill(); hx.strokeStyle = '#c79bff'; hx.stroke(); }
    const R = { dunya: '#a8834f', ay: '#a5a29b', mars: '#c9643a', venus: '#e0b765', jupiter: '#d2a47c', saturn: '#e3cb92', aurea: '#4aa3d8' };
    for (const g of GEZEGENLER) { const rr = Math.max(5, g.r * s * 1.5); if (g.halka) { hx.strokeStyle = '#e3cb92'; hx.lineWidth = 2; hx.beginPath(); hx.ellipse(ho.X(g.x), ho.Y(g.y), rr * 2, rr * .7, -.3, 0, TAU); hx.stroke(); } hx.beginPath(); hx.arc(ho.X(g.x), ho.Y(g.y), rr, 0, TAU); hx.fillStyle = R[g.id]; hx.fill(); }
    for (const b of BOLGELER) yazi(b.ad, ho.X(b.x), ho.Y(b.y) + (b.ad == 'Kemik Tarlası' ? 20 : 4), '#ff8a7c'); for (const g of GEZEGENLER) yazi(g.ad, ho.X(g.x), ho.Y(g.y) + (g.id == 'ay' ? -10 : Math.max(5, g.r * s * 1.5) + 16), '#e9e4d6', 14);
    const kare = (i, c) => { hx.fillStyle = c; hx.save(); hx.translate(ho.X(i.x), ho.Y(i.y)); hx.rotate(.785); hx.fillRect(-4, -4, 8, 8); hx.restore(); }; kare(ISTASYONLAR[8], '#ff9448'); kare(ISTASYONLAR[4], '#8fc56b'); yazi('Karakol', ho.X(-850), ho.Y(820) + 19, '#8fc56b'); kare(SIGINAK, '#8affc8'); yazi('Sığınak', ho.X(SIGINAK.x), ho.Y(SIGINAK.y) + 19, '#8affc8');
    if (hedefYol) { hx.strokeStyle = '#ffd75e'; hx.lineWidth = 2; hx.setLineDash([6, 5]); hx.beginPath(); hx.moveTo(ho.X(ben.x), ho.Y(ben.y)); hx.lineTo(ho.X(hedefYol.x), ho.Y(hedefYol.y)); hx.stroke(); hx.setLineDash([]); hx.beginPath(); hx.arc(ho.X(hedefYol.x), ho.Y(hedefYol.y), 11, 0, TAU); hx.stroke(); }
    hx.save(); hx.translate(ho.X(ben.x), ho.Y(ben.y)); hx.rotate(-ben.a); hx.fillStyle = '#fff'; hx.strokeStyle = '#0c0d0f'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(11, 0); hx.lineTo(-7, 7); hx.lineTo(-3, 0); hx.lineTo(-7, -7); hx.closePath(); hx.stroke(); hx.fill(); hx.restore();
  }
  hk.addEventListener('click', e => { const r = hk.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let en = null, ed = 26; for (const i of noktalar()) { const d = Math.hypot(ho.X(i.x) - x, ho.Y(i.y) - y); if (d < ed) { ed = d; en = i; } } hedefYol = en || { x: ho.x(x), y: ho.y(y), ad: 'İşaret', nokta: 1 }; haritaAc(); Ses.cal('tik'); });
  $('haritaL').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = noktalar().find(q => q.id == b.dataset.git); hedefYol = hedefYol === i ? null : i; Ses.cal('tik'); haritaAc(); });
  addEventListener('resize', () => { if (durum == 'harita') haritaCiz(); });

  // --- Uçuş göstergesi ---
  const uk = $('ust'), u = uk.getContext('2d'); const cizgi = Array.from({ length: 46 }, () => [Math.random(), Math.random(), .4 + Math.random()]); let sonM = '';
  const yaz = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; }, gen = (id, v) => $(id).style.transform = `scaleX(${sinirla(v, 0, 1)})`;
  function gostergeCiz(dt) {
    const W = Sahne.W, H = Sahne.H, dp = Math.min(2, devicePixelRatio || 1); if (uk.width != (W * dp | 0) || uk.height != (H * dp | 0)) { uk.width = W * dp; uk.height = H * dp; } u.setTransform(dp, 0, 0, dp, 0, 0); u.clearRect(0, 0, W, H); if (durum == 'menu' || durum == 'liman' || durum == 'harita' || !ben) return;
    const F = (b, k = 600) => u.font = `${k} ${b}px "Saira Semi Condensed",sans-serif`;
    if (hizliYol > .1) { const v = Math.hypot(ben.vx, ben.vy) || 1, vx = ben.vx / v, vy = -ben.vy / v, k = hizliYol; u.lineWidth = 1.4; for (const c of cizgi) { c[0] = (c[0] - vx * dt * c[2] * k * 2.2 + 1) % 1; c[1] = (c[1] - vy * dt * c[2] * k * 2.2 + 1) % 1; const x = c[0] * W, y = c[1] * H, l = 90 * k * c[2]; u.strokeStyle = `rgba(190,225,255,${.1 + .22 * k * c[2]})`; u.beginPath(); u.moveTo(x, y); u.lineTo(x + vx * l, y + vy * l); u.stroke(); } }
    // gemi etiketleri
    u.textAlign = 'center'; let en = null, ed = 46; for (const g of gemiler) { const p = Sahne.ekrana(g.x, g.y, g.z); g.px = p.x; g.py = p.y; const d = Math.hypot(p.x - fare.x, p.y - fare.y); if (d < ed) { ed = d; en = g; } }
    let lead = null, ld = 1e9; for (const g of gemiler) {
      if (g.px < -60 || g.px > W + 60 || g.py < -60 || g.py > H + 60 || g.olcek < .5) continue; const c = TARAF[g.taraf].renk, ds = dusman(g, ben), r = Math.abs(Sahne.ekrana(g.x + g.R * .8, g.y).x - g.px) + 4; u.globalAlpha = g === en || ds ? 1 : .62; F(13); u.fillStyle = c; u.strokeStyle = '#08090bb0'; u.lineWidth = 3; const t = g === en ? `${TARAF[g.taraf].ad}, ${g.ad}` : TARAF[g.taraf].ad; u.strokeText(t, g.px, g.py + r + 14); u.fillText(t, g.px, g.py + r + 14);
      if (ds) { u.strokeStyle = c; u.lineWidth = 1.6; const q = r * .85, z = q * .35; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { u.beginPath(); u.moveTo(g.px + a * q, g.py + b * (q - z)); u.lineTo(g.px + a * q, g.py + b * q); u.lineTo(g.px + a * (q - z), g.py + b * q); u.stroke(); } const d = Math.hypot(g.px - fare.x, g.py - fare.y); if (d < ld && uzak(g, ben) < 190) { ld = d; lead = g; } }
      if (sure - g.vurT < 5 || g === en) { const w = 44, x = g.px - w / 2, y = g.py - r - 10; u.fillStyle = '#08090bb0'; u.fillRect(x - 1, y - 1, w + 2, 8); u.fillStyle = '#7fd0e6'; u.fillRect(x, y, w * g.kalkan / (g.kalkanM || 1), 2.5); u.fillStyle = c; u.fillRect(x, y + 3.5, w * Math.max(0, g.govde / g.govdeM), 2.5); }
    } u.globalAlpha = 1;
    if (lead && durum == 'ucus' && !document.body.classList.contains('dokun')) { const w = ben.silah, t = uzak(ben, lead) / w.mermi, p = Sahne.ekrana(lead.x + (lead.vx - ben.vx * .6) * t, lead.y + (lead.vy - ben.vy * .6) * t); u.strokeStyle = '#ffd75e'; u.lineWidth = 1.8; u.beginPath(); u.arc(p.x, p.y, 7, 0, TAU); u.stroke(); u.setLineDash([2, 4]); u.globalAlpha = .5; u.beginPath(); u.moveTo(lead.px, lead.py); u.lineTo(p.x, p.y); u.stroke(); u.setLineDash([]); u.globalAlpha = 1; }
    // yön okları
    const ok = (h, c, ad) => { const p = Sahne.ekrana(h.x, h.y), d = uzak(h, ben), mx = W / 2, my = H / 2, ic = p.x > 50 && p.x < W - 50 && p.y > 90 && p.y < H - 90; u.fillStyle = u.strokeStyle = c; F(14); if (ic && d < 500) { u.lineWidth = 2; u.save(); u.translate(p.x, p.y); u.rotate(.785); u.strokeRect(-7, -7, 14, 14); u.restore(); const t = `${ad}, ${para(d)} km`; u.lineWidth = 3; u.strokeStyle = '#08090bb0'; u.strokeText(t, p.x, p.y - 18); u.fillText(t, p.x, p.y - 18); } else { const a = Math.atan2(ben.y - h.y, h.x - ben.x), rr = Math.min(W, H) * .5 - (W < 600 ? 62 : 84), x = mx + Math.cos(a) * rr, y = my + Math.sin(a) * rr; u.save(); u.translate(x, y); u.rotate(a); u.beginPath(); u.moveTo(13, 0); u.lineTo(-6, 8); u.lineTo(-2, 0); u.lineTo(-6, -8); u.closePath(); u.fill(); u.restore(); const t = `${ad}, ${para(d)} km`, ty = y + (Math.sin(a) > .4 ? -18 : 26); u.lineWidth = 3; u.strokeStyle = '#08090bb0'; u.strokeText(t, x, ty); u.fillText(t, x, ty); } };
    if (hedefYol && durum != 'olum') { ok(hedefYol, '#ffd75e', hedefYol.ad); } for (const i of noktalar()) if (i !== hedefYol && uzak(i, ben) < 330) ok(i, i === SIGINAK ? '#8affc8' : '#e9e4d6', i.ad);
    // nişangâh
    if (durum == 'ucus' && !document.body.classList.contains('dokun')) { const { x, y } = fare; u.strokeStyle = kilitli ? '#ff4b3e' : '#e9e4d6'; u.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const a = i * TAU / 4, c = Math.cos(a), s = Math.sin(a); u.beginPath(); u.moveTo(x + c * 6, y + s * 6); u.lineTo(x + c * 13, y + s * 13); u.stroke(); } u.beginPath(); u.arc(x, y, 17, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, isi)); u.strokeStyle = kilitli ? '#ff4b3e' : '#ff9448'; u.stroke(); }
    // radar
    const rr = W < 700 ? 46 : 72, cx = W - rr - 16, cy = rr + 16, S = rr / 420; u.beginPath(); u.arc(cx, cy, rr, 0, TAU); u.fillStyle = '#101214cc'; u.fill(); u.strokeStyle = '#e9e4d640'; u.lineWidth = 1.5; u.stroke(); u.beginPath(); u.arc(cx, cy, rr / 2, 0, TAU); u.strokeStyle = '#e9e4d61c'; u.stroke(); u.save(); u.beginPath(); u.arc(cx, cy, rr - 1, 0, TAU); u.clip();
    const X = o => cx + (o.x - ben.x) * S, Y = o => cy - (o.y - ben.y) * S; for (const g of GEZEGENLER) { u.beginPath(); u.arc(X(g), Y(g), g.r * S, 0, TAU); u.fillStyle = '#e9e4d622'; u.fill(); } for (const b of BOLGELER) { u.beginPath(); u.arc(X(b), Y(b), b.r * S, 0, TAU); u.fillStyle = '#ff4b3e1e'; u.fill(); } for (const s of sandiklar) { u.fillStyle = '#ffd75e99'; u.fillRect(X(s) - .8, Y(s) - .8, 1.6, 1.6); } for (const i of noktalar()) { u.fillStyle = i === SIGINAK ? '#8affc8' : '#e9e4d6'; u.fillRect(X(i) - 3, Y(i) - 3, 6, 6); } for (const g of gemiler) { u.beginPath(); u.arc(X(g), Y(g), dusman(g, ben) ? 2.8 : 1.9, 0, TAU); u.fillStyle = TARAF[g.taraf].renk; u.fill(); } u.restore();
    u.save(); u.translate(cx, cy); u.rotate(-ben.a); u.fillStyle = '#fff'; u.beginPath(); u.moveTo(6, 0); u.lineTo(-4, 4); u.lineTo(-4, -4); u.fill(); u.restore();
    // hasar kenarı
    const hk_ = 1 - (sure - sonHasar) / .5; if (hk_ > 0 && sonHasar) { const g = u.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .65); g.addColorStop(0, '#ff201000'); g.addColorStop(1, `rgba(255,50,25,${hk_ * .26})`); u.fillStyle = g; u.fillRect(0, 0, W, H); }
    // DOM
    yaz('kredi', para(D.kredi)); yaz('yuk', `${yukTop()} / ${gemim().yuk}`); gen('bGovde', ben.govde / ben.govdeM); gen('bKalkan', ben.kalkan / ben.kalkanM); gen('bIsi', isi); gen('bEnerji', enerji); $('bIsi').classList.toggle('dolu', kilitli); yaz('hiz', `${Math.round(Math.hypot(ben.vx, ben.vy))} km/sn`);
    const y = yildiz(); $('aranma').hidden = !y; if (y) { yaz('cezaM', `${para(D.ceza)} kredi ceza`); $('yildizlar').innerHTML = [1, 2, 3, 4, 5].map(i => `<i class="${i <= y ? 'v' : ''}"></i>`).join(''); $('odeB').disabled = D.kredi < D.ceza; }
    const i = durum == 'ucus' && yanasilacak(), m = i ? i.ad : izinsiz > 0 ? 'cik' : ''; const p = $('istem'); p.hidden = !m; if (i) yaz('istemM', i.vip && !D.vip ? 'VIP izni gerekli' : i === SIGINAK ? 'Sığınağa gir' : `${i.ad} istasyonuna yanaş`); else if (m) yaz('istemM', `${Math.ceil(izinsiz)} saniye içinde bölgeden çık`); $('istemK').hidden = !i; $('yolB').setAttribute('aria-pressed', hizliYol > 0);
  }
  return { goster, limanAc, gostergeCiz };
})();

// ---- Düğmeler ----
const tik = (id, f) => $(id).addEventListener('click', e => { Ses.basla(); Ses.cal('tik'); if (durum == 'ucus') e.currentTarget.blur(); f(e); });
tik('devamB', () => oyunaBasla(yukle() || yeniDurum())); tik('yeniB', () => { if (yukle() && !$('yeniB').dataset.emin) { $('yeniB').dataset.emin = 1; $('yeniB').textContent = 'Eski kayıt silinsin mi? Evet, baştan başla'; return; } oyunaBasla(yeniDurum()); });
tik('surdur', ucusaDon); tik('menuyeB', () => { kaydet(); location.reload(); }); tik('sesB', () => $('sesB').textContent = Ses.degis() ? 'Sesi kapat' : 'Sesi aç');
tik('haritaB', () => durum == 'ucus' && ac('harita')); tik('haritaK', ucusaDon); tik('durB', () => durum == 'ucus' && ac('duraklat')); tik('yolB', () => durum == 'ucus' && hizliDegis()); tik('istem', () => durum == 'ucus' && yanas());
tik('odeB', () => durum == 'ucus' && cezaOde()); tik('teslimB', () => durum == 'ucus' && ac('teslim')); tik('teslimE', teslimOl); tik('teslimH', ucusaDon); tik('yenidenB', yenidenBasla);
addEventListener('pagehide', () => { if (durum != 'olum') kaydet(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && durum == 'ucus') ac('duraklat'); });

// ---- Kur ve çalıştır ----
let sonT = 0; const istGrup = [];
function kare(t) {
  requestAnimationFrame(kare); const gercek = Math.min(.25, (t - sonT) / 1000), dt = Math.min(.034, gercek); sonT = t; if (gercek <= 0) return;
  if (durum == 'liman') return; if (durum == 'ucus') Sahne.performans(gercek);
  const akar = durum == 'ucus' || durum == 'olum', b = ben && bolge(); if (akar) ucusKare(dt);
  if (durum == 'olum' && olumT > 0) { olumT -= dt; if (olumT <= 0) { $('olumMetin').textContent = D.kayip ? `Yükün ve ${para(D.kayip)} kredin gitti. Gemini toparlayıp ${ISTASYONLAR.find(i => i.id == D.son).ad} yakınına bıraktılar.` : `Yükün gitti. Gemini toparlayıp ${ISTASYONLAR.find(i => i.id == D.son).ad} yakınına bıraktılar.`; Arayuz.goster('olum'); } }
  let od, yuk; if (durum == 'menu') { od = { x: innerWidth > 800 ? -42 : 0, y: innerWidth > 800 ? 0 : -34 }; yuk = innerWidth > 800 ? 95 : 190; }
  else { const n = Math.min(1, dt * 4), v = hizliYol ? .12 : .22; tasit.x += (ben.x + ben.vx * v - tasit.x) * n * 2; tasit.y += (ben.y + ben.vy * v - tasit.y) * n * 2; od = tasit; yuk = (104 + ben.R * 4.6 + hizliYol * 45) * tekerlek * (innerWidth < innerHeight ? 1.25 : 1); }
  const sd = akar || durum == 'menu' ? dt : 0;
  for (const s of istGrup) { s.g.visible = Math.hypot(s.g.position.x - od.x, s.g.position.y - od.y) < 700; if (s.d) s.g.rotation.z += sd * s.d; }
  Sahne.guncelle(sd, od, yuk, b ? b.renk : ben && aureada() ? [.05, .16, .3] : [0, 0, 0]); Sahne.mermiCiz(mermiler); Sahne.ciz(); Arayuz.gostergeCiz(dt);
}
function kur() {
  Sahne.boyut(); addEventListener('resize', Sahne.boyut); Sahne.kur();
  for (const i of [...ISTASYONLAR, { ...SIGINAK, m: 'siginak' }]) { const m = Modeller.yap(i.m); m.g.position.set(i.x, i.y, -12); if (i.m == 'ist_asker' || i.m == 'siginak') m.g.rotation.z = .5; Sahne.sc.add(m.g); istGrup.push({ g: m.g, d: { ist_asker: 0, siginak: 0, ist_kara: .01 }[i.m] ?? .05 }); }
  const k = yukle(); $('devamB').textContent = k ? 'Kaldığın yerden devam et' : 'Oyuna başla'; $('yeniB').hidden = !k; if (dok.var) document.body.classList.add('dokun'); Arayuz.goster('menu'); $('yukleniyor').remove(); requestAnimationFrame(t => { sonT = t; kare(t + 1); });
}
setTimeout(() => { try { kur(); } catch (e) { console.error(e); $('yukleniyor').textContent = 'Bu tarayıcı 3D grafikleri açamadı. Donanım hızlandırmayı açıp sayfayı yenile.'; } }, 30);
if (location.hash == '#test') globalThis.T_ = { get D() { return D; }, get ben() { return ben; }, get gemiler() { return gemiler; }, set yol(v) { hedefYol = v; }, get durum() { return durum; }, gemiEkle: (...a) => gemiler.push(gemiEkle(...a)), yanas, ayril, cezaEkle, yokEt, hasarVer, dusman, kare: ucusKare, isinla, sahneyiBosalt, benKur, tus, fare };
