#!/usr/bin/env python3
"""
ciel_rose.py - Remplacement du ciel par un coucher de soleil + etalonnage "golden hour".

Usage (depuis le dossier du script) :
    python3 ciel_rose.py analyse   # mouvement camera + detourage du ciel (mis en cache dans work/)
    python3 ciel_rose.py preview   # comparaisons avant/apres PNG (0, 2, 4, 6, 9 s) + zooms
    python3 ciel_rose.py render    # rendu final (meme format que l'original, audio copie)

Le fichier d'origine n'est jamais modifie : il est seulement lu.
Le ciel n'est PAS copie depuis la reference : il est genere de facon procedurale
(bruit fractal, perspective d'une couche nuageuse) avec la palette extraite de la reference.
"""

# =============================================================================
#                              REGLAGES PRINCIPAUX
# =============================================================================
INPUT = 'ARRIVÉ_FACADE_EFFICITY_A_MODIF_COULEUR_CIEL.mp4'
REFERENCE = 'ciel_reference.png'
OUTPUT = 'ARRIVEE_FACADE_EFFICITY_CIEL_ROSE.mp4'
WORK = 'work'
CRF = 16
PRESET = 'slow'

# --- Couleurs du ciel (RGB 0-255) : palette extraite de ciel_reference.png -----
SKY_COLORS = dict(
    bg_high=(165, 185, 212),       # bleu lavande pale (haut du ciel)
    bg_low=(198, 194, 210),        # lavande grise (milieu)
    horizon_glow=(240, 204, 184),  # lueur peche vers l'horizon
    cloud_peach=(245, 184, 150),   # nuages peche / orange (eclaires)
    cloud_glow=(252, 200, 160),    # liseres les plus lumineux
    cloud_salmon=(230, 160, 142),  # saumon
    cloud_coral=(224, 138, 126),   # rose corail (nuages denses)
    cloud_rose=(214, 172, 166),    # rose poudre (nuages fins)
    cloud_mauve=(184, 138, 146),   # ombres mauves
)

# --- Forme du ciel -----------------------------------------------------------
SKY = dict(
    SEED=7,               # change la disposition des nuages
    HORIZON_Y=640.0,      # position de l'horizon (px) dans l'image de depart
    ELEV_TOP=21.0,        # elevation (deg) consideree comme "haut du ciel" pour les degrades
    CLOUD_ANGLE=35.0,     # orientation des bandes (35 = diagonale montante vers la droite)
    CLOUD_SCALE=2.4,      # taille des nuages
    STRETCH=3.0,          # etirement des bandes
    WARP=1.0,             # deformation organique
    DETAIL=0.22, PUFF=0.30, BUMP=0.35, WISPS=0.12,
    SOFT=0.95,            # douceur des bords des nuages
    COVER_LOW=0.35,       # couverture nuageuse pres de l'horizon
    COVER_HIGH=0.25,      # couverture nuageuse en haut
    CLOUD_OPACITY=0.96,
    MAUVE=0.55,           # intensite des ombres mauves
    WARM_VARIATION=0.55,  # variation peche <-> corail d'un nuage a l'autre
    GLOW_WIDTH=0.28, GLOW_ADD=(14, 6, 0),
    DRIFT_PX_S=3.0,       # derive lente des nuages (px/s environ, en haut de l'image)
)

# --- Etalonnage "golden hour" de toute l'image ---------------------------------
GRADE = dict(
    INTENSITY=1.0,            # 0 = image d'origine, 1 = etalonnage complet
    EXPOSURE_EV=-0.20,        # exposition globale
    WARMTH=0.80,              # rechauffement (balance des blancs)
    TINT=0.9,                 # teinte rose/magenta de la lumiere (0 = neutre)
    HIGHLIGHT_TINT=(1.0, 0.82, 0.76), HIGHLIGHT_AMOUNT=0.50,   # hautes lumieres peche/rosees
    MIDTONE_TINT=(1.0, 0.84, 0.86), MIDTONE_AMOUNT=0.30,       # tons moyens roses
    SHADOW_TINT=(0.82, 0.78, 1.0), SHADOW_AMOUNT=0.28,         # ombres lavande (lumiere du ciel)
    CONTRAST=0.30,            # courbe en S
    SATURATION=1.10,
    TOP_GLOW=0.15,            # lumiere rosee qui tombe du ciel sur le haut de l'image
    TOP_GLOW_COLOR=(255, 170, 150),
)

