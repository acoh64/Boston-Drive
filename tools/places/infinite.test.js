import assert from 'node:assert/strict'
import * as T from 'three'
import {venues} from '../../places/index.js'
import {bodies,stations} from '../../places/solar.js'
import {bearing,alignment} from '../../places/henge.js'
import {counterControls,visit} from './counter.js'
import {disposeObject} from '../../raceMarks.js'

counterControls()
const q=venues.find(q=>q.id==='infinite')
const {v,open,press,step,close,camera,room}=visit(q)
assert.equal(stations.at(-1)-stations[0],197)
assert.equal(bearing,245.81)
assert.equal(alignment(0,0).score,100)
for(const t of [-1,1]){
 assert.equal(alignment(t,0).light,0)
 assert.ok(alignment(0,t).score<70)
}
const roomMesh=v.group.getObjectByName('MIT · The Infinite Corridor')
const ray=new T.Raycaster()
for(const from of [q.spawn,...q.menu])for(const dest of q.menu){
 const points=[from,...q.route(from,dest)]
 let level=from.level||0,last=q.floor(from.x,from.z,level)
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j]
  const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*13)+1
  const start=q.local(a.x,a.z),end=q.local(b.x,b.z),y=last
  for(let k=0;k<=n;k++){
   const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
   const p=q.local(x,z)
   assert(q.free(p.a,p.d,false,level))
   level=q.levelAt(p.a,p.d,level)
   const h=q.floor(x,z,level)
   assert(Math.abs(h-last)<.066)
   last=h
  }
  if(Math.min(start.d,end.d)<0)continue
  const origin=new T.Vector3(start.a,y-q.y+1.57,-start.d)
  const dir=new T.Vector3(end.a,last-q.y+1.57,-end.d).sub(origin)
  ray.far=dir.length()
  ray.set(origin,dir.normalize())
  assert.equal(ray.intersectObject(roomMesh).length,0,from.id+' to '+dest.id)
 }
 assert.equal(level,dest.level||0)
}
for(const id of ['lobby','memorial','eight','gallery']){
 const view=open(id)
 for(let i=0;i<4;i++){press('Digit1');step();assert(camera.fov>0)}
}
open('clubs');press('Digit1');press('Digit1');press('Digit2')
for(let i=1;i<=3;i++)press('Digit'+i)
const board=open('planets')
for(let i=0;i<11;i++){
 for(let j=0;j<2;j++){press('Digit3');step()}
 press('ArrowRight')
}
press('Digit4')
for(let k=0;k<5;k++){
 const prompt=board.title.querySelector('p').textContent
 const answer=bodies.find(a=>a[4]===prompt)[0]
 const b=board.row.children.find(b=>b.lastChild.textContent===answer)
 assert(b);b.click();step()
}
assert.equal(v.stamps,1)
const shot=open('henge'),u=roomMesh.material.uniforms.sunset.value
assert.equal(u.w,1)
const flare=v.group.getObjectByName('MIThenge · diffraction')
assert(flare.visible)
press('Digit1');step(10);step()
assert.equal(v.stamps,1)
press('Digit1');step(.001)
let time=.001
function steer(){
 const x=u.x+(time*.208-1)*.654*3.849
 if(Math.abs(x)<.032)return false
 const dir=x<0?'KeyA':'ArrowRight'
 press(dir);shot.release(dir);time+=.003;step(.003)
 return true
}
for(let i=0;i<50&&steer();i++){}
step(1/.208-time)
press('Space');step()
assert.equal(v.stamps,2)
close()
assert.equal(u.w,0)
assert(!flare.visible)
room.dispose()
disposeObject(v.group)
console.log('77 Mass Ave · both MIT levels, stair clearance, 11 exhibits, flight quiz and MIThenge shutter')
