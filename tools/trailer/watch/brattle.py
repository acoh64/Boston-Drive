"""An optional offline West Street tour. The reel and site stay separate."""
from html import escape
from pathlib import Path
from string import Template
from urllib.parse import quote
import json
import re
import subprocess
import sys
from build import DIST, HERE, frame, uri, typefaces


def build_tour(folder):
    folder = folder.resolve(strict=True)
    if folder == DIST or DIST in folder.parents:
        raise ValueError('The tour belongs beside the exported desktop game')
    def local(name):
        if not (folder / name).is_file():
            raise FileNotFoundError(name)
        return quote(name)

    video = 'West Street.mp4'
    reel = folder / video
    game = local('Boston Drive/Play Boston Drive.html')
    launcher = local('Boston Drive/Start here.html')
    info = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_chapters', '-show_streams', '-of', 'json', reel]))
    movie = next(s for s in info['streams'] if s['codec_type'] == 'video')
    if (int(movie['nb_frames']), movie['width'], movie['height']) != (907, 1920, 1080):
        raise ValueError('Expected the 1080p West Street tour')
    index = [[round(float(c['start_time'])*30)/30, c['tags']['title']]
             for c in info['chapters']]
    assert len(index) == 11 and index[0][0] == 0
    build = re.search(r'play\.js\?v=([0-9.]+)', (DIST/'index.html').read_text())[1]
    if build not in (folder/'Boston Drive/Quick Start.txt').read_text():
        raise ValueError('Desktop export is out of date')
    destinations = [
        ('Highlander', 'Drive from here', 1.25, '15.4', 'brattle/car'),
        ('West Street', 'Arrive on foot', 3.55, '15.4', 'brattle/street'),
        ('Main floor', 'New arrivals', 15.7, '15.4', 'brattle/browse'),
        ('Second floor', 'Maps & prints', 22.85, '15.4', 'brattle/maps'),
        ('Third floor', 'Rare Book Room', 25.82, '15.4', 'brattle/rare'),
        ('After dark', 'Browse the carts', 29.22, '21.4', 'brattle/yard'),
    ]
    links = []
    for title, action, at, hour, target in destinations:
        links.append(f'''<a class="stop" href="{game}?season=fall&amp;time={hour}#enter={target}">
          <img width="512" height="288" src="{frame(reel, at, 512)}" alt="">
          <small>{escape(title)}</small><strong>{escape(action)} <svg><use href="#go"/></svg></strong></a>''')
    details = Template((HERE/'brattle.html').read_text()).substitute(
        video=local(video), watch=local('Play and watch.html'), launcher=launcher, game=game,
        icon=uri('image/svg+xml', (DIST/'drive.svg').read_bytes()),
        brand=uri('image/svg+xml', (DIST/'boston-drive-hud.svg').read_bytes()),
        style=typefaces()+'\n'+(HERE/'brattle.css').read_text(), client=(HERE/'brattle.js').read_text(),
        cue=json.dumps(index, ensure_ascii=False).replace('<',r'\u003c'),
        build=build, poster=frame(reel, 3.72, 1512), stops='\n'.join(links))
    output = folder/'Visit Brattle.html'
    if output.is_symlink():
        raise ValueError('Expected a regular preview file')
    output.write_text(details, encoding='utf-8')
    print('West Street ·', len(links), 'entrances and', len(index), 'chapters,', output.stat().st_size, 'bytes')


if __name__ == '__main__':
    build_tour(Path(sys.argv[1]))
