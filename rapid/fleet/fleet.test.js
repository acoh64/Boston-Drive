import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas} from '../../tools/river/map.js'
import {extensions} from '../lines/routes.js'
import {consist} from '../service.js'
import {localRide} from '../red.js'
import {createFleet,fleetLayout} from './index.js'
import {contact} from './pan.js'

canvas()
const axes=[-1,1],matrix=new T.Matrix4(),ray=new T.Raycaster(),cam=new T.PerspectiveCamera()
const near=(x,y,e=.00003)=>assert(Math.abs(x-y)<e,x+' should equal '+y)
const near3=(a,b,e)=>{for(const k of ['x','y','z'])near(a[k],b[k],e)}
function transform(mesh,idx,x=0,y=0,z=0){
 mesh.getMatrixAt(idx,matrix)
 return new T.Vector3(x,y,z).applyMatrix4(matrix)
}
function straight(L,dir){
 const cars=Array.from({length:6},(_,i)=>({x:-L.spacing*i*dir,y:0,z:dir>0?0:5,heading:dir>0?0:Math.PI,pitch:0}))
 return {id:dir,dir,cars,d:1002,speed:0,opening:1,side:dir,time:0,stop:'State',power:0,limit:12}
}
function checkLayout(L){
 assert.equal(L.platformHeight,1.12)
 near(L.halfWidth*2,111*.0254)
 near(L.spacing,(L.blue?48*12+10:65*12+4)*.0254,.0006)
 assert.equal(L.doorCenters.length,L.blue?2:3)
 assert.deepEqual(L.doorCenters,L.doorCenters.slice().reverse().map(x=>-x||0))
 assert(L.half>L.axle&&L.aisle<L.cab)
 for(const x of L.doorCenters)assert(Math.abs(x)+L.leaf<L.cab)
}
function finite(root){
 const geos=new Set()
 let bytes=0,draws=0
 root.traverseVisible(o=>{
  if(!o.isMesh)return
  if(o.isInstancedMesh){
   assert(o.count<=o.instanceMatrix.count)
   assert(o.instanceMatrix.array.every(Number.isFinite),o.name)
  }
  draws++
  const g=o.geometry
  if(geos.has(g))return
  geos.add(g)
  for(const attr of Object.values(g.attributes)){
   assert(attr.array.every(Number.isFinite),o.name)
   bytes+=attr.array.byteLength
  }
  bytes+=g.index.array.byteLength
 })
 // Streams are bounded by render passes, not train or door count.
 assert(draws<=24)
 assert(bytes<3*1024*1024)
}
function controller(path){
 const L=fleetLayout(path.key)
 checkLayout(L)
 const {root,step}=createFleet(null,path)
 const get=name=>root.getObjectByName(L.name+' · '+name)
 const a=straight(L,1),b=straight(L,-1)
 function frame(watch=null,inside=false,trains=[a,b],dt=1/60){
  step(trains,watch,dt,inside)
  root.updateMatrixWorld(true)
 }
 assert(!root.visible)
 frame(null,false,[])
 frame(null,false,[{cars:[null]}])
 assert.equal(root.children.length,0)
 frame()
 const body=get('carbody'),leaf=get('sliding doors'),glass=get('door glass')
 const per=L.doors*4
 assert.equal(body.count,12)
 assert.equal(leaf.count,per*12)
 assert.equal(glass.count,per*12)
 assert.equal(get('passenger compartment'),undefined)
 assert.equal(root.children.length,L.blue?8:9)
 if(!L.blue){
  assert.equal(get('cab ends').count,6)
  assert.equal(get('vestibule ends').count,6)
 }
 assert.equal(root.children.filter(o=>o.castShadow).length,2)
 const service=body.geometry.attributes.service
 for(const side of [-1,0,1])for(const opening of [0,.38,1]){
  for(const t of [a,b]){t.side=side;t.opening=opening}
  frame()
  for(const [n,t] of [a,b].entries())for(let j=0;j<6;j++){
   const car=n*6+j,forward=j%2?-1:1
   near(service.getX(car),n)
   near(service.getY(car),car)
   near(service.getZ(car),j===0?1:j===5?-1:0)
   near(service.getW(car),opening>.01?(side*forward||2):0)
   for(let k=0;k<per;k++){
    const s=(k<per/2?-1:1)*forward
    const center=L.doorCenters[Math.floor(k/2)%L.doors]*forward
    const gap=L.leaf*(.5+(side===s||!side?opening:0))
    const x=center+(k%2?1:-1)*gap*forward
    const point=localRide(t.cars[j],x,0,s*1.337)
    near3(transform(leaf,car*per+k),point)
    near3(transform(glass,car*per+k),point)
   }
  }
 }
 const view={id:1,cam:'cab',index:2}
 frame(view,true)
 const room=get('passenger compartment'),seats=get('molded seats'),signals=get('cab signals')
 assert.equal(seats.count,L.blue?34:41)
 assert.equal(get('distant seats').count,L.blue?11:5)
 assert.equal(get('commuters'),undefined)
 assert.equal(body.material.uniforms.room.value,1)
 near(room.position.x,0)
 const version=signals.material.map.version
 frame(view,true)
 assert.equal(signals.material.map.version,version)
 a.speed=7.2;a.opening=0;a.power=-1.33
 frame(view,true)
 assert(signals.material.map.version>version)
 assert(get('master controller').rotation.z>0)
 a.power=.98
 frame(view,true)
 assert(get('master controller').rotation.z<0)
 const solids=[body,leaf,get('glazing'),get('saloon'),seats,signals,get('master controller'),get('next stop')]
 if(!L.blue)solids.push(get('cab ends'),get('vestibule ends'))
 for(const mode of ['cab','seat','window','aisle']){
  for(let j=0;j<(mode==='cab'?1:6);j++)for(const s of axes){
   frame({id:1,cam:mode,index:j,window:s},true)
   const operator=L.blue||[0,2,5].includes(j)
   assert.equal(get('operator bulkhead').parent.visible,operator)
   assert.equal(seats.count,L.blue?34:operator?41:44)
   const {x,y,z,yaw,pitch,fov}=L.stockView(mode,s)
   const p=cam.position.set(a.cars[j].x+x,y,z)
   cam.lookAt(p.x+Math.cos(yaw)*Math.cos(pitch),p.y+Math.sin(pitch),p.z+Math.sin(yaw)*Math.cos(pitch))
   cam.fov=fov;cam.aspect=16/9;cam.updateProjectionMatrix();cam.updateMatrixWorld()
   ray.setFromCamera({x:0,y:0},cam)
   const hit=ray.intersectObjects([...solids,get(operator?'operator bulkhead':'trailer vestibule')],false)[0]
   if(mode==='window'||mode==='cab')assert.equal(hit?.object.name,get('glazing').name,mode+' '+j)
   else assert(!hit||hit.distance>.79,mode+' '+j+' blocked by '+hit?.object.name+' at '+hit?.distance)
   if(mode==='cab'){
    ray.setFromCamera({x:0,y:-.65},cam)
    assert.equal(ray.intersectObjects(solids,false)[0]?.object.name,signals.name)
   }
  }
 }
 assert(get('commuters').visible)
 finite(root)
 // The full sweep of each pair clears the aperture. A closed pair and
 // the masked rear cars must still physically block the same rays.
 a.opening=1;a.side=-1;a.doorMask=[true,true,true,true,false,false]
 frame({id:1,cam:'platform',x:a.cars[4].x,z:-2.8})
 near(room.position.x,a.cars[4].x)
 const collision=[body,leaf,get('saloon'),seats]
 ray.far=1.47
 for(let j=0;j<6;j++)for(const x of L.doorCenters)for(const side of axes)for(const dx of [-.478,.055,.478]){
  ray.set(new T.Vector3(a.cars[j].x+x+dx,1.656,0),new T.Vector3(0,0,side))
  const hit=ray.intersectObjects(collision,false)[0]
  assert.equal(!!hit,j>=4||side===1,'door clearance in '+L.name+' car '+(j+1)+' at '+x)
 }
 ray.far=Infinity
 assert.equal(service.getW(4),0)
 assert.equal(service.getW(5),0)
 frame({id:1,cam:'platform',x:80,z:0})
 assert(!room.visible)
 frame({id:1,cam:'follow'})
 assert(!room.visible)
 a.opening=0;delete a.doorMask
 for(let i=0;i<62;i++){
  a.speed+=.021;a.cars[0].heading+=.002
  frame(view,true,[a])
 }
 if(!L.blue){
  const grips=get('handholds')
  assert.equal(grips.count,42)
  assert(Math.abs(grips.instanceMatrix.array[1])>.01)
  assert(Math.abs(grips.instanceMatrix.array[6])>.01)
 }
 assert(!get('commuters').visible)
 frame(null,false,[a])
 assert.equal(body.material.uniforms.room.value,0)
 a.cars[0]=null
 frame()
 assert.equal(body.count,11)
 near(service.getZ(0),0)
 near(service.getY(0),1)
 for(const dir of axes)for(const station of path.stops){
  const t=consist(path,{id:dir,dir,at:station,stop:station.name,d:station.mark(dir),t:2.2,opening:1,speed:0,side:station.side(dir)})
  const short=station.id==='bomnl'&&dir<0
  const both=station.id==='sull'&&dir<0
  assert.equal(t.side===0,both)
  if(short)assert.deepEqual(t.doorMask,[true,true,true,true,false,false])
  frame({id:dir,index:0,cam:'aisle'},!station.outdoor,[t])
  const [lo,hi]=station.range(dir)
  for(let j=0;j<6;j++){
   const p=t.cars[j],sign=j%2?-1:1
   near3(transform(body,j),p,.0004)
   near3(transform(body,j,L.axle),localRide(p,L.axle*sign,0,0),.0004)
   const enabled=!short||j<4
   near(service.getW(j),enabled?(both?2:sign*station.side(dir)):0)
   // Service flag 2 lights both banks of lamps. Also inspect the actual
   // sliding leaves, including Bowdoin's two short-platform lockouts.
   for(let k=0;k<per;k++){
    const side=(k<per/2?-1:1)*sign,open=enabled&&(both||side===station.side(dir))
    const center=L.doorCenters[Math.floor(k/2)%L.doors]*sign
    const x=center+(k%2?1:-1)*L.leaf*(open?1.5:.5)*sign
    near3(transform(leaf,j*per+k),localRide(p,x,0,side*1.337),.0007)
   }
   for(const center of L.doorCenters){
    const d=t.d+dir*((2.5-j)*L.spacing+center)
    assert.equal(d-L.leaf>=lo&&d+L.leaf<=hi,enabled)
   }
  }
 }
 if(L.blue){
  const airport=path.lookup.get('aport'),arms=get('pantograph arms'),strips=get('contact strips')
  for(const dir of axes){
   for(const [elapsed,v] of [[0,0],[1,.5],[1.96,1]]){
    const t=consist(path,{id:dir,dir,at:airport,t:elapsed,d:airport.mark(dir),speed:0,opening:0,side:1})
    frame(null,false,[t])
    const lift=dir>0?1-v:v
    near(contact(t,airport),lift)
    assert.equal(arms.count,12)
    assert.equal(strips.count,6)
    for(let j=0;j<6;j++){
     const p=t.cars[j],sign=j%2?-1:1
     const head=transform(strips,j)
     near3(head,localRide(p,-3.86*sign,3.898+.792*lift,0),.0004)
     near3(transform(arms,j*2,1.64),transform(arms,j*2+1),.0004)
     near3(transform(arms,j*2+1,1.64),transform(strips,j,0,-.08),.0004)
    }
   }
   for(let d=682;d<path.length;d+=23)near(contact({d,dir},airport),0)
   near(contact({d:273,dir},airport),1)
  }
 }
 frame(null,false,[])
 assert(!root.visible)
 console.log(L.name+' passed · '+per*12+' doors, both directions, station masks, camera clearance, instruments and animation')
}
assert.throws(()=>fleetLayout('unknown'),RangeError)
for(const path of extensions)controller(path)