# --- Integration du ciel ---------------------------------------------------
LIGHT_WRAP = 0.30         # debordement de lumiere du ciel sur les bords des toits
LIGHT_WRAP_RADIUS = 5.0
GRAIN_STD = 0.75          # grain ajoute au ciel (mesure sur les aplats de la video : ~0.6-0.8)
GRAIN_SIZE = 0.65

# --- Detourage ---------------------------------------------------------------
MASK = dict(
    L_MIN=180, BLUE_MIN=-3, GRAD_MAX=4.0, MIN_AREA=150, S_SIGMA=18, SKY_TOL=9,
    CONNECT_R=6,          # rayon de fermeture pour relier les poches de ciel coupees par les cables
    CLOSE_R=9, ZONE_PAD=4, F_SIGMA=4, THIN_COLOR=(55, 55, 60), A_LO=0.03, A_HI=0.97,
    GROW_PX=14,           # deplacement max du bord du ciel d'une frame a l'autre
)

# --- Camera -----------------------------------------------------------------
CAMERA = dict(FOCAL=1500.0, PAIR_STEP=6, SMOOTH_SIGMA=4.0)

# --- Validation ------------------------------------------------------------
PREVIEW_TIMES = [0, 2, 4, 6, 9]
# =============================================================================

import os
import subprocess
import sys

import cv2
import numpy as np

W, H, FPS = 1920, 1080, 24
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)


# ----------------------------------------------------------------------------- utilitaires
def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t[..., None]


def disk(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def nconv(img, mask, sigma):
    m = mask.astype(np.float32)
    num = cv2.GaussianBlur(img * (m[..., None] if img.ndim == 3 else m), (0, 0), sigma)
    den = cv2.GaussianBlur(m, (0, 0), sigma)
    return num, den


def read_frames(path, start=0, count=None):
    """Decode en RGB float32 (0-255), matrice BT.709, plage TV."""
    vf = 'scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int,format=rgb48le'
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-vf', vf, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=10 ** 8)
    n = W * H * 3 * 2
    i = 0
    try:
        while True:
            buf = p.stdout.read(n)
            if len(buf) < n:
                break
            if i >= start:
                fr = np.frombuffer(buf, np.uint16).reshape(H, W, 3).astype(np.float32) * (255.0 / 65535.0)
                yield i, fr
                if count is not None and i - start + 1 >= count:
                    break
            i += 1
    finally:
        p.stdout.close()
        p.kill()
        p.wait()


def count_frames(path):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets',
                                   '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', path])
    return int(out.strip())


# ----------------------------------------------------------------------------- mouvement camera
def analyse_camera(gray_frames):
    """Rotation camera cumulee (le ciel a l'infini ne bouge qu'avec la rotation)."""
    N = len(gray_frames)
    f = CAMERA['FOCAL']
    K = np.array([[f, 0, W / 2], [0, f, H / 2], [0, 0, 1]], float)
    step = CAMERA['PAIR_STEP']
    acc = np.zeros((N, 3))
    cnt = np.zeros(N)
    for i in range(N - step):
        a, b = gray_frames[i], gray_frames[i + step]
        p0 = cv2.goodFeaturesToTrack(a, 3000, 0.005, 8)
        p1, st, _ = cv2.calcOpticalFlowPyrLK(a, b, p0, None, winSize=(21, 21), maxLevel=4)
        pb, st2, _ = cv2.calcOpticalFlowPyrLK(b, a, p1, None, winSize=(21, 21), maxLevel=4)
        ok = (st.ravel() == 1) & (st2.ravel() == 1) & (np.linalg.norm(pb - p0, axis=2).ravel() < 0.5)
        q0, q1 = p0[ok].reshape(-1, 2), p1[ok].reshape(-1, 2)
        if len(q0) < 30:
            continue
        E, m = cv2.findEssentialMat(q0, q1, K, cv2.RANSAC, 0.999, 0.6)
        if E is None or E.shape != (3, 3):
            continue
        _, R, t, _ = cv2.recoverPose(E, q0, q1, K, mask=m)
        rv = cv2.Rodrigues(R)[0].ravel() / step
        acc[i:i + step] += rv
        cnt[i:i + step] += 1
    omega = acc / np.maximum(cnt, 1)[:, None]          # rotation par frame (transition k -> k+1)
    cum = np.vstack([np.zeros(3), np.cumsum(omega[:-1], axis=0)])
    s = CAMERA['SMOOTH_SIGMA']
    k = np.exp(-0.5 * (np.arange(-12, 13) / s) ** 2)
    k /= k.sum()
    pad = np.pad(cum, ((12, 12), (0, 0)), mode='edge')
    cum_s = np.stack([np.convolve(pad[:, j], k, mode='valid') for j in range(3)], 1)
    return cum_s


