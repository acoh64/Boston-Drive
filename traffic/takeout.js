import {course} from '../course.js'
import {dresser} from '../pedestrians.js'
import {extras} from '../crowd/body.js'
import {random,clamp} from '../roads.js'
import {section} from './sections.js'

const {PI,abs,sin,cos,min,max,hypot}=Math
const sat=t=>clamp(t,0,1)
const ease=t=>{t=sat(t);return t*t*(3-2*t)}
const order=1<<21,uniform=1<<22
const meeting=.76

// The restaurant runner holds a folded paper carrier in both hands. The
// receipt and handles repeat on both sides so the same order can change
// hands without turning inside out. All three LODs use the street crew rig.
export function takeoutKit({select,pocket,strand,patch,sharp,mid}){
 select(0,order)
 const red=0xb63524,kraft=0xe5af70,cream=0xffefce
 pocket(0,167,-380,176,149,106,kraft)
 pocket(0,280,-380,180,16,109,0xbc7c42)
 for(const s of [-1,1]){
  const z=-380+107*s
  pocket(0,63,z,176,18,1,red)
  strand([[-74,316,z,8],[-58,385,z,8],[-41,399,z,7],[41,399,z,7],[58,385,z,8],[74,316,z,8]],0x986138,5)
  if(mid){
   // Gusset and bottom fold, especially visible in profile at the trunk.
   const side=(x,y,a,b,color)=>pocket(177*s,y,-380+x,1,a,b,color)
   side(0,63,18,106,red)
   side(0,168,88,2,0xbf8146)
   for(const sign of [-1,1])strand([[178*s,19,-380+104*sign,2],[178*s,85,-380,2]],0xbd763e,4)
   pocket(0,170,z+s,92,60,2,red)
   // A cream cup with a paper lid, and the stapled till slip.
   patch(1,1,cream,(u,v)=>[(u*2-1)*(25+v*12),126+v*71,z+4*s])
   pocket(0,206,z+4*s,43,5,1,cream)
   pocket(-123,255,z+6*s,29,48,2,0xfffbf0)
   if(sharp)for(let j=0;j<6;j++)pocket(-125,286-11*j,z+9*s,j%3?20:11,1,1,0x71523f)
  }
 }
 select(0,uniform)
 pocket(-78,300,-133,36,15,4,cream)
 if(sharp)pocket(-81,301,-138,24,4,1,red)
}

function room(g,x,z){
 return g.inBounds(x,z)&&!g.water.contains(x,z)&&!g.solids.contains(x,z)&&
  !g.collides(x,z,.57,null)&&!g.noWalk?.(x,z)&&!g.rail?.noWalk(x,z)&&!g.sidewalkClaim?.(x,z)&&
  !g.pedBlocked?.(x,z,.56)&&!g.transit?.obstacles?.(x,z,.56)&&!g.trafficNear(x,z,.62,0)&&
  !g.walkerOccupied?.(x,z,0,.25,.25)&&
  (!g.sightlines||g.sightlines.within(x,z,.56).next().done)
}

// Work in the direction of travel. Either curb may be used on a one-way
// block. Cross behind both rear bumpers, never in the gap between doors.
export function pickupWalk(g,{source,truck,slot}){
 const {s,flank,dir,u,v,x,z,offset,pos}=source
 if((flank*dir>0?s.cycle?.right:s.cycle?.left)?.strip)return
 const back=max(slot.halfLength,truck.halfLength)+.84
 const station=pos-back
 if(station<(dir>0?s.a:s.b).cut+3.87)return
 const profile=section(s,dir,station)
 const edge=flank>0?profile.curbR-offset:offset-profile.curbL
 if(edge<2.85||edge>4.82)return
 const at=(side,ahead=0)=>({x:x+(ahead-back)*u-v*flank*side,z:z+(ahead-back)*v+u*flank*side})
 function clear(walk,start=0){
  let height
  for(let i=0,n=Math.ceil((walk.length-start)/.212);i<=n;i++){
   const d=start+i*(walk.length-start)/n,{x,z}=walk.sample(d)
   if(!room(g,x,z)||start>0&&g.onRoad(x,z,.32))return false
   const floor=g.height(x,z)
   if(!Number.isFinite(floor)||height!=null&&abs(height-floor)>.09)return false
   height=floor
  }
  return true
 }
 // Keep the handoff behind the stopped car. If a meter or tree blocks
 // the direct line, try another clear gap further back along the curb.
 const entry=(dir>0?s.a:s.b).cut,exit=s.len-(dir>0?s.b:s.a).cut
 for(const depth of [0,.94,1.78]){
  if(station-depth<entry+2.85)break
  const road=[at(.061),at(1.17),at(edge-.65,-depth),at(edge+.5,-depth)]
  const cross=course(road)
  if(!clear(cross))continue
  for(const run of [2.67,1.73])for(const direction of [1,-1])for(const extra of [1.02,1.57]){
   const width=edge+extra,end=station+direction*run-depth
   if(end<entry+2.63||end>exit-2.63)continue
   const walk=course([...road,at(width-.15,direction*.17-depth),at(width,direction*.55-depth),
    at(width,direction*run-depth)])
   if(clear(walk,cross.length))return {walk,edge:cross.length-.5}
  }
 }

}

