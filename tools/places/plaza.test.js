import assert from 'node:assert/strict'
import * as T from 'three'
import {world,canvas} from '../river/map.js'
import {streetEdge,quay,arcades} from '../../shops/marketRow.js'
import {businessDistricts,streetscape} from '../../shops/districts.js'
import {quincy,marketSurvey} from '../../places/marketPlan.js'
import {exterior} from '../../places/portico.js'
import {course} from '../../course.js'
import {plazaRoutes,buskers} from '../../places/buskers.js'
import {oneSquare} from '../../places/oneSquare.js'
import {glassHouse} from '../../places/pavilion.js'
import {plaza} from '../../places/plaza.js'
import {canopies} from '../../places/canopies.js'
import {marketBlocks} from '../../places/marketBlocks.js'
import {faneuil} from '../../places/faneuil.js'

canvas()
const {g,mat,blocks,data,stores,scene}=await world()
marketSurvey(data,stores,blocks)
const shops=businessDistricts(data,stores,blocks,g).filter(o=>o.opt.market)
for(const name of ['Margaritaville','Sugar Factory','Sunglass Hut','Newbury Comics','Coach','Christmas in Boston']){
 assert.equal(stores.rows.filter(r=>r[0]===name&&[58766,58641].includes(r[3])).length,1)
}
for(const name of ['Anthem','Starbucks'])assert(!shops.some(q=>q.name===name))
faneuil(scene,g,mat)
marketBlocks(scene,g,mat)
exterior(scene,g,mat)
canopies(scene,g,mat)
plaza(scene,g,mat)
glassHouse(scene,g,mat)
oneSquare(scene,g,mat)
const court=scene.children.filter(t=>t.name.includes('twin bays'))
assert.equal(court.length,2)
const lod=streetscape(scene,g,shops,mat)
const camera=new T.PerspectiveCamera()
camera.position.set(quincy.x,5,quincy.z)
camera.updateMatrixWorld()
lod.update(camera)
scene.updateMatrixWorld()
let triangles=0
scene.traverse(m=>{
 if(!m.geometry)return
 for(const attr of Object.values(m.geometry.attributes))assert(attr.array.every(Number.isFinite),m.name)
 triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3
})
function hit(a,d,A,D,y){
 const p=quincy.world(a,d),q=quincy.world(A,D)
 const start=new T.Vector3(p.x,y,p.z),delta=new T.Vector3(q.x-p.x,0,q.z-p.z)
 const ray=new T.Raycaster(start,delta.clone().normalize(),.01,delta.length())
 return ray.intersectObjects(court).map(m=>m.object.name)
}
let paths=0,units=0
for(const s of [-1,1])for(const i of arcades(s)){
 const [d,x]=quay(s,i),[,a]=streetEdge(s,i)
 for(const j of [-1,1]){
  const D=d+.833*j
  for(let u=Math.abs(x)-1;u<=Math.abs(a)+1;u+=.081){
   const p=quincy.world(s*u,D)
   assert(!g.collides(p.x,p.z,.282),'Obstructed alley '+s+' '+i+' '+j+' at '+u)
   const wall=quincy.world(s*u,d+2.028*j)
   if(u>Math.abs(x)+.5&&u<Math.abs(a)-.5)assert(g.collides(wall.x,wall.z,.28))
  }
  for(const h of [3.581,4.711,5.431])assert.deepEqual(hit(x-.995*s,D,a+.998*s,D,h),[])
  paths++
 }
 const post=quincy.world(x+s*.589,d)
 assert(g.collides(post.x,post.z,.91))
}
assert.equal(paths,12)
function clear(x,z,r=.21){
 const p=quincy.world(x,-z)
 assert(!g.collides(p.x,p.z,r),'Blocked path at '+x+', '+z)
}
const walkers=plazaRoutes()
for(const [x,z]of walkers.audience)clear(x,z)
for(const [path,,,role,width]of walkers.paths){
 const c=course(path)
 for(let i=.1;i<c.length;i+=.095)for(const j of [-.5,0,.5]){
  const p=c.sample(i,j*width,.517)
  clear(p.x,p.z)
 }
}
for(const s of [-1,1]){
 const {outside:[a,d]}=quincy.nearby[s<0?1:2]
 for(let i=-.9;i<.91;i+=.08)for(let j=-.159;j<1.156;j+=.17)clear(a+s*j,i-d,.283)
}
const audio={enabled:false},announced=[]
g.activities=[]
const play=buskers(scene,g,audio,audio,()=>{},s=>announced.push(s))
const [spot]=g.activities
assert.equal(spot.action,'Request a tune')
assert(!g.collides(spot.x,spot.z,.28))
assert(play(spot.x,spot.z,.03,0,false))
for(let i=0;i<5;i++){spot.use();play(spot.x,spot.z,.034,i/29,false)}
assert.equal(new Set(announced).size,3)
assert(!play(spot.x,spot.z,.025,1,true))
assert(!play(0,0,.025,2,false))
for(const q of shops){
 if(!q.name)continue
 const p=quincy.local(q.x,q.z),s=Math.sign(p.a)
 assert(s*q.id<0?q.id===58766:q.id===58641)
 // Door at the chosen pane centre, fascia in front of the granite piers.
 const entry=p.d-s*(q.opt.entry-.5)*q.width
 const y=q.datum
 for(const pos of [-.3,0,.3]){
  assert.deepEqual(hit(p.a-1.4*s,entry+pos,p.a-.136*s,entry+pos,y+1.566),[],q.name)
 }
 for(const f of [-.33,-.053,0,.274]){
  const e=p.d+q.width*f
  assert.deepEqual(hit(p.a-1.234*s,e,p.a-.744*s,e,y+3.016),[],q.name)
 }
 units++
}
assert(units>=27)
console.log('Market plaza · '+paths+' clear walks, '+units+' shop entrances, '+Math.round(triangles)+' triangles')