# ----------------------------------------------------------------------------- detourage
def label_keep(mask, keep_fn):
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8)
    keep = np.zeros(n, bool)
    for l in keep_fn(lab, stats, n):
        keep[l] = True
    keep[0] = False
    return keep[lab]


def sky_candidates(img, prev_region=None):
    """Region de ciel (bool) : pixels proches d'un modele de ciel lisse, relies au ciel precedent."""
    P = MASK
    R, G, B = img[..., 0], img[..., 1], img[..., 2]
    L = 0.2126 * R + 0.7152 * G + 0.0722 * B
    blu = B - R
    Lb = cv2.GaussianBlur(L, (0, 0), 1.0)
    gx = cv2.Sobel(Lb, cv2.CV_32F, 1, 0, ksize=3) / 8
    gy = cv2.Sobel(Lb, cv2.CV_32F, 0, 1, ksize=3) / 8
    grad = np.sqrt(gx * gx + gy * gy)
    cand = (L > P['L_MIN']) & (blu > P['BLUE_MIN']) & (grad < P['GRAD_MAX'])
    cand = cv2.morphologyEx(cand.astype(np.uint8), cv2.MORPH_OPEN, disk(1)) > 0

    if prev_region is None:
        def keep_fn(lab, stats, n):
            top = np.unique(lab[0][lab[0] > 0])
            return [l for l in top if stats[l, cv2.CC_STAT_AREA] >= P['MIN_AREA']]
        allowed = np.ones_like(cand)
    else:
        if prev_region.sum() == 0:
            return np.zeros_like(cand)
        prev_core = cv2.dilate(prev_region.astype(np.uint8), disk(3)) > 0
        allowed = cv2.dilate(prev_region.astype(np.uint8), disk(P['GROW_PX'])) > 0

        def keep_fn(lab, stats, n):
            return np.unique(lab[prev_core & (lab > 0)])

    def select(c):
        conn = cv2.morphologyEx(c.astype(np.uint8), cv2.MORPH_CLOSE, disk(P['CONNECT_R']))
        return label_keep(conn, keep_fn) & c & allowed

    region = select(cand)
    if region.sum() < 20:
        return np.zeros_like(cand)
    for _ in range(2):
        core = cv2.erode(region.astype(np.uint8), disk(2)) > 0
        if core.sum() < 50:
            core = region
        num, den = nconv(img, core, P['S_SIGMA'])
        S = num / np.maximum(den, 1e-6)[..., None]
        d = np.abs(img - S).max(axis=2)
        c1 = ((d < P['SKY_TOL']) & (den > 0.02) & (blu > P['BLUE_MIN'] - 4)) | (region & (d < P['SKY_TOL'] * 1.5))
        region = select(c1)
        if region.sum() < 20:
            return np.zeros_like(cand)
    return region


