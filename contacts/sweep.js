import assert from 'node:assert/strict'
import {random} from '../roads.js'
import {contact,hitVehicle} from '../impact.js'
import {size} from '../traffic/spec.js'

const {sin,cos,abs,min,max,hypot,PI}=Math
function inside(c,h){
 const x=h.x-c.x,z=h.z-c.z,s=sin(c.yaw),k=cos(c.yaw)
 return abs(k*x-s*z)<(c.halfWidth??.935)+1e-6&&abs(s*x+k*z)<(c.halfLength??2.31)+1e-6
}
function world(c){
 const s=sin(c.yaw),k=cos(c.yaw)
 return {...c,spin:c.yawSpeed,vx:-s*c.v+k*c.slip,vz:-k*c.v-s*c.slip}
}
function energy(c){
 const I=((c.halfWidth??.935)**2+(c.halfLength??2.31)**2)/3
 return (c.mass??2.65)*(c.vx*c.vx+c.vz*c.vz+c.spin*c.spin*I)*.5
}

// Positions are corrected separately. Evaluate both point velocities at
// the original centres so that depenetration is never counted as an impulse.
function check(A,B,chain,fixed=false){
 const h=contact(A,B)
 if(!h||h.depth>.4)return false
 assert(inside(A,h)&&inside(B,h))
 const reverse=contact(B,A)
 assert(reverse&&hypot(reverse.x-h.x,reverse.z-h.z)<1e-5)
 const p={...A},o={...B}
 const j=hitVehicle(p,o,null,'car',fixed,chain)
 assert(!contact(p,o)&&inside(A,j)&&inside(B,j))
 const a=chain?A:world(A),b=chain?p:world(p)
 assert(energy(b)+energy(o)<=energy(a)+energy(B)+1e-6)
 const dx=b.vx-o.vx,dz=b.vz-o.vz
 const vx=dx+b.spin*(h.z-A.z)-o.spin*(h.z-B.z)
 const vz=dz-b.spin*(h.x-A.x)+o.spin*(h.x-B.x)
 assert(vx*h.nx+vz*h.nz-abs(b.spin-o.spin)*h.span>=-.02)
 assert(abs(o.spin)<=4.800001)
 if(chain){
  const impulseX=b.vx-a.vx,impulseZ=b.vz-a.vz
  assert(hypot(impulseX*a.mass+(o.vx-B.vx)*B.mass,impulseZ*a.mass+(o.vz-B.vz)*B.mass)<1e-6)
  const friction=impulseX*h.nz-impulseZ*h.nx
  assert(friction*(vx*h.nz-vz*h.nx)<.001&&abs(b.spin)<=4.800001)
 }else{
  assert(!p.damage&&!p.scar&&!p.missing)
  assert(abs(p.spin)<=1.600001&&abs(p.yawSpeed)<=2.150001&&abs(p.slip)<=13&&p.v>=-9&&p.v<=38)
 }
 return true
}

export function sweep(stress){
 let rand
 const between=(a,b)=>a+rand()*(b-a)
 const heading=()=>between(-PI,PI)
 const shape=()=>size[Math.floor(rand()**2*size.length)]
 const loose=(x,z)=>({...shape(),x,z,yaw:heading(),vx:between(-24,24),vz:between(-24,24),spin:between(-4.8,4.8)})
 const cars=stress?250000:2500,players=stress?100000:1000
 rand=random(20261223)
 let count=0
 for(let i=0;i<cars*40&&count<cars;i++){
  if(check(loose(0,0),loose(between(-4,4),between(-6,6)),true))count++
 }
 assert.equal(count,cars)
 for(const mode of ['street','drift','fast','static']){
  rand=random(20261223);count=0
  for(let i=0;i<players*40&&count<players;i++){
   const yaw=heading(),speed=between(0,17)
   const A={x:0,z:0,yaw:heading(),v:mode==='fast'?between(23,38):between(-9,23),
    spin:between(-1.5,1.5),slip:between(-13,13)}
   const B={...shape(),x:between(-4,4),z:between(-6,6),yaw,vx:-speed*sin(yaw),vz:-speed*cos(yaw),spin:0}
   A.yawSpeed=max(-2.15,min(2.15,A.spin+between(-1,1)))
   if(mode!=='drift')A.spin=A.yawSpeed=A.slip=0
   if(mode==='static')B.vx=B.vz=0
   if(check(A,B,false,mode==='static'))count++
  }
  assert.equal(count,players)
 }
 console.log(cars+' traffic pairs and '+(players*4)+' player contacts, clipped points, speed limits, energy and separation')
}
