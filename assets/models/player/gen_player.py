#!/usr/bin/env python3
"""BUILD CRUISER - žmogaus modelio generatorius.
Glotnus organinis kūnas (SDF + marching cubes), spalvos įkeptos į viršūnes.
Išvestis: player.glb (Y aukštyn, veidas į +Z, pėdos ties y=0).
Dalys: torso, head (statiniai), arm_L, arm_R, leg_L, leg_R (pivot-lokalios koordinatės).
"""
import json, struct, sys
import numpy as np
from skimage.measure import marching_cubes

# ------------------------------------------------------------------ pivotai
LEG_PIVOT_Y = 0.90
LEG_X = 0.100
ARM_PIVOT_Y = 1.36
ARM_X = 0.212

# ------------------------------------------------------------------ SDF pagalbinės
def L(a): return np.linalg.norm(a, axis=-1)
def V(*a): return np.array(a, dtype=np.float64)

def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25

def ell(p, c, r):
    c = V(*c); r = V(*r)
    q = (p - c) / r
    k0 = L(q)
    k1 = L(q / r)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)

def rcone(p, a, b, r1, r2):
    a = V(*a); b = V(*b)
    ba = b - a
    l2 = ba @ ba
    rr = r1 - r2
    a2 = l2 - rr * rr
    il2 = 1.0 / l2
    pa = p - a
    y = pa @ ba
    z = y - l2
    x2 = np.sum((pa * l2 - np.outer(y, ba)) ** 2, axis=-1)
    y2 = y * y * l2
    z2 = z * z * l2
    k = np.sign(rr) * rr * rr * x2
    c1 = np.sign(z) * a2 * z2 > k
    c2 = np.sign(y) * a2 * y2 < k
    d3 = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
    d1 = np.sqrt(np.maximum(x2 + z2, 0)) * il2 - r2
    d2 = np.sqrt(np.maximum(x2 + y2, 0)) * il2 - r1
    return np.where(c1, d1, np.where(c2, d2, d3))

def rotx(v, ang):  # sukimas apie X
    c, s = np.cos(ang), np.sin(ang)
    R = np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    return v @ R.T

def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

# ------------------------------------------------------------------ medžiagos (sRGB)
MAT = dict(SKIN=0, HAIR=1, CAP=2, CAPEDGE=3, SHIRT=4, JEANS=5, BOOT=6, SOLE=7, BELT=8, METAL=9, WATCH=10)
C = {
    0: V(.80, .58, .44), 1: V(.10, .085, .075), 2: V(.11, .15, .27), 3: V(.08, .11, .20),
    4: V(.89, .91, .94), 5: V(.16, .31, .52), 6: V(.09, .09, .10), 7: V(.035, .035, .04),
    8: V(.33, .20, .11), 9: V(.70, .70, .68), 10: V(.07, .07, .08),
}

def hashn(p, f=95.0):
    return (np.sin(p[:, 0] * f * 1.7 + p[:, 1] * f * 2.3 + p[:, 2] * f * 1.1) * 43758.5453) % 1.0

# ------------------------------------------------------------------ komponentų sistema
class Part:
    def __init__(self, comps, k=0.02):
        self.comps = comps  # (mat, fn, k, bias)
        self.k = k
    def dist(self, p):
        d = None
        for mat, fn, k, bias in self.comps:
            di = fn(p)
            d = di if d is None else smin(d, di, k if k is not None else self.k)
        return d
    def label(self, p):
        best = None; lab = None
        for mat, fn, k, bias in self.comps:
            di = fn(p) - bias
            if best is None:
                best = di; lab = np.full(len(p), mat)
            else:
                m = di < best
                best = np.where(m, di, best); lab = np.where(m, mat, lab)
        return lab

