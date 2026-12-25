"""Put a local watch page beside an extracted release, never in the ZIP or on the site."""
from base64 import b64encode
from html import escape
import json
import os
from pathlib import Path
import re
from string import Template
import subprocess
import sys
from urllib.parse import quote
from edition import CUT, NUMBER, TITLE

HERE = Path(__file__).resolve().parent
DIST = HERE.parents[2] / 'dist'


def uri(mime, data):
    return 'data:' + mime + ';base64,' + b64encode(data).decode('ascii')


def frame(movie, at, width):
    data = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-ss', str(at), '-i', movie, '-map', '0:v:0',
        '-frames:v', '1', '-vf', f'scale={width}:-2:flags=lanczos',
        '-c:v', 'mjpeg', '-q:v', '3', '-f', 'image2pipe', '-'])
    if not data.startswith(b'\xff\xd8'):
        raise ValueError(f'Missing frame at {at}')
    return uri('image/jpeg', data)


def captions(path):
    def seconds(label):
        h, m, s = label.replace(',', '.').split(':')
        return int(h)*3600 + int(m)*60 + float(s)
    rows = []
    for block in path.read_text(encoding='utf-8').strip().split('\n\n'):
        _, when, line = block.split('\n', 2)
        a, b = map(seconds, when.split(' --> '))
        if a >= b or (rows and rows[-1][1] > a):
            raise ValueError(f'Bad cue at {when}')
        rows.append([a, b, line])
    return rows


def typefaces():
    fonts = []
    for line in (DIST/'drive.css').read_text().splitlines():
        if line.startswith('@font-face') and 'family:Digits' not in line:
            fonts.append(re.sub(r'url\(([^)]+)\)', lambda m:
                         'url(' + uri('font/woff2', (DIST/m[1]).read_bytes()) + ')', line))
    return '\n'.join(fonts)


def timeline(movies, wide, still):
    chapters = [
        ('Boston Harbor', 0, 0, 3.5),
        ('Two lanterns', 8.8, 6.6, 10.4),
        ('Use your blinker, kid!', 20.8, 10.8, 24.57),
        ('Cambridge & the T', 30.2, 20.2, 35.1),
        ('Common to Copley', 45.7, 29.2, 46.7),
        ('Tasty Burger', 55.2, 32.2, 57.18),
        ('North End', 59.2, 35.2, 59.75),
        ('Fenway to Storrow', 61.7, 37.2, 64.4),
    ]
    buttons = []
    for label, a, b, at in chapters:
        buttons.append(f'''<button class="cue" type="button" data-wide="{a}" data-phone="{b}">
        <img width="160" height="90" src="{still(wide, at, 256)}" alt="">
        <span>{escape(label)}</span><time></time></button>''')
    subs = [captions(movies/(TITLE + suffix + '.en.srt')) for suffix in ('', ' - Vertical')]
    routes = subprocess.check_output([
        'node', '--input-type=module', '-e',
        "import {routes} from './scenes.mjs';process.stdout.write(JSON.stringify(routes))"],
        cwd=HERE, text=True)
    return buttons, subs, routes


