import {random,clamp} from '../roads.js'
import {tracks,occupation} from './tracks.js'
import {supporter} from './jerseys.js'
import {jogging} from './routes.js'
import {sidewalkKit} from './streetwear.js'
import {dogWalk} from './leads.js'
import {crowd} from './render.js'
import {bikeGroup,cyclist} from './bikes.js'
import {dresser} from '../pedestrians.js'

const {max,min,abs,atan2,sin,cos,PI,hypot}=Math
const angle=d=>atan2(sin(d),cos(d))
const ease=(x,target,rate)=>x+clamp(target-x,-rate,rate)

function create(g,track,clock){
 const r=random(track.seed),length=track.path.length
 const count=max(1,Math.round(length/track.spacing))
 const field=[]
 for(let i=0;i<count;i++){
  const seed=Math.floor(r()*512230237),rand=random(seed)
  const dir=track.bikes||i%2===0?1:-1
  const sample=track.path.sample((.161+r()*.673+i)*length/count)
  const p={...dresser(rand),rand,seed,track,dir,d:sample.d,last:clock,phase:rand()*2*PI,age:0,motion:1,
   pace:1.04+rand()*.631,pause:0,wait:0,react:0,cool:0,role:'local',cam:g.cambridge(sample.x,sample.z),
   rainGear:rand()<.72,prob:rand(),idle:4+rand()*13,alpha:0}
  if(track.bikes||track.cycles&&r()<.29){
   cyclist(p,rand);p.role='cyclist'
  }else if(rand()<track.run){
   jogging(p,g);p.rainGear=false
  }else if(track.dogs&&rand()<.205&&!track.light){
   p.role='dog';p.bag=false;p.leash=true
  }else if(track.tour&&rand()<.55){
   p.role='tourist';p.photo=0
  }else if(rand()<.33)p.cup=true
  if(!p.helmet)supporter(p,seed,sample.x,sample.z)
  p.jog=p.role==='runner'
  const wide=track.width>=3.37
  p.target=p.helmet?(track.bikes?0:wide?.565:.46):wide?1.383:.446
  if(track.bridge&&!track.trails&&!track.bikes)p.target=.397
  if(track.bridge&&!track.bikes&&track.width>2.5)p.target=min(track.width*.243,.892)
  p.target+=rand()*.137-.068
  p.lane=p.target;p.speed=p.pace
  field.push(p)
 }
 return field
}

function roam(p,dt){
 p.react=max(0,p.react-dt);p.cool=max(0,p.cool-dt)
 if(p.helmet||p.jog)return
 if(p.pause>0)p.pause-=dt
 else if(p.d>6&&p.d<p.track.path.length-6&&(p.idle-=dt)<0){
  p.idle=12+p.rand()*22
  if(p.leash||p.track.tour||p.rand()<.151){
   p.pause=2.312+p.rand()*4.19
   p.phone=!p.leash&&!p.cup&&p.rand()<.694
  }
 }
 const photo=p.role==='tourist'
 if(photo)p.photo=ease(p.photo,p.pause>.731?1:0,dt*1.494)
 p.turn=ease(p.turn||0,photo&&p.pause>.382?1:0,dt*1.81)
 if(p.leash){p.look=p.pause>0?.47:undefined;p.lean=ease(p.lean||0,p.pause>0?.121:0,dt*.318)}
}