def mesh_from(part, lo, hi, vox, colorfn):
    lo = V(*lo); hi = V(*hi)
    n = np.ceil((hi - lo) / vox).astype(int) + 1
    xs = lo[0] + np.arange(n[0]) * vox
    ys = lo[1] + np.arange(n[1]) * vox
    zs = lo[2] + np.arange(n[2]) * vox
    X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij')
    P = np.stack([X.ravel(), Y.ravel(), Z.ravel()], axis=-1)
    d = part.dist(P).reshape(X.shape)
    verts, faces, _, _ = marching_cubes(d, 0.0, spacing=(vox, vox, vox))
    verts = verts + lo
    pass
    # normalės iš SDF gradiento
    e = 0.0015
    g = np.stack([part.dist(verts + V(e, 0, 0)) - part.dist(verts - V(e, 0, 0)),
                  part.dist(verts + V(0, e, 0)) - part.dist(verts - V(0, e, 0)),
                  part.dist(verts + V(0, 0, e)) - part.dist(verts - V(0, 0, e))], axis=-1)
    nrm = g / np.maximum(L(g)[:, None], 1e-9)
    lab = part.label(verts)
    col = colorfn(verts, nrm, lab)
    # išmesti trikampius, kurie nenaudojami: (skimage jau grąžina tik naudojamus)
    return verts.astype(np.float32), faces.astype(np.uint32), col

# ------------------------------------------------------------------ marškinių languotas raštas
def plaid(phU, phV, p):
    base = C[4]
    bu = smoothstep(.10, .20, (phU % 1)) * (1 - smoothstep(.50, .60, (phU % 1)))
    bv = smoothstep(.10, .20, (phV % 1)) * (1 - smoothstep(.50, .60, (phV % 1)))
    mid = V(.40, .56, .77); dark = V(.22, .35, .58)
    col = base[None, :] * (1 - 0.0)
    t = (0.5 * bu + 0.5 * bv)[:, None]
    col = col * (1 - t) + mid[None, :] * t
    cross = (bu * bv)[:, None]
    col = col * (1 - cross * .55) + dark[None, :] * cross * .55
    # plonos tamsios linijos languotų centre
    lu = np.exp(-(((phU % 1) - .35) / .035) ** 2)
    lv = np.exp(-(((phV % 1) - .35) / .035) ** 2)
    col = col * (1 - .22 * np.maximum(lu, lv)[:, None] * .8)
    col = col * (0.965 + 0.07 * hashn(p)[:, None])
    return col

def finish(col, p, strength=0.03):
    return np.clip(col * (1 - strength + 2 * strength * hashn(p, 311.0)[:, None]), 0, 1)

