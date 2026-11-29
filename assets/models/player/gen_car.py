#!/usr/bin/env python3
"""BUILD CRUISER - visureigio (Land Cruiser 100 tipo) modelio generatorius.
Glotnus kėbulas (SDF + marching cubes), spalvos įkeptos į viršūnes. Be logotipų ir numerių.
Išvestis: landcruiser.glb  (Y aukštyn, priekis į +Z, ratai ties y=0.395)
Dalys:
  paintUp_i / paintLo_i  - dažomos dalys (medžiaga su spalva iš JS paletės)
  trim_i                 - stiklas, plastikas, chromas, žibintai (spalvos viršūnėse)
  wheel                  - vienas ratas (4 kopijos), ašis X, ratlankis į +X
"""
import json, struct, sys
import numpy as np
from skimage.measure import marching_cubes
from gen_player import L, V, smin, smoothstep, hashn, ell, rcone

WHEEL_R = 0.395
WHEEL_Y = 0.40
WHEEL_Z = 1.43
WHEEL_X = 0.80

def smax(a, b, k): return -smin(-a, -b, k)

def rbox(p, c, h, r):
    q = np.abs(p - np.asarray(c, dtype=np.float64)) - (np.asarray(h, dtype=np.float64) - r)
    return L(np.maximum(q, 0)) + np.minimum(q.max(axis=1), 0) - r

NS = np.array([0.0, 0.581, 0.814])  # priekinio stiklo plokštumos normalė
def s_fn(y, z): return (y - 1.10) * 0.581 + (z - 1.04) * 0.814
def u_fn(y, z): return (y - 1.10) * 0.814 - (z - 1.04) * 0.581

WIN_Z = [(0.09, 0.92), (-0.90, -0.06), (-1.66, -1.06)]

# ------------------------------------------------------------------ KĖBULAS
def car_sdf(p):
    y = p[:, 1]; z = p[:, 2]; ax = np.abs(p[:, 0])
    q = p.copy(); q[:, 0] = ax
    d = rbox(q, (0, .70, 0), (.955, .40, 2.38), .13)
    # kabina su nežymiu siaurėjimu į viršų
    qc = q.copy()
    t = np.clip((y - 1.08) / .72, 0, 1)
    qc[:, 0] = ax / (1 - .055 * t)
    cab = rbox(qc, (0, 1.43, -.60), (.885, .37, 1.70), .16)
    cab = smax(cab, s_fn(y, z), .05)           # nuožulnus priekinis stiklas
    d = smin(d, cab, .06)
    # buferiai ir slenksčiai
    d = smin(d, rbox(q, (0, .52, 2.33), (.975, .23, .15), .10), .04)
    d = smin(d, rbox(q, (0, .52, -2.33), (.975, .23, .15), .10), .04)
    d = smin(d, rbox(q, (.945, .37, -.10), (.05, .04, 1.30), .03), .03)
    # ratų arkos
    for zc in (WHEEL_Z, -WHEEL_Z):
        arch = np.maximum(np.hypot(y - WHEEL_Y, z - zc) - .505, .58 - ax)
        d = smax(d, -arch, .03)
    # radiatoriaus grotelių nišoje ir groteliu juostos
    d = smax(d, -rbox(q, (0, .90, 2.50), (.44, .10, .17), .03), .012)
    for yb in (.835, .895, .955):
        d = smin(d, rbox(q, (0, yb, 2.355), (.415, .016, .03), .01), .006)
    # žibintų nišos ir lęšiai (dvigubi apvalūs žibintai)
    d = smax(d, -rbox(q, (.70, .925, 2.50), (.205, .115, .17), .04), .012)
    d = smin(d, ell(q, (.605, .925, 2.335), (.068, .085, .05)), .01)
    d = smin(d, ell(q, (.78, .925, 2.335), (.068, .085, .05)), .01)
    # buferio angos (oro įsiurbimas, rūko žibintai)
    d = smax(d, -rbox(q, (0, .50, 2.52), (.42, .045, .10), .02), .01)
    d = smax(d, -rbox(q, (.74, .52, 2.55), (.11, .05, .10), .02), .01)
    # šoniniai langai (įleisti)
    for z0, z1 in WIN_Z:
        win = rbox(qc, (.95, 1.40, (z0 + z1) / 2), (.078, .225, (z1 - z0) / 2), .03)
        d = smax(d, -win, .008)
    # priekinis stiklas (įleistas)
    u = u_fn(y, z)
    ws = np.maximum.reduce([-(s_fn(y, z) + .012), ax - .79, u - .80, .06 - u])
    d = smax(d, -ws, .008)
    # galinis langas
    rw = np.maximum.reduce([z + 2.288, ax - .74, y - 1.655, 1.205 - y])
    d = smax(d, -rw, .008)
    # stogo bėgeliai
    d = smin(d, rcone(q, (.62, 1.85, -1.70), (.62, 1.85, .50), .022, .022), .012)
    for zp in (-1.62, -.60, .32):
        d = smin(d, rcone(q, (.62, 1.78, zp), (.62, 1.845, zp), .028, .022), .01)
    # veidrodėliai
    d = smin(d, rcone(q, (.88, 1.16, .88), (1.0, 1.22, .84), .02, .02), .01)
    d = smin(d, rbox(q, (1.03, 1.24, .84), (.045, .09, .075), .03), .02)
    # durų rankenos
    for zh in (.22, -.76):
        d = smin(d, rbox(q, (.965, 1.02, zh), (.02, .018, .075), .014), .008)
    return d

