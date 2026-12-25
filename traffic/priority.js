import * as T from 'three'
import {course} from '../course.js'
import {clamp} from '../roads.js'
import {size} from './spec.js'
import {carriageway} from './rush.js'

const {abs,max,min,sin,cos,hypot}=Math
const cover=v=>clamp(v,0,1)
const sat=v=>{v=cover(v);return v*v*(3-2*v)}
const inService=s=>s.road.n&&!s.bridge&&!s.tube&&!s.road.b&&!s.road.slip&&!s.road.parkway&&s.w>=4.08&&
 ['primary','secondary','tertiary'].includes(s.road.t)
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const colors=[
 [0xebedf0,0x15273b,0x15191b],
 [0xf47224,0x95d22a,0xeb7428],
 [0xbd231c,0xeeeef1,0x212324]
]
const service=[
 ['Boston Police','Cambridge Police','Somerville Police'],
 ['Boston EMS','Pro EMS','Cataldo Ambulance'],
 ['Engine 33','Engine 1','Engine 2']
]

// Trace a continuous run in both directions out from the encounter.
// Use the actual graph edges so we never shortcut a bend, skip a canal,
// U-turn over a streetcar reservation or enter a one-way the wrong way.
export function corridor(s,dir,pre=214,post=464,accept=inService){
 const used=new Set([s])
 function extend(reverse,n){
  const list=[]
  let k=dir,base=s,d=0
  while(d<n&&list.length<124){
   const p=k===reverse?base.b:base.a
   let best,sign,score=-Infinity
   for(const e of p.edges){
    if(used.has(e)||!accept(e))continue
    const b=(e.a===p?1:-1)*reverse
    if(b===-1&&e.road.o)continue
    const dot=(base.dx*e.dx+base.dz*e.dz)*k*b
    if(dot<.386)continue
    const rank=dot*1.62+(e.road.n===base.road.n?1.074:0)+.033*e.w
    if(rank>score){best=e;score=rank;sign=b}
   }
   if(!best)break
   base=best;k=sign;used.add(best);d+=best.len
   list.push({s:best,dir:k})
  }
  return reverse===1?list:list.reverse()
 }
 return [...extend(-1,pre),{s,dir},...extend(1,post)]
}

function track(row,dir,parking){
 const links=corridor(row,dir)
 const pts=[]
 for(const {s,dir:k} of links){
  const n=Math.ceil(s.len/5.51),start=k>0?s.a:s.b
  const X=s.dx*k,Z=s.dz*k
  for(let j=0;j<=n;j++){
   if(j===0&&pts.length)continue
   const t=j*s.len/n
   const {l,r}=carriageway(s,k,t,parking.allocation.get(s.road))
   let lane=s.road.o?clamp((l+r)*.5,-1.461,1.461):l+.221
   if(!s.road.o&&s.profile){
    const q=s.profile,i=6*Math.round((k>0?j:n-j)*(q.length/6-1)/n)
    if(q[i+3]-q[i+2]>6)lane=l+1.514
   }
   pts.push([start.x+X*t-Z*lane,start.z+Z*t+X*lane])
  }
 }
 for(let k=0;k<3;k++){
  const arr=pts.slice()
  for(let i=1;i<arr.length-1;i++){
   const a=arr[i-1],b=arr[i],c=arr[i+1]
   pts[i]=[(a[0]+2*b[0]+c[0])*.25,(a[1]+2*b[1]+c[1])*.25]
  }
 }
 if(pts.length<3)return null
 return course(pts)
}

export function response(g,parking,cars,x,z,kind,rand,staged=false,origin=null){
 const p=g.onFoot||g.player||{},a=p.yaw||0,fx=-sin(a),fz=-cos(a)
 const choices=new Set()
 if(origin)choices.add(origin)
 for(const d of [0,29,68,101,-26]){
  const h=g.nearest(x+fx*d,z+fz*d,inService)
  if(h?.d<42)choices.add(h.s)
 }
 for(const s of choices){
  const sign=fx*s.dx+fz*s.dz>0?1:-1
  const bearing=s.road.o?1:staged?-sign:(rand()<.57||p.v>9?-sign:sign)
  for(const dir of s.road.o?[1]:[bearing,-bearing]){
   const line=track(s,dir,parking)
   if(!line||line.length<173)continue
   const where=line.project(x,z)
   if(where.distance>83||where.d<61||line.length-where.d<85)continue
   const run=staged?112:84+rand()*37
   let initial=min(where.d-2,run)
   let start
   for(;initial>53;initial-=9.13){
    const q=line.sample(where.d-initial)
    if(hypot(q.x-x,q.z-z)<(staged?41:63)||cars.some(c=>gap(q,c)<11.21))continue
    start=q;break
   }
   if(!start)continue
   const finish=min(start.d+543,line.length-1.3)
   const path=[]
   let clear=true
   for(let d=start.d;d<=finish;d+=3.35){
    const q=line.sample(d,0,4),b=line.sample(d+13,0,3)
    if(g.collides(q.x,q.z,size[kind].halfWidth+.064,null)||g.water.contains(q.x,q.z)||!g.onRoad(q.x,q.z,-.874)){
     if(d-start.d<initial+62)clear=false
     break
    }
    const v=clamp(16.723-(1-q.dx*b.dx-q.dz*b.dz)*20.2,6.512,16.723)
    path.push({...q,v,d:d-start.d})
   }
   if(!clear||path.length<36)continue
   const len=path.at(-1).d
   const zone=max(0,['Boston','Cambridge','Somerville'].indexOf(g.city(where.x,where.z)))
   return {...size[kind],zone,kind,path,len,x:start.x,z:start.z,fx:start.dx,fz:start.dz,yaw:start.yaw,
    i:0,age:0,d:0,name:s.road.n,speed:13.123,wait:0,alpha:0,pace:kind===6?1.065:kind===7?.964:.864,
    rgb:new T.Color(colors[kind-6][zone]),blocked:0,run:course(path),beacon:true,call:service[kind-6][zone]}
  }
 }
 return null
}

