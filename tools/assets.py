# Builds public/work/<slug>/NN(.webp|-sm.webp) + src/data/media.json from _source/.
# Run: python3 -I tools/assets.py   (needs Pillow)
import json, os
from PIL import Image, ImageChops, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ROOT, '_source/render')
K = os.path.join(ROOT, '_source/kit')
OUT = os.path.join(ROOT, 'public/work')

def r(n, **o): return {'src': os.path.join(R, n + '.png'), 'trim': True, **o}
def k(n, **o): return dict(src=os.path.join(K, n + '.jpg'), **o)


PROJECTS = {
    'angel-bakery': [k(n) for n in ('ang_logo', 'ang_palette', 'ang_mock', 'ang_loyalty', 'ang_value2')],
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

media = json.load(open(os.path.join(ROOT, 'src/data/media.json')))  # tools/boards.py fills in the big case studies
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

json.dump(media, open(os.path.join(ROOT, 'src/data/media.json'), 'w'), separators=(',', ':'))
print('media.json written')
