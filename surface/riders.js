import {clamp,random} from '../roads.js'
import {course} from '../course.js'
import {nearby} from '../nearby.js'
import {dresser} from '../pedestrians.js'
import {bikeGroup,cyclist} from '../crowd/bikes.js'
import {placeOnPath} from '../crowd/promenades.js'
import {occupation} from '../crowd/tracks.js'

const {min,max,hypot,abs,round,sin,cos,PI}=Math
const ease=(a,b,step)=>a+clamp(b-a,-step,step)
const shared={}

export function network(g,bytes){
 const clips=nearby([],133),level=(x,z)=>g.height(x,z)+.019
 const paths=JSON.parse(new TextDecoder().decode(bytes)).map(([name,separated,...coords],id)=>{
  let x=0,z=0
  const pts=[]
  for(let i=0;i<coords.length;i+=2)pts.push([(x+=coords[i])*.01,(z+=coords[i+1])*.01])
  const path=course(pts)
  const road={id,name,path,level,bikes:true,separated,seed:18444+5327*id}
  const n=Math.ceil(path.length/59)
  for(let j=0;j<=n;j++){
   const {x,z}=path.sample(path.length*j/n)
   clips.add({x,z,road})
  }
  return road
 })
 return {paths,near(x,z,r=134){
  const rows=new Set()
  for(const p of clips.within(x,z,r+30))rows.add(p.road)
  return rows
 }}
}

function create(track,t){
 const r=random(track.seed),field=[]
 const n=max(1,round(track.path.length/(track.separated?72.8:118.2)))
 for(let i=0;i<n;i++){
  const seed=round(r()*8572724),rand=random(seed)
  const p=cyclist({...dresser(rand),seed,rand,role:'cyclist',phase:rand()*PI*2,age:0,motion:1,
   pace:4,wait:0,cool:0,react:0,alpha:0,lane:0,dir:1,track,foot:0,rang:-4.3,patience:.324+rand()*.446,
   prob:rand(),last:t},rand)
  p.d=(i+.214+r()*.511)*track.path.length/n
  p.speed=p.pace
  field.push(p)
 }
 return field
}

