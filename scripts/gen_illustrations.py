"""Generate topic illustrations (SVG) for the KSWang Lab website.

Earlier flat versions: the site now shows the 3D pictures from scripts/blender/areas.py instead.
"""
import math, random, os, sys

OUT = sys.argv[1]  # e.g. src/assets/illustrations/svg (then rasterize to ../*.jpg for the site)
os.makedirs(OUT, exist_ok=True)
W, H = 1600, 1000

COMMON_DEFS = '''
<radialGradient id="bg" cx="50%" cy="38%" r="80%"><stop offset="0" stop-color="{b0}"/><stop offset="1" stop-color="{b1}"/></radialGradient>
<radialGradient id="gold" cx="35%" cy="30%" r="72%"><stop offset="0" stop-color="#fff7d1"/><stop offset=".3" stop-color="#f6c94c"/><stop offset=".78" stop-color="#b0741a"/><stop offset="1" stop-color="#4f2f06"/></radialGradient>
<radialGradient id="silver" cx="35%" cy="30%" r="72%"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#d5dbe6"/><stop offset=".8" stop-color="#7c8799"/><stop offset="1" stop-color="#2d3440"/></radialGradient>
<radialGradient id="iron" cx="35%" cy="30%" r="72%"><stop offset="0" stop-color="#8b8f9a"/><stop offset=".5" stop-color="#3a3e48"/><stop offset="1" stop-color="#121419"/></radialGradient>
<radialGradient id="glowc"><stop offset="0" stop-color="#9ff6ff" stop-opacity=".95"/><stop offset=".4" stop-color="#46d2ff" stop-opacity=".45"/><stop offset="1" stop-color="#46d2ff" stop-opacity="0"/></radialGradient>
<radialGradient id="glowg"><stop offset="0" stop-color="#d9ffe6" stop-opacity=".95"/><stop offset=".35" stop-color="#3cff8f" stop-opacity=".5"/><stop offset="1" stop-color="#3cff8f" stop-opacity="0"/></radialGradient>
<radialGradient id="glowp"><stop offset="0" stop-color="#f1dcff" stop-opacity=".9"/><stop offset=".4" stop-color="#b072ff" stop-opacity=".4"/><stop offset="1" stop-color="#b072ff" stop-opacity="0"/></radialGradient>
<filter id="blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="blur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="blur20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>
<pattern id="dots" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#ffffff" fill-opacity=".06"/></pattern>
'''


def doc(name, body, defs='', b0='#0f1d36', b1='#04080f'):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">'
           f'<defs>{COMMON_DEFS.format(b0=b0, b1=b1)}{defs}</defs>'
           f'<rect width="{W}" height="{H}" fill="url(#bg)"/><rect width="{W}" height="{H}" fill="url(#dots)"/>'
           f'{body}</svg>')
    open(os.path.join(OUT, name), 'w').write(svg)


def f(v):
    return f'{v:.1f}'


def sphere(x, y, r, grad='gold', shadow=True):
    s = ''
    if shadow:
        s += f'<ellipse cx="{f(x + r*.15)}" cy="{f(y + r*.92)}" rx="{f(r*.95)}" ry="{f(r*.28)}" fill="#000" fill-opacity=".45" filter="url(#blur3)"/>'
    s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="url(#{grad})"/>'
    return s


def glow(x, y, r, g='glowc', op=1):
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="url(#{g})" opacity="{op:.2f}"/>'


# Perspective ground plane
F, HY, CX = 760, 280, 800


def proj(x, z, h=1.0, cx=CX, hy=HY):
    return cx + x * F / z, hy + h * F / z


def spectrum(x0, y0, w, h, peaks, color='#5fe3ff', seed=1, width=3):
    rnd = random.Random(seed)
    pts = []
    n = 220
    for i in range(n + 1):
        t = i / n
        v = 0.06 + 0.04 * math.sin(t * 9) + rnd.random() * 0.015
        for (c, a, wd) in peaks:
            v += a * math.exp(-((t - c) / wd) ** 2)
        pts.append(f'{f(x0 + t*w)},{f(y0 + h - min(v, 1)*h)}')
    p = ' '.join(pts)
    return (f'<polyline points="{p}" fill="none" stroke="{color}" stroke-width="{width*3}" stroke-opacity=".25" filter="url(#blur8)"/>'
            f'<polyline points="{p}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round"/>')


