import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world,canvas} from '../river/map.js'
import {site} from '../../publicWorks.js'
import {bikeEdge} from '../../surface/bands.js'
import {section} from '../../traffic/sections.js'
import {finishStrips} from '../../shops/finishLine.js'
import {copley} from '../../copley.js'
import {pavement} from '../../walkSpace.js'
import {businessDistricts} from '../../shops/districts.js'
import {compose} from '../../shops/windows.js'
import {stock} from '../../woods/species.js'
import {readInventory} from '../../streets/inventory.js'
import {readPoles} from '../../streets/standards.js'
import {boylston} from '../../shops/backBay.js'

canvas()
const {g,scene,mat,blocks,stores,data}=await world({bands:true})
const [X,Z,dx,dz]=boylston.origin,S=site(null,g,X,Z,Math.atan2(dz,dx))
const strips=finishStrips(g,S)
assert.equal(strips.length,10)
const xyz=strips.flatMap(([q])=>q)
const {s,t}=g.nearest(-297.6,472.2)
assert.equal(s.road.n,'Boylston Street')
assert(bikeEdge(s,t,-1)?.band.separated)
for(const [x,y,z] of xyz){
 const along=(x-s.a.x)*s.dx+(z-s.a.z)*s.dz
 const lateral=(z-s.a.z)*s.dx-(x-s.a.x)*s.dz
 assert(Math.abs(y-g.height(x,z)-.022)<1e-6)
 assert(lateral> -bikeEdge(s,along,-1).inner+.18,'Crossed the protected lane')
 assert(lateral<section(s,1,along).curbR-.3,'Crossed the curb')
 assert(Math.abs(along-t)<1.18,'Moved away from the finish opposite 665')
}
for(const [i,[p,a,b]] of strips.entries()){
 const [l,r,t]=p
 assert((r[2]-l[2])*(t[0]-l[0])>(r[0]-l[0])*(t[2]-l[2]),'Facing underground')
 assert(r[2]>l[2]&&t[0]>r[0],'Must read left-to-right approaching Dartmouth')
 if(i){
  const [last,,u]=strips[i-1]
  assert.deepEqual([p[0],p[3],a],[last[1],last[2],u])
 }
 assert(a<b)
}
assert(strips.at(-1)[0][1][2]-xyz[0][2]>7,'Mark the whole carriageway')
console.log('Copley | Finish line follows Boylston’s grade and clears the bike buffer')

const fronts=businessDistricts(data,stores,blocks,g)
const exeter=fronts.filter(q=>q.id===802)
assert.deepEqual(exeter.map(q=>q.kind),['bank','lobby','school','phone'])
assert.equal(data.buildings[802].handBuilt,true)
for(const [i,shop] of exeter.entries()){
 const {x,z,u,v,width}=shop
 for(const off of [-.46,0,.46]){
  const a=x+off*width*u,b=z+off*width*v
  const clearance=shop.kind==='lobby'?.86:.41
  assert(!g.solids.contains(a-clearance*v,b+clearance*u),'Wall projects through sidewalk')
  assert(g.solids.contains(a+.41*v,b-.41*u),'Gap in glass line')
 }
 if(i)assert(Math.abs(shop.axis-width/2-exeter[i-1].axis-exeter[i-1].width/2)<1e-6)
}
assert(stores.rows.some(r=>r[0]==='Boston Conservatory at Berklee'&&r[2]==='699'&&r[9]==='Boylston Street'))
function triangles(node){
 let n=0
 node.traverse(m=>{
  const geo=m.geometry
  if(!geo)return
  assert(geo.attributes.position.array.every(Number.isFinite),m.name)
  n+=(geo.index?.count??geo.attributes.position.count)/3
 })
 return n
}
const faces=triangles(compose(exeter,mat,g))
assert(faces>500&&faces<10000)
const plaza=copley(scene,g,mat)
assert(triangles(plaza)>10000)
const read=name=>{
 const b=gunzipSync(readFileSync(new URL('../../dist/'+name+'.bin',import.meta.url)))
 return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}
