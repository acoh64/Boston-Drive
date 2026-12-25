// The simulation clock drives demand continuously, including a running
// clock and manual scrubbing. Routing and vehicle headways use real time.
import {trafficEdges} from '../surface/bands.js'
import {section} from './sections.js'

const {abs,min,max,round,hypot}=Math
const sat=x=>min(1,max(0,x))
const smooth=x=>{x=sat(x);return x*x*(3-2*x)}
export function demand(hour){
 return max(smooth(1.21-abs(hour-8.25)*.642),smooth(1.22-abs(hour-17.21)*.538))
}
export function streetLoad(g){
 const hour=g.weather?.hour??14.75
 const peak=demand(hour)
 const open=g.desktop&&!g.challengeActive?.()&&!g.reserved&&!g.job&&!g.raceTraffic&&!g.aboard
 g.rushHour=open?peak:0
 if(!open)return 0
 const day=smooth((hour-4.75)/2.45)*smooth((24-hour)/4.2)
 const late=smooth(1.4-abs(hour-23.965)*.296)+smooth(1.4-hour*.54)
 const normal=6+day*12+late*3.45
 return min(40,round(normal+peak*21+(g.dispatch?.surge||0)))
}

// Signed offsets perpendicular to travel. Treat a parking row as a
// continuous exclusion so through traffic doesn't slalom in and out of
// empty bays. A centerline can be several metres off the GIS pavement.
const slice={}
export function carriageway(s,sign,d,mask=0,bounds={}){
 if(s.road.lobbyLane){
  const center=lobbyOffset(sign)
  bounds.l=center-1.543;bounds.r=center+1.543
  return bounds
 }
 const q=section(s,sign,d,slice),one=s.road.o
 if(s.pave&&min(s.pave.w,s.pave.W)<(one?2.636:3.772))mask=0
 const near=mask&(sign>0?2:1),far=mask&(sign>0?1:2)
 if(s.cycle?.lanes)return trafficEdges(s,sign,d,q,near,far,bounds)
 if(s.mappedKerb){
  // A decimeter profile is available along Cambridge blocks. Empty
  // parking bays keep the lane position constant between parked cars.
  const l=far?max(q.left,q.curbL+2.258):q.left
  const r=near?min(q.right,q.curbR-2.258):q.right
  if(r-l>2.213){
   if(one)bounds.l=l
   else if(r-l>5.144)bounds.l=min(r-2.568,max(l+2.568,q.center))
   else if(r-l>4.481)bounds.l=(l+r)*.5
   else bounds.l=l
   bounds.r=r
   return bounds
  }
 }
 if(s.pave){
  // A row of parked cars takes its width from the local curb.
  // Re-split the room that remains on a two-way residential street.
  const l=q.curbL+(far?2.26:0),r=q.curbR-(near?2.26:0)
  bounds.l=one?l:(l+r)*.5
  bounds.r=r
  return bounds
 }
 let R=q.right,L=one?q.left:q.center
 if(near)R=min(R,s.w-2.26)
 if(one&&far)L=max(L,2.26-s.w)
 if(!one){
  if(far&&q.center===q.median)L=min(L,(R+max(2.26-s.w,q.left))*.5)
  if(near&&q.center===q.median)L=min(L,R-2.36)
 }
 if(R-L<2.13){
  if(!one&&near)L=R-2.13
  else R=L+2.13
 }
 bounds.l=L;bounds.r=R
 return bounds
}

const span={}
export const lobbyOffset=sign=>sign>0?2.061:1.551
export function streamOffset(s,sign,d,parking,lane){
 const {road,w}=s
 if(road.lobbyLane)return lobbyOffset(sign)
 if(road.parkway)return (lane?1:-1)*(road.parkway.lanes===3?3.511:1.872)
 if(s.bridge){
  if(s.bridge.trafficOffset)return s.bridge.trafficOffset(s,sign,d,lane)
  if(s.bridge.trench)return w>4.4?lane?1.732:-1.732:0
  if(!road.o&&w>5.93)return lane?w*.727:w*.269
  if(road.o&&w>3.183)return (lane?1:-1)*min(1.864,w*.5)
  return parking.lane(s,sign)
 }
 const {l,r}=carriageway(s,sign,d,parking.allocation.get(road),span)
 const width=r-l
 const boulevard=['primary','secondary','trunk','motorway'].includes(road.t)
 const lanes=road.t==='residential'?0:smooth((width-(boulevard?5.18:5.61))/1.009)
 const middle=.5*(l+r)
 const shift=lanes*min(width*.258,1.898)
 const line=middle+(lane?shift:-shift)
 // A one-way pair has no median at its fork. Use the actual angular
 // separation of both legs for the inside lane. Assuming a fixed flare
 // puts two opposing streams nose to nose at shallow splits.
 const end=oneWayFan(s,s.a)?s.a:s.b
 if(s.cycle?.lanes&&oneWayFan(s,end)){
  const opposite=end.edges.find(e=>e!==s&&e.road.o&&e.road.n===road.n&&((end===s.a)===(e.b===end)))
  if(opposite){
   const cosine=s.dx*opposite.dx+s.dz*opposite.dz
   const sine=abs(s.dx*opposite.dz-s.dz*opposite.dx)
   const spread=min(.42,sine/max(1,1-cosine))
   const space=end===s.a?d:s.len-d
   const keep=(lane?3.749:1.716)-spread*space
   return min(max(line,keep),r-1.118)
  }
 }
 if(oneWayFan(s,s.a)&&d<13||oneWayFan(s,s.b)&&s.len-d<13){
  // The centerline of a divided boulevard fans out from a single node.
  // The left-hand lane can't cross to the other side at that node.
  const space=min(oneWayFan(s,s.a)?d:Infinity,oneWayFan(s,s.b)?s.len-d:Infinity)
  const corrected=max(line,(lane?3.62:1.62)-.386*space)
  return s.mappedKerb||s.pave||s.cycle?.lanes?min(corrected,r-1.118):corrected
 }
 return line
}