# ================================================================== TORSAS
def build_torso():
    comps = []
    S = MAT
    comps.append((S['SHIRT'], lambda p: ell(p, (0, 1.20, 0), (.222, .235, .150)), None, 0))
    for sx in (-1, 1):  # krūtinės raumenys
        comps.append((S['SHIRT'], lambda p, sx=sx: ell(p, (sx * .095, 1.235, .045), (.105, .065, .075)), .02, 0))
        # trapecijos / pečių linija
        comps.append((S['SHIRT'], lambda p, sx=sx: rcone(p, (sx * .045, 1.445, -.01), (sx * .195, 1.360, 0), .058, .074), .03, 0))
        # plačiausi nugaros raumenys
        comps.append((S['SHIRT'], lambda p, sx=sx: ell(p, (sx * .14, 1.10, -.02), (.085, .16, .10)), .03, 0))
    comps.append((S['SHIRT'], lambda p: ell(p, (0, .97, 0), (.192, .17, .135)), .04, 0))
    comps.append((S['JEANS'], lambda p: ell(p, (0, .865, 0), (.200, .135, .140)), .035, 0))
    # diržas
    def belt(p):
        ax, az = .204, .144
        d2 = (np.sqrt((p[:, 0] / ax) ** 2 + (p[:, 2] / az) ** 2) - 1.0) * min(ax, az)
        return np.maximum(d2, np.abs(p[:, 1] - .836) - .021)
    comps.append((S['BELT'], belt, .003, -.002))
    comps.append((S['METAL'], lambda p: rcone(p, (-.018, .836, .150), (.018, .836, .150), .015, .015) * 1.0, .004, -.004))
    # apykaklė
    def collar(p):
        q = p - V(0, 1.418, -.012)
        q = q * V(1, 1, .86)
        t = np.sqrt(q[:, 0] ** 2 + q[:, 2] ** 2) - .082
        return np.sqrt(t * t + (q[:, 1] * 1.0) ** 2) - .016
    comps.append((S['SHIRT'], collar, .006, -.003))
    for sx in (-1, 1):
        comps.append((S['SHIRT'], lambda p, sx=sx: rcone(p, (sx * .045, 1.425, .078), (sx * .025, 1.355, .10), .012, .010), .006, -.003))
    # kaklo pagrindas (kad nebūtų skylės po apykakle)
    comps.append((S['SKIN'], lambda p: rcone(p, (0, 1.36, -.005), (0, 1.52, 0), .074, .066), .02, 0))
    part = Part(comps, k=.03)

    def colorfn(p, n, lab):
        x, y, z = p[:, 0], p[:, 1], p[:, 2]
        lab = lab.copy()
        # shirt / jeans by height
        sh = (lab == MAT['SHIRT']) | (lab == MAT['JEANS'])
        lab = np.where(sh & (y > .853), MAT['SHIRT'], np.where(sh, MAT['JEANS'], lab))
        col = np.zeros((len(p), 3))
        for m, c in C.items():
            col[lab == m] = c
        ang = np.arctan2(x / .22, z / .15)
        phU = ang / (2 * np.pi) * 20
        phV = y / .047
        pl = plaid(phU, phV, p)
        ms = lab == MAT['SHIRT']
        col[ms] = pl[ms]
        # sagų juostelė ir sagos (centre)
        plac = ms & (np.abs(x) < .011) & (z > 0) & (y > .86) & (y < 1.39)
        col[plac] = col[plac] * .55 + V(.25, .38, .60) * .45
        for i in range(6):
            yy = .90 + i * .074
            btn = ms & (np.hypot(x, y - yy) < .0085) & (z > 0)
            col[btn] = V(.92, .93, .95)
        # kišenės kontūras
        for sx in (-1, 1):
            cx, cy = sx * .095, 1.275
            inside = (np.abs(x - cx) < .052) & (np.abs(y - cy) < .052) & (z > 0)
            edge = ms & inside & ((np.abs(np.abs(x - cx) - .05) < .0032) | (np.abs(y - (cy - .05)) < .0032) | (np.abs(y - (cy + .027)) < .0028))
            col[edge] = col[edge] * .65 + V(.2, .3, .5) * .35
            fl = ms & inside & (y > cy + .027)
            col[fl] = col[fl] * .93
        # V iškirptė – oda
        vneck = ms & (z > 0) & (y > 1.335) & (np.abs(x) < (y - 1.335) * .5 + .010)
        col[vneck] = C[MAT['SKIN']]
        # džinsų blukimas / siūlės
        mj = lab == MAT['JEANS']
        col[mj] = col[mj] * (0.96 + 0.08 * hashn(p)[mj][:, None])
        # odinio dirželio klostė
        mb = lab == MAT['BELT']
        col[mb] = col[mb] * (0.9 + .2 * smoothstep(-1, 1, np.sin(y[mb] * 400)))[:, None]
        # kaklelio šešėlis
        return finish(col, p, .02)
    return part, colorfn