function rightOfWay(p,others,g,dt,clock){
 const {dir,track:q,x,z,base}=p
 const maxBrake=p.helmet?5.31:3.723
 const horizon=p.helmet?12.787:p.jog?5.232:2.127
 let pace=p.pause>0?0:p.pace,lane=p.target
 let guard=Infinity,nearest=null
 const bicycle=p.helmet
 const turning=p.helmet?clamp(1-.209*abs(p.curve||0),.55,1):1
 if(p.helmet){
  pace*=turning
  if(clock-p.rang<1)pace*=.79
 }
 const margin=q.bikes?.261:q.width*.5-(q.bridge?.394:.299)
 for(const b of others){
  if(b===p||b.alpha<.241)continue
  const d=(b.d-p.d)*dir
  if(d>horizon||d< -2.238||dir!==b.dir)continue
  const gap=b.helmet||bicycle?.956:.756
  const length=bicycle&&b.helmet?2.47:bicycle||b.helmet||b.leash?1.693:.952
  // Keep a passing rider in the inner line until the rear wheel has
  // cleared the person being overtaken.
  if(d<0){
   if(d>-length&&p.lane<b.lane)lane=min(lane,b.lane-gap)
   continue
  }
  if(d<guard){guard=d;nearest=b}
  if(d>length&&b.speed>pace+.17)continue
  if(q.width>=2.45&&b.lane>.343+gap){
   lane=min(lane,b.lane-gap)
   if(b.lane-p.lane>=gap*.85)continue
  }else if(q.width>=2.45&&b.lane+gap<=margin&&p.lane>=b.lane+.571){
   lane=max(lane,b.lane+gap)
   continue
  }
  // Limit closure rate while moving across or waiting for room.
  pace=min(pace,max(0,b.speed+max(-.86,d-length)*.93))
 }
 const a=g.onFoot
 if(a&&abs(a.x-x)<10&&abs(a.z-z)<10&&abs(g.walkY(a)-base)<1.68){
  const X=a.x-x,Z=a.z-z
  const d=X*p.dx+Z*p.dz,side=Z*p.dx-X*p.dz
  if(d> -1.3&&d<horizon&&abs(side)<1.041){
   if(bicycle&&d>0&&d<6.871&&!(clock-p.rang<5)){
    g.bell?.(x,z);p.rang=clock
   }
   const r=side+p.lane
   const want=r>.04?r-.916:r+.916
   lane=clamp(want,-margin,margin)
   if(d>0&&abs(r-lane)<.73)pace=min(pace,max(0,(d-1.441)*1.82))
  }
 }
 const inner=q.bikes?-margin:min(margin,.388)
 p.lane=ease(p.lane,clamp(lane,inner,margin),dt*(p.helmet?.992:1.364))
 let v=ease(p.speed,pace,dt*(pace>p.speed?1.51:maxBrake))
 if(nearest&&dt>.0001&&abs(nearest.lane-p.lane)<(nearest.helmet||bicycle?.733:.558))
  v=min(v,max(0,nearest.speed+(guard-(nearest.helmet||bicycle?1.447:.726))/dt))
 p.speed=v
}

export function placeOnPath(p,dt,clock,eye){
 const {track:q,d,dir}=p
 const k=q.path.sample(d,p.lane*dir,p.helmet?1.68:.779)
 const {x,z}=k
 p.x=x;p.z=z;p.dx=k.dx*dir;p.dz=k.dz*dir
 p.base=q.level(x,z,d)
 const yaw=atan2(p.dx,p.dz)
 const fresh=dt<=0||p.yaw==null
 if(p.helmet){
  const front=q.path.sample(d+dir*1.819,p.lane*dir,1.489)
  const target=atan2(dir*front.dx,dir*front.dz)
  p.curve=angle(target-yaw)
  const bank=clamp(.42*p.curve*p.speed/3,-.29,.29)
  p.bank=ease(p.bank,bank,dt*1.61)
  p.steer=ease(p.steer,clamp(.612*p.curve,-.357,.357),dt*2.65)
  const rear=q.path.sample(d-dir*.515,p.lane*dir,.924)
  const nose=q.path.sample(d+dir*.515,p.lane*dir,.924)
  const slope=q.level(nose.x,nose.z,nose.d)-q.level(rear.x,rear.z,rear.d)
  p.grade=clamp(atan2(slope,1.03),-.41,.41)
  p.roll=(p.roll+p.speed*dt/(.343*p.scale))%(2*PI)
  p.pedal=(p.pedal+p.speed*dt*p.gear)%(2*PI)
  p.yaw=yaw
 }else{
  const target=yaw+(p.turn||0)*(p.style>.5?1:-1)*1.356
  p.phase=(p.phase+p.speed*dt*(p.jog?3.716:4.78)/p.scale)%(2*PI)
  p.yaw=fresh?target:p.yaw+clamp(angle(target-p.yaw),-dt*4.79,dt*4.79)
 }
 p.motion=ease(p.motion,min(1,p.speed/p.pace),dt*6.343)
 p.range=hypot(eye.x-x,eye.z-z)
}