def panel(x, y, w, h, inner, title=''):
    s = (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="#0d1a30" fill-opacity=".62" stroke="#ffffff" stroke-opacity=".14"/>'
         f'<line x1="{x+30}" y1="{y+h-36}" x2="{x+w-30}" y2="{y+h-36}" stroke="#fff" stroke-opacity=".22"/>'
         f'<line x1="{x+30}" y1="{y+30}" x2="{x+30}" y2="{y+h-36}" stroke="#fff" stroke-opacity=".22"/>')
    if title:
        s += f'<text x="{x+w-30}" y="{y+44}" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="22" fill="#fff" fill-opacity=".55">{title}</text>'
    return s + inner


def molecule(x, y, s=1.0, rot=0, color='#8ef0c0'):
    atoms = [(0, 0), (18, -10), (36, 0), (36, 20), (18, 30), (0, 20), (54, -10), (-18, -10)]
    bonds = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 0), (2, 6), (0, 7)]
    g = f'<g transform="translate({f(x)},{f(y)}) rotate({rot}) scale({s})">'
    for a, b in bonds:
        g += f'<line x1="{atoms[a][0]}" y1="{atoms[a][1]}" x2="{atoms[b][0]}" y2="{atoms[b][1]}" stroke="{color}" stroke-width="3" stroke-opacity=".8"/>'
    for i, (ax, ay) in enumerate(atoms):
        c = '#ff7a8a' if i == 6 else ('#ffe066' if i == 7 else color)
        g += f'<circle cx="{ax}" cy="{ay}" r="{6 if i < 6 else 7}" fill="{c}"/>'
    return g + '</g>'


# ------------------------------------------------------------------
# 1. Hero: laser on Au nano-island array with hot spots + Raman spectrum
# ------------------------------------------------------------------
def hero():
    rnd = random.Random(7)
    body = ''
    spot = (0.0, 2.3)
    parts = []
    z = 6.5
    while z > 1.05:
        x = -6.0
        while x <= 6.0:
            jx, jz = rnd.uniform(-.06, .06), rnd.uniform(-.05, .05)
            parts.append((x + jx, z + jz, .17 + rnd.uniform(-.03, .03)))
            x += .52
        z -= .42
    # substrate sheen
    body += f'<rect x="0" y="{HY}" width="{W}" height="{H-HY}" fill="#0d2240" fill-opacity=".35"/>'
    body += f'<ellipse cx="{proj(*spot)[0]}" cy="{f(proj(*spot)[1])}" rx="520" ry="150" fill="url(#glowg)" opacity=".55" filter="url(#blur20)"/>'
    for (x, z, r) in parts:
        sx, sy = proj(x, z)
        sr = r * F / z
        d = math.hypot(x - spot[0], (z - spot[1]) * 1.6)
        body += sphere(sx, sy - sr, sr)
        if d < 2.2:
            # hot spot in the gap to the right neighbour
            gx, gy = proj(x + .26, z)
            body += glow(gx, gy - sr * .8, sr * 1.3, 'glowg', max(0, 1 - d / 2.2))
    # laser beam
    sx, sy = proj(*spot)
    body += (f'<defs><linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3cff8f" stop-opacity="0"/>'
             f'<stop offset=".6" stop-color="#3cff8f" stop-opacity=".55"/><stop offset="1" stop-color="#d9ffe6" stop-opacity=".95"/></linearGradient></defs>')
    body += f'<polygon points="{f(sx+260)},-20 {f(sx+330)},-20 {f(sx+14)},{f(sy-40)} {f(sx-14)},{f(sy-40)}" fill="url(#beam)" filter="url(#blur8)"/>'
    body += f'<polygon points="{f(sx+285)},-20 {f(sx+305)},-20 {f(sx+5)},{f(sy-40)} {f(sx-5)},{f(sy-40)}" fill="url(#beam)"/>'
    body += glow(sx, sy - 50, 120, 'glowg', 1)
    # scattered Raman photons
    for i, col in enumerate(['#ff6b6b', '#ffb347', '#ffe066', '#5fe3ff', '#b072ff']):
        a = math.radians(-160 + i * 28)
        x2, y2 = sx + math.cos(a) * 420, sy - 50 + math.sin(a) * 300
        body += f'<line x1="{f(sx)}" y1="{f(sy-50)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{col}" stroke-width="3" stroke-opacity=".55" stroke-dasharray="2 14" stroke-linecap="round"/>'
    for (mx, mz, rot) in [(-.55, 2.1, 20), (.45, 2.5, -30), (.1, 1.9, 60), (-.2, 2.8, -10)]:
        px, py = proj(mx, mz)
        body += molecule(px, py - 70, .9, rot)
    body += spectrum(110, 110, 520, 230, [(.18, .55, .012), (.33, .32, .015), (.52, .9, .01), (.6, .4, .012), (.81, .62, .014)], '#5fe3ff', 3)
    doc('hero-sers.svg', body)