# ================================================================== GALVA + KAKLAS
def build_head():
    S = MAT
    c = []
    c.append((S['SKIN'], lambda p: ell(p, (0, 1.665, -.005), (.081, .106, .098)), None, 0))
    for sx in (-1, 1):
        c.append((S['SKIN'], lambda p, sx=sx: rcone(p, (sx * .070, 1.628, -.005), (sx * .020, 1.555, .062), .030, .024), .025, 0))
        c.append((S['SKIN'], lambda p, sx=sx: ell(p, (sx * .055, 1.628, .045), (.032, .036, .03)), .02, 0))  # skruostai
        c.append((S['SKIN'], lambda p, sx=sx: ell(p, (sx * .083, 1.645, -.003), (.010, .031, .019)), .008, -.001))  # ausys
        c.append((S['SKIN'], lambda p, sx=sx: ell(p, (sx * .014, 1.618, .106), (.011, .0085, .010)), .008, 0))  # šnervės
        c.append((S['SKIN'], lambda p, sx=sx: rcone(p, (sx * .020, 1.693, .084), (sx * .056, 1.690, .070), .0125, .011), .012, 0))  # antakių lankai
    c.append((S['SKIN'], lambda p: ell(p, (0, 1.600, .045), (.062, .062, .062)), .03, 0))
    c.append((S['SKIN'], lambda p: ell(p, (0, 1.552, .068), (.026, .020, .024)), .018, 0))  # smakras
    c.append((S['SKIN'], lambda p: rcone(p, (0, 1.673, .090), (0, 1.629, .109), .008, .0125), .012, 0))  # nosis
    c.append((S['SKIN'], lambda p: ell(p, (0, 1.623, .116), (.0135, .012, .0125), ), .008, 0))
    c.append((S['SKIN'], lambda p: ell(p, (0, 1.589, .0895), (.024, .0075, .011)), .006, 0))  # lūpos
    c.append((S['SKIN'], lambda p: ell(p, (0, 1.574, .089), (.021, .0085, .012)), .006, 0))
    c.append((S['SKIN'], lambda p: rcone(p, (0, 1.36, -.004), (0, 1.535, .004), .074, .064), .03, 0))  # kaklas
    for sx in (-1, 1):  # kaklo raumenys
        c.append((S['SKIN'], lambda p, sx=sx: rcone(p, (sx * .050, 1.40, .01), (sx * .030, 1.50, -.01), .026, .02), .02, 0))
    # plaukai
    def hair(p):
        e = ell(p, (0, 1.674, -.011), (.0875, .1135, .1065))
        ymin = 1.735 - 1.2 * np.clip(.065 - p[:, 2], 0, .25)
        ymin = np.where((np.abs(p[:, 0]) > .06) & (p[:, 2] > -.025), np.minimum(ymin, 1.640), ymin)
        return np.maximum(e, ymin - p[:, 1])
    c.append((S['HAIR'], hair, .004, 0.001))
    # kepurė (atvirkščiai)
    def crown(p):
        e = ell(p, (0, 1.722, -.012), (.1005, .085, .115))
        ylow = 1.718 - .42 * np.clip(.02 - p[:, 2], 0, .2)
        return np.maximum(e, ylow - p[:, 1])
    c.append((S['CAP'], crown, .003, -.001))
    def brim(p):
        q = p - V(0, 1.668, -.175)
        q = rotx(q, np.deg2rad(-8))
        q[:, 1] = q[:, 1] + 3.0 * q[:, 0] ** 2
        return ell(q, (0, 0, 0), (.078, .0065, .072)) * 0.9
    c.append((S['CAPEDGE'], brim, .006, -.002))
    c.append((S['CAPEDGE'], lambda p: ell(p, (0, 1.806, -.012), (.011, .008, .011)), .004, -.001))
    part = Part(c, k=.012)

    def colorfn(p, n, lab):
        x, y, z = p[:, 0], p[:, 1], p[:, 2]
        col = np.zeros((len(p), 3))
        for m, cc in C.items():
            col[lab == m] = cc
        # kaklas po apykakle: marškinių apykaklė nuspalvinta torso mesh (čia tik oda)
        skin = lab == MAT['SKIN']
        # veido šešėliai / skruostų raudonis
        col[skin] = col[skin] * (1 + .0 * y[skin, None])
        cheek = skin & (z > .03) & (np.hypot(np.abs(x) - .055, y - 1.615) < .03)
        col[cheek] = col[cheek] * .9 + V(.86, .50, .40) * .10
        # akys
        for sx in (-1, 1):
            ex, ey = sx * .0345, 1.667
            dx, dy = (x - ex), (y - ey)
            f = skin & (z > .05)
            white = f & ((dx / .0125) ** 2 + (dy / .0075) ** 2 < 1)
            col[white] = V(.93, .90, .87)
            iris = f & ((dx / .0062) ** 2 + (dy / .0068) ** 2 < 1)
            col[iris] = V(.30, .20, .13)
            pup = f & ((dx / .0030) ** 2 + (dy / .0035) ** 2 < 1)
            col[pup] = V(.03, .03, .03)
            lid = f & ((dx / .0145) ** 2 + ((dy - .0045) / .0072) ** 2 < 1) & ~white & (dy > .004)
            col[lid] = col[lid] * .72
            low = f & ((dx / .0125) ** 2 + ((dy + .0072) / .0036) ** 2 < 1) & ~white & (dy < -.006)
            col[low] = col[low] * .88
            # antakis
            bx = np.abs(x) - .015
            browc = 1.6935 + .22 * np.maximum(np.abs(x) - .028, 0) * (1.0)
            brow = f & (bx > 0) & (np.abs(x) < .058) & (np.abs(y - (1.690 + .17 * (np.abs(x) - .03))) < .0042) & (np.sign(x) == sx)
            col[brow] = col[brow] * .25 + C[MAT['HAIR']] * .75
        # burna
        mouth = skin & (z > .07) & (np.abs(x) < .023) & (np.abs(y - (1.5815 + 0.0007 * (np.abs(x) / .02) ** 2 * 6)) < .0013)
        col[mouth] = V(.40, .22, .20)
        up = skin & (z > .07) & (np.abs(x) < .024) & (y > 1.582) & (y < 1.598)
        col[up] = col[up] * .85 + V(.66, .38, .34) * .15
        lo = skin & (z > .07) & (np.abs(x) < .021) & (y < 1.581) & (y > 1.565)
        col[lo] = col[lo] * .82 + V(.70, .40, .36) * .18
        # šnervių šešėliai
        nos = skin & (z > .09) & (np.hypot(np.abs(x) - .013, y - 1.617) < .0065) & (n[:, 2] < .5)
        col[nos] = col[nos] * .55
        # smakro ir žandikaulio šešėlis (po smakru)
        under = skin & (n[:, 1] < -.5) & (y < 1.58)
        col[under] = col[under] * .8
        # ausų vidus
        ear = skin & (np.abs(x) > .085) & (np.abs(z) < .02)
        col[ear] = col[ear] * .93
        # miegas po akimis ir „strnguiai“ (lengvas šešėlis ant žandikaulio)
        stub = skin & (z > -.02) & (y < 1.60) & (y > 1.53) & (np.abs(x) < .075) & (n[:, 1] < .2)
        col[stub] = col[stub] * .93
        # plaukų atspalviai
        h = lab == MAT['HAIR']
        col[h] = col[h] * (.7 + .6 * hashn(p, 800.0)[h][:, None])
        # kepurės tekstūra
        cp = lab == MAT['CAP']
        seam = cp & (np.abs(np.sin((np.arctan2(x, z + .012)) * 3)) < .015)
        col[seam] = col[seam] * .8
        return finish(col, p, .015)
    return part, colorfn

