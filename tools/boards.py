# The big case studies: takes the finished Behance boards and puts them into public/work/<slug>/ + src/data/media.json.
# Run: python3 tools/boards.py ramyeah   (one or more slugs; no slug = all of them). Needs Pillow and ffmpeg.
# Boards are 2800 px wide; `cut` = (from, to) in their own pixels.
import json, subprocess, sys
from pathlib import Path
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent
SEM = Path.home() / 'Desktop/5 semestr Vistula'
A = SEM / 'ABSURD behance (Dec 24)/upload'
G = SEM / 'GOLDEN behance FINAL (Dec 24)'
F = SEM / 'FAME MONSTER animation/behance FINAL (Dec 23)'
R = Path.home() / 'Desktop/RamYeah behance (Dec 24)/presentation v4'
B = Path.home() / 'Desktop/Angel Bakery behance (Dec 25)'
BF = sorted((B / 'Angel Bakery - presentation with animations/files').glob('[0-9]*'))  # made by _scripts/assemble.py there; its two GIFs are taken from the sharper MP4s
RF = sorted((R / 'behance 2800px').glob('*.jpg'))  # 01 to 17; four of them have a GIF with the same name

# The first piece is the big picture on top of the project, the rest follow as one long board.
# Closing slides with contacts are left out: the site has its own contact section.
BOARDS = {
    'absurd-dada': [A / '01 board.jpg', A / '02 GIF title.gif', *[A / f'{n:02d} board.jpg' for n in range(3, 12)], A / '12 GIF pages.gif', A / '13 board.jpg', A / '14 board (closing).jpg'],
    'golden': [(G / '01 board.jpg', (0, 2179)), (G / '01 board.jpg', (2181, None)), SEM / 'GOLDEN palette animation/export/GOLDEN palette stripe 2800px v2 (no line).mp4', G / '03 board.jpg',
               Path.home() / 'Desktop/GOLDEN unboxing.mp4', G / '05 board.jpg', G / '06 board.jpg', G / '07 board.jpg', (G / '08 board.jpg', (0, 3880))],
    'fame-monster': [(F / '01 board.jpg', (0, 2368)), (F / '01 board.jpg', (2368, None)), F / '02 board.jpg', F / '03 board.jpg', SEM / 'FAME MONSTER animation/export/FAME MONSTER unboxing 1920x1080.mp4',
                     F / '05 board.jpg', F / '06 board.jpg', (F / '07 board.jpg', (0, 4270))],
    'ramyeah': [g if (g := R / 'animations' / f'{f.stem}.gif').exists() else f for f in RF],
    'angel-bakery': [B / 'animations' / {'16': 'tees-slide.mp4', '30': 'app-order.mp4'}[f.stem] if f.suffix == '.gif' else f for f in BF],
}

def save(im, folder, n):
    for name, width, q in ((f'{n:02d}', 1800, 82), (f'{n:02d}-sm', 800, 78)):
        w = min(im.width, width)
        out = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        out.save(folder / f'{name}.webp', quality=q, method=6)
        if width == 1800:
            size = [out.width, out.height]
    return size

def still_of(src, mp4, tmp):
    """The picture shown until the video plays: the finished frame of the same name if there is one, else second 3."""
    frame = src.parent.parent / 'behance 2800px' / f'{src.stem}.jpg'
    if frame.exists():
        return Image.open(frame).convert('RGB')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '3', '-i', mp4, '-frames:v', '1', tmp], check=True)
    im = Image.open(tmp).convert('RGB')
    tmp.unlink()
    return im

slugs = sys.argv[1:] or list(BOARDS)
# Old files are deleted below, so stop here if a source is missing.
missing = [str(s) for slug in slugs for p in BOARDS[slug] if not (s := p[0] if isinstance(p, tuple) else p).exists()]
if missing or not all(BOARDS[s] for s in slugs):
    sys.exit('Nothing changed, sources not found:\n' + '\n'.join(missing))

path = ROOT / 'src/data/media.json'
media = json.loads(path.read_text())
for slug in slugs:
    pieces = BOARDS[slug]
    folder = ROOT / 'public/work' / slug
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob('[0-9]*'):
        old.unlink()
    media[slug] = []
    for n, piece in enumerate(pieces, 1):
        src, cut = piece if isinstance(piece, tuple) else (piece, None)
        if src.suffix in ('.gif', '.mp4'):
            mp4 = folder / f'{n:02d}.mp4'
            # GIFs are RGB and older videos carry no colour label (they are BT.601): convert and label all as BT.709, or browsers shift the colours.
            space = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=color_space', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip()
            wide = 2000 if slug == 'angel-bakery' else 1400
            scale = f"scale='min({wide},iw)':-2:out_color_matrix=bt709:out_range=tv"
            if src.suffix == '.mp4' and space in ('', 'unknown'):
                scale += ':in_color_matrix=bt601'
            tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', scale, *tags, '-c:v', 'libx264', '-crf', '21', '-preset', 'slow',
                            '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4], check=True)
            media[slug].append(save(still_of(src, mp4, folder / 'still.png'), folder, n) + ['mp4'])
        else:
            im = Image.open(src).convert('RGB')
            if cut:
                im = im.crop((0, cut[0], im.width, cut[1] or im.height))
            media[slug].append(save(im, folder, n))
    print(slug, len(pieces))
path.write_text(json.dumps(media, separators=(',', ':')))