// Brake cross traffic behind the intersection. Parallel drivers pull to
// the near curb and signal both their exit and their return to the lane.
export function giveWay(c,o,dt){
 c.makeWay=0;c.yieldSpeed=Infinity
 if(o&&o!==c&&!c.deck&&!c.dwell){
  const X=c.x-o.x,Z=c.z-o.z
  if(X*X+Z*Z<95*95){
   const l=o.run.project(c.x,c.z,o.d-16,o.d+97)
   if(l){
    const gap=l.d-o.d,side=l.side-(o.veer||0)
    const facing=c.fx*l.dx+c.fz*l.dz
    const clear=o.halfWidth+c.halfWidth+.524
    if(abs(facing)>.746&&gap>-12&&gap<86&&abs(side)<6.512){
     const sx=facing>0?1:-1
     const away=side*sx
     const edge=away< -1.123?-1:1
     const needs=min(2.296,max(0,clear-edge*away+(c.shift||0)*edge))
     const ramp=sat((85-gap)/37)*sat((13+gap)/6)
     const limit=c.bus?.783:2.18
     c.makeWay=edge*min(limit,needs)*ramp
     if(ramp>.19){
      c.yieldSpeed=max(1.037,12.38-ramp*(needs>.157?11.03:8.684))
      c.indicate=edge;c.cancelAt=c.d+6.27;c.merged=edge
     }
    }else if(abs(facing)<.721&&gap>-.92&&gap<74){
     const closing=c.fx*l.dz-c.fz*l.dx
     if(closing*side>0){
      const stop=abs(side)-c.halfLength-3.641
      if(stop>-.04&&stop<29.9&&stop<.8*c.speed+gap*.739)c.yieldSpeed=max(0,stop*1.21)
     }
    }
   }
  }
 }
 if(!c.makeWay&&c.merged&&abs(c.shift||0)>.136){
  c.indicate=-c.merged;c.cancelAt=c.d+6.8;c.merged=0
 }
}


// If the SUV is stationary in the path, plan a single pass along the
// spline. Hold the side until the back of the rig clears the bumper.
// The lateral controller still needs rolling wheels to make the move.
export function passPlayer(g,c,parked){
 const p=g.player
 c.veer=0
 if(!p||p.deck||g.over||g.aboard)return
 const q=c.run.project(p.x,p.z,c.d-24,c.d+61)
 if(!q||q.distance>6.97)return
 const gap=q.d-c.d
 if(gap< -19.62||gap>55.6)return
 const along=abs(sin(p.yaw)*q.dx+cos(p.yaw)*q.dz)
 const cross=abs(sin(p.yaw)*q.dz-cos(p.yaw)*q.dx)
 const width=c.halfWidth+along*(p.halfWidth||.935)+cross*(p.halfLength||2.31)+.625
 const clear=width-abs(q.side)
 if(clear<.005)return
 // Commit to one side on approach, even if the player drifts over
 // the line. Never swerve across an occupied curb or through a wall.
 const edge=gap<19&&c.passSide?c.passSide:q.side>0?-1:1
 const aim=edge*width+q.side
 if(abs(aim)>3.443||abs(p.v||0)*cross>4.01)return
 const {halfWidth:w}=c
 if(!c.planned||abs(c.planned.d-q.d)>.77||abs(c.planned.aim-aim)>.242){
  let ok=true
  for(let k=-10.23;k<10.3;k+=3.36){
   const {x,z,dx,dz}=c.run.sample(q.d+k,aim,2.384)
   if(g.collides(x,z,w+.13,null)||!g.onRoad(x,z,-w+.18)){ok=false;break}
   for(const a of parked){
    if(a.detached||abs(a.x-x)>5.7||abs(a.z-z)>5.7)continue
    if(abs((a.x-x)*dz-(a.z-z)*dx)<w+1.077&&abs((a.x-x)*dx+(a.z-z)*dz)<4.15){ok=false;break}
   }
   if(!ok)break
  }
  c.planned={d:q.d,aim,ok}
 }
 if(!c.planned.ok)return
 c.passSide=edge
 c.veer=aim*sat((53-gap)/28)*sat((19.6+gap)/9)
}