# ------------------------------------------------------------------
# 2. Flexible EC-SERS biochip
# ------------------------------------------------------------------
def biochip():
    body = ''
    # chip in an oblique view: local coords (0..900 x 0..560) -> screen via matrix
    m = 'matrix(0.92,0.30,-0.55,0.62,560,300)'
    chip = '<rect x="0" y="0" width="900" height="560" rx="40" fill="#e9eef5" fill-opacity=".10" stroke="#9fd8ff" stroke-opacity=".45" stroke-width="3"/>'
    chip += '<rect x="14" y="14" width="872" height="532" rx="30" fill="#1a3358" fill-opacity=".55"/>'
    # leads and pads
    for i, (col, y) in enumerate([('#c9ced8', 190), ('#2b2f36', 280), ('#c9ced8', 370)]):
        chip += f'<rect x="560" y="{y-14}" width="300" height="28" rx="6" fill="{col}" stroke="#fff" stroke-opacity=".2"/>'
        chip += f'<rect x="800" y="{y-34}" width="70" height="68" rx="10" fill="{col}"/>'
    # counter electrode arc (silver), reference (silver), working (graphene/black)
    chip += '<path d="M 470 140 A 190 190 0 1 0 470 420" fill="none" stroke="#c9ced8" stroke-width="34" stroke-linecap="round"/>'
    chip += '<circle cx="330" cy="280" r="135" fill="#22262d" stroke="#3a404a" stroke-width="6"/>'
    chip += '<line x1="465" y1="280" x2="560" y2="280" stroke="#2b2f36" stroke-width="28"/>'
    chip += '<line x1="470" y1="140" x2="560" y2="190" stroke="#c9ced8" stroke-width="28"/>'
    chip += '<line x1="470" y1="420" x2="560" y2="370" stroke="#c9ced8" stroke-width="28"/>'
    rnd = random.Random(3)
    # graphene-like texture and gold nano-islands on WE
    for _ in range(260):
        a, r = rnd.uniform(0, 2*math.pi), 128 * math.sqrt(rnd.random())
        x, y = 330 + r*math.cos(a), 280 + r*math.sin(a)
        chip += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(3,7))}" fill="url(#gold)"/>'
    body += f'<g transform="{m}" >{chip}</g>'
    # droplet over WE (screen coords of WE centre)
    wx, wy = 0.92*330 - 0.55*280 + 560, 0.30*330 + 0.62*280 + 300
    body += f'<ellipse cx="{f(wx)}" cy="{f(wy-18)}" rx="150" ry="72" fill="#7fd6ff" fill-opacity=".18" stroke="#bfeaff" stroke-opacity=".6" stroke-width="2"/>'
    body += f'<ellipse cx="{f(wx-50)}" cy="{f(wy-55)}" rx="40" ry="12" fill="#fff" fill-opacity=".35"/>'
    # laser
    body += f'<polygon points="{f(wx+300)},-20 {f(wx+340)},-20 {f(wx+8)},{f(wy-30)} {f(wx-8)},{f(wy-30)}" fill="#3cff8f" fill-opacity=".35" filter="url(#blur8)"/>'
    body += f'<line x1="{f(wx+320)}" y1="-20" x2="{f(wx)}" y2="{f(wy-30)}" stroke="#bfffd8" stroke-width="5"/>'
    body += glow(wx, wy - 30, 110, 'glowg', 1)
    for (dx, dy, rot) in [(-40, -60, 10), (30, -45, -40), (-5, -90, 70)]:
        body += molecule(wx + dx, wy + dy, .7, rot)
    # panels: Raman spectrum (right) and cyclic voltammogram (left)
    sp = spectrum(1110, 95, 390, 190, [(.2, .5, .015), (.45, .85, .012), (.62, .35, .015), (.8, .6, .012)], '#3cff8f', 3)
    body += panel(1080, 60, 450, 280, sp, 'SERS')
    cv = ''
    pts_top, pts_bot = [], []
    for i in range(101):
        t = i / 100
        x = 110 + t * 380
        pts_top.append(f'{f(x)},{f(200 - 60*t - 70*math.exp(-((t-.55)/.08)**2))}')
        pts_bot.append(f'{f(x)},{f(230 - 50*t + 75*math.exp(-((t-.45)/.08)**2))}')
    cvp = 'M ' + ' L '.join(pts_top) + ' L ' + ' L '.join(reversed(pts_bot)) + ' Z'
    cv += f'<path d="{cvp}" fill="none" stroke="#ffb347" stroke-width="9" stroke-opacity=".25" filter="url(#blur8)"/>'
    cv += f'<path d="{cvp}" fill="none" stroke="#ffb347" stroke-width="3"/>'
    body += panel(70, 60, 450, 280, cv, 'EC')
    doc('ec-sers-biochip.svg', body)


# ------------------------------------------------------------------
# 3. 2D materials stack: graphene / MXene / COF with Au NPs
# ------------------------------------------------------------------
def hexlat(n_cols, n_rows, a, color, width, atoms=False, atom_col='#fff', pore=False):
    """Honeycomb in local coords."""
    s = ''
    h = a * math.sqrt(3)
    for i in range(n_cols):
        for j in range(n_rows):
            cx = i * 1.5 * a
            cy = j * h + (h / 2 if i % 2 else 0)
            pts = [(cx + a*math.cos(math.radians(60*k)), cy + a*math.sin(math.radians(60*k))) for k in range(6)]
            d = 'M ' + ' L '.join(f'{f(x)},{f(y)}' for x, y in pts) + ' Z'
            if pore:
                s += f'<path d="{d}" fill="{color}" fill-opacity=".10" stroke="{color}" stroke-width="{width}"/>'
                s += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(a*.42)}" fill="#04080f" fill-opacity=".55"/>'
            else:
                s += f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}"/>'
            if atoms:
                for (x, y) in pts[:3]:
                    s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(width*1.6)}" fill="{atom_col}"/>'
    return s


