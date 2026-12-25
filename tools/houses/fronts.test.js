import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {applySurvey} from '../../neighborhoods.js'
import {businessDistricts} from '../../shops/districts.js'
import {cutShops} from '../../shops/recess.js'
import {storefronts} from '../../storefronts.js'
import {prepareRooms} from '../../places/index.js'
import {wallPhase,buildSurvey} from '../../cityModel.js'
import {register} from '../../houses/register.js'
import {porchRoof} from '../../houses/entry.js'
import {thresholdDetail} from '../../houses/streets.js'
import {world} from '../river/map.js'

const lookup=name=>JSON.parse(gunzipSync(readFileSync(new URL('../../dist/'+name+'.bin',import.meta.url))))
const {g,scene,blocks,data,stores,mat}=await world()
g.desktop=true
applySurvey(data.buildings,lookup('facades'))
prepareRooms(data,stores,blocks,g)
businessDistricts(data,stores,blocks,g)
storefronts(T,null,g,data.buildings,stores,false)
const all=blocks.flatMap(b=>b.rows),houses=lookup('houses')
const rows=new Map(all.map(r=>[r.id,r]))
const {cells,windows,count,slots}=register(g,blocks,houses)
assert.equal(count,houses.doors.length)
assert(count>29000&&slots>25300)
assert(houses.repairs.length>3650)
assert.equal(rows.get(60753).entries[31].doors.length,3)
assert.equal(rows.get(79964).doors[0].stack,1)
assert.equal(rows.get(79964).doors[0].kind,3)
assert.equal(rows.get(61371).entries[5].doors.length,2)
for(const s of g.shops)assert(!rows.get(s.id)?.doors)
const {abs,min,max}=Math
const mask=windows.image.data
let walls=0,steps=0,porches=0,total=0,measured=0
for(const b of blocks){
 cutShops(b)
 const n=b.cutSize
 cutShops(b)
 assert.equal(b.cutSize,n)
 for(const r of b.rows){
  if(!r.doors)continue
  assert(!r.rebuilt&&!r.trimmed&&!r.outlets&&r.cutGeo)
  const geo=r.cutGeo
  assert(geo.nf===geo.panels.length&&geo.faces.length===3*geo.nf)
  for(let i=0;i<geo.verts.length;i++)if(!Number.isFinite(geo.verts[i]))assert.fail('Non-finite cut vertex')
  for(const i of geo.faces)if(i*3>=geo.verts.length)assert.fail('Out of range cut vertex')
  for(const i in r.entries){
   const a=wallPhase(r,+i)
   const e=a.entry
   walls++
   assert(e&&e.n===a.bays&&e.slot*8+e.n<=mask.length)
   for(let j=0;j<e.n;j++){
    const x=(j+.5)*a.tile
    if(e.doors.some(s=>abs(s.along-x)<s.width*.5))assert(e.skip[j])
    assert.equal(e.skip[j],mask[e.slot*8+j]&1)
   }
   for(const s of e.doors){
    total++
    assert(s.pierced>0,'Uncut portal '+s.id+'/'+i)
    assert((a.flags&1)&&!(a.flags&8)&&a.base===a.datum)
    assert(Math.abs(s.datum-g.height(s.x,s.z))<.177)
    assert(min(a.w-s.along,s.along)>s.width*.5)
    if(s.source<=2)measured++
    assert(s.width>=1.07&&s.depth>=.1&&s.h>2.03&&s.stairW>1)
    assert(s.landing+s.depth>.08)
    if(s.porchW>0){
     porches++
     assert(abs(s.porchX-s.stairX)+s.stairW*.5<=s.porchW*.5+.03)
     if(s.stack)assert(porchRoof(s,0)>s.h+s.y+.324)
    }
    if(s.outer>.15){
     const d=.832*s.outer,a=s.stairX
     assert(g.houses.blocks(s.x+s.u*a-s.v*d,s.z+s.v*a+s.u*d,.15))
     if(!g.cambridge(s.x,s.z))for(const j of [-.5,0,.5]){
      const side=a+j*s.stairW
      assert(!g.onRoad(s.x+side*s.u-s.outer*s.v,s.z+side*s.v+s.outer*s.u,.115),'Stair on street '+s.id)
     }
     steps++
    }
   }
  }
 }
}
assert.equal(walls,slots)
assert.equal(count,total)
assert(porches>3400&&measured>10000&&steps>21500)
const shell=buildSurvey(scene,blocks,g,mat),detail=thresholdDetail(scene,g,mat)
const cam=new T.PerspectiveCamera()
let peak=0,closed=0
function visit(x,z){
 cam.position.set(x,9,z)
 cam.updateMatrixWorld()
 shell.update(cam)
 detail.update(cam)
 let tris=0
 for(const mesh of detail.children){
  const a=mesh.geometry
  assert(a.boundingSphere.radius>0&&a.boundingSphere.radius<52)
  tris+=a.index.count/3
  if(!mesh.userData.check){
   mesh.userData.check=true
   a.addEventListener('dispose',()=>closed++)
  }
 }
 peak=max(tris,peak)
 return tris
}
const top=visit(430,-612)
assert(top>50000)
for(const q of [[-2497,-652],[1053,-2138],[2800,2513],[-4085,-2782]])assert(visit(...q)>0)
assert.equal(visit(430,-612),top)
assert(!visit(14000,17000)&&closed>=60)
assert([...cells.values()].every(q=>!q.detail))
console.log('Street entrances |',total,'openings,',walls,'wall segments,',porches,'porches,',peak,'detail triangles near busiest sample')
