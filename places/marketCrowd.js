import {colonnade,post} from './stalls.js'
import {center,length} from './marketPlan.js'
import {patron} from './patrons.js'
import {footfall} from './footfall.js'

const {abs,sin,PI}=Math
export function marketCrowd(v){
 const chowder=colonnade.find(k=>k.id==='chowda')
 const guide=patron(v,811,-1.169,79.516,-2.671,{name:'Tess',standing:true,
  size:.952,build:.927,skin:0x965937,hair:0x34221b,bun:true,fringe:true,long:true,coat:0xd05538,
  style:'tee',uniform:'BOSTON TOURS',pants:0x342429,cap:0x9e2638})
 const cook=patron(v,911,3.862,chowder.z,PI/2,{name:'Al',standing:true,size:1.028,build:1.101,
  skin:0xde9975,hair:0x452819,beard:7,coat:0x172645,style:'tee',uniform:'CHOWDA',pants:0x232328,cap:0xebdfc5})
 const fixed=[],servers=[],visitors=[]
 for(const k of colonnade){
  const s=k.side
  if(k!==chowder){
   fixed.push([s*3.779,-k.z,-s*PI/2,'staff'])
   servers.push(k)
  }
  if(k.a%3!==1){
   const d=k.z+(k.a%2?-.717:.756)
   visitors.push([s*1.389,-d,s*PI*.479])
  }
  if(k.b-k.a>=3)visitors.push([s*1.213,-post(k.b-.56),s*PI*.554,'tourist'])
 }
 visitors.push([-5.188,-74.766,PI],[-5.916,-74.806,PI+.118,'tourist'],[-4.585,-76.791,0],
  [-1.796,-85.231,-PI*.537],[1.189,-84.132,PI*.557,'tourist'])
 const roles=i=>i%7===2?'sox':i%4===1?'tourist':undefined
 const paths=[
  [[[.432,1.893],[.414,-48.841],[.349,-109.777],[.441,-length-1.607]],17,1.246,roles,.428],
  [[[-.373,-length-1.423],[-.504,-101.883],[-.244,-48.862],[-.39,.993]],14,1.159,roles,.381],
  [[[14.66,-82.447],[-2.303,-82.509],[-14.66,-82.151]],4,1.062,roles,.259]
 ]
 const position=(x,d)=>{const p=v.plan.world(x,d);return [p.x,p.z]}
 const crowd=footfall(v,paths,[...fixed,...visitors],{range:47,height(x,z){return abs(z+center)<2.07?v.plan.floor(...position(x,-z),0)-v.plan.y+.019:.011},name:'Food hall · visitors and staff',seed:152,locals:true})
 const staff=crowd.bodies.filter(p=>p.still).slice(0,servers.length)
 for(let i=0;i<servers.length;i++){
  const k=servers[i],p=staff[i]
  Object.assign(p,{jacket:parseInt(k.ink.slice(1),16),bag:false,shades:false,scarf:false,
   phone:false,style:.79,hat:.068,pants:0x333037,accent:k.base})
 }
 return function step(dt,t,d,eye){
  const visitor=v.g.onFoot
  const at=eye||(visitor?v.plan.local(visitor.x,visitor.z):{a:0,d:0})
  const say=v.g.dialogue?.active||''
  guide.step(dt,t,v.current&&abs(at.d-79.5)<5,say.startsWith('tessq_'))
  cook.step(dt,t,v.current&&abs(at.d-chowder.z)<5,say.startsWith('sullyq_'))
  for(let i=0;i<servers.length;i++){
   const k=servers[i]
   const serve=abs(at.d-k.z)<5.3
   staff[i].yaw=(-PI/2+sin(.697*t+i)*(serve?.118:.923))*k.side
   staff[i].z=-k.z+(serve?.083:.453)*sin(t*.878+i)
  }
  crowd.step(dt,t,v.current?0:d,eye)
 }
}
