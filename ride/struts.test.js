import assert from 'node:assert/strict'
import {suspension} from '../suspension.js'
import {struts} from './struts.js'
function rideTest(rate,mode=0){
 let r={contact:[1,1,1,1],travel:[0,0,0,0]},m=struts(),h=1/rate,pts=[]
 for(let i=0;i<rate*4;i++){
  const t=h*i-.5,y=t>=0?mode===2?-.094*Math.max(0,1-((t-.035)/.035)**2):.061*Math.min(t/.028,1):0
  const ground=[y,mode===1?y:0,0,0]
  m.step({},h,ground,i===0,r);pts.push({t,y:r.y,p:r.pitch,b:r.roll,u:r.travel[0],v:r.heaveSpeed,n:r.contact[0]})
 }
 return pts
}

const {abs}=Math
function range(pts,key,lo,hi,down=false){
 const value=(down?Math.min:Math.max)(...pts.map(p=>p[key]))
 assert(value>=lo&&value<=hi,`${key} peak ${value} out of range ${lo} to ${hi}`)
}
for(const hz of [60,90,100,120,200,400]){
 const bump=rideTest(hz)
 range(bump,'y',.020,.023)
 range(bump,'u',.062,.069)
 range(bump,'p',.015,.017)
 range(bump,'b',-.033,-.030,true)
 const both=rideTest(hz,1)
 range(both,'y',.042,.046)
 range(both,'p',.030,.033)
 assert(both.every(p=>abs(p.b)<1e-11))
 const hole=rideTest(hz,2)
 range(hole,'y',-.011,-.009,true)
 range(hole,'u',-.065,-.056,true)
 range(hole,'n',.15,.21,true)
 range(hole,'n',1.4,1.58)
 for(const pts of [bump,both,hole])assert(abs(pts.at(-1).v)<1e-4)
}
// The terrain tangent is applied by stance. An inclined planar road
// therefore contributes no further suspension motion, even on a turn.
const g={desktop:true,onRoad:()=>true,drivingHit:()=>null,driveHeight:(x,z)=>48+.35*x-.24*z}
const p={x:2,z:10,pitch:0,roll:0,yaw:.2,v:12}
const r=suspension(g)
for(let i=0;i<120;i++){
 p.yaw+=.01;p.x+=.04;p.z-=.12;r.step(p,.01)
 assert(abs(r.y)+abs(r.roll)+abs(r.pitch)<1e-10)
 assert(r.travel.every(y=>abs(y)<1e-10))
 assert(r.contact.every(n=>abs(n-1)<1e-10))
}
p.yaw=p.x=p.z=0
g.driveHeight=(x,z)=>x*z*.04
r.step(p,.01)
assert(r.contact[0]>1&&r.contact[3]>1&&r.contact[1]<1&&r.contact[2]<1)
for(let i=0;i<200;i++)r.step(p,.01)
assert(r.travel[0]>.02&&r.travel[1]<-.02)
// Unequal anti-roll stiffness leaves a slight bias toward the front axle.
assert(abs(r.y)+abs(r.pitch)<.0001&&r.roll<-.004&&r.roll>-.007)
r.reset()
assert(r.contact.every(n=>n===1)&&r.travel.every(y=>y===0))
console.log('Independent suspension passed · six update rates, single and paired bumps, pothole drop, load, grade and articulation')