def sky_matte(img, region):
    """alpha du ciel (0-1, avec transparences sur cables/antennes) et ciel d'origine lisse S_old."""
    P = MASK
    if region.sum() < 20:
        return np.zeros(img.shape[:2], np.float32), img.copy()
    core = cv2.erode(region.astype(np.uint8), disk(2)) > 0
    if core.sum() < 50:
        core = region
    num, den = nconv(img, core, P['S_SIGMA'])
    S = num / np.maximum(den, 1e-6)[..., None]
    closed = cv2.morphologyEx(region.astype(np.uint8), cv2.MORPH_CLOSE, disk(P['CLOSE_R'])) > 0
    zone = cv2.dilate(closed.astype(np.uint8), disk(P['ZONE_PAD'])).astype(np.float32)
    zone = cv2.GaussianBlur(zone, (0, 0), 1.2)
    # couleur locale du premier plan ; couleur sombre par defaut pour les structures fines
    fgconf = cv2.dilate(region.astype(np.uint8), disk(3)) == 0
    numf, denf = nconv(img, fgconf, P['F_SIGMA'])
    D = np.array(P['THIN_COLOR'], np.float32)
    eps = 0.02
    F = (numf + eps * D) / (denf + eps)[..., None]
    SF = S - F
    a = ((img - F) * SF).sum(2) / np.maximum((SF * SF).sum(2), 25.0)
    a = np.clip((a - P['A_LO']) / (P['A_HI'] - P['A_LO']), 0, 1) * zone
    inner = cv2.erode(region.astype(np.uint8), disk(1)) > 0
    a[inner] = 1.0
    return a.astype(np.float32), S.astype(np.float32)


# ----------------------------------------------------------------------------- generateur de ciel
def fbm_texture(size, seed, beta=2.0):
    rng = np.random.default_rng(seed)
    wn = rng.standard_normal((size, size))
    fy = np.fft.fftfreq(size)[:, None] * size
    fx = np.fft.fftfreq(size)[None, :] * size
    k = np.sqrt(fx ** 2 + fy ** 2)
    amp = 1.0 / np.power(np.maximum(k, 2.0), beta / 2.0 + 0.5)
    amp[0, 0] = 0
    t = np.real(np.fft.ifft2(np.fft.fft2(wn) * amp))
    return ((t - t.mean()) / t.std()).astype(np.float32)