def twod():
    body = ''
    iso = 'matrix(0.866,0.5,-0.866,0.5,{tx},{ty})'
    layers = [
        ('COF', '#ffa94d', 470, dict(a=46, color='#ffa94d', width=4, pore=True), 9, 7),
        ('MXene', '#b072ff', 330, dict(a=26, color='#b072ff', width=3, atoms=True, atom_col='#e5ccff'), 17, 12),
        ('Graphene', '#5fe3ff', 190, dict(a=22, color='#5fe3ff', width=2.4, atoms=True, atom_col='#c9f6ff'), 20, 14),
    ]
    for name, col, ty, kw, nc, nr in layers:
        lat = hexlat(nc, nr, **kw)
        clip_w, clip_h = 560, 560
        body += f'<g transform="{iso.format(tx=800, ty=ty)}">'
        body += f'<clipPath id="c{name}"><rect x="0" y="0" width="{clip_w}" height="{clip_h}" rx="26"/></clipPath>'
        body += f'<rect x="0" y="0" width="{clip_w}" height="{clip_h}" rx="26" fill="{col}" fill-opacity=".07" stroke="{col}" stroke-opacity=".55" stroke-width="3"/>'
        body += f'<g clip-path="url(#c{name})">{lat}</g></g>'
        body += f'<ellipse cx="800" cy="{ty+280}" rx="420" ry="120" fill="{col}" opacity=".10" filter="url(#blur20)"/>'
        # label
        lx, ly = 800 + 0.866*560 + 40, ty + 0.5*560 - 10
        body += f'<line x1="{f(lx-30)}" y1="{f(ly)}" x2="{f(lx+20)}" y2="{f(ly)}" stroke="{col}" stroke-opacity=".6" stroke-width="2"/>'
        body += f'<text x="{f(lx+30)}" y="{f(ly+9)}" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="600" fill="{col}">{name}</text>'
    # Au nanoparticles on top sheet
    rnd = random.Random(11)
    nps = []
    for _ in range(26):
        u, v = rnd.uniform(40, 520), rnd.uniform(40, 520)
        x = 800 + 0.866*u - 0.866*v
        y = 190 + 0.5*u + 0.5*v
        nps.append((y, x, rnd.uniform(10, 20)))
    for y, x, r in sorted(nps):
        body += sphere(x, y - r, r)
    doc('2d-nanohybrids.svg', body)


