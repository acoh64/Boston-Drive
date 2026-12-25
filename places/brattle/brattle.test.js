import assert from 'node:assert/strict'
import {world} from '../../tools/river/map.js'
import {cutShops} from '../../shops/recess.js'
import {host} from '../entry.js'
import {doorstep} from '../kerb.js'
import {pavement} from '../../walkSpace.js'
import {spawn} from '../../sim.js'
import {stepOutPlan} from '../space.js'
import {plan as q} from './plan.js'
import {westStreet} from './west.js'
import {books,indexOfCart} from './shelf.js'
import {collection,route} from './tickets.js'
import {harborPrint,project} from './room/folio.js'
import {unfolded} from './chart.js'

const stops=[...q.menu,...q.nearby]
assert.deepEqual(stops.filter(o=>o.id!=='door').map(o=>indexOfCart(o.id)).sort(),Object.keys(books).sort())
assert.equal(q.menu.at(-1),q.door)
const doorways=q.extraDoors.map(({station,spawn,link})=>{
 if(station){
  const stop=stops.find(o=>o.id===station)
  assert.equal(indexOfCart(stop.id),link)
  assert.equal(stop.x,spawn.x)
  assert.equal(stop.z,spawn.z)
 }
 return {...spawn,id:link}
})
const through=[-.43,-.01,.27,.72].map(d=>({...q.world(-1.56,d),id:'sill'}))
let walks=0
for(const from of [q.spawn,...doorways,...through,...stops]){
 for(const to of stops){
  const path=q.route(from,to),note=(from.id||'entrance')+' → '+to.id
  assert(path.length,note)
  let p=from,i=p.level||0,alt=q.floor(p.x,p.z,i)
  for(const goal of path){
   const n=Math.max(16,Math.ceil(Math.hypot(goal.x-p.x,goal.z-p.z)*40))
   for(let j=0;j<=n;j++){
    const x=p.x+(goal.x-p.x)*j/n,z=p.z+(goal.z-p.z)*j/n
    const {a,d}=q.local(x,z)
    assert(q.free(a,d,false,i),note+' at '+a+', '+d)
    i=q.levelAt(a,d,i)
    const y=q.floor(x,z,i)
    assert(Math.abs(y-alt)<.052,note+' unexpected step')
    alt=y
   }
   assert.equal(i,goal.level||0,note)
   p=goal
  }
  assert.equal(p,to)
  walks++
 }
}
const closes=q.nearby.at(-1)
for(const stop of stops){
 assert.equal(q.exitFor(stop),['one','three','lot'].includes(stop.id)||stop===closes?closes:q.door)
 assert.equal(q.outdoorAt(stop),q.exitFor(stop)===closes)
 assert.equal(q.locationAt(stop).includes('Sale lot'),q.outdoorAt(stop))
}
assert(q.locationAt(q.menu[2]).includes('Rare Book Room'))
assert(!q.outdoorAt(q.spawn)&&q.outdoorAt(q.entrance))
const all=Object.values(books).flat()
assert.equal(new Set(all.map(o=>o.key)).size,12)
assert.equal(new Set(all.map(o=>o.story)).size,12)
const deny=()=>{throw Error('storage blocked')}
for(const raw of [null,'{}','invalid','["wrong","wrong"]']){
 let saved=raw
 const mem={getItem:()=>saved,setItem:(_,value)=>saved=value}
 for(const store of [undefined,{getItem:deny,setItem:deny},mem]){
  const album=collection(store)
  assert.equal(album.count,0)
  for(const entry of route){
   const key=entry.at==='five'?'lot':entry.at
   assert.equal(album.next(key),entry)
   assert.equal(album.found(entry),false)
   for(const book of all)if(book.key!==entry.id)assert.equal(album.reveal(key,book),undefined)
   const which=books[entry.at].find(b=>b.key===entry.id)
   assert.deepEqual(album.reveal(key,which),{stub:entry,already:false})
   assert.deepEqual(album.reveal(key,which),{stub:entry,already:true})
   assert.equal(album.count,entry.i+1)
  }
  assert(album.done&&!album.next('rare'))
 }
 assert(collection(mem).done)
}
const {g,data,blocks,stores}=await world({rail:true,bands:true})
const matches=()=>stores.rows.filter(r=>r[0]===q.name)
const old=matches()[0],before=[...old],neighbours=stores.rows.filter(r=>r!==old&&r[3]===old[3])
const saved=JSON.stringify(neighbours)
assert(neighbours.length)
westStreet(data,stores,blocks,g)
assert(!g.brattle)
assert.deepEqual([...old],before)
g.desktop=true
westStreet(data,stores,blocks,g)
westStreet(data,stores,blocks,g)
assert.equal(matches().length,1)
assert.deepEqual([old[2],old[9],old[10]],['9','West Street','custom'])
assert.equal(JSON.stringify(neighbours),saved)
// Validate the plate against the same road and river layers as the game.
const {chart}=g.brattle
for(const k of ['roads','parks','water'])assert.equal(chart[k],data[k])
for(const {point} of route){
 const [x,y]=project(...point)
 assert(x>24&&x<616&&y>24&&y<392,'inside neatline')
 assert(!(x<223&&x>56&&y>300),'clear of title')
}
const labels=[],ticks=[],paths=[]
const brush=new Proxy({
 lineTo(x,y){assert(Number.isFinite(x+y));paths.push(x)},
 fillText(s){labels.push(s)},
 arc(x,y,r){ticks.push(r)}
},{get:(o,k)=>o[k]??(()=>{})})
harborPrint(brush,chart)
assert(paths.length>9000&&labels.includes('9 West St.')&&labels.includes('Charles River'))
assert(!labels.includes('01')&&!ticks.includes(7.7))
const album=collection()
for(const r of route)album.reveal(r.at,{key:r.id})
const sheet={getContext:()=>brush,setAttribute(k,v){this[k]=v}}
globalThis.document={createElement:()=>sheet}
const full=unfolded(chart,album)
assert.equal(full.width,1920)
assert.equal(full.height,1440)
assert.equal(ticks.filter(r=>r===7.7).length,12)
for(const r of route)assert(labels.includes(r.stop)&&full['aria-label'].includes(r.stop))
assert(labels.some(l=>l.includes('openstreetmap.org/copyright')))
delete globalThis.document
const house=host(blocks,old[3])
assert.equal(house.outlets.length,1)
cutShops(blocks.find(b=>b.rows.includes(house)))
assert(house.cutGeo&&g.brattle.cut.pierced>2)
const car={}
spawn(car,g.nearest(q.entrance.x,q.entrance.z,s=>s.road.n===q.street,true))
const at=doorstep(g,car,q)
assert(at&&pavement(g,car,at.x,at.z)&&!g.surfaceRoad(at.x,at.z,.2))
assert(q.streetViews.some(([a,d])=>Math.abs(q.local(at.x,at.z).a-a)+Math.abs(q.local(at.x,at.z).d-d)<.001))
for(const door of [q.door,closes]){
 const out=stepOutPlan(q,p=>pavement(g,car,p.x,p.z),door)
 assert(out&&Math.hypot(door.x-out.x,door.z-out.z)<3)
}
console.log('Brattle · '+walks+' routes, 2 exits, 12 stories, 6 tickets, blocked storage and 1 of '+(1+neighbours.length)+' shared West Street storefronts')
