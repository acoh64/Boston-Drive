"""Draw the Boston Drive Pennant headline face. No source fonts or outlines are imported.

Coordinates use a 700 unit cap grid. Chamfered slab serifs and narrow counters
recall hand-lettered tickets and painted outfield walls. Each loop after the
outer shape is a counter. Use * for another island (a colon, percent, etc.).
"""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.areaPen import AreaPen
from fontTools.svgLib.path import parse_path
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib import TTFont

OUT=Path(__file__).resolve().parents[2]/'dist'/'pennant.woff2'
ink={}
def draw(name,paths,pad=30,width=None):
    ink[name]=(paths,pad,width)

# Broad horizontal bars, a diagonal spur on the bowl, clipped interior corners.
draw('A','''0 0 V91 L47 104 175 700 H349 L475 104 522 91 V0 H290 V91 L338 103 320 193 H189 L170 103 219 91 V0 Z
/209 294 H301 L258 539 H253 Z''',18)
draw('B','''0 700 H329 Q467 700 467 562 V465 Q467 387 394 356 Q477 330 477 241 V140 Q477 0 333 0 H0 V93 L57 105 V595 L0 607 Z
/194 595 V406 H276 Q331 406 331 460 V545 Q331 595 277 595 Z
/194 307 V105 H282 Q339 105 339 159 V251 Q339 307 282 307 Z''')
draw('C','''468 647 V472 H338 L326 575 Q301 594 245 594 Q141 594 141 504 V192 Q141 106 245 106 Q298 106 327 125 L339 233 H469 V52 Q375 -9 231 -9 Q0 -9 0 190 V510 Q0 709 231 709 Q374 709 468 647 Z''',32)
draw('D','''0 700 H270 Q493 700 493 485 V215 Q493 0 270 0 H0 V93 L57 105 V595 L0 607 Z
/195 588 V112 H260 Q352 112 352 207 V491 Q352 588 260 588 Z''')
draw('E','''0 700 H443 V501 H334 L318 591 H194 V405 H340 V297 H194 V109 H324 L341 205 H450 V0 H0 V93 L57 105 V595 L0 607 Z''')
draw('F','''0 700 H448 V499 H338 L321 591 H195 V393 H361 V283 H195 V109 L272 94 V0 H0 V93 L57 105 V595 L0 607 Z''')
draw('G','''464 646 V489 H336 L323 575 Q298 594 243 594 Q140 594 140 502 V195 Q140 106 244 106 Q294 106 326 121 V266 L250 279 V370 H498 V279 L461 270 V53 Q379 -9 227 -9 Q0 -9 0 189 V507 Q0 709 232 709 Q374 709 464 646 Z''',32)
draw('H','''0 700 H240 V608 L193 595 V409 H350 V595 L303 608 V700 H543 V607 L486 595 V105 L543 93 V0 H303 V92 L350 105 V293 H193 V105 L240 92 V0 H0 V93 L57 105 V595 L0 607 Z''',27)
draw('I','0 700 H258 V607 L197 594 V106 L258 93 V0 H0 V93 L61 106 V594 L0 607 Z',30)
draw('J','''115 700 H428 V607 L373 595 V172 Q373 -9 174 -9 Q65 -9 0 35 V213 H109 L119 115 Q138 102 172 102 Q236 102 236 173 V591 L115 606 Z''',25)
draw('K','''0 700 H238 V607 L192 594 V390 L334 595 297 606 V700 H524 V606 L474 593 332 396 485 104 530 93 V0 H348 L240 295 192 225 V105 L238 93 V0 H0 V93 L57 105 V595 L0 607 Z''',24)
draw('L','''0 700 H270 V607 L195 592 V110 H313 L330 230 H442 V0 H0 V93 L57 105 V595 L0 607 Z''',26)
draw('M','''0 700 H228 L329 337 430 700 H651 V607 L596 595 V105 L651 93 V0 H419 V93 L465 105 V460 L362 121 H288 L185 460 V105 L232 93 V0 H0 V93 L56 105 V595 L0 607 Z''',24)
draw('N','''0 700 H194 L363 285 V595 L306 607 V700 H542 V607 L486 595 V0 H352 L179 422 V105 L236 93 V0 H0 V93 L56 105 V595 L0 607 Z''',26)
draw('O','''0 507 Q0 709 241 709 Q482 709 482 507 V193 Q482 -9 241 -9 Q0 -9 0 193 Z
/141 499 V201 Q141 103 241 103 Q341 103 341 201 V499 Q341 597 241 597 Q141 597 141 499 Z''',33)
draw('P','''0 700 H295 Q480 700 480 524 V432 Q480 256 295 256 H194 V108 L268 94 V0 H0 V93 L57 105 V595 L0 607 Z
/194 594 V362 H265 Q341 362 341 435 V521 Q341 594 265 594 Z''')
draw('Q','''0 507 Q0 709 241 709 Q482 709 482 507 V193 Q482 70 387 21 L455 -62 339 -108 262 -9 H241 Q0 -9 0 193 Z
/141 499 V201 Q141 103 241 103 Q341 103 341 201 V499 Q341 597 241 597 Q141 597 141 499 Z''',33)
draw('R','''0 700 H297 Q478 700 478 533 V457 Q478 354 389 314 L476 105 531 93 V0 H349 L256 284 H194 V105 L246 93 V0 H0 V93 L57 105 V595 L0 607 Z
/194 594 V389 H267 Q340 389 340 454 V528 Q340 594 267 594 Z''',25)
draw('S','''455 650 V492 H330 L316 578 Q287 598 234 598 Q148 598 148 535 V511 Q148 470 205 445 L347 379 Q465 326 465 217 V162 Q465 -9 232 -9 Q85 -9 0 54 V221 H127 L142 124 Q173 103 229 103 Q326 103 326 169 V197 Q326 244 267 271 L128 334 Q10 388 10 505 V540 Q10 709 231 709 Q361 709 455 650 Z''',32)
draw('T','''0 700 H490 V476 H384 L366 590 H314 V105 L380 92 V0 H110 V92 L176 105 V590 H124 L106 476 H0 Z''',20)
draw('U','''0 700 H243 V608 L193 595 V197 Q193 104 280 104 Q367 104 367 197 V595 L316 608 V700 H552 V607 L497 595 V187 Q497 -9 276 -9 Q55 -9 55 187 V595 L0 607 Z''',22)
draw('V','''0 700 H249 V608 L194 595 277 177 361 595 306 608 V700 H537 V607 L493 595 352 0 H186 L45 595 0 607 Z''',17)
draw('W','''0 700 H239 V608 L187 595 247 246 315 614 H418 L485 246 546 595 493 608 V700 H722 V607 L678 595 558 0 H420 L363 318 306 0 H165 L44 595 0 607 Z''',16)
draw('X','''0 700 H240 V610 L195 600 272 448 351 600 308 610 V700 H539 V607 L485 595 346 358 495 105 549 93 V0 H304 V91 L349 102 265 261 183 102 228 91 V0 H0 V93 L47 105 192 351 53 595 0 607 Z''',20)
draw('Y','''0 700 H236 V608 L194 595 276 385 356 595 312 608 V700 H538 V607 L489 595 338 267 V106 L402 92 V0 H134 V92 L199 106 V267 L50 595 0 607 Z''',16)
draw('Z','''16 700 H454 V601 L166 108 H325 L342 213 H452 V0 H0 V97 L288 592 H144 L129 496 H16 Z''',29)
# Fixed-width scoreboard numerals. The zeros have square shoulders.
def number(name,paths):
    draw(name,paths,width=495)

