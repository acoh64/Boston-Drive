import assert from 'node:assert/strict'
import {world,canvas} from '../../tools/river/map.js'
import {overpasses} from '../../bowker.js'
import {northernExpressway} from './express.js'
import {buildExpressway,expressStart} from './bents.js'
import {bounds} from './borders.js'
import {orangePath} from './routes.js'
import {followBoom} from '../../chase.js'

canvas()
const {g,data,scene,mat}=await world({rail:true,bands:true,express:northernExpressway})
const [south,north]=g.north.express
buildExpressway(scene,g,mat)
overpasses(scene,g,mat,true)
assert.equal(data.roads[9169].t,'motorway')
assert(g.pierSites.length>150)
for(const o of g.pierSites){
 const a=orangePath.project(o.x,o.z)
 const [l,r]=bounds(orangePath,a.d)
 assert(a.side<l-1.1||a.side>r+1.1)
 assert(!g.north.decks.some(b=>b.contains(o.x,o.z,1.1)))
}
assert.equal(expressStart(g,'south').s.bridge,south)
assert.equal(expressStart(g,'north').s.bridge,north)
let traversed=0
for(const b of [south,north])for(const a of b.all){
 let last
 const count=Math.ceil(a.length*1.13)
 g.over=a.entry?null:b
 for(let i=0;i<=count;i++){
  const d=a.length*i/count,p=a.sample(d),{x,z}=p
  g.driveLevel(p)
  const target=b.height(x,z),y=g.driveHeight(x,z)
  if(Math.abs(target-g.height(x,z))>.5)assert.equal(g.over?.name,b.name)
  if(i>=4&&i<count-4)assert(!g.collides(x,z,1.079),a.ids[0]+' at '+i)
  assert(Math.abs(target-y)<.56)
  if(i)assert(Math.abs(y-last)<.16,a.ids[0]+' at '+d)
  last=y;traversed++
 }
}
const chase=followBoom(g)
const car={...south.all[0].sample(1338),v:24}
g.over=south;g.driveLevel(car)
assert(chase.adjust(car,car.yaw,.841,10,.017).rise<=south.chaseLimit)
// Every intersection where one highway mainline runs directly above
// the other needs enough headroom for both the HUD camera and a truck.
let stacked=0
for(let d=180;d<1950;d+=2){
 const {x,z}=south.all[0].sample(d)
 if(!north.contains(x,z))continue
 const space=north.height(x,z)-south.height(x,z)
 assert(space>south.chaseLimit+1.97,'Upper deck at '+d+' only '+space+' m above southbound')
 stacked++
}
assert(stacked>390)
console.log('I-93 · '+traversed+' drive samples across '+(south.all.length+north.all.length)+
 ' approaches, '+stacked+' stacked sections, '+g.pierSites.length+' clear columns')
