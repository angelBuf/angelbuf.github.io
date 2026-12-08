# Builds public/work/<slug>/NN(.webp|-sm.webp) + src/data/media.json from _source/.
# Run: python3 -I tools/assets.py   (needs Pillow; ffmpeg for the video)
import json, os, subprocess
from PIL import Image, ImageChops, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ROOT, '_source/render')
K = os.path.join(ROOT, '_source/kit')
OUT = os.path.join(ROOT, 'public/work')

def r(n, **o): return {'src': os.path.join(R, n + '.png'), 'trim': True, **o}
def k(n, **o): return dict(src=os.path.join(K, n + '.jpg'), **o)

# Blur boxes are in full-res pixels of the 180 dpi renders (2105x1489 for cards).
TATS2 = [(380, 480, 690, 670), (1280, 570, 1580, 710)]
CARDS = {
    'cards-3': [(1150, 444, 1560, 510), (1154, 1024, 1560, 1096)],
    'cards-4': [(154, 452, 380, 482), (650, 480, 890, 512), (670, 906, 860, 932), (670, 1308, 860, 1336)],
    'cards-5': [(1450, 176, 1890, 246), (1166, 970, 1590, 1034)],
}

PROJECTS = {
    'mode-off': [r(f'modeoff-{i}') for i in (9, 1, 2, 3, 4, 5, 6, 7, 8)],
    'absurd-dada': [r('dada-5'), r('dada-1')],
    'parody-brands': [r('kreacja-1'), r('kreacja-2'), r('kreacja-3'), r('kreacja-4')] + [r(f'kreow-{i}') for i in (1, 2, 3, 4, 5, 6)],
    'type-specimens': [r('kreow-7'), r('kreow-8'), r('kreow-9')],
    'kultura-miedzy-nami': [r('kultura-8'), r('kultura-7')],
    'business-cards': [
        r('cards-2', crop=(1036, 0, 2105, 760), trim=False, blur=[(b[0] - 1036, b[1], b[2] - 1036, b[3]) for b in TATS2[1:]]),
        r('cards-2', crop=(0, 0, 1036, 668), trim=False, blur=TATS2[:1]),
        r('cards-3', blur=CARDS['cards-3']),
        r('cards-5', blur=CARDS['cards-5']),
        r('cards-4', blur=CARDS['cards-4']),
        r('cards-2', crop=(40, 676, 592, 1489), trim=False, blur=[(96, 590, 300, 662)]),
    ],
    'golden': [r('golden-4'), r('golden-5')],
    'noya': [k(f'noya_{i}') for i in (1, 3, 4, 5, 6, 2, 7, 9, 10, 8)],
    'ramyeah': [k(f'ram_{i}') for i in range(1, 10)],
    'angel-bakery': [k(n) for n in ('ang_logo', 'ang_palette', 'ang_mock', 'ang_loyalty', 'ang_value2')],
    'fight-against-plastic': [k('plastic_1'), k('plastic_4')],
    'ideasculpt-social': [k(n) for n in ('1775682691042', '1776164705158', '1774445966087', '1777321435391', '1775501468737', '1776659018185',
                                          'is_1', '1776271715858', '1776659018034', '1776659018111', '1776659018216', '1777653521492')],
    'finance-decks': [k('dk_' + n) for n in ('portfolio_theory_03', 'diversification_11', 'diversification_14', 'diversification_05', 'diversification_16',
                                             'diversification_22', 'multipliers_08', 'net_debt_equity_04', 'portfolio_theory_04', 'debt_coverage_03',
                                             'healthcare_sector_04', 'rebalancing_03')],
}

def trim(im):
    """Crop away the white artboard margin, keeping a 4% breathing border."""
    bg = Image.new('RGB', im.size, (255, 255, 255))
    diff = ImageChops.difference(im, bg).convert('L').point(lambda p: 255 if p > 18 else 0)
    box = diff.getbbox()
    if not box: return im
    pad = int(0.04 * max(box[2] - box[0], box[3] - box[1]))
    return im.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad)))

def blur(im, boxes):
    # Destructive: shrink each region to a few pixels and scale back, so no glyph detail survives (a plain blur can stay readable).
    for b in boxes:
        w, h = b[2] - b[0], b[3] - b[1]
        region = im.crop(b).resize((max(1, w // 40), 2), Image.BILINEAR).resize((w, h), Image.BILINEAR).filter(ImageFilter.GaussianBlur(4))
        im.paste(region, b[:2])
    return im

def save(im, folder, n):
    w = min(im.width, 1800)
    big = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if im.width > w else im
    big.save(os.path.join(folder, f'{n:02d}.webp'), quality=84, method=6)
    sw = min(im.width, 800)
    im.resize((sw, round(im.height * sw / im.width)), Image.LANCZOS).save(os.path.join(folder, f'{n:02d}-sm.webp'), quality=80, method=6)
    return [big.width, big.height]

media = {}
for slug, items in PROJECTS.items():
    folder = os.path.join(OUT, slug)
    os.makedirs(folder, exist_ok=True)
    media[slug] = []
    for n, it in enumerate(items, 1):
        im = Image.open(it['src']).convert('RGB')
        if it.get('crop'): im = im.crop(it['crop'])
        if it.get('blur'): im = blur(im, it['blur'])
        if it.get('trim'): im = trim(im)
        media[slug].append(save(im, folder, n))
    print(slug, len(items))

# SWAGA stop-motion clip: web MP4 + poster.
vid = os.path.join(ROOT, '_source/Swaga filmik.mov')
folder = os.path.join(OUT, 'swaga')
os.makedirs(folder, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-vf', 'scale=720:-2', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow',
                '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', os.path.join(folder, 'clip.mp4')], check=True)
poster = os.path.join(folder, 'poster.png')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '9', '-i', vid, '-frames:v', '1', '-vf', 'scale=720:-2', poster], check=True)
im = Image.open(poster).convert('RGB'); os.remove(poster)
media['swaga'] = [save(im, folder, 1)]

json.dump(media, open(os.path.join(ROOT, 'src/data/media.json'), 'w'), separators=(',', ':'))
print('media.json written')
