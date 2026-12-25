import assert from 'node:assert/strict'
import * as T from 'three'
import {world,canvas} from '../../tools/river/map.js'
import {extensions} from '../lines/routes.js'
import {northernExpressway} from '../lines/express.js'
import {reserveLines} from '../lines/borders.js'
import {access} from '../access.js'
import {railwayClock,consist} from '../service.js'
import {redPath,localRide} from '../red.js'
import {buildStations,reserveStations,shelters} from '../sunlit/index.js'
import {site} from '../sunlit/layout.js'
import {stationWeather} from './index.js'

canvas()
assert.equal(stationWeather({}),null)
const {g,scene,mat}=await world({bands:true,rail:true,express:northernExpressway,prepare:reserveLines})
const other=extensions.map(path=>({
 path,gates:access(g,path),arrival:railwayClock(path).arrival,platformPeople:new Map()
}))
const all=[{path:redPath},...other]
g.rapid={all,other}
reserveStations(g,{})
const roots=buildStations(scene,g,mat)
const weather=stationWeather(g,roots)
const {update,covered,uniforms}=weather
const maps=new Set()
const wet=p=>covered(p.x,p.y,p.z)
let portals=0,checks=0,bytes=0,poses=0

// Points under glass, concrete roofs, nearby highway decks and the
// separate Ruggles Track 2 shelter. The fourth coordinate is cover.
const survey={
 astao:[[0,0,2,true],[0,-8,2,false],[-55.1,11.19,7.2,true]],
 sull:[[-37,-1,10,true],[-37,-9.2,2,true],[16,2,2,false]],
 ccmnl:[[0,0,17,true],[35,2,16,true],[58.44,-2.5,7,true]],
 masta:[[0,0,2,true],[56,-2.31,2,false],[-42,0,12,true]],
 rugg:[[-33,0,2,true],[-10,4.12,2,false],[0,-34,13,true],[-282.48,-30.1,5,true]],
 aport:[[0,0,12,true],[0,-4.65,10,true],[-38,-2.01,2,false],[46,2.03,3,true],
  [-39,6.12,2,true],[18.32,-43.86,9,true]]
}
for(const {path} of other)for(const stop of path.stops.filter(s=>s.outdoor)){
 const s=site(path,stop)
 update(s)
 const map=uniforms.bdRailRoof.value
 assert(!maps.has(map))
 maps.add(map)
 assert.equal(map.format,T.RedFormat)
 assert.equal(map.magFilter,T.NearestFilter)
 assert.equal(map.minFilter,T.NearestFilter)
 assert.equal(map.generateMipmaps,false)
 assert(Math.max(map.image.width,map.image.height)<=2048)
 bytes+=map.image.data.byteLength
 for(const [a,A,b,B,h] of shelters[stop.id]){
  for(let t=a+.263;t<A-.245;t+=.574)for(let v=b+.235;v<B-.227;v+=.537){
   const [x,z]=s.at(t,v)
   assert(covered(x,s.y+h-.8,z),stop.name+' roof at '+t+', '+v)
   assert(!covered(x,s.y+35,z))
   checks++
  }
 }
 for(const [a,b,h,expected] of survey[stop.id]){
  const [x,z]=s.at(a,b)
  update({x,z,y:s.y+h})
  assert.equal(uniforms.bdRailRoof.value,map)
  assert.equal(covered(x,s.y+h,z),expected,stop.id+' at '+a+', '+b+', '+h)
 }
 for(const [a,b,u,v] of Object.values(s.plan.doors)){
  const [x,z]=s.at(a+u*.424,b+v*.424)
  update({x,z,y:s.y+1.65})
  assert(covered(x,g.height(x,z)+1.616,z),stop.name+' street door')
  portals++
 }
 update({x:s.x+777,y:s.y,z:s.z})
 assert.equal(uniforms.bdRailBounds.value.z,0)
 assert(!covered(s.x,s.y+1.616,s.z))
}
assert.equal(maps.size,6)
assert.equal(portals,14)
assert(checks>15000)
assert(bytes<3_000_000)

// The camera can be in any one of the six cars, on a grade in either
// direction. Rain outside the window must remain visible. A departing
// car must reveal the old position as soon as its transform changes.
for(const line of all)for(const dir of [-1,1]){
 const {path}=line
 const d=path.key==='red'?8680:path.key==='blue'?567:606
 const train=consist(path,{d,dir})
 line.trains=[train]
 for(const c of train.cars){
  update(c)
  assert(uniforms.bdRailCars.value>0)
  assert.equal(uniforms.bdRailBounds.value.z,0)
  const half=path.layout?.half??10.375
  for(const a of [-half+.251,0,half-.251])for(const side of [-1,1]){
   assert(wet(localRide(c,a,2.42,side*.937)))
   assert(!wet(localRide(c,a,2.42,side*1.827)))
   assert(!wet(localRide(c,a,4.114,0)))
   poses++
  }
 }
 const v=localRide(train.cars[2],0,2.41,0)
 line.trains=[consist(path,{d:d+183*dir,dir})]
 update(v)
 assert(!wet(v))
 assert.equal(uniforms.bdRailCars.value,0)
 line.trains=null
}
// Fallback spans work before a survey mesh is available. Off-station
// updates and culled train cars must never leave stale masks in view.
const fallback=stationWeather({rapid:{other}})
for(const n of other)for(const stop of n.path.stops.filter(s=>s.outdoor)){
 const s=site(n.path,stop)
 const [a,b,c,d,h]=shelters[stop.id][0]
 const [x,z]=s.at((a+b)/2,(c+d)/2)
 n.trains=[{cars:[null]}]
 fallback.update(s)
 assert.equal(fallback.uniforms.bdRailCars.value,0)
 assert(fallback.covered(x,s.y+h-.05,z))
 assert(!fallback.covered(x,s.y+h+1,z))
 n.trains=null
}
fallback.dispose()
let disposed=0
for(const map of maps)map.addEventListener('dispose',()=>disposed++)
weather.dispose()
assert.equal(disposed,maps.size)
console.log('Rail weather · '+checks+' roof samples, '+portals+' awnings, '+poses+' carriage views, '+bytes+' mask bytes')
