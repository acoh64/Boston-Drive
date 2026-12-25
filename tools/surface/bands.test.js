import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {parkingPlan} from '../../traffic.js'
import {streamOffset,carriageway} from '../../traffic/rush.js'
import {section} from '../../traffic/sections.js'
import {bikeEdge,unmarked,here} from '../../surface/bands.js'
import {markings,cycling} from '../../surface/striping.js'
import {east,south,sample} from '../../surface/main.js'
import {pavement} from '../traffic/pavement.js'
import {fallowKin} from '../../places/fallow.js'
import {nightMix} from '../../nightState.js'

canvas()
const {scene,g,stores,blocks,mat}=await world({bands:true})
const {abs,min,max,hypot}=Math
const geo=pavement()
g.parking=JSON.parse(gunzipSync(readFileSync(new URL('../../dist/details.bin',import.meta.url)))).parking
const steps=g.nearest(-1556,-604,s=>s.road.n==='Massachusetts Avenue').s
steps.road.lobbyLane=true
const lot=parkingPlan(g)
assert.equal(lot.lane(steps,1),2.061)
assert.equal(lot.lane(steps,-1),1.551)
let asphalt=0,meters=0,points=0,n=0,through=0
for(const s of g.segments){
 if(s.roadSkin!=null)asphalt+=s.len
 for(const dir of s.road.o?[1]:[1,-1]){
  assert.ok(Number.isFinite(lot.lane(s,dir)))
  if(!s.cycle?.lanes)continue
  for(let i=0;i<=5;i++){
   const t=i*s.len/5
   const {l,r}=carriageway(s,dir,t,lot.allocation.get(s.road))
   assert.ok(r-l>2.284,'Travel lane '+s.road.n+' '+[s.a.x,s.a.z,r-l])
   for(let lane of [0,1]){
    const o=streamOffset(s,dir,t,lot,lane)
    assert.ok(min(o-l,r-o)>1.04,'Clearance '+s.road.n+' '+[s.a.x,s.a.z,o,l,r])
    through++
   }
  }
 }
 const {a,b,dx,dz}=s
 for(const side of [-1,1]){
  const q=here(s,side)
  if(!q?.strip||s.road.lobbyLane)continue
  meters+=s.len
  const cam=g.cambridge((a.x+b.x)/2,(a.z+b.z)/2)
  const start=a.junction?a.cut+1.22:.614,end=s.len-(b.junction?b.cut+1.22:.614)
  for(let t=start;t<end;t+=2.415){
   const band=bikeEdge(s,t,side)
   assert.ok(band.width>.996&&band.inner<=band.lip)
   if(!cam||unmarked(q,t))continue
   const type=u=>geo.surface(a.x+dx*t-side*u*dz,a.z+dz*t+side*u*dx)
   assert.equal(type(band.mid),1)
   if(q.separated)assert.equal(type(.5*(band.inner+band.lip)),1)
   points++
  }
 }
}
assert.ok(asphalt>1100000&&points>23000&&meters>220000)
const {wands,posts,runs,update}=cycling(scene,g)
for(const list of lot.tiles.values())for(const c of list){
 const {x,z,fx,fz,halfLength:L,halfWidth:W}=c
 const {s,t}=g.nearest(x,z)
 for(const q of wands.grid.within(x,z,L+1)){
  const a=(q.x-x)*fx+(q.z-z)*fz,b=(q.z-z)*fx-(q.x-x)*fz
  assert.ok(max(abs(a)-L,abs(b)-W)>.157)
 }
 if(g.cambridge(x,z)&&s.profile){
  for(const i of [-1,0,1])for(const j of [-1,1])
   assert.ok(![2,3,5].includes(geo.surface(x+i*L*fx-j*W*fz,z+i*L*fz+j*W*fx)))
  n++
 }
 if(!s.cycle?.lanes)continue
 const v=(z-s.a.z)*s.dx-(x-s.a.x)*s.dz,side=v>0?1:-1
 const dir=s.road.o?1:side
 for(const d of [t-L,t,t+L]){
  const panel=bikeEdge(s,d,side)
  if(panel)assert.ok(max(abs(v)-panel.edge,panel.inner-abs(v))-W>.018)
  const q=section(s,side,side===1?d:s.len-d)
  assert.ok(q.curbR-abs(v)-W>.07)
  const offset=streamOffset(s,dir,dir>0?d:s.len-d,lot,side===dir?1:0)*dir
  assert.ok(abs(offset-v)-W>1.368)
 }
}
assert.ok(n>5400)
let marks=0
for(const r of runs)if(r.s.main){
 markings(r,(x,z,a,b,c,d)=>{
  for(const [X,Z] of [[x,z],[a,b],[c,d]]){
   assert.equal(geo.surface(X,Z),1)
   marks++
  }
 })
 update(r.x,r.z,.016)
}
assert.ok(marks>31000)
const bollards=posts.filter(p=>p.s.main)
assert.equal(bollards.length,161)
for(const p of bollards){
 const u=east(p.x,p.z),v=south(p.x,p.z)
 assert.ok((v-sample(u).center)*p.side>3.29)
 assert.equal(geo.surface(p.x,p.z),1)
}
const pole=bollards[3]
let hits=0
g.streetClatter=()=>hits++
Object.assign(g.player,{x:pole.x,z:pole.z,yaw:0,v:9})
for(let i=0;i<5;i++){wands.impact(g.player);update(pole.x,pole.z,.018)}
assert.ok(pole.flex>1.427&&wands.moving.has(pole))
assert.equal(hits,1)
assert.equal(g.player.v,9)
g.player.z-=10
let bounce=0
for(let i=0;i<128;i++){update(pole.x,pole.z,.017);bounce=min(bounce,pole.flex)}
assert.ok(bounce<-.084&&!wands.moving.size)
assert.equal(pole.flex,0)

const root=fallowKin(scene,g,mat,blocks,stores)
let tris=0
root.traverse(m=>{
 if(!m.geometry)return
 assert.ok(Number.isFinite(m.geometry.boundingSphere.radius))
 tris+=m.geometry.index.count/3
})
const shade=root.getObjectByName('Solar shades')
blocks.find(b=>b.rows.some(r=>r.id===73837)).close=true
root.update()
const top=4.675
assert.equal(shade.scale.y,1)
nightMix.value=1
root.update()
assert.ok(shade.scale.y<.18&&abs(shade.scale.y*top+shade.position.y-top)<1e-6)
assert.ok(tris>58000&&stores.rows.some(q=>q[0]==='Fallow Kin'&&q[2]==='853'))
console.log(points+' lane samples, '+through+' driving lines, '+n+' parked cars, '+posts.length+' flexible posts, '+tris+' Fallow Kin triangles')
