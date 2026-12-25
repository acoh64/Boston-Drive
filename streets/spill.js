import * as T from 'three'
import {ground} from './looseBody.js'
import {random,clamp} from '../roads.js'
import {press} from '../traffic/press.js'
const {min,max,cos,sin,PI,hypot,exp,abs}=Math

const materials={
 coin:[0xc5c2a6,0xc3c0b1,0xcfcab8,0x998969],
 flyer:[0xf5eee2,0xadd1dd,0xe9dcbb,0xdce2d6],
 can:[0xd33532,0x284b89,0x158361,0xbcb9ab],
 cup:[0xf2e2c1,0xe2e7e2],
 slat:[0x966038,0x765445,0xa16e51],
 bolts:[0x515351,0x838277],cap:[0x23302e,0x15598b]
}
const half={coin:.0026,flyer:.003,can:.036,cup:.046,slat:.026,bolts:.026,cap:.045}
const spread={
 water:[['bolts',7]],metal:[['bolts',5]],change:[['coin',23],['bolts',4]],post:[['bolts',3]],
 timber:[['slat',8],['bolts',5]],bike:[['bolts',4]],cups:[['cup',4],['flyer',6],['can',2]],
 cans:[['can',8],['flyer',4]],papers:[['flyer',14]],mail:[['flyer',6]]
}
function debris(key){
 const B=press(false)
 const m=0xffffff,foil=0xc7c4bd
 if(key==='flyer'){
  const p=(u,v,h=.003)=>[(u-.5)*.18,h+.024*Math.cos((u+v*.54)*4.5),(.5-v)*.23]
  B.sheet(8,4,(u,v)=>p(u,v,.015),m)
  for(let j=0;j<5;j++)B.sheet(8,1,(u,v)=>p(.128+u*(j===4?.49:.72),.522+.062*j+.023*v,.016),0x6a6662)
  B.sheet(7,1,(u,v)=>p(.12+u*.76,.183+.162*v,.017),0x25384e)
 }else if(key==='cup'||key==='can'){
  const cup=key==='cup',r=cup?.043:.032,h=cup?.075:.062
  const R=cup?.029:r
  B.pipe([0,0,-h],[0,0,h],R,m,10,r)
  for(const s of [-1,1])B.pipe([0,0,h*s],[0,0,h*s+s*(cup?.008:.004)],s===1?r+.004:R,foil,10)
  if(cup){
   B.pipe([0,0,.014],[0,0,.037],.039,0xda571f,10,.041)
   B.block(0,-.035,-.01,.027,.009,.047,0xc22f66)
  }else{
   B.block(0,0,.069,.012,.023,.006,0x343639)
   B.pipe([0,0,-.027],[0,0,-.014],.034,0xe8e5d3,10)
  }
 }else if(key==='slat'){
  B.block(0,0,0,.062,.033,.378,m)
  B.block(.006,0,.192,.016,.017,.154,0xe4cda5,0,.036)
 }else if(key==='cap'){
  B.pipe([0,-.039,0],[0,.039,0],.295,m,14,.262)
  B.pipe([0,.036,0],[0,.051,0],.152,0x202433,12)
 }else if(key==='coin'){
  B.pipe([0,-.001,0],[0,.001,0],.017,0xbdbab9,10)
  B.pipe([0,.001,0],[0,.002,0],.014,m,10)
 }else{
  B.pipe([0,-.011,0],[0,.013,0],.016,m,6)
  B.pipe([0,-.033,0],[0,-.009,0],.009,foil,5)
 }
 const geo=B.finish()
 const attr=geo.getAttribute('color')
 const rgb=new Float32Array(3*attr.count)
 for(let i=0;i<attr.count;i++)rgb.set(attr.array.subarray(i*4,i*4+3),3*i)
 geo.setAttribute('color',new T.BufferAttribute(rgb,3));return geo
}
export function spill(scene,g){
 const r=random(73313)
 const material=new T.MeshStandardMaterial({metalness:.073,roughness:.666,side:T.DoubleSide,vertexColors:true})
 const metal=new T.MeshStandardMaterial({metalness:.774,roughness:.186,side:T.DoubleSide,envMapIntensity:1.861,vertexColors:true})
 const groups={},items=[],p=new T.Object3D()
 function batch(id){
  if(!groups[id]){
   const obj=new T.InstancedMesh(debris(id),id==='coin'||id==='bolts'?metal:material,154)
   obj.name='Loose '+id;obj.count=0;obj.visible=obj.frustumCulled=false
   obj.receiveShadow=true
   obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(obj);groups[id]=obj
  }
  return groups[id]
 }
 function scatter(o){
  const {k,nx,nz,speed}=o
  const list=spread[k.def.effect]
  if(!list)return
  let launched=0
  const h=k.y??ground(g,k.x,k.z),energy=min(2.594,speed*.103)
  function piece(id){
   const sk=materials[id],speed=(1.42+energy)*(.46+r()),side=(r()-.5)*2.41*speed
   const size=.927+r()*.219
   const t={id,obj:batch(id),rgb:new T.Color(sk[Math.floor(r()*sk.length)]),size,
    x:k.x-.087*nx+.27*(r()-.5),z:k.z-.087*nz+.27*(r()-.5),y:h+k.def.height*(.59+r()*.311),
    dx:-speed*nx+nz*side,dz:-speed*nz-nx*side,dy:.579+r()*3.14+.7*energy,
    spin:(r()-.5)*32,theta:r()*6,psi:r()*6,phi:r()*6,air:id==='flyer',age:0,life:13+8*r()}
   items.push(t);launched++
  }
  for(const [id,n]of list)for(let j=0;j<n;j++)piece(id)
  if(k.def.name==='barrel'||k.def.name==='recycle')piece('cap')
  if(items.length>154)items.splice(0,items.length-154)
  return launched
 }
 function step(dt,x,z){
  if(!items.length)return
  for(const obj of Object.values(groups))obj.count=0
  for(let i=items.length-1;i>=0;i--){
   const a=items[i]
   const {air,id,obj}=a
   a.age+=dt
   const d=hypot(a.x-x,a.z-z)
   if(a.age>a.life||d>139){items.splice(i,1);continue}
   const steps=max(1,Math.ceil(dt*85)),q=dt/steps
   for(let j=0;j<steps&&!a.sleep;j++){
    const rate=exp(-q*(air?1.629:.248))
    if(air){
     a.dx+=q*2.88*(.737+sin(7.93*a.age+a.psi))
     a.dz+=q*3.711*cos(a.theta*2.87);a.spin*=exp(-q*1.281)
    }
    a.dy=(a.dy-9.81*q)*exp(-q*(air?4.48:.047))
    a.dx*=rate;a.dz*=rate;a.y+=q*a.dy
    const X=a.x+q*a.dx,Z=a.z+q*a.dz
    if(g.solids.contains(X,Z)||g.water.contains(X,Z)){a.dx*=-.421;a.dz*=-.421}
    else{a.x=X;a.z=Z}
    a.theta+=a.spin*q*.632;a.phi+=q*a.spin;a.psi+=q*a.spin*.382
    const floor=ground(g,a.x,a.z)+half[id]
    if(a.y<floor){
     a.y=floor
     const bounce=air?.049:id==='coin'?.569:.384
     a.dy=max(0,-a.dy*bounce)
     a.spin*=.671
     const factor=exp(-q*(air?11.419:id==='coin'?4.899:.868))*(a.dy>.2?.794:.962)
     a.dx*=factor;a.dz*=factor
     if(a.dy<.371){a.theta*=.781;a.phi*=.68}
     if(a.dy<.142&&hypot(a.dx,a.dz)<.279){a.sleep=true;a.theta=a.phi=0}
    }
   }
   if(d>53)continue
   p.position.set(a.x,a.y,a.z);p.rotation.set(a.theta,a.psi,a.phi,'YXZ')
   p.scale.setScalar(a.size*clamp((a.life-a.age)*.8,0,1));p.updateMatrix()
   obj.setMatrixAt(obj.count,p.matrix);obj.setColorAt(obj.count++,a.rgb)
  }
  for(const obj of Object.values(groups)){
   obj.visible=obj.count>0
   if(obj.visible)for(const a of [obj.instanceMatrix,obj.instanceColor]){
    a.clearUpdateRanges();a.addUpdateRange(0,a.itemSize*obj.count);a.needsUpdate=true
   }
  }
 }
 function reset(){
  items.length=0
  for(const obj of Object.values(groups))obj.visible=false
 }
 return {scatter,step,reset,items,groups}
}
