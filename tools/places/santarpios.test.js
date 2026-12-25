import assert from 'node:assert/strict'
import * as T from 'three'
import {venues} from '../../places/index.js'
import {disposeObject} from '../../raceMarks.js'
import {counterControls,visit} from './counter.js'

counterControls()
const {v,open,close,press,room,camera,step}=visit(venues.find(plan=>plan.id==='santarpios'))
const {group,plan}=v
group.position.set(plan.x,plan.y,plan.z)
group.rotation.y=plan.yaw
group.updateMatrixWorld(true)
const count=29
const children=group.children.length
const sheets=group.children.filter(o=>o.name.endsWith(' · lettering'))
assert.equal(sheets.length,1,'keep the restaurant within one atlas')
const [art]=sheets
assert.equal(art.material.map.image.width,2048)
const {position,uv}=art.geometry.attributes
const ray=new T.Raycaster(),screen=new T.Vector2()
const point=i=>new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(art.matrixWorld)
const sight=(x,y)=>{
 screen.set(x,y)
 ray.setFromCamera(screen,camera)
 const hits=ray.intersectObject(group,true).filter(hit=>hit.object.visible)
 assert.ok(hits[0]?.object===detail,'the selected frame is readable')
 return hits.find(hit=>hit.object!==detail)
}
function checkPrint(i,aspect){
 camera.aspect=aspect
 step()
 group.updateMatrixWorld(true)
 camera.updateMatrixWorld()
 const where='Print '+(i+1)+' at aspect '+aspect
 const hit=sight(0,0)
 assert.ok(hit?.object===art,where+' centre is visible')
 const start=4*Math.floor(hit.face.a/4)
 // A 3x3 grid just inside the edges must see the same panel. Check
 // the actual render geometry so a new beam or oven hood cannot hide it.
 const centre=point(start).lerp(point(start+2),.5)
 for(let j=0;j<4;j++){
  const corner=point(start+j)
  const edge=corner.clone().lerp(point(start+(j+1)%4),.5)
  for(const p of [corner,edge]){
   p.lerp(centre,.02).project(camera)
   assert.ok(Math.abs(p.x)<.89&&Math.abs(p.y)<.8,where+' fits the viewport')
   const h=sight(p.x,p.y)
   assert.ok(h?.object===art&&Math.floor(h.face.a/4)===start/4,where+' edge '+j+' is visible')
  }
 }
 return [uv.getX(start),uv.getY(start)].join('/')
}

let stood=0,walked=[]
v.done=()=>stood++
v.walk=id=>walked.push(id)
const names=ui=>ui.row.children.map(b=>b.lastChild.textContent)
const old=['Order pizza','Work the grill','Stand up']
assert.deepEqual(names(open('bar')),old)
const seat=open('booth')
const start=camera.position.clone()
assert.deepEqual(names(seat),[...old,'Wall photos'])
let interrupted=false
v.g.dialogue={active:'joey_booth',stop(){interrupted=true}}
press('Digit4')
assert.ok(interrupted,'a lingering booth caption would cover the print')
const detail=group.children.at(-1)
assert.equal(group.children.length,children+1)
assert.equal(detail.material.map.image.width,1280)
assert.equal(seat.title.hidden,true,'no overlay over the pictures')
assert.equal(seat.escape,undefined,'leave Escape to the shared venue exit')
const seen=new Set()
for(let i=0;i<count;i++){
 assert.equal(names(seat)[0],'Next · '+(i+1)+'/'+count)
 assert.equal(group.children.length,children+1,'reuse the same backing store')
 const id=checkPrint(i,16/9)
 assert.equal(checkPrint(i,9/16),id)
 assert.equal(seen.has(id),false,'only visit each print once')
 seen.add(id)
 seat.key('ArrowLeft',true,{})
 assert.equal(names(seat)[0],'Next · '+(i+1)+'/'+count)
 press(i%2?'ArrowRight':'Digit1')
}
assert.equal(names(seat)[0],'Next · 1/'+count)
press('ArrowLeft')
assert.equal(names(seat)[0],'Next · '+count+'/'+count)
press('Digit2')
assert.equal(names(seat)[0],'Next · '+(count-1)+'/'+count)
seat.row.children[3].click()
step()
assert.equal(group.children.length,children)
assert.equal(detail.material.map.image.width,0,'release the backing on return')
assert.deepEqual(names(seat),[...old,'Wall photos'])
assert.ok(start.distanceTo(camera.position)<.001)
press('Digit1');press('Digit2')
assert.deepEqual(walked,['order','grill'])
press('Digit4');press('Digit3')
assert.equal(stood,1)
close()
assert.deepEqual(names(open('booth')),[...old,'Wall photos'])
assert.equal(v.stamps,0)
assert.equal(group.children.length,children)
const station=plan.menu.find(s=>s.id==='gallery')
assert.ok(plan.route(plan.spawn,station).length,'direct entry walks to the sports wall')
assert.ok(plan.route(station,plan.menu.find(s=>s.id==='booth')).length,'the booth is reachable')
const direct=open('gallery')
assert.deepEqual(names(direct),['Next · 1/'+count,'Previous','Stand up','To booth'])
assert.equal(group.children.length,children+1)
press('Digit4')
assert.equal(walked.at(-1),'booth')
close()
assert.equal(group.children.length,children)
// WebKit may decline an additional canvas under memory pressure. The
// physical print on the shared atlas must still be readable and navigable.
const create=document.createElement
try{
 document.createElement=tag=>tag==='canvas'?{getContext:()=>null}:create(tag)
 const fallback=open('gallery')
 press('ArrowRight');step()
 camera.updateMatrixWorld();group.updateMatrixWorld(true)
 ray.setFromCamera(screen.set(0,0),camera)
 assert.equal(group.children.length,children)
 assert.ok(ray.intersectObject(group,true)[0]?.object===art)
 assert.equal(names(fallback)[0],'Next · 2/'+count)
 close()
}finally{document.createElement=create}
room.dispose();disposeObject(group)
console.log(count+' Santarpio’s sports prints, one atlas, clear portrait and desktop shots, booth navigation and exits')
