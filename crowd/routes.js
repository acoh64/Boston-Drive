import {clamp} from '../roads.js'
import {section} from '../traffic/sections.js'

const {abs,hypot,atan2,min,max}=Math
const sectionAt={}

// In Cambridge the center of the routing graph needn't coincide with
// the center of the asphalt. Keep the driver clearance envelope intact.
export function curb(s,t,sign){
 if(!s.profile)return s.w
 const q=section(s,1,t,sectionAt)
 const edge=sign===1?q.curbR:-q.curbL
 return s.pave?edge:max(s.w,edge)
}
export function project(s,t,k){
 return {x:s.a.x+t*s.dx-k*s.dz,z:s.a.z+t*s.dz+k*s.dx}
}

const campuses=[
 [-1486,-629,677,0x92233b],[-3597,-2392,744,0x95223a],[-2690,397,765,0xc72932],
 [-3957,-5609,665,0x426687],[-1161,1638,474,0x24252a],[-988,927,337,0x29252a],
 [1020,-514,248,0x1f3561],[2027,3628,523,0x29477a]
]
const sights=[
 // Killian Court, 77 Mass Ave, the Yard, the park and Washington.
 [-1389,-614,222],[-1517,-581,82],[-3495,-2368,178],[-1938,835,159],[196,52,124],
 // Copley Square and Back Bay.
 [-62,450,117],[-254,434,91],[-204,530,83],[-661,701,249],[469,-144,111],
 // Golden dome, State Street, Faneuil Hall, North End, Charlestown.
 [919,-503,179],[1443,-526,101],[1368,-331,82],[1544,-671,176],[2117,-579,161],
 [1754,-1082,93],[1691,-1369,129],[1171,-2485,215],[961,-1198,153],[2537,88,173],
 [378,-708,88],[534,-448,84],[1223,-244,127],[1016,-287,87]
]
function closeTo(rows,x,z){
 let found=null,best=1
 for(const q of rows){
  if(abs(q[0]-x)>q[2]||abs(q[1]-z)>q[2])continue
  const d=((q[0]-x)**2+(q[1]-z)**2)/q[2]**2
  if(d<best){best=d;found=q}
 }
 return found
}
export function jogging(p,g){
 const r=p.rand,pick=()=>Math.floor(r()*4)
 p.role='runner';p.bag=p.phone=p.scarf=false;p.pace=2.47+1.199*r()
 p.pause=0;p.motion=1;p.hat=r()<.51?.188:.71
 p.print=r()<.38?0:9+(p.z<-2884?2:p.cam?0:p.seed%2?1:3)
 p.jacket=[0x235eb3,0x222631,0xc93540,0x16a396,0x97d245,0xfb693a,0xffc443,0x663488][2*pick()+p.seed%2]
 p.accent=[0xecf4fa,0xf35d34,0x2a3970,0xfceb9a][pick()]
 p.pants=[0x2e3449,0x272636,0x131d25,0x313538][pick()]
 p.shoes=[0xb4e14f,0x2d9cd5,0xff6738,0xd6edef][pick()]
 p.shades=r()<.42&&g.weather?.hour<19
}

// Districts overlap. A tourist can stop outside an MIT lecture hall
// while a student on the same block is heading out for iced coffee.
export function cast(p,g){
 const {x,z,rand:r,s}=p,h=g.weather?.hour??14
 const night=h<6||h>21,school=closeTo(campuses,x,z),focus=closeTo(sights,x,z)
 const trail=/Memorial Drive|Commonwealth Avenue|Beacon Street|Shore (Road|Drive)|Broadway|Park Drive/.test(s.road.n)
 const morning=h>5&&h<9.5,evening=h>16&&h<20.75
 p.role='local'
 p.idle=3+15*r()
 p.rainGear=r()<.69
 if(focus&&r()<(night?.118:.36)){
  p.role='tourist';p.focus=focus;p.phone=false;p.pace=.959+.34*r()
  p.pause=r()<.32?2+r()*4:0;p.motion=p.pause?0:1
  p.idle=r()*6+.5;p.photo=p.pause?1:0;p.bag=r()<.48
 }else if(school&&r()<.597){
  p.role='student';p.bag=r()<.83;p.pace=1.31+r()*.62
  p.phone=true;p.cup=r()<(morning?.419:.166)
  if(r()<.637){
   p.print=campuses.indexOf(school)+1;p.accent=school[3]
   p.jacket=r()<.767?school[3]:r()<.535?0x2c2e3b:0xe1dfda
  }
 }else if(r()<(trail?.29:night?.027:morning||evening?.169:.092)){
  jogging(p,g);p.rainGear=false
 }else if(r()<(p.busy?.067:.189)*(morning||evening?1.59:1)){
  p.role='dog';p.bag=p.phone=false;p.leash=true;p.pace=1.094+.427*r()
  p.pause=r()<.25?3.198*r():0;p.motion=p.pause?0:1
  p.idle=r()*6+2
 }else if(!night&&h<18&&r()<.064){
  p.role='work';p.bag=p.rainGear=false;p.pants=p.style>.5?0x384363:0x8d6d55
 }else if(p.busy&&r()<.237&&!night){
  p.carton=true;p.bag=false;p.role='shopper';p.pace=1.05+.162*r()
 }else p.cup=r()<(morning?.41:.128)
 if(night)p.shades=false
}

