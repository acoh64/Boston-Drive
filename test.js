import {findBlock} from './blocks.js'
import {locationSearch} from './destinations.js'
import {destinations} from './instruments.js'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {graph} from './roads.js'
import {spawn,physics} from './sim.js'
const data=JSON.parse(readFileSync('dist/city.json'))
const g=graph(data)
const start=g.nearest(-164,424,s=>s.road.n==='Boylston Street',true)
const p={wheel:0,dist:0};spawn(p,start)
const drive=(seconds,gas=false,brake=false,turn=0,hand=false)=>{
 const keys={gas,brake,turn,hand}
 for(let i=0;i<seconds*100;i++){const hit=physics(p,keys,g,.01);if(hit)return hit}
}
physics(p,{gas:false,brake:false,turn:0,hand:false},g,0)
assert.equal(p.pitch,0);assert.equal(p.roll,0)
drive(4,true)
assert.ok(p.v>14&&p.dist>30&&p.wheel>0)
const dir=p.yaw;drive(.22,false,false,1)
assert.ok(p.yaw>dir)
drive(2,false,false,0,true);assert.equal(Math.abs(p.v),0)
drive(.7,false,true);assert.ok(p.v<0&&p.brake)
spawn(p,start);drive(3,true);drive(2,false,true);assert.ok(p.v<0)
spawn(p,start);assert.equal(drive(12,true),undefined)
const names=['Harvard Bridge','Longfellow Bridge','Storrow Drive','Commonwealth Avenue','Beacon Street','Newbury Street','Charles Street','Magazine Street','Brattle Street','Massachusetts Avenue','Cambridge Street','Memorial Drive','Pearl Street','River Street','Prospect Street']
const spots=[start,...names.map(n=>g.nearest(0,0,s=>s.road.n===n,true))]
for(const a of spots)for(const b of spots){
 const path=g.route(a,b)
 assert.ok(path.length>=2)
 for(const {x,z} of path)assert.ok(g.onRoad(x,z))
}
for(const s of g.segments){
 for(const f of [0,.5,1]){
  const x=s.a.x+s.dx*s.len*f,z=s.a.z+s.dz*s.len*f
  assert.ok(g.inBounds(x,z),s.road.n)
  assert.ok(!g.collides(x,z))
 }
}
assert(!g.inBounds(-7400,4000))
assert(data.beaches.length>0)
const stops=destinations(g)
assert(stops.length>=55)
for(const point of stops){
 assert(point.d<120,point.name)
 assert(g.inBounds(point.x,point.z),point.name)
 assert(g.route(start,point,undefined,false).length>=2,'Outbound to '+point.name)
 assert(g.route(point,start,undefined,false).length>=2,'Return from '+point.name)
 const car={}
 spawn(car,point)
 assert(!g.collides(car.x,car.z),point.name)
}
// Exercise all four sides of the expanded network, including both sides of
// the former clip edges. Routes must work without ignoring one-way signs.
const endpoints=['West Cambridge','Alewife','Tufts','Assembly Row','Davis Square','Seaport','Castle Island','Carson Beach','Andrew Square']
 .map(name=>stops.find(p=>p.name===name))
for(const a of endpoints)for(const b of endpoints){
 assert.equal(g.city(a.x,a.z),a.area,a.name)
 const path=g.route(a,b,undefined,false)
 assert(path.length>=2,a.name+' to '+b.name)
 assert(path.every(p=>g.inBounds(p.x,p.z)&&g.onRoad(p.x,p.z)))
}
console.log('Checked',stops.length,'starting points and',endpoints.length**2,'cross-map routes.')
const survey=JSON.parse(gunzipSync(readFileSync('dist/details.bin')))
g.ranges=survey.ranges
g.addressRanges={Cambridge:survey.ranges,...survey.addressRanges}
for(const [area,minimum] of Object.entries({Cambridge:2100,Somerville:1900,'South Boston':1100,Boston:3400})){
 let checked=0,total=0
 for(const [name,blocks] of Object.entries(g.addressRanges[area])){
  for(const [l,,r] of blocks){
   total++
   const h=findBlock(g,l>0?l:r,name,area)
   if(!h)continue
   assert.equal(h.s.road.n,name)
   assert.ok(g.onRoad(h.x,h.z));checked++
  }
 }
 assert(checked>=minimum&&checked/total>.97,area)
 console.log(area,checked,'of',total,'range starts resolved to a drivable block.')
}
const lookup=locationSearch(g,stops)
for(const [text,area,road] of [
 ['2000 Mass Ave, Cambridge','Cambridge','Massachusetts Avenue'],
 ['93 Highland Ave, Somerville','Somerville','Highland Avenue'],
 ['29 Oakland St, Somerville','Somerville','Oakland Street'],
 ['355 Artisan Way, Somerville','Somerville','Artisan Way'],
 ['400 W Broadway, Southie','South Boston','West Broadway'],
 ['500 East Broadway, Boston','South Boston','East Broadway'],
 ['700 Boylston St, Boston','Boston','Boylston Street']
]){
 const {results,hint}=lookup(text,'Cambridge')
 assert.equal(hint,'',text)
 assert.equal(results[0].area,area+' block',text)
 const h=results[0].get()
 assert.equal(h.s.road.n,road,text)
 // The nearest lane of a street on a municipal line can be across that line.
 if(road!=='Oakland Street')assert.equal(g.city(h.x,h.z),area,text)
}
assert(!lookup('2 Harrison Avenue, Boston','Boston').results.some(p=>p.name==='2 Harrison Avenue Extension'))
assert.equal(lookup('Mystic Valley Parkway, Medford','Boston').results[0].area,'Medford')
const pavement=gunzipSync(readFileSync('dist/asphalt.bin'))
let off=4
for(let i=0;i<pavement.readUInt32LE(0);i++)off+=8+18*pavement.readUInt32LE(off+4)
assert.equal(off,pavement.length)
const visited=new Set(),stack=[g.nodes[0]]
while(stack.length){const n=stack.pop();if(visited.has(n))continue;visited.add(n);for(const e of n.edges)stack.push(e.a===n?e.b:e.a)}
assert.equal(visited.size,g.nodes.length)
console.log('Passed physics, steering and braking, '+spots.length**2+' routes, '+visited.size+' connected road vertices and '+g.segments.length+' street segments.')
const fabric=JSON.parse(readFileSync('fabric.json')),special=JSON.parse(readFileSync('special.json'))
const registry=new Map()
for(const {p} of data.buildings){
 const sig=[...p[0],p.length].join(',')
 registry.set(sig,(registry.get(sig)||0)+1)
}
const ids=new Set()
for(const a of [...fabric.map(x=>x[0]),...special.keys]){
 const sig=a.join(',')
 assert.equal(registry.get(sig),1,sig)
 assert(!ids.has(sig));ids.add(sig)
}
for(const b of fabric){
 const [,idx,,,,,,,,,v,f,w]=b
 assert.deepEqual(b[0],[...data.buildings[idx].p[0],data.buildings[idx].p.length])
 assert(v.every(p=>p.length===3&&p.every(Number.isFinite)))
 assert(f.every(t=>t.length===3&&t.every(i=>Number.isInteger(i)&&i>=0&&i<v.length)))
 assert(w.every(a=>a.length>=7&&(a.length-7)%4===0&&a.every(Number.isFinite)))
}
for(const [x,z] of [[-1312,-435],[-1089,-766]]){
 const point=g.nearest(x,z,null,true)
 assert(point&&point.d<18)
 assert(g.route(start,point))
}
console.log('Checked',ids.size,'unique architectural replacements and both landmark routes.')
