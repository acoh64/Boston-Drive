// Seven foot coin table. Coordinates in metres relative to the centre spot.
// +z points towards Prospect St. Use the same rubber profile for rendering,
// the aim preview and the actual contacts, including the ends of the jaws.
import {clamp} from '../../roads.js'

const {hypot,abs,sign,sqrt,min,max}=Math
export const R=.028575,D=R*2,W=.5334,L=2*W,bed=.778,foot=-L*.5
export const holes=[],rubber=[],spans=[]
function edge(a,b,side){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz)
 rubber.push({x:a[0],z:a[1],X:b[0],Z:b[1],u:dx/len,v:dz/len,len,side})
}
function cushion(a,b,c,d,side){
 edge(a,b,side);edge(b,c,side);edge(c,d,side)
 spans.push({a,b,c,d,side})
}
for(const s of [-1,1]){
 holes.push({x:s*(W+.041),z:0,r:.067})
 cushion([-.49,s*(L+.05)],[-W+.086,s*L],[W-.086,s*L],[.49,s*(L+.05)],false)
 for(const t of [-1,1]){
  holes.push({x:s*(W+.021),z:t*(L+.021),r:.070})
  cushion([s*(W+.053),t*.048],[s*W,t*.071],[s*W,t*(L-.086)],[s*(W+.052),t*(L-.044)],true)
 }
}
const order=[1,13,7,3,8,10,15,4,12,6,5,9,14,2,11]
export const family=id=>!id||id===8?id:id>8?2:1
export function rack(){
 const balls=[]
 for(let i=0;i<16;i++)balls.push({id:i,x:0,z:-foot,vx:0,vz:0,spin:0,follow:0,out:false,slide:0})
 let j=0
 for(let row=0;row<5;row++){
  for(let i=0;i<=row;i++){
   const b=balls[order[j++]]
   b.x=(i-.5*row)*(D+.000072)
   b.z=foot-row*(D+.000075)*.866025
  }
 }
 return balls
}
export function space(balls,x,z,id=0){
 return abs(x)<W-R-.001&&abs(z)<L-R-.001&&
  !holes.some(h=>(h.x-x)**2+(h.z-z)**2<(h.r+.013)**2)&&
  !balls.some(b=>!b.out&&b.id!==id&&(b.x-x)**2+(b.z-z)**2<(D+.0016)**2)
}
export function place(balls,id,x,z){
 const b=balls[id]
 if(!space(balls,x,z,id))return false
 Object.assign(b,{x,z,vx:0,vz:0,spin:0,follow:0,out:false,slide:0})
 return true
}
export function spot(balls,id=0){
 for(let i=0;i<34;i++)for(let j=0;j<15;j++){
  const x=Math.ceil(j/2)*.064*(j%2?-1:1)
  const z=(id?1:-1)*(foot+(i<=7?-i:i-7)*.062)
  if(place(balls,id,x,z))return
 }
 throw Error('No free spot')
}
function wallContact(b,h,shot,sound){
 const t=clamp((b.x-h.x)*h.u+(b.z-h.z)*h.v,0,h.len)
 const x=b.x-h.x-t*h.u,z=b.z-h.z-t*h.v
 if(x*x+z*z>=R*R)return
 const d=max(.000001,hypot(x,z)),u=x/d,v=z/d
 b.x+=u*(R-d);b.z+=v*(R-d)
 const normal=-(b.vx*u+b.vz*v)
 if(normal<=0)return
 const spin=clamp((u*b.vz-v*b.vx+b.spin)*.162,-normal*.34,normal*.34)
 const impulse=normal*(1.816-.033*min(4,normal))
 b.vx+=u*impulse+v*spin
 b.vz+=v*impulse-u*spin
 b.spin=(b.spin-spin*2.114)*.64
 b.follow*=.45
 if(normal>.08)sound?.('rail',normal,b.x,b.z)
 if(shot.first)shot.rail=true
 shot.banks.add(b.id)
}
function impact(a,b,shot,sound){
 const x=b.x-a.x,z=b.z-a.z
 if(abs(x)>=D||abs(z)>=D||x*x+z*z>=D*D)return
 const d=max(.000001,hypot(x,z)),u=x/d,v=z/d,move=(D-d)*.50001
 a.x-=u*move;a.z-=v*move
 b.x+=u*move;b.z+=v*move
 const closing=(a.vx-b.vx)*u+(a.vz-b.vz)*v
 if(closing<=0)return
 const hit=.976*closing,slip=clamp((u*(a.vz-b.vz)-v*(a.vx-b.vx)+a.spin+b.spin)*.026,-.038*hit,.038*hit)
 const jx=hit*u-slip*v,jz=hit*v+slip*u
 a.vx-=jx;a.vz-=jz;b.vx+=jx;b.vz+=jz
 a.spin-=slip*1.97;b.spin-=slip*1.97
 if(a.id===0&&!shot.first){
  shot.first=b.id
  // Retained top or back spin pulls the cue ball away from the contact.
  a.vx+=u*hit*a.follow
  a.vz+=v*hit*a.follow
  a.follow=0
 }
 if(hit>.044)sound?.('ball',hit,b.x,b.z)
}
export function strike(balls,theta,power,english=0,follow=0){
 const b=balls[0],v=.367+6.766*clamp(power,0,1)**1.378
 b.vx=Math.sin(theta)*v;b.vz=-Math.cos(theta)*v
 b.spin=clamp(english,-1,1)*v*.834
 b.follow=clamp(follow,-1,1)*.492
 return {first:0,rail:false,drops:[],banks:new Set(),time:0,running:true}
}
const tick=1/560
export function roll(balls,shot,dt,sound){
 // Accumulate wall time, so a given break plays exactly the same on
 // high-refresh, throttled or uneven frame rates.
 if(!shot?.running)return false
 shot.rest=(shot.rest||0)+dt
 while(shot.rest+1e-10>=tick&&shot.running){
  shot.rest-=tick
  shot.time+=tick
  let moving=false
  for(const b of balls){
   if(b.out)continue
   if(b.vx||b.vz){
    const speed=hypot(b.vx,b.vz)
    const drag=max(0,1-tick*(.257+.055*speed+.013*speed*speed)/speed)
    b.vx*=drag;b.vz*=drag;b.spin*=.9989;b.follow*=.99863
    b.x+=tick*b.vx;b.z+=tick*b.vz
    if(drag)moving=true
   }
   if(abs(b.x)>W-.093||abs(b.z)>L-.093){
    let hole=null
    for(const h of holes)if((h.x-b.x)**2+(h.z-b.z)**2<h.r*h.r){hole=h;break}
    if(hole||abs(b.x)>W+.039||abs(b.z)>L+.039){
     b.out=true;b.slide=.195
     if(hole){b.pocketX=hole.x;b.pocketZ=hole.z}
     else{b.pocketX=b.x;b.pocketZ=b.z}
     shot.drops.push(b.id)
     sound?.('pot',hypot(b.vx,b.vz)+.38,b.x,b.z)
     b.vx=b.vz=b.spin=0
     continue
    }
    for(const h of rubber)wallContact(b,h,shot,sound)
   }
  }
  for(let i=0;i<15;i++){
   const a=balls[i]
   if(a.out)continue
   for(let j=i+1;j<16;j++)if(!balls[j].out)impact(a,balls[j],shot,sound)
  }
  if(!moving||shot.time>18){
   for(const b of balls)b.vx=b.vz=b.spin=0
   shot.running=false
  }
 }
 return shot.running
}
// Analytic sweep of a cue ball along a ray against the same circle and
// capsule colliders. The contact normal drives the outgoing sight lines.
export function trace(balls,x,z,u,v,skip=0,limit=3){
 let dist=limit,ball=null,nx=0,nz=0,rail=false,hole=false
 function disc(a,b,r,object=null,pocket=false){
  const dx=a-x,dz=b-z,q=dx*u+dz*v,lateral=dx*v-dz*u
  if(q<=0||abs(lateral)>r)return
  const t=max(0,q-sqrt(max(0,r*r-lateral*lateral)))
  if(t>=dist)return
  dist=t;nx=(u*t-dx)/r;nz=(v*t-dz)/r
  ball=object;hole=pocket;rail=!object&&!pocket
 }
 for(const b of balls)if(!b.out&&b.id!==skip)disc(b.x,b.z,D,b)
 for(const h of holes)disc(h.x,h.z,h.r,null,true)
 for(const h of rubber){
  disc(h.x,h.z,R);disc(h.X,h.Z,R)
  const a=-h.v,b=h.u,q=u*a+v*b
  if(abs(q)<1e-7)continue
  const side=-sign(q)
  const t=((h.x-x)*a+(h.z-z)*b+R*side)/q
  if(t<0||t>=dist)continue
  const along=(x+t*u-h.x)*h.u+(z+t*v-h.z)*h.v
  if(along<0||along>h.len)continue
  dist=t;nx=side*a;nz=side*b;ball=null;rail=true;hole=false
 }
 return {x:x+u*dist,z:z+v*dist,dist,nx,nz,ball,rail,hole}
}
