#!/usr/bin/env python3
"""Make the small list version of every publication figure.

Each figure ships twice: `<name>-lg.webp`, the full export (~1500px wide) that
opens when a reader clicks the figure, and `<name>.webp`, a 480px copy for the
lists, where the figure is drawn 184 to 216px wide. The list pages used to
download the full exports just to shrink them, about 100 KB a figure.

    python3 tools/thumbs.py           # write any missing or stale thumbnail
    python3 tools/thumbs.py --force   # rewrite them all

To add a paper's figure: export it as assets/images/publications/<name>-lg.webp,
run this, and point `figure.src` in data/publications.json at <name>.webp.
Needs Pillow (pip install pillow).
"""
import pathlib
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIR = ROOT / 'assets' / 'images' / 'publications'
WIDTH = 480


def main():
    force = '--force' in sys.argv
    for big in sorted(DIR.glob('*-lg.webp')):
        small = big.with_name(big.name.replace('-lg.webp', '.webp'))
        if small.exists() and not force and small.stat().st_mtime >= big.stat().st_mtime:
            continue
        im = Image.open(big)
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        h = round(im.height * WIDTH / im.width)
        im.resize((WIDTH, h), Image.LANCZOS).save(small, 'WEBP', quality=84, method=6)
        print(f'{small.relative_to(ROOT)}  {WIDTH}x{h}  {small.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