def car_color(p, n):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]
    ax = np.abs(x); nx, ny, nz = n[:, 0], n[:, 1], n[:, 2]
    N = len(p)
    col = np.ones((N, 3)); grp = np.zeros(N, dtype=int)
    def setc(m, c, g=2):
        col[m] = c; grp[m] = g
    grp[y < .60] = 1
    # apatinė juostelė
    setc((ax > .9) & (np.abs(y - .655) < .022) & (np.abs(nx) > .6), (.62, .62, .62))
    # slenksčių viršus
    setc((ax > .93) & (y > .30) & (y < .47) & (ny > .6) & (np.abs(z + .1) < 1.31), (.12, .12, .12))
    # apačia
    setc((ny < -.35) & (y < .65), (.04, .04, .04))
    # ratų arkos – tamsios
    for zc in (WHEEL_Z, -WHEEL_Z):
        setc((np.hypot(y - WHEEL_Y, z - zc) < .548) & (ax > .55), (.02, .02, .02))
    # bamperių detalės
    setc((z > 2.22) & (y < .40), (.10, .10, .10))
    setc((z < -2.22) & (y < .40), (.10, .10, .10))
    setc((z > 2.40) & (ax < .42) & (np.abs(y - .50) < .045), (.02, .02, .02))
    setc((z > 2.40) & (ax > .62) & (ax < .86) & (np.abs(y - .52) < .048), (.82, .80, .62))
    setc((z < -2.2) & (y > .66) & (y < .80) & (ny > .6), (.10, .10, .10))
    # grotelės
    rec = (ax < .455) & (y > .785) & (y < 1.015)
    setc((z > 2.33) & (ax < .485) & (y > .765) & (y < 1.035) & ~rec, (.70, .70, .72))
    setc((z > 2.28) & rec, (.035, .035, .035))
    for yb in (.835, .895, .955):
        setc((z > 2.30) & (ax < .43) & (np.abs(y - yb) < .0165) & (nz > .3), (.74, .74, .76))
    # žibintai
    H = (z > 2.30) & (ax > .49) & (ax < .915) & (y > .79) & (y < 1.06)
    setc(H, (.60, .64, .68))
    for cx in (.605, .78):
        rr = np.hypot(ax - cx, y - .925)
        setc(H & (rr < .064), (.30, .31, .33))
        setc(H & (rr < .024), (.93, .91, .82))
    setc(H & (ax > .852) & (y < .90), (.95, .50, .10))
    # šoniniai langai
    side = (ax > .82) & (ax < .93) & (y > 1.12) & (y < 1.72) & (np.abs(nx) > .5)
    inwin = np.zeros(N, dtype=bool)
    for z0, z1 in WIN_Z:
        inwin |= (z > z0) & (z < z1)
    sglass = side & inwin & (ax < .885) & (y > 1.175) & (y < 1.635)
    setc(side & ~sglass & (y < 1.64) & (z > -1.74) & (z < 1.0), (.07, .07, .07))
    setc(sglass, (.05, .07, .10))
    # priekinis stiklas
    sv, uv = s_fn(y, z), u_fn(y, z)
    nsd = n @ NS
    wglass = (np.abs(sv + .012) < .02) & (ax < .79) & (uv > .06) & (uv < .81) & (nsd > .8)
    setc((np.abs(sv) < .05) & (ax < .885) & (uv > -.02) & (uv < .86) & (nsd > .6), (.06, .06, .06))
    setc(wglass, (.05, .07, .10))
    # galinis stiklas
    rglass = (np.abs(z + 2.288) < .02) & (ax < .74) & (y > 1.205) & (y < 1.655) & (nz < -.8)
    setc((z < -2.27) & (ax < .82) & (y > 1.15) & (y < 1.74) & (nz < -.6), (.06, .06, .06))
    setc(rglass, (.05, .07, .10))
    glass = sglass | wglass | rglass
    # atspindys ant stiklo
    t = np.clip((y - 1.16) / .5, 0, 1)
    gc = np.stack([.05 + .10 * t * t, .07 + .13 * t * t, .10 + .17 * t * t], axis=1)
    streak = (((y * 1.0 + (z + x * .5) * .7) / .38) % 1.0 < .16)[:, None] * .045
    col[glass] = np.clip(gc[glass] + streak[glass], 0, 1)
    # stogo bėgeliai
    setc((y > 1.815) & (np.abs(ax - .62) < .06) & (z > -1.78) & (z < .62), (.12, .11, .10))
    # veidrodėliai
    M = (ax > .96) & (y > 1.13) & (y < 1.40) & (z > .74) & (z < .96)
    setc(M & (nz < -.6), (.12, .16, .20))
    setc((ax > .875) & (ax < .97) & (y < 1.27) & (y > 1.12) & (z > .78) & (z < .93), (.09, .09, .09))
    # rankenos
    setc((ax > .957) & (np.abs(y - 1.02) < .03) & ((np.abs(z - .22) < .085) | (np.abs(z + .76) < .085)), (.74, .74, .72))
    # galiniai žibintai
    setc((ax > .76) & (ax < .96) & (y > .86) & (y < 1.42) & (z < -2.25) & ~glass, (.58, .04, .04))
    # durų siūlės
    for zl in (1.02, .02, -.98):
        m = (ax > .935) & (y > .62) & (y < 1.09) & (np.abs(z - zl) < .0075) & (np.abs(nx) > .6)
        col[m] *= .5
    # lengvas triukšmas
    noise = (.975 + .05 * hashn(p, 210.0))[:, None]
    col = np.clip(col * noise, 0, 1)
    return col, grp

