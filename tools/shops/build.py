"""Fit OSM shop points to Boston Drive's street walls. Requires Shapely 2.
Run from the checkout with python tools/shops/build.py after a map change.
The Central Square section uses measured spans and specific tenant splits.
"""
import json, math, re
from collections import defaultdict
from pathlib import Path
from shapely import Point, LineString, Polygon, STRtree

here=Path(__file__).resolve().parent
root=here.parents[1]
data=json.loads((root/'dist/city.json').read_text())
buildings=data['buildings']
fabric={tuple(r[0]):r for r in json.loads((root/'fabric.json').read_text())}
polys=[Polygon(b['p']) for b in buildings]
tree=STRtree(polys)
reserved={tuple(sig) for sig in json.loads((root/'special.json').read_text())['keys']}
roads=[r for r in data['roads'] if r['t'] not in ('motorway','motorway_link','trunk') and not r['b']]
lines=[LineString(r['p']) for r in roads]
streets=STRtree(lines)
def signature(i):
    p=buildings[i]['p']
    return (*p[0],len(p))

def edges(i):
    # Clockwise in X,Z. Positive local horizontal always reads left to right.
    f=fabric.get(signature(i))
    if f:
        for x,z,X,Z,b,h,*_ in f[12]:
            if b<.44 and h>3 and math.hypot(X-x,Z-z)>2.25:
                yield (x,z),(X,Z)
    else:
        p=polys[i].exterior
        if p.is_ccw:p=p.reverse()
        v=list(p.coords)
        for a,b in zip(v,v[1:]):
            if math.dist(a,b)>2.25:yield a,b

def axes(p):
    x,z=p
    return (-(x+2340)*.782-(z+1243)*.623,(x+2340)*.623-(z+1243)*.782)

def mix(a,b,f):
    return tuple(x+(y-x)*f for x,y in zip(a,b))

rows=[]
blocked=set()
def place(name,kind,number,i,a,b,custom=0,street="Massachusetts Avenue"):
    assert math.dist(a,b)>2.10, (name,a,b)
    rows.append([name,kind,str(number),int(i),*(round(v,2) for v in (*a,*b)),custom,street])

def avenue(i,s,tenants,low=-1000,high=1000):
    # S increases towards Harvard. Pick the corresponding surveyed exterior
    # then divide it by the real bay order, including gaps for unnamed uses.
    def score(e):
        u,d=axes(e[0])
        v,h=axes(e[1])
        return abs((u+v)*.5-s)+abs(d-h)*4+abs((d+h)*.5-(-12 if d<0 else 20))*.08
    a,b=min(edges(i),key=score)
    u=axes(a)[0]
    v=axes(b)[0]
    assert abs((u+v)*.5-s)<6, (i,s,u,v)
    lo,hi=max(low,min(u,v)),min(high,max(u,v))
    loc=lambda k:mix(a,b,(k-u)/(v-u))
    left=lo
    for right,n,name,kind in tenants:
        if right is None:right=hi
        if name:
            p,q=loc(left+.07),loc(right-.07)
            if v<u:p,q=q,p
            place(name,kind,n,i,p,q,1)
        left=right
    blocked.add(i)