function plan(g,o,now){
 const path=pickupWalk(g,o)
 if(!path)return
 const dice=random(o.source.seed^0x1c7ea)
 function actor(role){
  return {...dresser(dice),role,scale:1,build:1,phase:dice()*PI*2,react:0,style:.51+dice()*.09,
   bag:false,shades:false,hat:.14+dice()*.08,alpha:0}
 }
 const runner=Object.assign(actor('takeout'),{jacket:0xb63426,pants:0x252735,accent:0x792130})
 const guest=actor('customer')
 guest.style=dice()
 const turn=(path.walk.length-meeting)/1.43+.24
 const handoff=turn+.77,duration=handoff+1.63+path.walk.length/1.37+.24
 if(o.at-now<duration+.74)return
 return {...path,runner,guest,turn,handoff,duration,last:now,elapsed:0}
}

function unsafe(g,p){
 const {x,z}=p
 if(g.trafficNear(x,z,.52,.13)||g.walkerOccupied?.(x,z,0,.16,.16)||g.commuting?.occupied(p,.94))return true
 const car=g.player
 if(!car||car.deck)return false
 const i=sin(car.yaw),j=cos(car.yaw),dx=x-car.x,dz=z-car.z
 return abs(i*dx+j*dz)<(car.halfLength||2.36)+.65&&abs(j*dx-i*dz)<(car.halfWidth||.97)+.65
}

// Ease into each stride, keep a constant walking speed through the middle,
// then settle on the same mark for the two sides of the handoff.
function stride(t,d,v){
 const a=.24,end=d/v+a
 t=clamp(t,0,end)
 return t<a?v*t*t/(2*a):t>end-a?d-v*(end-t)**2/(2*a):v*(t-a*.5)
}

function animate(g,o,x,z,now,people){
 const {truck:c}=o
 if(!c.pickup||!c.parked||c.detached||o.slot.detached||c.blinker==null||o.at-now<.48){o.order=null;return}
 const d=hypot(c.x-x,c.z-z)
 if(d>56)return
 if(o.order===undefined)o.order=plan(g,o,now)||null
 const m=o.order
 if(!m)return
 const {runner,guest,walk,turn,handoff,duration,edge}=m
 // A horn can shorten the existing five-second pickup window. Speed up
 // the visual action only. It can never delay the signal or the merge.
 const roomLeft=max(.001,o.at-.54-m.last)
 const dt=max(0,now-m.last)
 let t=m.elapsed+dt*max(1,(duration-m.elapsed)/roomLeft)
 m.last=now
 if(t>=duration){o.order=null;return}
 // A walker may reach the corner while the runner is handing over the
 // order. Yield at the curb before joining the sidewalk stream. Neither
 // person's wait can extend the vehicle's original departure deadline.
 const joining=d=>d>edge-.42&&d<edge+.17
 const corner=walk.sample(edge+1.04)
 const yieldToWalkers=t>handoff+.9&&roomLeft>duration-m.elapsed+.3&&
  (joining(meeting+stride(t-handoff-.91,walk.length-meeting,1.43))||
   joining(stride(t-handoff-1.63,walk.length,1.37)))&&
  g.walkerOccupied?.(corner.x,corner.z,0,.66,.66)
 if(yieldToWalkers)t=m.elapsed
 m.elapsed=t
 const pass=t-handoff
 const incoming=stride(t,walk.length-meeting,1.43)
 const outgoing=stride(pass-.91,walk.length-meeting,1.43)
 const claim=stride(pass-1.63,walk.length,1.37)
 const alpha=c.alpha*ease((56-d)/8)*ease(t/.38)
 function locate(p,station,angle,motion,distance,fade){
  const q=walk.sample(station,0,.35)
  p.x=q.x;p.z=q.z;p.yaw=q.yaw+angle
  p.motion=yieldToWalkers?0:motion;p.pause=p.motion<.1?1:0
  p.phase=distance*4.61
  p.range=hypot(p.x-x,p.z-z)
  p.base=g.height(p.x,p.z)+.011+.046*ease((station-edge+.23)/.47)
  p.alpha=alpha*ease(fade/.64)
 }
 const left=walk.length-meeting-incoming
 locate(runner,meeting+left+outgoing,PI*ease((pass-.25)/.66),
  ease(min(t,turn-t)/.24)+ease(min((pass-.91),turn+.91-pass)/.24),incoming+outgoing,
  handoff+.91+turn-t)
 locate(guest,claim,PI,ease(min(pass-1.63,duration-t)/.24),claim,duration-t)
 if(runner.alpha>.001&&unsafe(g,runner)||guest.alpha>.001&&unsafe(g,guest)){o.order=null;return}
 const cold=g.weather?.season===3||g.weather?.condition==='snow'
 runner.lifting=pass<.19
 runner.lean=.042*ease((.48-abs(pass))/.35)
 runner.look=.31*sin(t*2.1)*runner.motion
 runner.uniform=extras.cap|uniform|(cold?0:extras.tee)|(pass<0?order:0)
 guest.phone=pass< -1.22
 guest.wave=ease((.42-abs(pass+.83))/.22)
 guest.lifting=pass>-.29
 guest.look=guest.phone?-.21:.21*sin(t*1.8)*guest.motion
 const hair=guest.style<.25?extras.long:guest.style<.46?extras.bun:guest.style<.7?extras.cap:0
 guest.uniform=hair|(guest.beard&&guest.style>.46?extras.beard:0)|(cold?extras.scarf:0)|
  (guest.phone?extras.phone:0)|(pass>=0?order:0)
 people.push(runner,guest)
}

// Purely visual actors. They never enter the collision or braking lists.
export function takeouts(g,x,z,people){
 if(!g.pickups)return
 for(const o of g.pickups.rows)animate(g,o,x,z,g.pickups.now,people)
}
