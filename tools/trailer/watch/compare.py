"""Compare the local widescreen masters. No production assets enter the game."""
from pathlib import Path
from string import Template
from urllib.parse import quote
from html import escape
import os
import sys
from build import DIST, HERE, frame, uri, typefaces
from edition import CUT, NUMBER, PREVIOUS, TITLE

# Only changed passages. These are the wide cut's in/out points in seconds
# and a frame to hold when switching between scenes. The church shot here
# is 'warning', which used to have a credit, not the later dissolve.
SHOTS = [
    ('credits', 'Harbor prints', 'Boston Harbor', 0, 8.8, 126,
     'Look in the lower left for the smaller credits. Currier’s line stays in place across both views of the Tea Party.'),
    ('lights', 'Lanterns', 'Old North Church', 8.8, 11.8, 312,
     'The two lanterns appear without an image credit.'),
    ('map', 'River map', 'Crossing the Charles', 11.8, 15, 396,
     'The map credit stays in the corner while the dotted route crosses the river.'),
    ('prints', 'Revolution', 'Lexington and Concord', 15, 20.8, 552,
     'Watch the credit change from the Doolittle engravings to Dunlap’s printing of the Declaration.'),
    ('driver', 'Driver', 'Charles Street', 24.8, 29, 831,
     'Watch the elbow bend over the driver’s door and the wrist turn as the hand comes up.'),
    ('common', 'State House', 'Boston Common', 45.7, 47.7, 1401,
     'The camera rises past the portico to the gilded State House dome. The same model now stands above the Common in the game.')
]


def compare(folder):
    game = folder.resolve(strict=True)
    films = game.parent/'Trailer'
    review = films/CUT/'Review'
    if DIST == review.resolve() or DIST in review.resolve().parents:
        raise ValueError('Use the local preview directory')
    review.mkdir(parents=True, exist_ok=True)
    current = review.parent/(TITLE+'.mp4')
    previous = films/f'Signals {PREVIOUS}'/f'Boston Drive - Signals {PREVIOUS}.mp4'
    def url(path):
        if not path.is_file():
            raise FileNotFoundError(path)
        return quote(os.path.relpath(path, review))
    entries = []
    for key, short, label, start, end, focus, text in SHOTS:
        a, b = round(start*30), round(end*30)
        assert a < focus < b <= 91*30
        image = frame(current, (focus-.02)/30, 288)
        entries.append(f'''<button type="button" data-shot="{key}"
          data-at="{focus}" data-start="{a}" data-end="{b}"
          data-label="{escape(label)}" data-note="{escape(text)}">
          <img src="{image}" width="288" height="162" alt=""><span>{escape(short)}</span></button>''')
    html = Template((HERE/'compare.html').read_text()).substitute(
        previous=PREVIOUS, current=NUMBER,
        older=url(previous), newer=url(current), watch=url(game/'Play and watch.html'),
        icon=uri('image/svg+xml', (DIST/'drive.svg').read_bytes()),
        brand=uri('image/svg+xml', (DIST/'boston-drive-hud.svg').read_bytes()),
        style=typefaces()+'\n'+(HERE/'compare.css').read_text(), shots='\n'.join(entries),
        js=(HERE/'compare.js').read_text())
    target = review/'Compare.html'
    if target.is_symlink():
        raise ValueError('Expected a regular local file')
    target.write_text(html, encoding='utf-8')
    print('Two local masters,', len(entries), 'comparisons,', target.stat().st_size, 'bytes')


if __name__ == '__main__':
    compare(Path(sys.argv[1]))