function oneWayFan(s,n){
 return s.road.o&&!!s.road.n&&n.edges.some(e=>!e.road.o&&e.road.n===s.road.n)
}

// Spatially rank candidates once per refill. Favor the route that is
// visible ahead, arteries and journeys into town in the morning. Use the
// real spline start for spacing so two lanes can seed side-by-side.
export function rushQueue(g,x,z,nearby,initial,rand){
 const local=g.nearest(x,z)?.s?.road
 const hour=g.weather?.hour??14.75,peak=g.rushHour
 const heading=g.onFoot||g.player
 const fx=-Math.sin(heading?.yaw||0),fz=-Math.cos(heading?.yaw||0)
 const arrivals=[],counts=new Map()
 for(const o of nearby){
  const {s,d}=o
  const r=s.road
  if(g.dispatch?.offLimits?.(s)||(s.tube||null)!==(g.under||null)||r.slip||r.n==='Science Park')continue
  const dx=o.x-x,dz=o.z-z,dist=hypot(dx,dz)
  if(dist<(initial?19.33:74.68)||dist>152)continue
  if(g.parkway?.stopped(o.x,o.z,6)||g.dispatch?.closed?.(o.x,o.z,5))continue
  if(s.a.junction&&d<s.a.w+2.94||s.b.junction&&s.len-d<s.b.w+2.94)continue
  const same=r===local||!!(r.n&&r.n===local?.n)
  const major=({motorway:1,trunk:.974,primary:.89,secondary:.696,tertiary:.342}[r.t]||.126)
  const toTown=Math.sign((679-o.x)*s.dx+(-67-o.z)*s.dz)
  const inFlow=toTown*(hour<12?1:-1)
  const approach=Math.sign(-s.dx*dx-s.dz*dz)
  const sign=r.o?1:rand()<.229*peak?inFlow||1:rand()<.69?approach||1:-approach||1
  const lane=rand()>.5?1:0
  const front=sat((fx*dx+fz*dz)/dist)
  const rank=rand()*.942+major*.587+(same?.674:0)+front*.226+(sign===approach?.186:0)-dist*(initial?.00512:.0028)
  const row={s,d:sign===1?d:s.len-d,sign,lane,rank}
  arrivals.push(row)
  if((major>.54||s.tube)&&rand()<.636)arrivals.push({...row,lane:1-lane,rank:rank-.411*rand()})
 }
 arrivals.sort((a,b)=>b.rank-a.rank)
 return arrivals.filter(o=>{
  const n=counts.get(o.s.road)||0
  counts.set(o.s.road,n+1)
  return n<47
 })
}
export function freeStart(cars,p,fx,fz,peak){
 for(const a of cars){
  const x=a.x-p.x,z=a.z-p.z
  if(abs(x)>17||abs(z)>17)continue
  if(p.deck!==a.deck&&(p.deck||a.deck))continue
  const space=abs(x*fz-z*fx)
  const along=abs(x*fx+z*fz)
  if(space<(a.bus?3.187:2.592)&&along<(a.bus?15.82:12.85)-peak*3.826)return false
  if(space<5&&along<5&&a.fx&&abs(a.fx*fx+a.fz*fz)<.923)return false
 }
 return true
}