class SunsetSky:
    def __init__(self):
        P = SKY
        self.T = 1024
        s = P['SEED']
        self.n_main = fbm_texture(self.T, s, 2.7)
        self.n_detail = fbm_texture(self.T, s + 1, 2.2)
        self.n_warp1 = fbm_texture(self.T, s + 2, 2.6)
        self.n_warp2 = fbm_texture(self.T, s + 3, 2.6)
        self.n_wisp = fbm_texture(self.T, s + 4, 2.3)
        self.n_hue = fbm_texture(self.T, s + 5, 3.0)
        self.C = {k: np.array(v, np.float32) for k, v in SKY_COLORS.items()}

    def sample(self, tex, u, v):
        T = self.T
        return cv2.remap(tex, np.mod(u * T, T).astype(np.float32), np.mod(v * T, T).astype(np.float32),
                         cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)

    def render(self, Rcam=np.eye(3), t=0.0, rows=H):
        """Rcam : rotation camera cumulee (frame 0 -> frame courante) ; t : temps en s."""
        P, C = SKY, self.C
        f = CAMERA['FOCAL']
        ys, xs = np.mgrid[0:rows, 0:W].astype(np.float32)
        d = np.stack([(xs - W / 2) / f, (ys - H / 2) / f, np.ones_like(xs)], -1)
        Rw = np.asarray(Rcam, np.float32).T                     # camera -> monde (frame 0)
        phi = np.arctan((P['HORIZON_Y'] - H / 2) / f)
        Rp = np.array([[1, 0, 0], [0, np.cos(phi), -np.sin(phi)], [0, np.sin(phi), np.cos(phi)]], np.float32)
        M = Rp @ Rw
        w = d @ M.T
        dx, dy, dz = w[..., 0], w[..., 1], w[..., 2]
        horiz = np.sqrt(dx * dx + dz * dz)
        elev = np.arctan2(-dy, horiz)
        e = np.clip(elev / np.radians(P['ELEV_TOP']), 0, 1.3)
        up = np.maximum(-dy / horiz, 0.07)
        X = dx / horiz / up
        Z = dz / horiz / up
        a = np.radians(P['CLOUD_ANGLE'])
        U = X * np.cos(a) - Z * np.sin(a)
        V = X * np.sin(a) + Z * np.cos(a)
        # derive : ~DRIFT_PX_S pixels/s pour les nuages en haut de l'image
        U = U + (P['DRIFT_PX_S'] / f) / np.tan(np.radians(P['ELEV_TOP'])) * t
        sc = P['CLOUD_SCALE']
        u = U / (sc * P['STRETCH'])
        v = V / sc
        w1 = self.sample(self.n_warp1, u * 0.7, v * 0.7)
        w2 = self.sample(self.n_warp2, u * 0.7 + 0.31, v * 0.7 + 0.17)
        uw = u + P['WARP'] * 0.08 * w1
        vw = v + P['WARP'] * 0.08 * w2
        n = self.sample(self.n_main, uw, vw)
        det = self.sample(self.n_detail, uw * 2.7 + 0.5, vw * 2.1 + 0.2)
        puff = self.sample(self.n_detail, U / (sc * 0.8) + 0.37, V / (sc * 0.6) + 0.11)
        wisp = self.sample(self.n_wisp, u * 0.8 + 0.13, v * 1.8 + 0.41)
        hue = self.sample(self.n_hue, u * 0.5 + 0.7, v * 0.5 + 0.3)
        far = 1 - smoothstep(0.15, 0.6, e)
        field = n + P['DETAIL'] * det + P['PUFF'] * puff * (1 - 0.6 * far)
        cov = P['COVER_LOW'] + (P['COVER_HIGH'] - P['COVER_LOW']) * np.clip(e, 0, 1)
        dens = smoothstep(-P['SOFT'], P['SOFT'] + 0.2, field + cov)
        dens = np.clip(dens + P['WISPS'] * smoothstep(0.0, 1.8, wisp + 0.4 * det) * (1 - dens), 0, 1)
        dens = cv2.GaussianBlur(dens, (0, 0), 2.0)
        pb = cv2.GaussianBlur(puff, (0, 0), 2.0)
        bump = np.clip((pb - np.vstack([pb[3:], np.repeat(pb[-1:], 3, 0)])) * 1.8, -1, 1) * (1 - far)
        db = cv2.GaussianBlur(dens, (0, 0), 5)
        sh = 8
        below = np.vstack([db[sh:], np.repeat(db[-1:], sh, 0)])
        lit = np.clip((db - below) * 3.0 + P['BUMP'] * bump, -1, 1)
        # fond : lavande-bleu en haut -> peche pale vers l'horizon
        bg = lerp(C['horizon_glow'], C['bg_low'], smoothstep(0.0, 0.5, e))
        bg = lerp(bg, C['bg_high'], smoothstep(0.4, 1.1, e))
        # nuages
        warm = np.clip(0.5 + 0.5 * hue * P['WARM_VARIATION'] + 0.35 * (1 - smoothstep(0.1, 0.7, e)), 0, 1)
        cl = lerp(C['cloud_rose'], C['cloud_salmon'], smoothstep(0.15, 0.7, dens))
        cl = lerp(cl, C['cloud_coral'], smoothstep(0.5, 1.0, dens) * (1 - warm) * 0.9)
        cl = lerp(cl, C['cloud_peach'], warm * 0.6 * smoothstep(0.2, 0.8, dens))
        hi = np.clip(lit, 0, 1) * smoothstep(0.2, 0.8, dens)
        cl = lerp(cl, C['cloud_glow'], hi * 0.8)
        lo = np.clip(-lit, 0, 1) * smoothstep(0.35, 1.0, dens)
        cl = lerp(cl, C['cloud_mauve'], lo * P['MAUVE'])
        cl = cl * (1 + 0.025 * puff)[..., None]
        sky = lerp(bg, cl, smoothstep(0.0, 0.6, dens) * P['CLOUD_OPACITY'])
        glow = np.exp(-np.clip(e, 0, 2) / P['GLOW_WIDTH'])[..., None] * np.array(P['GLOW_ADD'], np.float32)
        return np.clip(sky + glow, 0, 255).astype(np.float32)