# ------------------------------------------------------------------
# 4. Dendrimer around a gold core
# ------------------------------------------------------------------
def dendrimer():
    body = ''
    rnd = random.Random(5)
    # faint background dendrimers
    for (x, y, s) in [(230, 230, .45), (1370, 260, .5), (1330, 780, .38), (260, 790, .4)]:
        body += f'<g transform="translate({x},{y}) scale({s})" opacity=".28" filter="url(#blur3)">{dendron_group(rnd, False)}</g>'
    body += f'<g transform="translate(800,500)">{dendron_group(rnd, True)}</g>'
    doc('dendrimer.svg', body, defs='<linearGradient id="br" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b072ff"/><stop offset="1" stop-color="#5fe3ff"/></linearGradient>')


def dendron_group(rnd, labels):
    s = ''
    ends = []
    lines = ''

    def grow(x, y, ang, length, gen):
        x2, y2 = x + math.cos(ang)*length, y + math.sin(ang)*length
        hue = ['#c084fc', '#a78bfa', '#818cf8', '#60a5fa', '#38bdf8'][min(gen, 4)]
        nonlocal lines
        lines += f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{hue}" stroke-width="{f(9-gen*1.5)}" stroke-linecap="round"/>'
        lines += f'<circle cx="{f(x2)}" cy="{f(y2)}" r="{f(8-gen*1.2)}" fill="{hue}"/>'
        if gen == 4:
            ends.append((x2, y2, ang))
            return
        spread = 0.42 / (1 + gen*0.15)
        for d in (-spread, spread):
            grow(x2, y2, ang + d, length*0.78, gen + 1)

    n = 5
    for k in range(n):
        grow(0, 0, 2*math.pi*k/n + 0.3, 118, 0)
    s += f'<circle r="360" fill="url(#glowp)" opacity=".35"/>'
    s += lines
    for (x, y, a) in ends:
        ex, ey = x + math.cos(a)*16, y + math.sin(a)*16
        s += f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(ex)}" y2="{f(ey)}" stroke="#ffe066" stroke-width="3"/>'
        s += f'<circle cx="{f(ex)}" cy="{f(ey)}" r="7" fill="#ffe066"/>'
        s += glow(ex, ey, 22, 'glowc', .5)
    s += '<circle r="92" fill="url(#gold)"/>'
    s += '<circle r="120" fill="url(#glowg)" opacity=".18"/>'
    return s


# ------------------------------------------------------------------
# 5. Nano-bio: Fe3O4@Au core-shell particles capturing bacteria + nanocapsules
# ------------------------------------------------------------------
def nanobio():
    body = ''
    rnd = random.Random(21)
    # magnetic field lines
    for i in range(7):
        k = 80 + i * 70
        body += f'<path d="M -50 {900 - i*12} C 400 {900 - k*1.4}, 1200 {900 - k*1.4}, 1650 {900 - i*12}" fill="none" stroke="#ff6b8a" stroke-opacity="{.10 + .03*i:.2f}" stroke-width="2" stroke-dasharray="10 10"/>'
    body += '<rect x="560" y="900" width="240" height="120" fill="#e0475f"/><rect x="800" y="900" width="240" height="120" fill="#3d7bff"/>'
    body += '<text x="680" y="965" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="42" font-weight="700" fill="#fff">N</text><text x="920" y="965" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="42" font-weight="700" fill="#fff">S</text>'
    # bacteria
    for (x, y, rot, L) in [(560, 420, -18, 230), (930, 330, 24, 210), (760, 620, 8, 240)]:
        g = f'<g transform="translate({x},{y}) rotate({rot})">'
        for j in range(7):
            fx = -L/2 - 10
            g += f'<path d="M {fx} {-20 + j*7} q -40 -20 -80 0 t -80 0" fill="none" stroke="#7ee8a5" stroke-opacity=".35" stroke-width="2"/>'
        g += f'<rect x="{-L/2}" y="-46" width="{L}" height="92" rx="46" fill="#1f8a5a" fill-opacity=".55" stroke="#7ee8a5" stroke-width="4"/>'
        g += f'<rect x="{-L/2+18}" y="-26" width="{L-36}" height="52" rx="26" fill="#7ee8a5" fill-opacity=".14"/>'
        # core-shell particles attached on the surface
        for t in range(9):
            px = -L/2 + 20 + t*(L-40)/8
            for py in (-50, 50):
                if rnd.random() < .75:
                    g += f'<circle cx="{f(px)}" cy="{py}" r="15" fill="url(#gold)"/><circle cx="{f(px)}" cy="{py}" r="8" fill="url(#iron)"/>'
        g += '</g>'
        body += g
    # free core-shell particles
    for _ in range(18):
        x, y = rnd.uniform(80, 1520), rnd.uniform(80, 820)
        if 450 < x < 1150 and 230 < y < 720:
            continue
        r = rnd.uniform(16, 30)
        body += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="url(#gold)"/><circle cx="{f(x)}" cy="{f(y)}" r="{f(r*.55)}" fill="url(#iron)"/>'
    # thermo-responsive nanocapsules (right)
    for (x, y, r) in [(1330, 300, 120), (1220, 650, 90), (250, 560, 100)]:
        body += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#5fe3ff" fill-opacity=".08" stroke="#5fe3ff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="4 6"/>'
        for _ in range(int(r/6)):
            a, rr = rnd.uniform(0, 2*math.pi), (r-18)*math.sqrt(rnd.random())
            body += f'<circle cx="{f(x+rr*math.cos(a))}" cy="{f(y+rr*math.sin(a))}" r="{f(rnd.uniform(4,8))}" fill="url(#gold)"/>'
        body += glow(x, y, r*1.3, 'glowc', .25)
    doc('nano-bio.svg', body, b0='#10233a', b1='#03080f')