# ================================================================== RANKA
def build_arm(s):
    S = MAT
    # sąnarių taškai (pivot-lokalūs)
    sh = (0, -.005, 0)
    el = (.014 * s, -.325, .014)
    wr = (.034 * s, -.575, .068)
    c = []
    c.append((S['SHIRT'], lambda p: ell(p, (0, -.02, 0), (.078, .082, .080)), None, 0))
    c.append((S['SHIRT'], lambda p: rcone(p, (0, -.03, 0), (.010 * s, -.300, .012), .076, .067), .02, 0))
    # atraitoto rankovės rankogalis
    c.append((S['SHIRT'], lambda p: rcone(p, (.0105 * s, -.292, .0125), (.0145 * s, -.345, .0145), .0745, .0765), .008, -.002))
    # dilbis
    c.append((S['SKIN'], lambda p: rcone(p, (.0138 * s, -.335, .0135), wr, .0615, .0415), .02, 0))
    c.append((S['SKIN'], lambda p: ell(p, (.020 * s, -.40, .028), (.052, .080, .056)), .03, 0))  # dilbio raumuo
    # plaštaka
    ang = np.deg2rad(-14.0)  # nuolydis pirmyn
    def hand_pt(u, v, w):
        h = rotx(V(u, v, w)[None, :], -ang)[0]
        return V(*wr) + h
    palm_c = hand_pt(-.004 * s, -.052, 0.004)
    def palm(p):
        q = rotx(p - palm_c, ang)
        return ell(q, (0, 0, 0), (.019, .052, .043))
    c.append((S['SKIN'], palm, .012, 0))
    c.append((S['SKIN'], lambda p: ell(p, tuple(hand_pt(0, -.012, 0)), (.034, .03, .036)), .02, 0))  # riešas
    fingers = [(.030, .088, .0), (.010, .097, .004), (-.010, .090, .008), (-.029, .070, .014)]
    for (w, ln, curl) in fingers:
        a = hand_pt(-.002 * s, -.095, w)
        m = hand_pt(-.011 * s, -.095 - ln * .52, w + .002)
        t = hand_pt(-.024 * s, -.095 - ln * .88, w + .003)
        c.append((S['SKIN'], lambda p, a=a, m=m: rcone(p, tuple(a), tuple(m), .0098, .0088), .005, 0))
        c.append((S['SKIN'], lambda p, m=m, t=t: rcone(p, tuple(m), tuple(t), .0088, .0075), .004, 0))
    # nykštys
    a = hand_pt(-.004 * s, -.030, .036); m = hand_pt(-.014 * s, -.062, .052); t = hand_pt(-.020 * s, -.088, .056)
    c.append((S['SKIN'], lambda p: rcone(p, tuple(a), tuple(m), .0135, .0105), .008, 0))
    c.append((S['SKIN'], lambda p: rcone(p, tuple(m), tuple(t), .0105, .0088), .004, 0))
    # laikrodis (tik kairė = s<0)
    if s < 0:
        e0 = V(*el); w0 = V(*wr)
        def axp(t): return e0 + (w0 - e0) * t
        r_at = lambda t: .0615 + (.0415 - .0615) * t
        t0 = .80
        c.append((S['WATCH'], lambda p: rcone(p, tuple(axp(.77)), tuple(axp(.835)), r_at(.8) + .0045, r_at(.8) + .0045), .003, -.003))
        fc = axp(.80) + V(s * (r_at(.8) + .005), 0, 0)
        c.append((S['WATCH'], lambda p: ell(p, tuple(fc), (.0075, .020, .020)), .004, -.004))
        c.append((S['METAL'], lambda p: ell(p, tuple(fc + V(s * .004, 0, 0)), (.0045, .0165, .0165)), .002, -.006))
    part = Part(c, k=.015)

    def colorfn(p, n, lab):
        x, y, z = p[:, 0], p[:, 1], p[:, 2]
        col = np.zeros((len(p), 3))
        for m_, cc in C.items():
            col[lab == m_] = cc
        ms = lab == MAT['SHIRT']
        ang_ = np.arctan2(x - .010 * s, z - .010)
        phU = ang_ / (2 * np.pi) * 10
        phV = y / .047
        pl = plaid(phU, phV, p)
        col[ms] = pl[ms]
        # rankogalio klostė – tamsesnė juostelė
        roll = ms & (y < -.288) & (y > -.352)
        fold = roll & (np.abs(y + .318) < .004)
        col[roll] = col[roll] * .94
        col[fold] = col[fold] * .72
        # raukšlės alkūnėje ir plaštakoje
        sk = lab == MAT['SKIN']
        # venos – šviesesnės/tamsesnės dėmės dilbyje
        vein = sk & (y < -.38) & (y > -.57) & (np.abs(x * s - .052) < .0035 + .003 * np.sin(y * 40))
        col[vein] = col[vein] * .93 + V(.55, .50, .55) * .07
        # nagai
        nails = sk & (y < -.60) & (z > .035) & (n[:, 2] > .55)
        # plaštakos kiaušinis – lengvas šešėlis tarp pirštų
        tipshade = sk & (y < -.66)
        col[tipshade] = col[tipshade] * .95
        return finish(col, p, .02)
    return part, colorfn