# ----------------------------------------------------------------------------- etalonnage
_LW = np.array([0.2126, 0.7152, 0.0722], np.float32)


def grade(img, y0=0):
    """img RGB float 0-255 -> RGB float 0-255. y0 = ligne de depart (pour le degrade du haut)."""
    G = GRADE
    x = np.clip(img / 255.0, 0, 1)
    lin = np.power(x, 2.2)
    wb = np.array([1 + 0.13 * G['WARMTH'], 1 + 0.01 * G['WARMTH'] - 0.07 * G['TINT'], 1 - 0.16 * G['WARMTH']], np.float32)
    wb /= (wb * _LW).sum()
    lin = lin * wb * (2.0 ** G['EXPOSURE_EV'])
    y = np.power(np.clip(lin, 0, None), 1 / 2.2)
    Y = (y * _LW).sum(-1)

    def off(t):
        t = np.array(t, np.float32)
        return t - (t * _LW).sum()
    hi = smoothstep(0.35, 0.95, Y)
    sh = 1 - smoothstep(0.04, 0.42, Y)
    mid = np.clip(1 - hi - sh, 0, 1)
    y = y + (hi * G['HIGHLIGHT_AMOUNT'])[..., None] * off(G['HIGHLIGHT_TINT']) * np.clip(Y, 0.2, 1)[..., None]
    y = y + (mid * G['MIDTONE_AMOUNT'])[..., None] * off(G['MIDTONE_TINT']) * np.clip(Y, 0.1, 1)[..., None]
    y = y + (sh * G['SHADOW_AMOUNT'])[..., None] * off(G['SHADOW_TINT']) * np.clip(Y, 0.05, 1)[..., None]
    y = np.clip(y, 0, 1)
    s = y * y * (3 - 2 * y)
    y = y + (s - y) * G['CONTRAST']
    Y2 = (y * _LW).sum(-1, keepdims=True)
    y = Y2 + (y - Y2) * G['SATURATION']
    if G['TOP_GLOW'] > 0:
        rows = np.arange(y0, y0 + y.shape[0], dtype=np.float32)
        gw = (G['TOP_GLOW'] * (1 - rows / H) ** 2)[:, None, None]
        gc = np.array(G['TOP_GLOW_COLOR'], np.float32) / 255.0
        y = y + gw * gc * 2.0 * y * (1 - y)      # lueur sur les tons moyens (n'eclaircit pas les noirs)
    out = np.clip(y, 0, 1) * 255.0
    return img + (out - img) * G['INTENSITY']


# ----------------------------------------------------------------------------- composition
class Compositor:
    def __init__(self, cam):
        self.sky = SunsetSky()
        self.cam = cam
        self.rng = np.random.default_rng(1234)

    def frame(self, idx, img, region):
        out = grade(img)
        if region is None or region.sum() < 20:
            return out, None, None
        ys = np.where(region.any(1))[0]
        rows = min(H, int(ys.max()) + 40)
        sub = img[:rows]
        a, S_old = sky_matte(sub, region[:rows])
        Rcam = cv2.Rodrigues(self.cam[idx].reshape(3, 1))[0]
        S_new = self.sky.render(Rcam, idx / FPS, rows)
        # texture : meme grain que la video
        g = self.rng.standard_normal((rows, W, 3)).astype(np.float32)
        g = cv2.GaussianBlur(g, (0, 0), GRAIN_SIZE)
        g = g / g.std() * GRAIN_STD
        g = 0.8 * g.mean(2, keepdims=True) + 0.2 * g            # surtout en luminance
        S_new = S_new + g
        gS_old = grade(S_old)
        o = out[:rows]
        o = o + a[..., None] * (S_new - gS_old)
        # light wrap : la lumiere du ciel deborde legerement sur les bords
        if LIGHT_WRAP > 0:
            num, den = nconv(S_new, a, LIGHT_WRAP_RADIUS * 2)
            skyb = num / np.maximum(den, 1e-4)[..., None]
            wrap = np.clip(cv2.GaussianBlur(a, (0, 0), LIGHT_WRAP_RADIUS) * 2.0, 0, 1) * (1 - a)
            o = o + (LIGHT_WRAP * wrap)[..., None] * (skyb - o) * 0.6
        out[:rows] = o
        return out, a, rows