# Mass Ave south, Pearl & Magazine to River Street
avenue(1774,-293,[(-301,424,'Mariposa Bakery','bakery'),(-295,428,'City Express Cleaners','laundry'),(-289,0,'',''),(None,438,'MoreFun','toys')])
avenue(1778,-268,[(None,450,'Central Square Theater','theatre')])
avenue(1778,-259,[(-259,450,'La Fábrica Central','restaurant'),(None,450,'Veggie Galaxy','restaurant')])
avenue(1777,-247,[(None,464,'Darling','bar')])
avenue(1776,-233,[(-237,468,'Central Convenience Store','convenience'),(-231,472,'The Middle East Upstairs','music'),(-226,474,'ZuZu','restaurant'),(None,480,'The Middle East','music')])
avenue(1819,-201,[(None,496,'Clover','restaurant')])
avenue(16715,-190,[(None,502,'Vialé','restaurant')])
avenue(1563,-174,[(None,512,'The Phoenix Landing','pub')])
avenue(1549,-167,[(None,520,'The Goodwill Store','clothes')])
avenue(1557,-155,[(None,524,'The Mad Monkfish','restaurant')],high=-150)
avenue(1556,-140,[(-142,0,'',''),(-139,536,'The Dance Complex','theatre'),(None,538,'Cheapo Records','music')])
avenue(1555,-124,[(-125.35,546,'5 Spices House','restaurant'),(-120.75,548,'Teddy Shoes','shoes'),(None,550,'Gabary House of Alterations','tailor')])
blocked.add(1554)  # bespoke corner mesh and entrance
avenue(1361,-67,[(None,580,'Good Nature','shop')],high=-69)
avenue(1357,-37,[(-45,0,'',''),(-36.6,598,'Chipotle','restaurant'),(-24,600,'Supreme Liquors','alcohol'),(None,614,'Red Fox Escapes','theatre')])
avenue(1360,-13,[(None,618,'City Smoke Shop','shop')],low=-19,high=-12)
avenue(1359,11,[(15,624,'CVS Pharmacy','pharmacy'),(None,630,'Cambridge Savings Bank','bank')])
avenue(855,90,[(None,674,'H&R Block','bank')],high=91)
avenue(860,120,[(119,692,'Metro by T-Mobile','mobile_phone'),(None,694,'Lucky’s Tattoo & Piercing','shop')])
avenue(859,137,[(None,698,'Citizens','bank')])
avenue(858,153,[(150,704,'Chilacates','restaurant'),(154,714,'Dr. Dental','shop'),(None,730,'730 Tavern','pub')])
avenue(857,164,[(None,736,'bb.q Chicken','restaurant')])
avenue(857,170,[(None,738,'Cantab Lounge','pub')])
avenue(856,190,[(182,0,'',''),(188,744,'New York Pizza','restaurant'),(193.5,744,'Coolidge Cleansers','laundry'),(None,750,'7-Eleven','convenience')])

# Mass Ave north, Lafayette Square to Bigelow Street
avenue(16761,-272,[(-278,425,'Si Cara','restaurant'),(-267,425,'Jaho Coffee Roaster & Wine Bar','cafe')])
avenue(16685,-246,[(None,463,'McDonald’s','fast_food')])
avenue(1254,-217,[(-218,485,'M&T Bank','bank'),(None,485,'Happy Lamb Hot Pot','restaurant')])
avenue(1256,-198,[(None,495,'East Coast Optometry','optician')])
avenue(1255,-184,[(None,505,'Little Donkey','restaurant')])
avenue(5541,-112,[(-124,541,'Cà Phê Collective','cafe'),(-117,541,'Street Theory Collective','gallery'),(-103,563,'Boomerangs','clothes')])
avenue(2029,-87,[(None,567,'Western Front','shop')])
avenue(2027,-78,[(None,571,'Dosa Factory','restaurant')],high=-76)
avenue(2023,-62,[(None,581,'H Mart','supermarket')])
avenue(2030,-48,[(None,589,'Caffè Nero','cafe')])
avenue(2031,-39,[(None,599,'Santander','bank')])
avenue(2028,-32,[(None,605,'Mido Matcha','cafe')])
avenue(1797,-6,[(-10,617,'TD Bank','bank'),(None,619,'Blick Art Materials','art')])
avenue(1795,19,[(None,625,'Planet Fitness','fitness')],low=15,high=25)
avenue(1796,36,[(None,647,'Eastern Bank','bank')])
avenue(1796,47,[(48.2,653,'Central Square Florist','florist'),(None,655,'Dunkin’','cafe')])
avenue(330,84,[(80,675,'Leader Bank','bank'),(91,675,'Jersey Mike’s Subs','fast_food')])
blocked.add(332)
avenue(3318,158,[(None,727,'Bank of America','bank')],low=143,high=161)
avenue(3316,190,[(182,731,'Seven Stars','books'),(188,735,'Shanghai Fresh','restaurant'),(196,739,'Asmara Restaurant','restaurant'),(None,743,'Pill Hardware','hardware')])
avenue(3316,208,[(None,751,'Convenience Plus','convenience')])
avenue(1459,215,[(None,757,'1369 Coffee House','cafe')])
avenue(1459,227,[(None,765,'Life Alive','restaurant')])
print(len(rows),'Central Square storefronts + Target')

def normalize(name):
    return re.sub(r'[^a-z0-9]', '', name.lower().replace('avenue','ave').replace('street','st').replace('square','sq').replace('road','rd').replace('boulevard','blvd'))

def unobstructed(i,a,b):
    segment=LineString([a,b])
    return all(other==i for other in tree.query(segment,predicate='intersects')) and not polys[i].intersects(segment)