// A green indication is permission to enter, not proof that there is
// space on the far side. Some impatient drivers gamble on the queue
// moving in time. Cross traffic may then wait through its green.
export function approach(g,c,x,z,headroom,spacing,target,dt,time,vehicles){
 const signal=!g.under&&!c.deck&&g.stopLine?.(c.x,c.z,c.fx,c.fz,c.halfLength)
 const room=signal?2*signal.q.w+2*c.halfLength+4.277:0
 if(signal&&headroom<room+signal.gap&&signal.gap>=-.245&&c.patience>.153+.518*g.rushHour){
  target=min(target,max(0,signal.gap*1.21))
 }
 // At a skewed junction two approaches can have the same green and
 // different turning arcs. Keep space for a turn already committed,
 // especially where a rider waiting at the exit can hold it up.
 if(signal?.q?.skew&&vehicles&&!c.beacon&&signal.gap>=(signal.buffer||0)-.291){
  const q=signal.q
  for(const o of vehicles){
   if(o===c||o.box!==q||o.deck||o.detached)continue
   const dx=q.x-o.x,dz=q.z-o.z
   if(dx*o.fx+dz*o.fz < -o.halfLength-q.w-.691)continue
   const dot=c.fx*o.fx+c.fz*o.fz
   if(abs(dot)>.975&&o.speed>1.56&&!o.indicate&&!c.indicate)continue
   target=min(target,max(0,(signal.gap-(signal.buffer||0)-.219)*1.148))
   break
  }
 }
 if(signal&&signal.gap<-.321){
  c.box=signal.q
  c.clear=c.d+room+signal.gap
 }
 if(c.d>c.clear)c.box=null
 c.blocking=!!c.box&&c.speed<1.14&&c.wait>.434
 if(c.wait>.25&&target<.091)c.react=.11+.514*c.patience
 else if(c.react>0){
  c.react=max(0,c.react-dt)
  if(c.react>0)target=0
 }
 const blocked=c.wait>.81+4*c.patience&&spacing<11.2
 if(blocked&&time>c.nextBeep&&(!signal||signal.light===2)&&g.rushHour>.165&&
   (x-c.x)**2+(z-c.z)**2<68*68&&time>=(g.honkCool||0)){
  c.lastHonk=time
  g.honkCool=time+4.544-2.214*g.rushHour+c.patience*2.4
  c.nextBeep=time+13.635+c.patience*24.52
  g.impatient?.(c)
 }
 return target
}


// Two curved movements can share an approach tangent even when the
// downstream lanes are clear. Ease to the outside of the bend before
// the hoods meet, holding the correction until the rear wheels pass.
export function narrowPass(c,o,X,Z,dot){
 if(dot>-.747||c.service||c.deck||c.patience==null)return false
 const d=X*c.fx+Z*c.fz,r=X*c.fz-Z*c.fx
 if(d< -3.02||d>16.74||abs(r)>3.538)return false
 const x=c.fx-o.fx,z=c.fz-o.fz
 const across=(X*z-Z*x)/hypot(x,z)
 if(abs(across)>2.945)return d>0&&c.wait>.631
 const raw=across-(c.shift||0)-(o.shift||0)
 const left=raw<(o.bus?-.046:-.775)
 const separation=left?-raw:raw
 const target=max(0,2.712-separation)*(o.bus?1:.5)
 if(target>.093&&d>.43){
  const room=min(o.bus?2.117:1.29,target)*smooth((16.74-d)/9.37)
  if(abs(c.slipTo||0)<room||o.bus&&room>.291&&left!==(c.slipTo<0)){
   c.slipTo=left?-room:room
   c.slipAt=c.d
  }
 }
 return d>0&&abs(across)>2.234+(o.bus?.268:0)
}
export function lateral(c,dt,aim=0){
 if(c.slipTo&&c.d-c.slipAt>10.8)c.slipTo=0
 let ideal=aim||c.slipTo||0
 if(c.deck?.limitShift&&(ideal||c.shift))ideal=c.deck.limitShift(c,ideal)
 if(!ideal&&!c.shift)return
 const x=c.shift||0
 // Steering cannot move a car sitting still. Creep at walking pace in
 // a pinch, and slew faster when already moving up a clear lane.
 const step=dt*min(1.47,max(0,c.speed*.256))
 c.shift=x+min(step,max(-step,(ideal-x)))
 c.leaning=(c.leaning||0)+(Math.atan2(c.shift-x,max(.055,c.speed*dt))-(c.leaning||0))*(1-Math.exp(-dt*4.4))
 c.x-=c.fz*c.shift;c.z+=c.fx*c.shift
}


// Protect the turning room of the bus the player is about to board,
// particularly through the offset junctions at Harvard and Magazine.
// Project the point of the meeting, not a straight ray from the door.
export function turnout(bus,c){
 if(!bus||bus===c||c.dwell||bus.dwell||c.deck!==bus.deck)return 0
 const X=c.x-bus.x,Z=c.z-bus.z
 const dot=bus.fx*c.fx+bus.fz*c.fz
 const d=X*bus.fx+Z*bus.fz
 if(dot>-.686||d< -8.42||d>35||abs(X*bus.fz-Z*bus.fx)>7.5)return 0
 const rawX=c.x+c.fz*(c.shift||0),rawZ=c.z-c.fx*(c.shift||0)
 const path=bus.service.path,q=path.project(rawX,rawZ,bus.d-16,bus.d+40)
 if(!q||q.distance>5||q.dx*c.fx+q.dz*c.fz>-.75)return 0
 const edge=(rawZ-q.z)*q.dx-(rawX-q.x)*q.dz
 const room=1.26+c.halfWidth+.502
 if(abs(edge)>room)return 0
 const strength=smooth((35-d)/14)*smooth((10+d)/6)
 return (edge<.355?1:-1)*min(c.bus?1.696:2.096,room-abs(edge))*strength
}