# ================================================================== KOJA
def build_leg(s):
    S = MAT
    c = []
    c.append((S['JEANS'], lambda p: ell(p, (0, -.105, 0), (.096, .085, .096)), None, 0))
    c.append((S['JEANS'], lambda p: rcone(p, (0, -.07, 0), (0, -.43, .012), .099, .068), .03, 0))
    c.append((S['JEANS'], lambda p: rcone(p, (0, -.43, .012), (0, -.805, -.004), .066, .051), .03, 0))
    c.append((S['JEANS'], lambda p: ell(p, (0, -.58, -.02), (.060, .105, .062)), .03, 0))  # blauzda
    c.append((S['JEANS'], lambda p: rcone(p, (0, -.770, -.004), (0, -.815, -.004), .060, .066), .005, -.002))  # atalong
    # batas
    c.append((S['BOOT'], lambda p: rcone(p, (0, -.745, -.006), (0, -.850, .012), .058, .062), .01, 0))
    c.append((S['BOOT'], lambda p: rcone(p, (0, -.845, -.040), (0, -.855, .105), .054, .058), .02, 0))
    c.append((S['BOOT'], lambda p: rcone(p, (0, -.855, .105), (0, -.862, .195), .058, .048), .02, 0))
    def sole(p):
        q = p.copy(); q[:, 1] = (q[:, 1] + .878) * 2.3
        return rcone(q, (0, 0, -.058), (0, 0, .215), .063, .055) / 1.0
    c.append((S['SOLE'], sole, .005, -.004))
    part = Part(c, k=.02)

    def colorfn(p, n, lab):
        x, y, z = p[:, 0], p[:, 1], p[:, 2]
        col = np.zeros((len(p), 3))
        for m_, cc in C.items():
            col[lab == m_] = cc
        j = lab == MAT['JEANS']
        # džinsų pluošto atspalviai
        wob = (0.94 + 0.12 * hashn(p, 500.0))[:, None]
        col[j] = col[j] * wob[j]
        # priekinė šlaunų išblukimo zona ir kelių
        fade = j & (n[:, 2] > .3) & (y < -.08) & (y > -.40)
        col[fade] = col[fade] * .92 + V(.30, .46, .64) * .08
        knee = j & (n[:, 2] > .25) & (np.abs(y + .43) < .045)
        col[knee] = col[knee] * .88 + V(.35, .52, .70) * .12
        # išorinė siūlė
        seam = j & (n[:, 0] * s > .93) & (y < -.05)
        col[seam] = col[seam] * .7 + V(.50, .62, .76) * .3
        inner = j & (n[:, 0] * s < -.93) & (y < -.05)
        col[inner] = col[inner] * .8 + V(.42, .55, .70) * .2
        # kišenė / klubo apačia
        # atlankas
        hem = j & (y < -.775)
        col[hem] = col[hem] * .85
        # batų raišteliai
        b = lab == MAT['BOOT']
        laces = b & (np.abs(x) < .024) & (y > -.866) & (z > -.012) & (z < .16) & ((((y * .5 + z * 1.0) / .0125) % 1) < .38) & ((n[:, 2] > .15) | (n[:, 1] > .3))
        col[laces] = V(.58, .57, .55)
        tongue = b & (np.abs(x) < .018) & (y > -.866) & (z > -.012) & (z < .16)
        col[tongue & ~laces] = V(.14, .14, .15)
        # odos atspalvis
        col[b & ~laces & ~tongue] = col[b & ~laces & ~tongue] * (.9 + .3 * hashn(p, 400.0)[b & ~laces & ~tongue][:, None])
        # aulo kantas
        cuff = b & (y > -.80)
        col[cuff] = V(.16, .16, .17)
        return finish(col, p, .02)
    return part, colorfn