# ------------------------------------------------------------------
# 6. Surface engineering / coatings cross-section
# ------------------------------------------------------------------
def surface():
    body = ''
    rnd = random.Random(9)
    top = 560
    # steel substrate
    body += f'<defs><linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a94a6"/><stop offset="1" stop-color="#2c323c"/></linearGradient></defs>'
    body += f'<rect x="0" y="{top+170}" width="{W}" height="{H}" fill="url(#steel)"/>'
    for i in range(40):
        y = top + 185 + i*7
        body += f'<line x1="0" y1="{y}" x2="{W}" y2="{y+rnd.uniform(-3,3):.1f}" stroke="#fff" stroke-opacity=".05"/>'
    # primer (polyamic acid / chelating layer)
    body += f'<rect x="0" y="{top+110}" width="{W}" height="60" fill="#c58b3a" fill-opacity=".55"/>'
    # conductive polymer / graphene composite layer
    body += f'<rect x="0" y="{top}" width="{W}" height="110" fill="#1b2a44"/>'
    for _ in range(70):
        x, y = rnd.uniform(0, W), rnd.uniform(top+12, top+100)
        L, a = rnd.uniform(40, 110), rnd.uniform(-12, 12)
        body += f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x+L*math.cos(math.radians(a)))}" y2="{f(y+L*math.sin(math.radians(a)))}" stroke="#5fe3ff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>'
    for _ in range(40):
        x, y = rnd.uniform(0, W), rnd.uniform(top+14, top+98)
        body += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(5,9))}" fill="url(#iron)"/>'
    # Ag NPs on top surface
    for i in range(60):
        x = 10 + i*27 + rnd.uniform(-6, 6)
        r = rnd.uniform(7, 12)
        body += sphere(x, top - r + 2, r, 'silver', False)
    # incoming EM wave being reflected (left)
    def wave(x0, y0, x1, y1, amp, n, col, op):
        L = math.hypot(x1-x0, y1-y0)
        ang = math.atan2(y1-y0, x1-x0)
        pts = []
        for i in range(201):
            t = i/200
            d = amp*math.sin(t*n*2*math.pi)
            x = x0 + (x1-x0)*t - math.sin(ang)*d
            y = y0 + (y1-y0)*t + math.cos(ang)*d
            pts.append(f'{f(x)},{f(y)}')
        return f'<polyline points="{" ".join(pts)}" fill="none" stroke="{col}" stroke-width="4" stroke-opacity="{op}"/>'
    body += wave(60, 80, 420, top-10, 24, 7, '#ffb347', .9)
    body += wave(420, top-10, 780, 80, 20, 7, '#ffb347', .45)
    body += glow(420, top-10, 70, 'glowc', .6)
    # XPS: X-ray in, photoelectrons out (right)
    body += f'<line x1="1500" y1="60" x2="1150" y2="{top-12}" stroke="#b072ff" stroke-width="6" stroke-opacity=".8"/>'
    body += f'<line x1="1500" y1="60" x2="1150" y2="{top-12}" stroke="#b072ff" stroke-width="20" stroke-opacity=".25" filter="url(#blur8)"/>'
    body += glow(1150, top-12, 80, 'glowp', .9)
    for i in range(9):
        a = math.radians(-150 + i*14)
        for k in range(1, 5):
            x, y = 1150 + math.cos(a)*k*70, top - 12 + math.sin(a)*k*70
            body += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(6-k)}" fill="#e5ccff" fill-opacity="{.9-k*.18:.2f}"/>'
    sp = spectrum(890, 110, 330, 150, [(.25, .45, .03), (.5, .85, .02), (.72, .3, .03)], '#b072ff', 3, )
    body += panel(860, 70, 390, 240, sp, 'XPS')
    # labels
    for (y, t) in [(top+60, 'Conductive polymer / rGO composite'), (top+145, 'Chelating primer'), (top+240, 'Steel')]:
        body += f'<text x="1560" y="{y+8}" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#fff" fill-opacity=".6">{t}</text>'
    body += f'<text x="1560" y="{top-30}" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#fff" fill-opacity=".6">Ag nanoparticles</text>'
    doc('surface-coatings.svg', body)


