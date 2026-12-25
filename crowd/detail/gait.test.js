import assert from 'node:assert/strict'
import {animator,width} from '../pose.js'
import {dresser} from '../../pedestrians.js'
import {random} from '../../roads.js'

const {abs,cos,sin,PI,hypot}=Math
const data=new Float32Array(4*width),pose=animator(data)
const p={...dresser(random(2037)),motion:1,x:0,z:0,phase:0,yaw:0,alpha:1,react:0}
const g={height:()=>0,player:{x:0,z:3},weather:{season:2}}
const position=(j,x=0,y=0,z=0)=>[0,1,2].map(i=>{
 const k=12*j+4*i
 return data[k]*x+data[k+1]*y+data[k+2]*z+data[k+3]
})
function checkLink(j,length){
 const end=position(j,0,-length),start=position(j+1)
 assert(hypot(...end.map((n,i)=>n-start[i]))<1e-6,`joint ${j} separated`)
}
for(const role of ['local','runner','board']){
 const run=role==='runner',strike=run?.349:.595
 const stride=2*PI/(run?3.716:4.78)
 p.role=role;p.motion=role==='board'?1.37:1
 for(const hat of [.01,.51,.99]){
  p.hat=hat
  const origin=[]
  let correlation=0,flight=0
  for(let i=0;i<1200;i++){
   p.phase=i/1200*2*PI
   pose(p,g,i/1000,0)
   correlation+=(position(4)[2]-position(7)[2])*(position(10)[2]-position(13)[2])
   for(const j of [2,5]){
    checkLink(j,.425);checkLink(j+1,.425)
    checkLink(j+6,.297);checkLink(j+7,.246)
    const u=(i+(j===2?0:600))%1200/1200
    const k=(j+2)*12
    const pitch=Math.asin(-data[k+6])
    const pivot=pitch>0?.069:-.18
    const [x,y,z]=position(j+2,0,-.086,pivot)
    assert(y>=-1e-6,'shoe penetrated floor')
    flight=Math.max(flight,y)
    if(u>strike)continue
    assert(abs(y)<1e-6,'support foot hovering')
    // Compare the fixed sole reference even as the contact pivot moves
    // between heel and toe. The person is travelling towards local -Z.
    const X=x-data[k+2]*pivot/cos(pitch),Z=z-data[k+10]*pivot/cos(pitch)-u*stride
    const [a,b]=origin[j]??=[X,Z]
    assert(hypot(X-a,Z-b)<.0006,'support foot drifted')
   }
  }
  assert(correlation<0,'left arm and leg swinging together')
  assert(flight>(run?.18:.04),'feet dragging on recovery')
 }
}
p.role='local';p.motion=0
for(let i=0;i<36;i++){
 p.yaw=i*PI/18
 const a=.08*cos(p.yaw)-.04*sin(p.yaw)
 const b=-.08*sin(p.yaw)-.04*cos(p.yaw)
 g.height=(x,z)=>x*.08+z*.04
 pose(p,g,i/60,0,-b,a)
 for(const foot of [4,7])for(const side of [-.05,.05])for(const end of [-.18,.069]){
  const [x,y,z]=position(foot,side,-.086,end)
  assert(abs(y+a*x-b*z)<.002,'standing foot off grade')
 }
}
console.log('Pedestrian gait · 10,800 step samples, heel-to-toe contact, joint continuity and standing slope support')