number('0','''0 604 L99 704 H331 L430 604 V96 L331 -4 H99 L0 96 Z
/137 550 V150 L180 108 H250 L293 150 V550 L250 592 H180 Z''')
number('1','''0 546 L164 700 H263 V113 L363 97 V0 H21 V97 L123 113 V484 L65 438 Z''')
number('2','''0 535 Q0 709 212 709 Q421 709 421 544 V490 Q421 388 325 293 L140 113 H293 L310 198 H421 V0 H0 V120 L223 353 Q284 417 284 487 V533 Q284 599 212 599 Q133 599 133 527 V463 H0 Z''')
number('3','''8 650 Q93 709 217 709 Q417 709 417 547 V483 Q417 400 338 363 Q427 331 427 240 V163 Q427 -9 213 -9 Q83 -9 0 56 V213 H121 L136 123 Q167 101 207 101 Q290 101 290 170 V237 Q290 305 212 305 H123 V411 H209 Q281 411 281 475 V537 Q281 600 208 600 Q169 600 140 583 L128 503 H8 Z''')
number('4','''0 286 L235 700 H384 V258 H449 V154 H384 V100 L432 91 V0 H178 V91 L252 104 V154 H0 Z
/122 258 H252 V492 Z''')
number('5','''19 700 H399 V583 H140 L133 447 Q169 460 232 460 Q425 460 425 294 V173 Q425 -9 211 -9 Q86 -9 0 55 V207 H120 L134 126 Q164 103 207 103 Q288 103 288 182 V280 Q288 351 213 351 Q157 351 121 313 L0 345 Z''')
number('6','''420 650 V520 H305 L292 583 Q264 599 231 599 Q138 599 138 497 V420 Q175 448 256 448 Q435 448 435 283 V163 Q435 -9 218 -9 Q0 -9 0 172 V502 Q0 709 233 709 Q346 709 420 650 Z
/138 291 V167 Q138 103 217 103 Q297 103 297 167 V278 Q297 344 220 344 Q164 344 138 315 Z''')
number('7','''0 700 H431 V596 L254 0 H106 L288 581 H130 L114 475 H0 Z''')
number('8','''0 172 V236 Q0 323 84 358 Q12 394 12 474 V539 Q12 709 219 709 Q426 709 426 539 V474 Q426 394 354 358 Q438 323 438 236 V172 Q438 -9 219 -9 Q0 -9 0 172 Z
/148 535 V470 Q148 406 219 406 Q290 406 290 470 V535 Q290 600 219 600 Q148 600 148 535 Z
/138 236 V168 Q138 101 219 101 Q300 101 300 168 V236 Q300 303 219 303 Q138 303 138 236 Z''')
number('9','''15 50 V180 H130 L143 117 Q171 101 204 101 Q297 101 297 203 V280 Q260 252 179 252 Q0 252 0 417 V537 Q0 709 217 709 Q435 709 435 528 V198 Q435 -9 202 -9 Q89 -9 15 50 Z
/297 409 V533 Q297 597 218 597 Q138 597 138 533 V422 Q138 356 215 356 Q271 356 297 385 Z''')
draw('ampersand','''521 330 H463 Q451 220 407 154 L449 105 523 88 V0 H384 L333 57 Q273 -9 182 -9 Q0 -9 0 166 V202 Q0 294 106 369 Q35 450 35 519 V562 Q35 709 210 709 Q379 709 379 568 V538 Q379 436 258 357 L330 263 348 330 305 338 V418 H521 Z
/164 567 V528 Q164 487 202 443 Q258 481 258 533 V567 Q258 610 211 610 Q164 610 164 567 Z
/176 282 Q130 253 130 193 V170 Q130 99 199 99 Q240 99 266 135 Z''',34)
draw('period','0 0 V128 H126 V0 Z',42)
draw('comma','0 128 H132 V-2 L55 -108 H0 L42 0 H0 Z',40)
draw('colon','0 0 V127 H126 V0 Z *0 321 V448 H126 V321 Z',46)
draw('hyphen','0 248 V359 H255 V248 Z',40)
draw('endash','0 248 V359 H403 V248 Z',40)
draw('emdash','0 248 V359 H650 V248 Z',45)
draw('exclam','0 700 H155 L126 194 H29 Z *13 0 V128 H142 V0 Z',46)
draw('question','''0 534 Q0 709 202 709 Q402 709 402 553 V479 Q402 400 319 331 Q244 273 244 219 V192 H121 V235 Q121 321 203 395 Q271 448 271 495 V540 Q271 603 201 603 Q126 603 126 538 V479 H0 Z *119 0 V128 H248 V0 Z''',40)
draw('quoteright','0 700 H133 V575 L68 479 H3 L42 571 H0 Z',24)
draw('quoteleft','133 479 H0 V604 L65 700 H130 L91 608 H133 Z',24)
draw('percent','''0 613 L58 701 H205 L264 613 V431 L205 355 H58 L0 431 Z
/97 589 V467 L111 445 H152 L168 467 V589 L152 611 H111 Z
*92 -13 L435 714 H528 L185 -13 Z
*353 269 L411 345 H558 L617 269 V87 L558 -1 H411 L353 87 Z
/450 233 V111 L466 89 H507 L521 111 V233 L507 255 H466 Z''',40)
draw('slash','0 -49 L279 744 H384 L105 -49 Z',16)
draw('plus','0 374 H152 V537 H264 V374 H416 V268 H264 V105 H152 V268 H0 Z',37)
draw('periodcentered','0 255 V383 H126 V255 Z',79)
draw('ellipsis','0 0 V128 H126 V0 Z *197 0 V128 H323 V0 Z *394 0 V128 H520 V0 Z',48)
draw('numbersign','''0 160 V259 H71 L98 442 H29 V540 H112 L135 700 H235 L212 540 H314 L337 700 H436 L413 540 H474 V442 H399 L372 259 H443 V160 H358 L335 0 H236 L259 160 H157 L134 0 H34 L57 160 Z
/171 259 H273 L300 442 H198 Z''',40)