# ----------------------------------------------------------------------------- etapes
def cache_path(name):
    os.makedirs(WORK, exist_ok=True)
    return os.path.join(WORK, name)


def step_analyse():
    print('Lecture des frames...')
    frames_gray = []
    regions = []
    prev = None
    areas = []
    for i, fr in read_frames(INPUT):
        g8 = np.clip(fr, 0, 255).astype(np.uint8)
        frames_gray.append(cv2.cvtColor(g8, cv2.COLOR_RGB2GRAY))
        reg = sky_candidates(fr, prev)
        prev = reg
        regions.append(np.packbits(reg, axis=None))
        areas.append(int(reg.sum()))
        if i % 24 == 0:
            print('  frame %d  ciel=%d px' % (i, areas[-1]))
    N = len(frames_gray)
    print('%d frames. Estimation du mouvement camera...' % N)
    cam = analyse_camera(frames_gray)
    np.save(cache_path('camera_rot.npy'), cam)
    np.savez_compressed(cache_path('regions.npz'), regions=np.stack(regions).astype(np.uint8), areas=np.array(areas))
    f = CAMERA['FOCAL']
    print('Rotation cumulee finale (px) : tilt=%.1f pan=%.1f roll=%.2f mrad' % (cam[-1, 0] * f, cam[-1, 1] * f, cam[-1, 2] * 1000))
    print('Pixels de ciel par seconde :', [areas[i] for i in range(0, N, 24)])


def load_cache():
    cam = np.load(cache_path('camera_rot.npy'))
    z = np.load(cache_path('regions.npz'), allow_pickle=True)
    regs = np.asarray(z['regions']).astype(np.uint8)
    return cam, regs


def unpack(r):
    return np.unpackbits(r, count=H * W).reshape(H, W).astype(bool)