# ------------------------------------------------------------------ RATAS (ašis X, ratlankis į +X)
def wheel_h(r, th):
    k = 5
    dth = np.abs(((th * k / (2 * np.pi)) % 1.0) - .5) * (2 * np.pi / k)
    w = .016 + .10 * np.clip(r - .05, 0, .2)
    mask = 1 - smoothstep(w - .006, w + .006, dth * r)
    lip = smoothstep(.176, .194, r)
    hub = 1 - smoothstep(.050, .072, r)
    return (.045 + .05 * mask) * (1 - lip) * (1 - hub) + .095 * lip + .105 * hub

def wheel_sdf(p):
    x = p[:, 0]; r = np.hypot(p[:, 1], p[:, 2]); th = np.arctan2(p[:, 2], p[:, 1])
    qx = np.abs(x) - (.1325 - .065)
    qr = np.abs(r - .300) - (.095 - .065)
    tire = L(np.stack([np.maximum(qx, 0), np.maximum(qr, 0)], 1)) + np.minimum(np.maximum(qx, qr), 0) - .065
    rim = np.maximum.reduce([x - wheel_h(r, th), r - .215, -x - .10])
    return smin(tire, rim, .008)

def wheel_color(p, n):
    x = p[:, 0]; y, z = p[:, 1], p[:, 2]
    r = np.hypot(y, z); th = np.arctan2(z, y)
    N = len(p)
    col = np.zeros((N, 3)) + (.06, .06, .065)
    # protektorius
    tread = (r > .35) & (np.abs(x) < .125)
    blocks = ((th * 18 / (2 * np.pi) + (x > 0) * .5) % 1.0 < .5)
    col[tread] = np.where(blocks[tread, None], (.075, .075, .08), (.045, .045, .05))
    groove = tread & ((np.abs(x) < .008) | (np.abs(np.abs(x) - .06) < .006))
    col[groove] = (.025, .025, .028)
    # ratlankis
    rimz = (r < .222) & (x > .03)
    col[rimz] = (.10, .10, .10)  # gilios nišos
    hx = wheel_h(r, th)
    spoke = rimz & (x > hx - .012) & (x > .07)
    col[spoke] = (.80, .78, .74)
    lip = rimz & (r > .186)
    col[lip] = (.70, .69, .66)
    hubm = rimz & (r < .06)
    col[hubm] = (.62, .62, .60)
    # varžtai
    for k in range(5):
        a = 2 * np.pi * k / 5 + .3
        m = rimz & (np.hypot(y - .042 * np.cos(a), z - .042 * np.sin(a)) < .0085) & (x > .08)
        col[m] = (.35, .35, .36)
    # šoninė guma šalia ratlankio – šiek tiek šviesesnė
    side = (r < .27) & (r > .215) & (np.abs(x) > .10)
    col[side] = col[side] + .015
    col = col * (.95 + .1 * hashn(p, 500.0))[:, None]
    return np.clip(col, 0, 1), np.zeros(N, dtype=int)