def choose(shop):
    pos=shop['x'],shop['z']
    p=Point(pos)
    avenue_name=normalize(shop.get('street',''))
    s,d=axes(pos)
    if -315<s<242 and -52<d<107 and (avenue_name=='massachusettsave' or not avenue_name):return
    # Use the containing footprint when possible. Reject untagged concourses
    # and mall centers that lack an identifiable exterior shop entrance.
    if shop['category'] in ('fuel','car_repair','food_court','car','mall'):return
    if re.search(r'\b(kiosk|atm|parking|food truck|pop.up)\b',shop['name'],re.I):return
    i=int(tree.nearest(p))
    b=buildings[i]
    poly=polys[i]
    if signature(i) in reserved or b['h']<3.1 or b.get('c') in ('garage','hospital','school','kindergarten','stadium'):return
    if i in blocked and (not avenue_name or avenue_name=='massachusettsave'):return
    if poly.distance(p)>7 or poly.area<19 or (poly.area>9000 and poly.boundary.distance(p)>7):return
    if poly.area>2000 and poly.boundary.distance(p)>19:return
    ri=streets.query(p,predicate='dwithin',distance=60)
    options=[]
    for j in ri:
        road=roads[j]
        if not road['n'] or road['t']=='service':continue
        same=normalize(road['n'])==avenue_name
        if avenue_name and not same and lines[j].distance(p)>26:continue
        options.append((int(j),same))
    named=any(hit for _,hit in options)
    possible=[]
    for a,b in edges(i):
        L=math.dist(a,b)
        if L<3.0:continue
        u,v=(b[0]-a[0])/L,(b[1]-a[1])/L
        t=max(1.35,min(L-1.35,(pos[0]-a[0])*u+(pos[1]-a[1])*v))
        x,z=a[0]+t*u,a[1]+t*v
        dist=math.hypot(x-pos[0],z-pos[1])
        if dist>24 or (dist>13 and not avenue_name):continue
        if i in blocked and abs(axes((x,z))[1])<25:continue
        foot=Point(x,z)
        for j,same in options:
            if named and not same:continue
            line=lines[j]
            c=line.interpolate(line.project(foot))
            dx,dz=c.x-x,c.y-z
            w=roads[j]['w']*.5
            r=math.hypot(dx,dz)
            along=dz*u-dx*v
            if r<w-.4 or r>w+(26 if same else 19) or along<.66*r:continue
            score=dist+.45*(r-w)+18*(1-along/r)+max(0,6-L)*.48+(.0 if same or not avenue_name else 6)
            if score>33:continue
            possible.append((score,i,a,b,t,r-w,(x-.38*v,z+.38*u),(c.x-dx*.24,c.y-dz*.24)))
    for score,i,a,b,t,setback,start,end in sorted(possible):
        if unobstructed(i,start,end):return (i,a,b), (t,score,shop['id'],shop,setback)

# Confirmed closures and former addresses in the December 2026 review.
# Keep the original snapshot intact so a new export can revisit the exclusions.
skip={6340618981,15478703941,30081524861,42672920531,61100934901,
      61244735901,133399304161}
groups=defaultdict(list)
for shop in json.loads((here/'candidates.json').read_text()):
    if shop["id"] in skip:continue
    fit=choose(shop)
    if fit:groups[fit[0]].append(fit[1])

for (i,a,b),tenants in sorted(groups.items()):
    L=math.dist(a,b)
    # Keep the best street match first. Do not pack dozens of mall tenants
    # into the same shop window or displace a point across a party wall.
    ranked=sorted(tenants,key=lambda q:q[1])
    keep=[]
    for t in ranked:
        if len(keep)>=int(L/2.95):break
        if any(abs(k[0]-t[0])<1.25 or (k[3]['name']==t[3]['name'] and abs(k[0]-t[0])<18) for k in keep):continue
        keep.append(t)
    keep.sort()
    left=0
    for j,(t,score,osm,shop,setback) in enumerate(keep):
        right=(t+keep[j+1][0])*.5 if j+1<len(keep) else L
        if right-left>2.7:
            width=min(right-left,15.6 if shop['category'] in ('bank','supermarket','department_store','pharmacy') else 10.9)
            mid=max(left+width*.5,min(t,right-width*.5))
            A=mix(a,b,(mid-width*.5+.14)/L)
            B=mix(a,b,(mid+width*.5-.14)/L)
            place(shop['name'],shop['category'],shop.get('housenumber',''),i,A,B,-1 if setback<1.5 else 0,shop.get("street",""))
        left=right

# Include a geometric key to prevent silently reassigning shops on a map replacement.
keys={i:signature(i) for i in sorted({r[3] for r in rows}|{1554})}
out=dict(keys=keys,rows=rows)
(root/'dist/storefronts.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(rows)+1,'storefronts on',len(keys),'buildings')