def step_preview():
    cam, regs = load_cache()
    comp = Compositor(cam)
    ref = cv2.imread(REFERENCE)[..., ::-1]
    os.makedirs('validation', exist_ok=True)
    targets = {int(round(t * FPS)): t for t in PREVIEW_TIMES}
    results = {}
    last = max(targets)
    for i, fr in read_frames(INPUT, 0, last + 1):
        if i not in targets:
            continue
        out, a, rows = comp.frame(i, fr, unpack(regs[i]))
        results[i] = (fr, out, a)
        t = targets[i]
        before = cv2.resize(np.clip(fr, 0, 255).astype(np.uint8), (960, 540), interpolation=cv2.INTER_AREA)
        after = cv2.resize(np.clip(out, 0, 255).astype(np.uint8), (960, 540), interpolation=cv2.INTER_AREA)
        rr = cv2.resize(ref, (int(ref.shape[1] * 540 / ref.shape[0]), 540), interpolation=cv2.INTER_AREA)
        sep = np.full((540, 6, 3), 255, np.uint8)
        canvas = np.hstack([before, sep, after, sep, rr])
        bar = np.full((44, canvas.shape[1], 3), 30, np.uint8)
        for x, txt in [(10, 'AVANT  t=%gs (frame %d)' % (t, i)), (976, 'APRES'), (1942, 'REFERENCE')]:
            cv2.putText(bar, txt, (x, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2, cv2.LINE_AA)
        canvas = np.vstack([bar, canvas])
        cv2.imwrite('validation/comparaison_%02ds.png' % t, canvas[..., ::-1])
        # pleine resolution de l'apres
        cv2.imwrite(cache_path('apres_%02ds_full.png' % t), np.clip(out, 0, 255).astype(np.uint8)[..., ::-1])
        print('validation/comparaison_%02ds.png' % t)
    make_zooms(results)


def zoom_pair(fr, out, box, scale, title):
    x0, y0, x1, y1 = box
    b = np.clip(fr[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    a = np.clip(out[y0:y1, x0:x1], 0, 255).astype(np.uint8)
    b = cv2.resize(b, None, fx=scale, fy=scale, interpolation=cv2.INTER_NEAREST)
    a = cv2.resize(a, None, fx=scale, fy=scale, interpolation=cv2.INTER_NEAREST)
    sep = np.full((b.shape[0], 6, 3), 255, np.uint8)
    img = np.hstack([b, sep, a])
    bar = np.full((40, img.shape[1], 3), 30, np.uint8)
    cv2.putText(bar, title + '   (avant | apres, x%g)' % scale, (10, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.75, (255, 255, 255), 2, cv2.LINE_AA)
    return np.vstack([bar, img])


def make_zooms(results):
    zooms = [
        (0, (150, 40, 560, 300), 2, 'Cables + antenne (gauche) - 0 s', 'zoom_cables_0s.png'),
        (0, (800, 0, 980, 140), 4, 'Cheminee - 0 s', 'zoom_cheminee_0s.png'),
        (0, (1480, 40, 1920, 400), 1.5, 'Bord de toit + antenne (droite) - 0 s', 'zoom_toits_droite_0s.png'),
        (48, (0, 0, 520, 260), 2, 'Cables + bord de toit - 2 s', 'zoom_cables_2s.png'),
        (48, (1560, 0, 1920, 340), 1.5, 'Toits droite + antenne - 2 s', 'zoom_toits_droite_2s.png'),
        (96, (1500, 0, 1920, 330), 1.5, 'Coin de ciel - 4 s', 'zoom_coin_4s.png'),
        (144, (1560, 0, 1920, 300), 2, 'Coin de ciel haut droite - 6 s', 'zoom_coin_6s.png'),
        (216, (1700, 0, 1920, 200), 3, 'Coin de ciel haut droite - 9 s', 'zoom_coin_9s.png'),
    ]
    for i, box, sc, title, name in zooms:
        if i not in results:
            continue
        fr, out, a = results[i]
        z = zoom_pair(fr, out, box, sc, title)
        cv2.imwrite('validation/' + name, z[..., ::-1])
        print('validation/' + name)


def step_render():
    cam, regs = load_cache()
    comp = Compositor(cam)
    N = count_frames(INPUT)
    assert len(regs) == N, 'cache incoherent : relancer "analyse"'
    vf = 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p'
    tmp = cache_path('render_tmp.mp4')
    enc = subprocess.Popen([
        'ffmpeg', '-v', 'error', '-y',
        '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-s', '%dx%d' % (W, H), '-framerate', str(FPS), '-i', '-',
        '-i', INPUT,
        '-map', '0:v:0', '-map', '1:a:0?',
        '-vf', vf, '-c:v', 'libx264', '-crf', str(CRF), '-preset', PRESET, '-profile:v', 'high',
        '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-color_range', 'tv', '-c:a', 'copy', '-movflags', '+faststart', tmp], stdin=subprocess.PIPE)
    for i, fr in read_frames(INPUT):
        out, _, _ = comp.frame(i, fr, unpack(regs[i]))
        enc.stdin.write((np.clip(out, 0, 255) * (65535.0 / 255.0) + 0.5).astype(np.uint16).tobytes())
        if i % 24 == 0:
            print('  frame %d / %d' % (i, N), flush=True)
    enc.stdin.close()
    enc.wait()
    if enc.returncode != 0:
        sys.exit('erreur ffmpeg')
    os.replace(tmp, OUTPUT)
    print('Rendu termine :', OUTPUT)


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'preview'
    if cmd == 'analyse':
        step_analyse()
    elif cmd == 'preview':
        if not os.path.exists(cache_path('regions.npz')):
            step_analyse()
        step_preview()
    elif cmd == 'render':
        if not os.path.exists(cache_path('regions.npz')):
            step_analyse()
        step_render()
    else:
        print(__doc__)