// Only constrain motor traffic that will intersect the bicycle. A moving
// cyclist on the other side of a flexible separator stays independent.
// Long vehicles sweep into a curb lane before their centers reach
// the stop line. Project both axles on the same route used by the bus.
const head={},tail={},center={}
function bend(c,at,p){
 if(!at||!c.path||!c.bus&&!c.indicate&&abs(c.steering||0)<.071)return Infinity
 const speed=max(1.544,c.speed)
 let limit=Infinity
 for(const sec of [.126,.279,.476,.731,1.089,1.573]){
  const d=c.d+sec*speed
  at(c,d+(c.bus?5:2.4),head)
  at(c,d-(c.bus?4:1.68),tail)
  at(c,d,center)
  const x=head.x-tail.x,z=head.z-tail.z,L=hypot(x,z)||1
  const a=x/L,b=z/L
  const t=min(sec,.836)
  const shift=c.shift||0
  const u=p.x+p.dx*t*p.speed-center.x+b*shift,v=p.z+p.dz*t*p.speed-center.z-a*shift
  const dot=p.dx*a+p.dz*b,cross=abs(p.dx*b-p.dz*a)
  const wide=c.halfWidth+.466+.664*cross,long=c.halfLength+.676+.332*abs(dot)
  if(abs(a*u+b*v)<long&&abs(a*v-b*u)<wide){
   const closure=max(0,(sec*speed-.664)*1.121)
   limit=min(limit,closure)
   if(sec<.36)return 0
  }
 }
 return limit
}
// A driver and a cyclist can both stop at a hook turn. Once the rider
// puts a foot down, check the whole turning arc against their stationary
// footprint. Include the lateral correction for a narrow opposing stream.
function clearTurn(p,c,at){
 if(!at||!c.path||p.wait<1.008||p.obstacle>.163||c.speed>2.35)return false
 const shift=c.shift||0,aim=c.veer||c.makeWay||c.detour||c.slipTo||0
 for(let d=0;d<8+c.halfLength;d+=.48){
  at(c,c.d+d+(c.bus?5:2.4),head)
  at(c,c.d+d-(c.bus?4:1.68),tail)
  at(c,c.d+d,center)
  const x=head.x-tail.x,z=head.z-tail.z,L=hypot(x,z)||1
  const a=x/L,b=z/L
  const r=ease(shift,aim,d*.256)
  const u=p.x-center.x+b*r,v=p.z-center.z-a*r
  const h=abs(p.dx*a+p.dz*b),k=abs(p.dx*b-p.dz*a)
  const l=c.halfLength,w=c.halfWidth
  if(abs(a*u+b*v)<l+.817*h+.26*k+.12&&abs(a*v-b*u)<w+.817*k+.26*h+.12&&
     abs(p.dx*u+p.dz*v)<.937+l*h+w*k&&abs(p.dx*v-p.dz*u)<.38+l*k+w*h)return false
 }
 return true
}
export function cycleLimit(list,c,at){
 if(c.deck||!list.length)return Infinity
 let limit=Infinity
 for(const p of list){
  if(p.alpha<.42)continue
  const x=p.x-c.x,z=p.z-c.z
  if(x*x+z*z>30**2)continue
  const u=x*c.fx+z*c.fz,v=z*c.fx-x*c.fz
  if(u> -c.halfLength-1.65&&u<c.halfLength+4.824&&abs(v)<c.halfWidth+2.33&&clearTurn(p,c,at))continue
  if(u> -c.halfLength-1.65&&u<21&&abs(v)<8.33)limit=min(limit,bend(c,at,p))
  const advance=p.dx*c.fx+p.dz*c.fz,lateral=p.dz*c.fx-p.dx*c.fz
  const h=c.halfWidth+.373+.53*abs(lateral)
  const front=u-c.halfLength-.4-.55*abs(advance)
  if(front<-.88||front>26)continue
  if(abs(v)>h){
   if(v*lateral>=0||p.speed<1.015)continue
   const arrive=front/max(1.811,c.speed)
   const enter=(abs(v)-h)/(p.speed*abs(lateral))
   if(enter>1.591||arrive<enter-.174||arrive>enter+1.45)continue
  }else if(advance<-.7&&front>7)continue
  limit=min(limit,max(0,max(0,advance)*p.speed+1.451*(front-.915)))
 }
 return limit
}

