"""Run from the project root with Python 3 and Pillow after editing the dilemmas."""

import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


PUBLIC = Path('public')
ART = PUBLIC / 'explorer'
OUTPUT = PUBLIC / 'questions'
FONT = str(PUBLIC / 'fonts' / 'NotoSerifKR-Regular.ttf')
CREAM = '#fff9e9'
GOLD = '#ffdb94'


def scenes():
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['node_modules/.bin/tsc', '--skipLibCheck', '--target', 'es2020',
                        '--module', 'commonjs', '--outDir', tmp, 'lib/dilemmas.ts'], check=True)
        return json.loads(subprocess.check_output([
            'node', '-e', 'console.log(JSON.stringify(require(process.argv[1]).QUESTIONS))',
            str(Path(tmp) / 'dilemmas.js'),
        ]))


def panorama():
    # Extend the gold ground, not the figures. The full original remains in the viewer.
    painting = Image.open(ART / 'klimt-kiss-pd.webp').convert('RGB')
    canvas = Image.new('RGB', (1920, 1410))
    ground = painting.crop((0, 0, 320, 840))
    for x in range(0, 1920, 320):
        tile = ImageOps.mirror(ground) if x % 640 else ground
        canvas.paste(tile, (x, 0))
        canvas.paste(ImageOps.flip(tile), (x, 840))
    # Feather the left margin, then use a strip of original gold leaf above the figures.
    fade = Image.linear_gradient('L').rotate(90).resize((230, painting.height))
    mask = Image.new('L', painting.size, 255)
    mask.paste(fade, (0, 0))
    canvas.paste(painting, (640, 126), mask)
    strip = painting.crop((18, 18, 182, 658)).transpose(Image.Transpose.ROTATE_90)
    top = Image.new('RGB', (1920, 164))
    for x in [0, 640, 1280]:
        top.paste(ImageOps.mirror(strip) if x == 640 else strip, (x, 0))
    mask = Image.new('L', top.size, 255)
    mask.paste(ImageOps.flip(Image.linear_gradient('L')).resize((1920, 38)), (0, 126))
    canvas.paste(top, (0, 0), mask)
    canvas.save(ART / 'kiss-panorama.webp', quality=80, method=6)
    return canvas


def poster(name, source, label, title, focus, vertical=False, options=None):
    width, height = (1080, 1920) if vertical else (1200, 630)
    image = ImageOps.fit(source, (width, height), Image.Resampling.LANCZOS,
                         centering=(.69 if name in ('truth', 'love') else .5, focus))
    if vertical:
        opacity = [int(255 * (.09 + .8 * min(1, max(0, (y / height - .18) / .55)))) for y in range(height)]
        mask = Image.new('L', (1, height))
    else:
        opacity = [int(255 * (.08 + .84 * min(1, max(0, (.87 - x / width) / .59)))) for x in range(width)]
        mask = Image.new('L', (width, 1))
    mask.putdata(opacity)
    image.paste((20, 19, 12), (0, 0, width, height), mask.resize(image.size))
    draw = ImageDraw.Draw(image)

    def text(x, y, copy, size, color=CREAM, limit=None):
        font = ImageFont.truetype(FONT, size)
        while limit and font.getlength(copy) > limit:
            size -= 1
            font = ImageFont.truetype(FONT, size)
        draw.text((x, y), copy, fill=color, font=font, anchor='lt', stroke_width=1)

    y = 892 if vertical else 148
    draw.line((76, y + 13, 132, y + 13), fill=GOLD, width=3)
    text(156, y, label, 32 if vertical else 25, GOLD)
    for i, line in enumerate(title.split('\n')):
        text(74, y + (95 if vertical else 80) + i * (110 if vertical else 84),
             line, 80 if vertical else 61, limit=930 if vertical else 720)
    if vertical:
        for i, choice in enumerate(options):
            top = 1295 + i * 144
            draw.rectangle((76, top, 1004, top + 120), outline='#e3d8be', width=2)
            text(122, top + 38, 'AB'[i], 43, GOLD)
            text(227, top + 38, choice, 42, limit=705)
    text(76, 1640 if vertical else 514, '오늘의철학', 38 if vertical else 28)
    if vertical:
        text(598, 1646, 'philo-web.vercel.app', 30, GOLD)
    image.save(OUTPUT / f"{name}{'-story' if vertical else ''}.jpg", quality=88, optimize=True)


if __name__ == '__main__':
    OUTPUT.mkdir(exist_ok=True)
    kiss = panorama()
    for scene in scenes():
        name = scene['slug']
        source = kiss if scene['art']['src'].endswith('klimt-kiss-pd.webp') else Image.open(PUBLIC / scene['art']['src'].lstrip('/')).convert('RGB')
        for vertical in (False, True):
            poster(name, source, scene['theme'], scene['question'], scene['art']['focus'] / 100,
                   vertical, scene['options'])
    poster('guess', Image.open(ART / 'academy-scene-v1.webp'), '친구 퀴즈', '너는 나를\n얼마나 잘 알아?', .5)
    poster('gift', Image.open(ART / 'vangogh-night-pd.webp'), '한 사람을 위한 전시', '너를 생각하며\n그림 세 점을 골랐어.', .35)
