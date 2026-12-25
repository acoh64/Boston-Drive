"""Package only the two public 1080p movies and the trailer player for Pages.

Run this when cutting a *new trailer*, not at game startup or on ordinary
deployments. All poster and chapter stills come from the finished movies.
"""
from base64 import b64decode
from html import escape
from pathlib import Path
from string import Template
import json
import shutil
import subprocess
import sys

from build import DIST, HERE, frame, timeline
from edition import CUT, SLUG, TITLE

SOURCES = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {sources} from '../sources.js';process.stdout.write(JSON.stringify(sources))"
], cwd=HERE))
DATES = {'harbor': 1.62, 'tea': 4.6, 'map': 13.3, 'lexington': 16.3,
         'concord': 18.1, 'declaration': 19.64}


def imprint(still, wide):
    items = []
    for key, at in DATES.items():
        art = {k: escape(v) for k, v in SOURCES[key].items()}
        thumb = still(wide, at, 320)
        items.append(f'''<li><a href="{art['url']}" rel="noopener noreferrer" target="_blank">
          <img src="{thumb}" alt="" loading="lazy" width="320" height="180">
          <div><strong>{art['title']}</strong>
           <span>{art['by']} · {art['collection']}</span>
           <p>{art['note']}</p></div>
          <svg aria-hidden="true"><use href="#arrow"/></svg></a></li>''')
    return '''<section id="sources" aria-labelledby="archive">
      <div class="section-head"><h2 id="archive">Image <span>credits</span></h2><a href="#screen">Back to trailer ↑</a></div>
      <ol>''' + '\n'.join(items) + '''</ol>
      <p>Each image links to the original catalog record or museum photograph.
      Boston Drive supplied the city, train sounds and station announcements. The trailer uses custom cameras,
      lighting and staged action. The narrator, driver, score and additional effects were made with OpenAI Sound.</p>
    </section>'''


def render(movies):
    dest = DIST/'trailer'
    dest.mkdir(exist_ok=True)
    if dest.is_symlink():
        raise ValueError('Expected the real trailer folder')
    wide = movies/(TITLE+' - Share.mp4')
    phone = movies/(TITLE+' - Vertical.mp4')

    def copy(src, name):
        if (dest/name).is_symlink() or src.stat().st_size >= 100*1024**2:
            raise ValueError(name)
        shutil.copyfile(src, dest/name)
        return name

    def still(film, at, size):
        name = ('wide' if film == wide else 'phone')+f'-{round(at*30):04}-{size}.jpg'
        (dest/name).write_bytes(b64decode(frame(film, at, size).split(',',1)[1]))
        return name

    full = copy(wide, SLUG+'.mp4')
    short = copy(phone, SLUG+'-vertical.mp4')
    # The URLs below are all relative, so older game tags stay playable
    # from the local history server as well as the two public origins.
    buttons, subs, routes = timeline(movies, wide, still)
    feature = '''<nav class="places" aria-label="Brattle Book Shop">
        <strong>Brattle Book Shop</strong>
        <a href="../?time=15.4&amp;season=fall#enter=brattle/yard">Browse the carts <span>West Street</span></a>
        <a href="../#transit=brattle/harsq">Take the T <span>From Harvard Square</span></a>
       </nav>'''
    styles = '\n'.join(line.replace('url(', 'url(../') for line in
                       (DIST/'drive.css').read_text().splitlines()
                       if line.startswith('@font-face') and 'family:Digits' not in line)
    meta = '''<meta name="description" content="Watch the Boston Drive trailer and jump from a scene straight into the game.">
       <meta property="og:title" content="Boston Drive · Watch the trailer">
       <meta property="og:image" content="https://acoh64.github.io/Boston-Drive/trailer/cover.jpg">
       <meta property="og:description" content="From two lanterns at Old North Church to two headlights on Charles Street.">'''
    html = Template((HERE/'page.html').read_text()).substitute(
        meta=meta, preload='none', edition='Official trailer', heading='Chapters', cut=CUT,
        headerFiles='', arrival='<a class="review" href="#sources">Image credits</a>',
        comparison=f'<small>{CUT}</small>',
        asideLink='<a href="../#challenges">All challenges <svg aria-hidden="true"><use href="#arrow"/></svg></a>',
        footer=f'<span>Boston Drive <b>·</b> {CUT}</span><a href="#sources">Image credits</a><a href="../">Play Boston Drive</a>',
        routes=routes.replace('<', r'\u003c'), subtitles=json.dumps(subs, ensure_ascii=False).replace('<', r'\u003c'),
        style=styles+'\n'+(HERE/'watch.css').read_text()+'\n'+(HERE/'web.css').read_text(),
        client=(HERE/'stream.js').read_text()+'\n'+(HERE/'watch.js').read_text(),
        launcher='../', game='../', wide=full, master=full, phone=short, upright=short,
        cover=copy(movies/(TITLE+'.jpg'), 'cover.jpg'), tall=still(phone, 50.2, 594),
        icon='../drive.svg', brand='../boston-drive-hud.svg', cab=copy(HERE/'cab.jpg', 'cab.jpg'),
        chapters='\n'.join(buttons), feature=feature, sources=imprint(still, wide),
        pool=still(wide, 58.46, 900), pizza=still(wide, 59.84, 900))
    if any(x in html.lower() for x in ('.zip"', 'zip</a>', 'local preview', 'file://', '/users/', 'sandbox:', ' master.mp4')):
        raise ValueError('Local-only file in web export')
    (dest/'index.html').write_text(html)
    print('Player packaged with', len(buttons), 'chapters,', len(SOURCES), 'source links and both captioned films')


if __name__ == '__main__':
    render(Path(sys.argv[1]).resolve(strict=True))