# ------------------------------------------------------------------ tinklelis
def build_mesh(fn, colorfn, lo, hi, vox, eps, chunk=500000):
    lo = np.array(lo, dtype=np.float64); hi = np.array(hi, dtype=np.float64)
    n = np.ceil((hi - lo) / vox).astype(int) + 1
    xs = lo[0] + np.arange(n[0]) * vox
    ys = lo[1] + np.arange(n[1]) * vox
    zs = lo[2] + np.arange(n[2]) * vox
    X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij')
    P = np.stack([X.ravel(), Y.ravel(), Z.ravel()], axis=-1)
    del X, Y, Z
    out = np.empty(len(P), np.float32)
    for i in range(0, len(P), chunk):
        out[i:i + chunk] = fn(P[i:i + chunk])
    del P
    verts, faces, _, _ = marching_cubes(out.reshape(n), 0.0, spacing=(vox, vox, vox))
    verts = verts + lo
    g = np.stack([fn(verts + V(eps, 0, 0)) - fn(verts - V(eps, 0, 0)),
                  fn(verts + V(0, eps, 0)) - fn(verts - V(0, eps, 0)),
                  fn(verts + V(0, 0, eps)) - fn(verts - V(0, 0, eps))], axis=-1)
    nrm = g / np.maximum(L(g)[:, None], 1e-9)
    col, grp = colorfn(verts, nrm)
    return verts.astype(np.float32), faces.astype(np.int64), nrm.astype(np.float32), col, grp

def split_mesh(v, f, nrm, col, grp, zcuts):
    """Padalina pagal Z juostas ir medžiagų grupes, kad kiekviena dalis tilptų į uint16."""
    tg = grp[f]
    g = np.where((tg[:, 0] == tg[:, 1]) | (tg[:, 0] == tg[:, 2]), tg[:, 0],
                 np.where(tg[:, 1] == tg[:, 2], tg[:, 1], 2))
    zc = v[f][:, :, 2].mean(1)
    band = np.digitize(zc, zcuts)
    out = {}
    names = ['paintUp', 'paintLo', 'trim']
    for b in range(len(zcuts) + 1):
        for gi in range(3):
            m = (band == b) & (g == gi)
            if not m.any(): continue
            ff = f[m]
            uniq, inv = np.unique(ff.ravel(), return_inverse=True)
            out['%s_%d' % (names[gi], b)] = (v[uniq], inv.reshape(-1, 3).astype(np.uint32), nrm[uniq], col[uniq])
    return out

