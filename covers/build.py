"""Exports covers.html to public/work/<slug>/cover.webp. Usage: python3 covers/build.py [slug ...]   (needs Chrome and Pillow)"""
import re, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

here = Path(__file__).resolve().parent
chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
slugs = sys.argv[1:] or re.findall(r'class="c" id="([\w-]+)"', (here / 'covers.html').read_text())
for slug in slugs:
    tmp = tempfile.mkdtemp()
    png = Path(tmp) / 'c.png'
    p = subprocess.Popen([chrome, '--headless', '--disable-gpu', f'--user-data-dir={tmp}/u', '--hide-scrollbars', '--window-size=1720,900',
                          '--virtual-time-budget=3000', f'--screenshot={png}', f'file://{here}/covers.html?c={slug}'],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        p.wait(20)
    except subprocess.TimeoutExpired:  # Chrome sometimes stays alive after saving
        p.kill()
    Image.open(png).convert('RGB').crop((0, 0, 1720, 640)).save(here.parent / 'public/work' / slug / 'cover.webp', quality=84)
    print(slug)
    shutil.rmtree(tmp, ignore_errors=True)