def contour(paths,pen):
    for part in paths.split('*'):
        for index,loop in enumerate(part.split('/')):
            rec=RecordingPen()
            parse_path('M'+loop.strip(),rec)
            area=AreaPen()
            rec.replay(area)
            # Clockwise outside, counter-clockwise inside.
            rec.replay(ReverseContourPen(pen) if (area.value>0)==(index==0) else pen)

def build():
    family='Boston Drive Pennant'
    fb=FontBuilder(1000,isTTF=True)
    names=['.notdef','space']+list(ink)
    fb.setupGlyphOrder(names)
    cmap={ord(c):c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'}
    cmap.update({ord(c.lower()):c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'})
    for name,letters in {'space':' \u00a0','ampersand':'&','period':'.','hyphen':'-','endash':'–','emdash':'—','comma':',','colon':':','question':'?','exclam':'!','slash':'/','plus':'+','quoteright':"'’",'quoteleft':'‘','percent':'%','periodcentered':'·','ellipsis':'…','numbersign':'#'}.items():
        for c in letters:cmap[ord(c)]=name
    fb.setupCharacterMap(cmap)
    metrics={};glyphs={}
    for name in names:
        shape,pad,advance=ink.get(name,('0 0 V700 H365 V0 Z /69 64 H296 V636 H69 Z',38,447))
        p=TTGlyphPen(None)
        if name=='space':
            metrics[name]=(215,0)
        else:
            bounds=BoundsPen(None)
            contour(shape,bounds)
            x0,_,x1,_=bounds.bounds
            scale=.875
            box=round((x1-x0)*scale)
            advance=advance or round(box+2*pad*scale)
            bearing=round((advance-box)/2)
            contour(shape,TransformPen(p,(scale,0,0,1,bearing-x0*scale,0)))
            metrics[name]=(advance,bearing)
        glyphs[name]=p.glyph()
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=856,descent=-156,lineGap=0)
    fb.setupNameTable({'familyName':family,'styleName':'Regular','fullName':family,
                       'psName':'BostonDrivePennant-Regular','uniqueFontIdentifier':'BostonDrivePennant.1.0',
                       'version':'Version 1.000','designer':'Boston Drive',
                       'description':'Original display capitals and tabular figures for Boston Drive.'})
    fb.setupOS2(version=4,sTypoAscender=856,sTypoDescender=-156,sTypoLineGap=0,
        usWinAscent=856,usWinDescent=156,sCapHeight=700,sxHeight=700,usWeightClass=400,fsSelection=0xc0)
    fb.setupPost()
    pairs={'AT':-31,'AV':-44,'AW':-33,'AY':-45,'FA':-22,'LA':-8,'LT':-25,'LV':-36,
           'LW':-26,'LY':-35,'PA':-22,'RA':-4,'TA':-32,'TO':-12,'VA':-42,
           'VO':-11,'WA':-29,'YA':-42,'YO':-21,'TY':-4}
    addOpenTypeFeaturesFromString(fb.font,'feature kern {'+''.join(f'pos {a} {b} {v};' for (a,b),v in pairs.items())+'} kern;')
    fb.font.recalcTimestamp=False
    fb.font['head'].created=fb.font['head'].modified=3860000000
    fb.font.flavor='woff2'
    fb.save(OUT)
    font=TTFont(OUT)
    assert font.getBestCmap()==cmap
    assert len({font['hmtx'][str(d)][0] for d in range(10)})==1
    print(f'{family}, {len(glyphs)} glyphs, {OUT.stat().st_size} bytes')
if __name__=='__main__':build()