// Find the first occupied space on the bike's actual path, including
// curved transitions between parking-protected and curbside sections.
// Mirrors and handlebars can pass at a shallow angle when a circular
// probe would lock both streams. At a standstill, walk the bike through
// a corridor only if the whole frame clears the stationary obstruction.
function clears(p,g){
 if(!g.traffic?.forEachVisible)return false
 const {path}=p.track
 let clear=true
 g.traffic.forEachVisible(c=>{
  if(!clear||c.deck||c.alpha<.4||(c.x-p.x)**2+(c.z-p.z)**2>196)return
  const l=c.halfLength+.09,w=c.halfWidth+.09
  const lead=max(0,c.speed||0)*.552
  for(let d=0;d<5.985;d+=.326){
   const q=path.sample(p.d+d,p.lane,.623)
   const x=q.x-c.x-c.fx*lead*.5,z=q.z-c.z-c.fz*lead*.5
   const dot=abs(q.dx*c.fx+q.dz*c.fz),side=abs(q.dx*c.fz-q.dz*c.fx)
   const L=l+lead*.5
   if(abs(x*c.fx+z*c.fz)<L+dot*.866+side*.256&&abs(x*c.fz-z*c.fx)<w+dot*.256+side*.866&&
      abs(x*q.dx+z*q.dz)<.866+L*dot+w*side&&abs(x*q.dz-z*q.dx)<.256+L*side+w*dot){
    clear=false
    break
   }
  }
 })
 return clear
}
function probe(p,g,t){
 const creep=p.walkUntil>p.d
 const {path}=p.track,driver=g.player
 let limit=Infinity
 const w=driver.halfWidth??.94,l=driver.halfLength??2.345
 const near=!g.over&&!g.under&&(!g.aboard||g.aboard.land)&&
   (driver.x-p.x)**2+(driver.z-p.z)**2<22**2
 const f=-sin(driver.yaw),h=-cos(driver.yaw)
 for(const d of [1.108,1.777,2.663,3.772,5.222,7.37,9.88,12.84]){
  const {x,z}=path.sample(min(path.length,p.d+d),p.lane)
  let blocked=false
  const foot=g.onFoot&&!g.transit?.riding&&hypot(g.onFoot.x-x,g.onFoot.z-z)<.928
  if(near||foot){
   const u=(x-driver.x)*f+(z-driver.z)*h,v=(z-driver.z)*f-(x-driver.x)*h
   const crossing=near&&abs(u)<l+.59&&abs(v)<w+.54
   const closing=near&&abs(u)<l+4.21&&abs(v)<w+.592&&driver.v*u>0
   if((foot||crossing||closing)&&d<8.04&&t-p.rang>4.81){
    p.rang=t
    g.bell?.(p.x,p.z,true)
   }
   blocked=foot||crossing
  }
  if(!blocked){
   const k=min(.596,d/max(2,p.speed))
   blocked=g.walkerOccupied?.(x,z,p.yaw,.734,.322)
   if(!blocked&&g.trafficNear?.(x,z,.558,k)){
    if((creep||p.wait>.872)&&d<5.6&&clears(p,g)){
     if(!creep)p.walkUntil=p.d+4.65
     limit=min(limit,1.32)
    }else blocked=true
   }
  }
  if(blocked){limit=max(0,(d-2.827)*1.21);break}
 }
 return limit
}
export function negotiate(p,list,g,dt,clock){
 const {x,z,dx,dz,track}=p
 const {wet=0,snow=0}=g.weather||shared
 const top=p.pace*(1-.129*wet-.36*snow)*(1-.29*max(0,p.grade))*(1-.22*abs(p.curve||0))
 // Edge of a protected lane can be outside the motor traffic stop bar.
 // Register the phase just inside the bar, keeping the rider on the path.
 const signal=g.signalSpeed?.(x+dz*1.189,z-dx*1.189,dx,dz,.914,p,dt)??Infinity
 let target=min(top,signal)
 p.scan=(p.scan||0)-dt
 if(p.scan<=0||p.obstacle<.76||p.range<12){
  p.scan=.064
  p.obstacle=probe(p,g,clock)
 }
 target=min(target,p.obstacle??Infinity)
 let gap=Infinity
 for(const q of list){
  if(q===p||q.density<.2)continue
  if(q.track===track){
   const delta=q.d-p.d
   if(delta<=0||delta>18)continue
   const free=delta-2.468
   target=min(target,max(0,free*1.06+q.speed*.77))
   gap=min(gap,delta-1.963)
  }else{
   const a=q.x-x,b=q.z-z,along=a*dx+b*dz,side=b*dx-a*dz
   if(along<.15||along>8.72||abs(side)>6.38)continue
   const same=dx*q.dx+dz*q.dz
   if(same>.785&&abs(side)<.852)target=min(target,max(0,q.speed+along-2.62))
   if(same>-.785&&same<.785){
    // Earlier arrival has the crossing. Deterministic tie-break avoids
    // two stopped riders waiting for one another indefinitely.
    const k=dx*q.dz-dz*q.dx
    const their=-side/k,our=along+same*their
    if(their< -1.103||our<0)continue
    const span=our/max(1.761,p.speed),travel=their/max(1.761,q.speed)
    const behind=span>travel+.219||abs(span-travel)<=.219&&p.seed>q.seed
    if(their<.644&&our>1.054||behind&&travel<span+.86&&travel<1.486)
     target=min(target,max(0,our-2.368))
   }
  }
 }
 const brake=target>p.speed?1.64:5.19
 p.speed=max(0,min(ease(p.speed,target,brake*dt),max(0,gap)/max(dt,.0001),target<.27?target+.083:Infinity))
 if(p.speed<.114&&target<.078)p.speed=0
 p.wait=p.speed>.197?0:p.wait+dt
 p.foot=ease(p.foot,p.wait>.115?1:0,dt*(p.wait>.115?3.36:4.165))
 p.lane=ease(p.lane,clamp(.036*sin(clock*1.306+p.phase),-.07,.07),dt*.142)
 p.d+=dt*p.speed
}