# ================================================================== GLB
def srgb_to_lin_u8(col):
    lin = np.clip(col, 0, 1) ** 2.2
    a = np.concatenate([lin, np.ones((len(lin), 1))], axis=1)
    return (a * 255 + .5).astype(np.uint8)

def write_glb(meshes, path):
    bin_chunks = []; accessors = []; views = []; gmeshes = []; nodes = []
    off = 0
    def add_view(b, target):
        nonlocal off
        pad = (-len(b)) % 4
        views.append(dict(buffer=0, byteOffset=off, byteLength=len(b), target=target))
        bin_chunks.append(b + b'\0' * pad)
        off += len(b) + pad
        return len(views) - 1
    for name, (v, f, col) in meshes.items():
        vi = add_view(v.tobytes(), 34962)
        accessors.append(dict(bufferView=vi, componentType=5126, count=len(v), type='VEC3',
                              min=v.min(0).tolist(), max=v.max(0).tolist()))
        a_pos = len(accessors) - 1
        ci = add_view(srgb_to_lin_u8(col).tobytes(), 34962)
        accessors.append(dict(bufferView=ci, componentType=5121, normalized=True, count=len(v), type='VEC4'))
        a_col = len(accessors) - 1
        idx = f.astype(np.uint32).ravel()
        ii = add_view(idx.tobytes(), 34963)
        accessors.append(dict(bufferView=ii, componentType=5125, count=len(idx), type='SCALAR'))
        a_idx = len(accessors) - 1
        gmeshes.append(dict(name=name, primitives=[dict(attributes=dict(POSITION=a_pos, COLOR_0=a_col), indices=a_idx, mode=4)]))
        nodes.append(dict(name=name, mesh=len(gmeshes) - 1))
    gltf = dict(asset=dict(version='2.0', generator='build_cruiser gen_player.py'),
                scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes,
                meshes=gmeshes, accessors=accessors, bufferViews=views,
                buffers=[dict(byteLength=off)])
    js = json.dumps(gltf, separators=(',', ':')).encode()
    js += b' ' * ((-len(js)) % 4)
    binb = b''.join(bin_chunks)
    total = 12 + 8 + len(js) + 8 + len(binb)
    with open(path, 'wb') as fh:
        fh.write(struct.pack('<4sII', b'glTF', 2, total))
        fh.write(struct.pack('<I4s', len(js), b'JSON')); fh.write(js)
        fh.write(struct.pack('<I4s', len(binb), b'BIN\0')); fh.write(binb)

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'player.glb'
    meshes = {}
    print('torso'); p, cf = build_torso()
    meshes['torso'] = mesh_from(p, (-.30, .76, -.21), (.30, 1.50, .21), .0095, cf)
    print('head'); p, cf = build_head()
    meshes['head'] = mesh_from(p, (-.13, 1.36, -.29), (.13, 1.84, .15), .0050, cf)
    hv = meshes['head'][0]; hc = np.array([0, 1.50, 0], dtype=np.float32)
    meshes['head'] = ((hc + (hv - hc) * 1.12 + np.array([0, -.022, 0], dtype=np.float32)).astype(np.float32), meshes['head'][1], meshes['head'][2])
    for s, nm in ((-1, 'L'), (1, 'R')):
        print('arm', nm); p, cf = build_arm(s)
        meshes['arm_' + nm] = mesh_from(p, (-.13 if s < 0 else -.13, -.80, -.12), (.13, .12, .17), .0066, cf)
    for s, nm in ((-1, 'L'), (1, 'R')):
        print('leg', nm); p, cf = build_leg(s)
        meshes['leg_' + nm] = mesh_from(p, (-.14, -.935, -.14), (.14, .12, .27), .0078, cf)
    for k, (v, f, c) in meshes.items():
        print(k, len(v), 'verts', len(f), 'tris')
    write_glb(meshes, out)
    np.savez('/home/claude/meshes.npz', **{k + '_v': m[0] for k, m in meshes.items()},
             **{k + '_f': m[1] for k, m in meshes.items()}, **{k + '_c': m[2] for k, m in meshes.items()})
    print('wrote', out)
