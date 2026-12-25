"""Sample Cambridge road ratings and relative age from the two public works maps.

Use the 2026 Five Year Sidewalk and Street Reconstruction Plan.
No page image or government artwork is part of the game. Coordinates
are in PDF image pixels, derived by aligning the surveyed network with
the city centerlines, then optimizing the affine fit. To update the
edition, check scale and rotation against the real junctions again.

  python condition.py /path/to/cambridge5yearplan2026pages1.pdf work
"""

import json
import sys
from pathlib import Path
from io import BytesIO
import numpy as np
from pypdf import PdfReader
from PIL import Image

# Rows are metres east, metres south, and the game origin.
survey = np.array([[.276489225, -.158491599], [.158276585, .276247316],
                   [2849.2016, 867.470883]])
works = np.array([[.281173715, -.161602292], [.161436755, .281033479],
                  [2744.73706, 975.455280]])


def ratings(file):
    doc = PdfReader(file)
    f = doc.pages[14]['/Resources']['/XObject']['/Im1']
    p = np.array(Image.open(BytesIO(f.get_data())))
    assert p.shape == (1577, 3081, 3)
    r, g, b = p.astype('int16').transpose(2, 0, 1)
    # The survey key is dark blue, cyan, green, orange and red.
    bins = np.select([(r < 95) & (g < 126) & (b > 160) & (b > g+72),
                      (r < 102) & (g > 136) & (b > 160) & (b > g+2),
                      (r < 100) & (g > 106) & (b < 133) & (g > r+78) & (g > b+50),
                      (r > 152) & (g > 98) & (b < 98) & (r > g+32),
                      (r > 137) & (g < 98) & (b < 109) & (r > g+103)],
                     [1, 2, 3, 4, 5], 0).astype('uint8')
    # Legends, outside the mapped boundary
    bins[1287:, 2282:] = 0
    image = doc.pages[20]['/Resources']['/XObject']['/Im0']
    raw = np.frombuffer(image.get_data(), 'uint8').reshape(1808, 2753, 3)
    red, green, blue = raw.transpose(2, 0, 1)
    completed = (red < 67) & (green >= 46) & (green < 118) & (blue > 126)
    completed[1443:, 1900:] = False
    return bins, completed


def attributes(a, score, completed):
    _, name, kind, x, y, X, Y = a
    d = np.hypot(X-x, Y-y)
    if d < 1.61 or kind in ('motorway', 'trunk', 'service'):
        return 0, 0, 0.
    margin = min(8.3, .249*d)
    t = np.linspace(margin/d, 1-margin/d, max(5, int(np.ceil(d/2.34))))
    pts = np.column_stack((x+(X-x)*t, y+(Y-y)*t, np.ones_like(t)))

    def read(grid, transform):
        u, v = np.floor(pts @ transform).astype(int).T
        inside = (u >= 0) & (u < grid.shape[1]) & (v >= 0) & (v < grid.shape[0])
        return grid[v[inside], u[inside]]

    bins = np.bincount(read(score, survey), minlength=6)
    bins[0] = 0
    category = bins.argmax()
    match = bins[category]/len(t)
    # Ignore ambiguous approaches, alleys, partial matches and the
    # colored pixels at a crossing that belongs to another road.
    if match < (.676 if d > 14 else .88) or bins[category] < .777*bins.sum():
        category = 0
    done = read(completed, works).sum()/len(t) > (.709 if d > 14 else .894)
    return int(category), int(done), float(d)


def calculate(path, folder):
    data = json.loads((folder/'axes.json').read_text())
    maps = ratings(path)
    output = []
    totals = np.zeros((6, 2))
    for a in data:
        k, recent, length = attributes(a, *maps)
        totals[k, recent] += length
        if k or recent:
            output.append([a[0], k, recent])
    (folder/'ratings.json').write_text(json.dumps(output, separators=(',', ':')))
    print('Cambridge samples', len(output), 'rated km', round(totals[1:].sum()/1000, 2))
    print('Miles by repair category', (totals[1:].sum(axis=1)/1609.344).round(2))
    print('Completed reconstruction km', round(totals[:, 1].sum()/1000, 1))


if __name__ == '__main__':
    calculate(sys.argv[1], Path(sys.argv[2]))