def render(folder):
    folder = folder.resolve(strict=True)
    movies = folder.parent / 'Trailer' / CUT
    if DIST == folder or DIST in folder.parents:
        raise ValueError('Use the local preview folder')
    def local(path):
        if not path.is_file():
            raise FileNotFoundError(path)
        return quote(os.path.relpath(path, folder))
    wide = movies / (TITLE + ' - Share.mp4')
    phone = movies / (TITLE + ' - Vertical.mp4')
    launcher = folder / 'Boston Drive/Start here.html'
    disk = folder / 'Boston Drive - Desktop.zip'
    game = folder / 'Boston Drive/Play Boston Drive.html'
    build = re.search(r'play\.js\?v=([0-9.]+)', (DIST/'index.html').read_text())[1]
    if build not in (folder/'Boston Drive/Quick Start.txt').read_text():
        raise ValueError('Extracted game and dist versions differ')
    buttons, subs, routes = timeline(movies, wide, frame)
    def review(filename, label, fallback=''):
        path = movies / 'Review' / filename
        if not path.is_file():
            return fallback
        return f'<a class="review" href="{local(path)}">{label}<svg aria-hidden="true"><use href="#arrow"/></svg></a>'
    extras = ''
    for filename, label in [('Review/Across the Charles.mp4', 'Intro video'),
                             ('Review/Tire contact.mp4', 'Tire comparison · 0:16'),
                             ('Boston Drive - Logo kit.zip', 'Logo kit')]:
        path = movies / filename
        if path.is_file():
            download = ' download' if path.suffix == '.zip' else ''
            extras += f'<a href="{local(path)}"{download}>{label}</a>'
    destination = folder / 'Visit Brattle.html'
    feature = ''
    if destination.is_file():
        feature = f'''<nav class="places" aria-label="Brattle Book Shop">
            <strong>9 West Street</strong>
            <a href="{local(destination)}">Brattle Book Shop <span>Watch the tour</span></a>
            <a href="{local(game)}?season=fall&amp;time=15.4#enter=brattle/yard">Sale lot <span>Find the tickets</span></a>
            <a href="{local(game)}#transit=brattle/harsq">Take the T <span>Ride from Harvard</span></a>
        </nav>'''
    copley = folder.parent / 'Copley Square/Compare.html'
    if copley.is_file():
        aside, label = local(copley), 'Copley before &amp; after'
    else:
        aside, label = local(game) + '#challenges', 'All challenges'
    data = Template((HERE/'page.html').read_text()).substitute(
        meta='', preload='metadata', edition='Desktop <b>'+build+'</b>',
        cut=CUT, heading=f'Signals <span>{NUMBER}</span>', feature=feature, sources='',
        headerFiles=f'<a class="zip" href="{local(disk)}" download><svg aria-hidden="true"><use href="#download"/></svg>Offline ZIP</a>',
        asideLink=f'<a href="{aside}">{label} <svg aria-hidden="true"><use href="#arrow"/></svg></a>',
        footer=f'''<span>Boston Drive <b>·</b> Local preview <b>·</b> {build}</span>
          {extras}<a href="{local(movies/(TITLE+'.mp4'))}" download>Widescreen master</a>
          <a href="{local(movies/(TITLE+' - Vertical master.mp4'))}" download>Vertical master</a>
          <a href="{local(movies/'History and credits.md')}">History &amp; credits</a>
          <a class="mobile-zip" href="{local(disk)}" download>Game ZIP</a>''',
        arrival=review('Across the Charles.html', 'Replay intro'),
        comparison=review('Compare.html', 'Compare cuts', '<small>Chapters</small>'),
        routes=routes.replace('<', r'\u003c'),
        style=typefaces() + '\n' + (HERE/'watch.css').read_text(),
        client=(HERE/'watch.js').read_text(), launcher=local(launcher),
        game=local(game), wide=local(wide), phone=local(phone),
        master=local(movies/(TITLE + '.mp4')), cover=local(movies/(TITLE + '.jpg')),
        upright=local(movies/(TITLE + ' - Vertical master.mp4')),
        tall=frame(phone, 49.9, 594), chapters='\n'.join(buttons),
        subtitles=json.dumps(subs, ensure_ascii=False).replace('<', r'\u003c'),
        cab=uri('image/jpeg', (HERE/'cab.jpg').read_bytes()),
        pool=frame(wide, 58.46, 900), pizza=frame(wide, 59.84, 900),
        brand=uri('image/svg+xml', (DIST/'boston-drive-hud.svg').read_bytes()),
        icon=uri('image/svg+xml', (DIST/'drive.svg').read_bytes()))
    output = folder/'Play and watch.html'
    if output.is_symlink():
        raise ValueError('Expected a regular preview file')
    output.write_text(data, encoding='utf-8')
    print(output.name, output.stat().st_size, 'bytes')


if __name__ == '__main__':
    render(Path(sys.argv[1]))