const open=p=>{
 const [x,z]=S.local(p.x,p.z)
 return x> -178&&x<2&&z> -20&&z<16&&!g.clearFixture(p.x,p.z)
}
const lamps=readPoles(read('lighting')).rows.filter(open)
const trees=stock(read('forest')).filter(p=>!g.skipTree(p)&&open(p))
assert(trees.every(t=>t.well>.45),'Tree planted in solid paving')
const fittings=readInventory(read('fittings')).filter(open)
assert(lamps.length>=5&&trees.length>=10&&fittings.length>=5)
for(const [x,z]of [[-131.94,-8.294],[-318.78,-8.294],[-63.8,10.77],[-74.18,13.5],[-167.92,-9.15]])assert(g.clearFixture(...S.world(x,z)))
console.log('Exeter |',faces,'shop triangles.',trees.length,'trees,',lamps.length,'lamps and',fittings.length,'fittings eligible at Copley')

const dining=fronts.filter(q=>q.id===58777&&['653','665'].includes(q.number))
assert.deepEqual(dining.map(q=>q.name),['Sakabayashi Sushi Tavern','Cafe Landwer'])
assert.equal(stores.rows.filter(r=>r[3]===58777&&r[0]==='Cafe Landwer').length,1)
assert(dining.every(q=>q.cut>3&&q.depth>4.5))
// Confirm that entry projections stop exactly where the glass ends.
function inside(shop,along,depth){
 const {x,z,u,v}=shop
 return g.solids.contains(x+u*along-v*depth,z+v*along+u*depth)
}
assert(inside(exeter[1],-.621,.653)&&!inside(exeter[1],-.621,.774))
assert(!inside(exeter[1],1.2,.211),'Turnstile blocks the whole entrance')
assert(inside(dining[1],-.7,.969)&&!inside(dining[1],-.7,1.068))
assert(inside(dining[1],1.74,.524)&&!inside(dining[1],1.74,.701))
assert(!inside(dining[1],3.57,.279),'Projecting bay blocks the café threshold')

// Check the rendered world positions independently of the layout helpers.
// Collisions must work even before the shop meshes stream in.
const parked={x:-302,z:474,yaw:-1.22}
const centers=[[-288.66,452.51],[-286.97,451.89],[-285.27,451.28],[-283.58,450.66],
 [-305.95,458.74],[-304.12,458.07]]
for(const [x,z] of centers){
 assert(!pavement(g,parked,x,z),'Walked through a table')
 assert(g.collides(x,z,.91),'Drove through a table')
 const [a,d]=S.local(x,z)
 for(const side of [-1,1]){
  assert(g.collides(...S.world(a+side*.6,d),.06),'Missed a chair')
  assert(!pavement(g,parked,...S.world(a+side*.6,d+.369)),'Walked through a seat')
 }
}
for(const {x,z,u,v,width,number} of dining){
 const door=number==='653'?3.57:(.782-.5)*width
 for(const a of [door-.3,door,door+.3])for(let d=.5;d<=6;d+=.125){
  assert(pavement(g,parked,x+a*u-d*v,z+a*v+d*u),'Obstructed entrance at '+number)
 }
}
for(let a=-116;a< -87;a+=.125){
 for(const d of [-14.5,-13,-11])assert(pavement(g,parked,...S.world(a,d)),'Obstructed sidewalk')
 for(const d of [-3,0,3])assert(!g.collides(...S.world(a,d),.91),'Obstructed Boylston')
}
const route=g.route(g.nearest(...S.world(-170,0)),g.nearest(...S.world(-18,0)),-1.22,false)
assert(route.length>=2&&!route.fallback,'No legal eastbound route on Boylston')
assert(route.every(p=>Math.abs(S.local(p.x,p.z)[1])<3),'Unnecessary detour')
const addPost=g.addPost
g.addPost=()=>assert.fail('Streaming a patio adds duplicate obstacles')
const cafe=compose(dining,mat,g)
g.addPost=addPost
assert(triangles(cafe)>2500)
assert(cafe.children.some(c=>c.name==='Window displays | Glass'))
console.log('Boylston | 6 tables and 12 chairs solid, both doors and through routes clear')