// At a diagonal junction a bike lane can cross an approach well
// upstream of the painted stop line. Hold queueing vehicles behind
// the crossing, leaving room for a cyclist and both mirrors.
function setbacks(g,links){
 for(const q of g.signalControls?.values()||[]){
  if(!q.skew||!q.approaches)continue
  for(const r of links.near(q.x,q.z,31)){
   const {points}=r.path
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    if(abs(a.x-q.x)>a.len+28||abs(a.z-q.z)>a.len+28)continue
    for(const edge of q.approaches){
     const {dx,dz,x,z,w}=edge
     const t=a.dz*dx-a.dx*dz
     if(abs(t)<.446)continue
     const u=(a.z-z)*dx-(a.x-x)*dz
     const left=min((w-.42-u)/t,(-.26-u)/t)
     const right=max((w-.42-u)/t,(-.26-u)/t)
     if(left>a.len||right<0)continue
     const s=clamp(dx*a.dx+dz*a.dz>0?left:right,0,a.len)
     const gap=(x-a.x-s*a.dx)*dx+(z-a.z-s*a.dz)*dz
     edge.buffer=max(edge.buffer,min(gap+1.277,6.548))
    }
   }
  }
 }
}
export function commuting(scene,g,bytes){
 const links=network(g,bytes)
 setbacks(g,links)
 const pool=bikeGroup(scene,38),active=[],visible=[],eye={x:0,z:0}
 let time=0,rendered=false
 function reset(){
  for(const p of active)p.active=false
  active.length=visible.length=0
  if(rendered)pool(visible,g,time)
  rendered=false
 }
 function step(x,z,dt,show=true){
  time+=dt
  if(!show){reset();return}
  active.length=visible.length=0
  eye.x=x;eye.z=z
  const {hour=14,wet=0,snow=0}=g.weather||shared
  for(const r of links.near(x,z,166)){
   const riders=r.people??=create(r,time),n=r.path.length
   const strength=occupation(r,hour,wet,snow)*.89
   for(const p of riders){
    const target=clamp((strength-p.prob)*33,0,1)
    const age=time-p.last
    if(!p.active||age>.226||p.d<0||p.d>=n){
     p.d=(p.d+age*p.pace+n)%n
     p.foot=p.wait=p.scan=p.stopTime=p.walkUntil=0;p.lane=0;p.speed=p.pace
     p.served=p.waitAt=null;p.alpha=0;p.density=target
     p.yaw=null
     const a=r.path.sample(p.d)
     p.x=a.x;p.z=a.z
    }
    p.last=time
    if((x-p.x)**2+(z-p.z)**2>166**2){p.active=false;continue}
    p.density=ease(p.density,target,dt*.796)
    if(!p.density){p.active=false;continue}
    if(!p.active||p.yaw===null){
     placeOnPath(p,0,time,eye)
     if(g.trafficNear?.(p.x,p.z,.581,.627)){
      p.active=false;p.d=(p.d+6.472)%n;continue
     }
    }
    p.active=true;active.push(p)
   }
  }
  for(const p of active){
   negotiate(p,active,g,dt,time)
   if(p.d>=p.track.path.length){p.active=false;continue}
   placeOnPath(p,dt,time,eye)
   const end=min(p.d,p.track.path.length-p.d)
   p.alpha=p.density*clamp(min((136-p.range)/18,(end-1.418)/5.85),0,1)
   if(p.alpha>.001)visible.push(p)
  }
  if(visible.length>38){
   visible.sort((a,b)=>a.range-b.range)
   visible.length=38
  }
  if(visible.length||rendered)pool(visible,g,time)
  rendered=visible.length>0
 }
 function occupied(c,r){
  if(!c.deck)for(const p of active)if((p.x-c.x)**2+(p.z-c.z)**2<r*r)return true
  return false
 }
 return {visible,links,step,reset,occupied,limit:(c,at)=>cycleLimit(visible,c,at)}
}