# ------------------------------------------------------------------ GLB
def to_lin_u8(col):
    a = np.concatenate([np.clip(col, 0, 1) ** 2.2, np.ones((len(col), 1))], axis=1)
    return (a * 255 + .5).astype(np.uint8)

def write_glb(meshes, path):
    chunks = []; accessors = []; views = []; gmeshes = []; nodes = []
    off = 0
    def add_view(b, target):
        nonlocal off
        pad = (-len(b)) % 4
        views.append(dict(buffer=0, byteOffset=off, byteLength=len(b), target=target))
        chunks.append(b + b'\0' * pad)
        off += len(b) + pad
        return len(views) - 1
    for name, (v, f, nrm, col) in meshes.items():
        assert len(v) < 65535, (name, len(v))
        vi = add_view(v.astype(np.float32).tobytes(), 34962)
        accessors.append(dict(bufferView=vi, componentType=5126, count=len(v), type='VEC3',
                              min=v.min(0).tolist(), max=v.max(0).tolist()))
        a_pos = len(accessors) - 1
        n8 = np.concatenate([np.clip(np.round(nrm * 127), -127, 127), np.zeros((len(nrm), 1))], axis=1).astype(np.int8)
        ni = add_view(n8.tobytes(), 34962)
        accessors.append(dict(bufferView=ni, componentType=5120, normalized=True, count=len(v), type='VEC4'))
        a_nrm = len(accessors) - 1
        ci = add_view(to_lin_u8(col).tobytes(), 34962)
        accessors.append(dict(bufferView=ci, componentType=5121, normalized=True, count=len(v), type='VEC4'))
        a_col = len(accessors) - 1
        idx = f.astype(np.uint16).ravel()
        ii = add_view(idx.tobytes(), 34963)
        accessors.append(dict(bufferView=ii, componentType=5123, count=len(idx), type='SCALAR'))
        a_idx = len(accessors) - 1
        gmeshes.append(dict(name=name, primitives=[dict(attributes=dict(POSITION=a_pos, NORMAL=a_nrm, COLOR_0=a_col), indices=a_idx, mode=4)]))
        nodes.append(dict(name=name, mesh=len(gmeshes) - 1))
    gltf = dict(asset=dict(version='2.0', generator='build_cruiser gen_car.py'),
                scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes,
                meshes=gmeshes, accessors=accessors, bufferViews=views, buffers=[dict(byteLength=off)])
    js = json.dumps(gltf, separators=(',', ':')).encode()
    js += b' ' * ((-len(js)) % 4)
    binb = b''.join(chunks)
    total = 12 + 8 + len(js) + 8 + len(binb)
    with open(path, 'wb') as fh:
        fh.write(struct.pack('<4sII', b'glTF', 2, total))
        fh.write(struct.pack('<I4s', len(js), b'JSON')); fh.write(js)
        fh.write(struct.pack('<I4s', len(binb), b'BIN\0')); fh.write(binb)

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'landcruiser.glb'
    body_vox = float(sys.argv[2]) if len(sys.argv) > 2 else .019
    wheel_vox = float(sys.argv[3]) if len(sys.argv) > 3 else .0095
    print('body ...')
    v, f, n, c, g = build_mesh(car_sdf, car_color, (-1.05, .30, -2.55), (1.05, 1.88, 2.55), body_vox, .004)
    print(' verts', len(v), 'tris', len(f))
    meshes = split_mesh(v, f, n, c, g, [-.85, .85])
    print('wheel ...')
    wv, wf, wn, wc, _ = build_mesh(wheel_sdf, wheel_color, (-.15, -.41, -.41), (.15, .41, .41), wheel_vox, .002)
    print(' verts', len(wv), 'tris', len(wf))
    meshes['wheel'] = (wv, wf.astype(np.uint32), wn, wc)
    for k, m in meshes.items():
        print(k, len(m[0]), 'v', len(m[1]), 't')
    write_glb(meshes, out)
    np.savez('/home/claude/car_meshes.npz', **{k + '_v': m[0] for k, m in meshes.items()},
             **{k + '_f': m[1] for k, m in meshes.items()}, **{k + '_c': m[3] for k, m in meshes.items()},
             **{k + '_n': m[2] for k, m in meshes.items()})
    print('wrote', out)
