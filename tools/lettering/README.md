# Boston Drive Pennant

Pennant is an original display face for Boston Drive. Its slab serifs and clipped numbers draw on ballpark tickets and hand-painted scoreboards. Its capitals also cover lowercase input in headings. All ten numerals have the same advance so a timer can change without shifting the rest of the row.

The game, garage, film player and desktop launcher use one local WOFF2. The game keeps Barlow for instructions, route names, controls and captions. The skyline logo is a separate vector drawing. The historical scenes and source credits are part of the approved movie files.

### Rebuilding the font

The complete outlines and spacing are in [pennant.py](pennant.py). The regular Node build uses the checked-in font. To edit the letters, install `fonttools[woff]==4.69.1` in a Python virtual environment, then run these from the project root.

```sh
python tools/lettering/pennant.py
node tools/branding.mjs
```

The generator checks the character map and numeral spacing. It reads no third-party fonts. The file includes capitals, digits and a small punctuation set. Keep a fallback in the font stack. Edit the CSS in the web and offline player templates under [tools/trailer/watch](../trailer/watch/) and run the [film page build](../trailer/README.md) when changing the trailer player styles.
