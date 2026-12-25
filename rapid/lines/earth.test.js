import assert from 'node:assert/strict'
import {world,canvas} from '../../tools/river/map.js'
import {northernExpressway} from './express.js'
import {reserveLines,bounds} from './borders.js'
import {landscapeCuts,cuts,crossing} from './earth.js'
import {extensions} from './routes.js'
import {buildApproaches} from './open.js'
import {access} from '../access.js'
import {spawn} from '../../sim.js'

canvas()
const {g,data,blocks,scene,mat}=await world({bands:true,rail:true,express:northernExpressway,prepare:reserveLines})
g.desktop=true
assert.equal(landscapeCuts(g).length,4)
const retired=reserveLines(data,blocks)
assert.equal(retired.size,12)
for(const block of blocks)assert(!block.rows.some(r=>retired.has(r.id)))
const triangles=buildApproaches(scene,g,data,mat)
assert(triangles>2e5&&triangles<6e5)
scene.traverse(m=>{
 const p=m.geometry?.attributes?.position
 if(p)assert(p.array.every(Number.isFinite),m.name)
})

let open=0,blocked=0,clear=100,exits=0
for(const {path,start,end} of cuts){
 for(let d=start+1;d<end-1;d+=1.72){
  const [l,r]=bounds(path,d)
  for(let side=l+.33;side<r-.33;side+=.766){
   const {x,z}=path.sample(d,side)
   const c=crossing(g,x,z,.48),wall=g.deckWall(x,z,.961,null)
   if(!c){
    assert(wall,path.key+' open at '+d+' / '+side)
    blocked++
   }else if(c.d<c.s.w-1.112){
    assert(!wall,c.s.road.n+' blocked at '+d)
    open++
   }
  }
  for(const dir of [-1,1]){
   const {x,y,z}=path.track(d,dir)
   if(!crossing(g,x,z,.62))continue
   const u=g.height(x,z)-y
   clear=Math.min(clear,u)
   assert(path.follow(d)<u-1.22)
  }
 }
}
assert(open>600&&blocked>3e4&&clear>6)
for(const path of extensions){
 const gates=access(g,path)
 for(const s of path.stops)for(const dir of [1,-1]){
  const h=gates.park(s,dir),car={}
  spawn(car,h)
  assert(!g.collides(car.x,car.z,1.01),s.name)
  const q=gates.outside(s,dir,car)
  assert.equal(gates.door(q)?.stop,s)
  assert.equal(q.rapidLine,path.key)
  exits++
 }
}
console.log('Rail approaches · '+open+' road points open, '+blocked+' cut points protected, '+
 clear.toFixed(2)+' m minimum crossing, '+exits+' working exits')
