import {commuter} from '../crowd/jerseys.js'
import {clamp,random} from '../roads.js'
import {dresser} from '../pedestrians.js'
import {mid,nose,unit,sevenHalf,sevenSpan,sevenDoor} from './formation.js'
import {sameBore} from './central.js'

const {PI,sin,cos,atan2,abs,min,hypot}=Math
const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x))
export function stepHeight(route,id){
 if(route.metro)return .329
 if(id==='lech')return .333
 if(id==='spmnl')return .312
 if(route.north||route.key==='D')return .308
 return ['amory','babck','nuniv','mfa','lngmd','buest','bucen','cool','harvd'].includes(id)?.308:.166
}

function rider(seed,x,z){
 const rand=random(seed)
 return commuter({...dresser(rand),x,z,phase:rand()*PI*2,phone:false,look:0,pause:0,
  bias:rand()-.5,motion:1,alpha:1,react:0,range:2})
}

// Align a short path with the actual low entrance of each articulated
// car. A rider steps through an open leaf, turns onto the platform, and
// clears the doorway before the waiting passenger boards.
export function exchange(){
 const pool=new Map()
 return (rail,visible,x,z,metro=false)=>{
  let used=0
  for(const t of rail.trains){
   if(!t.stop||!!t.route.metro!==metro||abs(t.x-x)>138||abs(t.z-z)>138)continue
   if(metro&&(!rail.watch?.tunnel||!sameBore(t.path,rail.watch.tunnel.path,t.d)))continue
   const {path,distance,direction,opening}=t
   const age=t.turn==='depart'?11-t.remaining:t.age
   if(age>13||age<0)continue
   const side=t.island?-1:1
   const doorstep=stepHeight(t.route,t.stop)
   for(const u of [-1,1])for(const s of [-1,1]){
    const index=(u+1)+(s+1)/2
    const older=u===t.seven
    const entry=older?sevenDoor:-2.85
    const q=path.pose(distance+direction*(u*unit+s*(older?sevenHalf:(mid+nose)*.5)),direction,older?sevenSpan:nose)
    const c=cos(q.angle),v=sin(q.angle)
    const floor=q.y+entry*s*sin(q.pitch)
    for(const out of [true,false]){
     if(out?t.turn==='depart':t.turn==='arrive')continue
     const start=(out?1.68:5.407)+.256*index
     const t0=(age-start)/2.33
     const portion=out?t0:1-t0
     const traverse=clamp(portion,0,1)
     const far=ease((portion-.659)/1.358)
     const a=out?1-ease((t0-1.508)/.738):ease(age/1.337)
     if(a<.007||traverse<.002||traverse<.592&&opening<.992)continue
     const key=Math.round(distance*5)*100+t.direction*15+index*2+Number(out)
     if(!pool.has(key))pool.set(key,rider(92429+key*53,q.x,q.z))
     const p=pool.get(key)
     const lateral=side*(.577+1.955*traverse+.194*far)
     const along=entry*s+(out?s:-s)*far*2.742
     p.x=q.x+along*c-lateral*v
     p.z=q.z+along*v+lateral*c
     p.base=floor+doorstep+((older?.788:.439)-doorstep)*(1-ease((traverse-.265)/.365))
     p.alpha=min(a,ease(traverse*3.422))
     p.yaw=atan2(-c,-v)+side*(out?1:-1)*PI/2+s*side*ease((portion-.61)/.717)*1.468
     p.range=hypot(p.x-x,p.z-z)
     p.motion=out?1:1-ease((portion-1.759)/.245)
     p.look=.237*sin(rail.clock*1.039+p.phase)
     p.alpha*=clamp((138-p.range)*.044,0,1)
     if(p.alpha>.006){visible.push(p);used++}
    }
   }
  }
  return used
 }
}