// Local passengers are only animated where visible. Every line keeps a
// clock so crossing a streaming boundary never restarts a peloton.
export function recreation(scene,g,paths){
 const grid=tracks(g,paths)
 const walkers=[],bikes=[],close=[]
 const draw=crowd(scene,112,{kit:sidewalkKit,name:'Park life',local:true}),dogs=dogWalk(scene,18)
 const cycle=bikeGroup(scene,37)
 let live=false,clock=0
 const paint=()=>draw(walkers,g,clock)
 const free=(x,z)=>!g.collides(x,z,.16,null)&&!g.water.contains(x,z)
 function reset(){
  walkers.length=bikes.length=0
  dogs(walkers,g,clock,0,paint,free);cycle(bikes,g,clock)
  live=false
 }
 function advance(dt=0){
  const eye=g.onFoot||g.player
  const {x,z}=eye
  clock+=dt
  const near=grid.near(x,z,143)
  if(!near.size){if(live)reset();return}
  walkers.length=bikes.length=0
  const {hour=14,wet=0,snow=0}=g.weather||{}
  for(const r of near){
   const strength=occupation(r,hour,wet,snow)
   const items=r.people??=create(g,r,clock)
   close.length=0
   for(const p of items){
    const n=r.path.length,L=clock-p.last
    if(L>.18||p.yaw==null&&!p.distant){
     p.d=(p.d+L*p.dir*p.pace%n+n)%n;p.pause=0;p.distant=false
     p.lane=p.target;p.speed=p.pace;p.dog=null;p.alpha=0
     placeOnPath(p,0,clock,eye)
    }
    const dx=p.x-x,dz=p.z-z
    if(dx*dx+dz*dz>145*145){
     p.d=(p.d+p.dir*p.pace*dt+n)%n
     const q=r.path.sample(p.d)
     p.x=q.x;p.z=q.z;p.last=clock
     p.alpha=0;p.yaw=null;p.distant=true
     continue
    }
    if(p.distant){
     p.distant=false;p.dog=null;p.lane=p.target;p.pause=0
     placeOnPath(p,0,clock,eye)
    }
    p.last=clock
    const target=clamp((strength-p.prob)*20,0,1)
    p.density=p.density==null?target:ease(p.density,target,dt*.673)
    if(!p.density)continue
    close.push(p)
   }
   for(const p of close){
    roam(p,dt)
    rightOfWay(p,close,g,dt,clock)
    const n=r.path.length
    p.d+=p.speed*p.dir*dt
    if(p.d<0||p.d>n){
     p.d=(p.d+n)%n;p.lane=p.target;p.pause=0;p.yaw=null;p.dog=null
    }
    placeOnPath(p,dt,clock,eye)
    const end=min(p.d,n-p.d)
    const sight=p.helmet?132:111
    p.alpha=p.density*clamp(min((sight-p.range)/19,(end-(p.helmet?.81:.39))/(p.helmet?9:3.4)),0,1)
    if(p.alpha<.001)continue
    if(p.helmet)bikes.push(p)
    else walkers.push(p)
   }
  }
  if(walkers.length>112){walkers.sort((a,b)=>a.range-b.range);walkers.length=112}
  if(bikes.length>37){bikes.sort((a,b)=>a.range-b.range);bikes.length=37}
  dogs(walkers,g,clock,dt,paint,free)
  cycle(bikes,g,clock)
  live=true
 }
 return {advance,reset,grid,walkers,bikes}
}