export function takingIn(p,dt,g){
 if(!p.cross&&!p.join&&p.wait<=0&&p.pause<=0&&p.react<=0&&
    p.t>p.lo+.82&&p.t<p.hi-.82){
  p.idle-=dt
  if(p.idle<=0){
   p.idle=p.rand()*14+7
   if(p.focus){
    const q=closeTo(sights,p.x,p.z)
    if(q){p.pause=3.7+p.rand()*3.8;p.focus=q}
   }else if(p.leash){
    p.pause=1.89+p.rand()*3.789
   }else if(p.role!=='runner'&&p.rand()<.47&&!p.cup){
    p.phone=true;p.pause=2.76+p.rand()*6
   }
  }
 }
 if(p.focus){
  const lift=p.pause>.63&&p.react<=0&&p.wait<=0&&!p.cross&&
   (!p.rainGear||!(g.weather?.wet>.42))?1:0
  p.photo=clamp(p.photo+dt*(lift?1.45:-2.719),0,1)
 }
 if(p.leash){
  const gaze=p.pause>0&&!p.cross&&!p.react
  p.look=gaze?.447:undefined
  p.lean=clamp((p.lean||0)+dt*(gaze?.31:-.39),0,.143)
 }
}

export function faceLandmark(p){
 const [x,z]=p.focus
 return atan2(x-p.x,z-p.z)
}

// Decide on a passing side before the walkers meet. Don't aim back
// for the middle until the shoulders are past each other. Deflect
// around the lamp pole, bin or tree ahead, even at a runner's pace.
export function pass(p,people,g,clear,dt){
 const {s,sign,t,dir}=p
 const probe=clamp(t+dir*(.677+p.pace*.359),p.lo,p.hi)
 if(p.scan>0){
  p.scan-=dt
  return p.track
 }
 p.scan=p.range<39?.072:.185
 const edge=curb(s,probe,sign),desired=edge+p.offset
 p.lane=curb(s,t,sign)+p.offset
 const range=1.38+.711*p.pace
 let conflict=null,gap=range
 for(const q of people){
  if(q===p||q.cross||q.s!==s||q.sign!==sign)continue
  const u=(q.t-t)*dir
  if(u<-.612||u>=gap||abs(q.d-desired)>.984)continue
  if(dir===q.dir&&q.motion>.77&&u>=1&&q.pace>p.pace-.251)continue
  gap=u;conflict=q
 }
 const legal=d=>{
  if(d<edge+.41)return false
  const {x,z}=project(s,probe,sign*d)
  return clear(g,x,z)
 }
 if(!conflict&&legal(desired))return p.track=desired
 const right=dir*sign
 if(conflict){
  // Face-to-face keep right. Overtake on whichever side is clear.
  const margin=conflict.rainGear&&g.weather?.wet>.42?1.132:.794
  const side=conflict.dir===dir?-right:right
  const center=conflict.d
  for(const u of [center+side*margin,center-side*margin]){
   if(abs(u-desired)<=1.31&&legal(u))return p.track=u
  }
 }
 if(legal(p.d))return p.track=p.d
 for(const k of [.567,-.567,.931,-.918,1.24]){
  if(legal(desired+k))return p.track=desired+k
 }
 return p.track=p.d
}

// Continue across an artificial split in a GIS polyline. At a junction
// wrap the near corner onto the side street if the full connector is
// paved, otherwise wait at a marked crossing. Never cut across traffic.
export function bend(p,g,clear){
 const {s,dir,sign}=p,node=dir===1?s.b:s.a
 if(node.edges.length<2)return false
 const side=sign*dir
 let next=null,best=-Infinity
 for(const q of node.edges){
  if(q===s||q.len<2.708||q.road.b||q.road.u||!q.road.n||/trunk|motorway|_link/.test(q.road.t))continue
  const b=node===q.a?1:-1
  const ahead=dir*b*(s.dx*q.dx+s.dz*q.dz)
  const inward=dir*b*side*(s.dx*q.dz-s.dz*q.dx)
  if(ahead<-.564||node.junction&&inward<.376||!node.junction&&ahead<.162)continue
  const merit=node.junction?inward:ahead
  if(merit<=best)continue
  const lo=q.walkA??q.a.cut+1.14,hi=q.len-(q.walkB??q.b.cut+1.14)
  if(hi-lo<.93)continue
  const t=b>0?lo:hi,k=b*side,lane=curb(q,t,k)+p.offset
  const dest=project(q,t,k*lane),span=hypot(dest.x-p.x,dest.z-p.z)
  if(span>7.84)continue
  let ok=true
  for(let l=span;l>0;l-=.357){
   const u=l/span
   if(!clear(g,p.x+(dest.x-p.x)*u,p.z+(dest.z-p.z)*u)){ok=false;break}
  }
  if(!ok)continue
  best=merit
  next={...dest,s:q,dir:b,sign:k,t,lo,hi,d:lane,lane,track:lane,scan:0}
 }
 p.join=next
 return !!next
}