# ------------------------------------------------------------------
# 7. Negative pyramid microarray with Ag nano-islands
# ------------------------------------------------------------------
def nanoarray():
    NHY = 40
    body = ''
    rnd = random.Random(4)
    cells = []
    step = .62
    zs = [0.72 + i*step*0.75 for i in range(18)]
    for zi in range(len(zs)-1):
        z0, z1 = zs[zi], zs[zi+1]
        for xi in range(-10, 10):
            x0, x1 = xi*step, (xi+1)*step
            cells.append((z0, z1, x0, x1))
    cells.sort(key=lambda c: -c[0])
    for (z0, z1, x0, x1) in cells:
        a = proj(x0, z0, hy=NHY); b = proj(x1, z0, hy=NHY); c = proj(x1, z1, hy=NHY); d = proj(x0, z1, hy=NHY)
        cxp, czp = (x0+x1)/2, (z0+z1)/2
        mx, my = proj(cxp, czp, hy=NHY)
        depth = 0.30 * F / czp
        apex = (mx, my + depth*0.55)
        far = 1 - min(.85, (czp-0.7)/9)
        facets = [((c, d), 0.95), ((d, a), 0.5), ((a, b), 0.2), ((b, c), 0.68)]
        for (p, q), lum in facets:
            L = int(40 + 170*lum*far)
            col = f'rgb({L},{int(L*1.03)},{min(255,int(L*1.18))})'
            body += f'<polygon points="{f(p[0])},{f(p[1])} {f(q[0])},{f(q[1])} {f(apex[0])},{f(apex[1])}" fill="{col}" stroke="#0b1424" stroke-width="1"/>'
        # silver islands near apex
        if far > .3:
            for _ in range(4):
                t = rnd.uniform(.2, .8)
                p = (d[0]*(1-t)+c[0]*t, d[1]*(1-t)+c[1]*t)
                s2 = rnd.uniform(.25, .75)
                x = p[0]*(1-s2) + apex[0]*s2; y = p[1]*(1-s2) + apex[1]*s2
                body += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(3+6*far)}" fill="url(#silver)"/>'
            if far > .55 and rnd.random() < .35:
                body += glow(apex[0], apex[1], 40*far, 'glowc', .8*far)
    # light trapping rays
    for (x, z) in [(-.62, 1.8), (0, 2.4), (.62, 1.8)]:
        px, py = proj(x + .31, z + .2, hy=NHY)
        body += f'<line x1="{f(px-260)}" y1="-20" x2="{f(px)}" y2="{f(py+20)}" stroke="#9ff6ff" stroke-width="4" stroke-opacity=".7"/>'
        body += f'<line x1="{f(px-260)}" y1="-20" x2="{f(px)}" y2="{f(py+20)}" stroke="#46d2ff" stroke-width="16" stroke-opacity=".25" filter="url(#blur8)"/>'
        body += glow(px, py + 20, 70, 'glowc', .9)
    body += f'<rect x="0" y="0" width="{W}" height="{HY+60}" fill="url(#bg)" opacity=".0"/>'
    doc('nanoarray.svg', body)


hero(); biochip(); twod(); dendrimer(); nanobio(); surface(); nanoarray()
print('ok')
