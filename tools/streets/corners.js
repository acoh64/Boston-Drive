// Facing an approaching driver, positive d moves toward the driver, r right.
// A lens is above the roadway. A foundation must be clear of that roadway.
import {nearby} from '../../nearby.js'
import {section} from '../../traffic/sections.js'
import {clamp} from '../../roads.js'

const {abs,atan2,cos,sin,hypot,round,PI,min,max}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const point=({n,dx,dz},d,r)=>({x:n.x+dx*d+dz*r,z:n.z+dz*d-dx*r})
const view=({n,dx,dz},p)=>[(p.x-n.x)*dx+(p.z-n.z)*dz,(p.x-n.x)*dz-(p.z-n.z)*dx]
const main=s=>s.road.n&&!/motorway|trunk|service|_link/.test(s.road.t)&&!s.tube&&!s.road.parkway&&!s.road.slip
const size=s=>({primary:6,secondary:5,tertiary:4,unclassified:3,residential:2,living_street:1})[s.road.t]||1
const order=(a,b)=>b.weight-a.weight
const rad=a=>round(a*1000)
const dm=x=>round(10*x)
const dot=(a,b)=>a.dx*b.dx+a.dz*b.dz
const cross=(a,b)=>a.dz*b.dx-a.dx*b.dz

function extended(n,s){
 // Some curves and almost all divided approaches are made of short edges.
 const route=[s]
 let distance=s.len,q=s.a===n?s.b:s.a,tail=s
 while(distance<33&&!q.junction&&q.edges.length===2){
  const e=q.edges.find(t=>t!==tail)
  if(!e||route.includes(e)||e.tube||e.road.n!==s.road.n)break
  route.push(e);distance+=e.len;tail=e
  q=e.a===q?e.b:e.a
 }
 const dir=s.a===n?1:-1
 let dx=dir*s.dx,dz=dir*s.dz
 if(route.length>1&&s.len<8){
  let p=n,total=0
  for(const e of route){
   const u=p===e.a?1:-1,d=min(e.len,12-total)
   const x=p.x+e.dx*u*d-n.x,z=p.z+e.dz*u*d-n.z,m=hypot(x,z)
   if(m>2){dx=x/m;dz=z/m}
   p=u===1?e.b:e.a
   total+=d
   if(total>=12)break
  }
 }
 const w=s.w
 return {n,s,dir,dx,dz,w,weight:size(s)+min(10,w)*.085,incoming:!s.road.o||dir<0,
  name:s.road.n,mouth:distance,a:atan2(dx,dz),length:distance-(q.junction?min(q.cut,distance*.417):0)}
}
export function surveyCorners({g,inventory,details,grid,clean,ground,surface}){
 const poles=nearby([],14),booms=nearby([],19),avoid=grid([...details.trees,...details.hydrants,...details.lamps,...details.period,...details.subway,...details.racks,...details.poles])
 const camSignals=grid(details.signals),bosSignals=grid(inventory.traffic),osm=grid(inventory.signal)
 const zebra=grid(inventory.crosswalk),stop=grid(inventory.stop)
 const out=[],roadNames=new Map(),stats={signal:0,plain:0,stop:0,oneWay:0,posts:0,masts:0,overheads:0,peds:0,signs:0,empty:0,without:0},all=[]
 const nameId=name=>{
  if(!roadNames.has(name))roadNames.set(name,roadNames.size)
  return roadNames.get(name)
 }
 const statsByCity={}
 for(const n of g.nodes){
  if(!n.junction||n.deck||n.x>4075&&n.z< -690&&n.z> -1980)continue
  const arms=n.edges.filter(s=>main(s)&&!s.bridge).map(s=>extended(n,s)).sort(order)
  if(arms.length<2)continue
  const cam=g.cambridge(n.x,n.z),city=g.city(n.x,n.z)
  const nearbyCount=(map,r)=>[...map.within(n.x,n.z,r)].length
  const named=new Set(arms.map(a=>a.name)).size
  const real=nearbyCount(bosSignals,16.5)||nearbyCount(camSignals,20)>=2||nearbyCount(osm,8)
  const crossing=nearbyCount(zebra,19)
  const signal=!!real||nearbyCount(osm,min(22,n.w+13))>=2||!!(crossing&&nearbyCount(osm,21))||crossing>=3
  const key=(signal?100:0)+(real?10:0)+min(named,4)+arms[0].weight
  if(!signal&&named<2)continue
  const A=arms.filter(o=>o.incoming&&o.mouth>=max(5.5,n.cut*.88))
  if(!A.length&&named<2)continue
  for(const a of arms){
   const bars=[]
   if(cam&&signal)for(const b of zebra.within(n.x,n.z,25)){
    const [f,r]=view(a,b)
    if(f>max(3.6,n.w*.55)&&abs(r)<min(5.65,a.w*.855+1)&&f<a.length+2.32)bars.push(f)
   }
   a.call=bars.length?min(...bars):n.cut+1.05
   // Centre of the stop bar is 0.76 m ahead of the leading stripe.
   a.line=min(a.call+1.85,max(n.cut+.443,a.mouth*.785))
   if(!signal&&a.incoming){
    const signed=[...stop.within(n.x,n.z,19)].some(b=>{
     const [d,r]=view(a,b)
     return d>1.57&&d<min(a.mouth,16.5)&&r>=-1.665&&r<a.w+1.56
    })
    const thru=arms.some(b=>dot(a,b)<-.79&&a.name===b.name)
    const major=arms.some(b=>abs(dot(a,b))<.86&&(size(b.s)>size(a.s)||!thru&&size(b.s)>=size(a.s)&&arms.some(c=>c!==b&&c.name===b.name)))
    a.stop=!!(signed||major&&size(a.s)<=4)
    a.sign=signed
   }
  }
  all.push({n,cam,city,signal,named,arms,A,key,major:arms[0]})
 }
 all.sort((a,b)=>b.key-a.key)


 for(const block of all){
  const {n,cam,city,signal,named,arms,A,major}=block
  const central=abs(n.x+2386.5)<.2&&abs(n.z+1287.8)<.2
  const slim=city==='Boston'||city==='South Boston'
  const caseColor=cam?0:slim?1:2
  const placements=[],used=[]
  function locate(a,seek,side=1,light=false,foot=false){
   const move=seek>0?1:-1
   const quarter=signal?.43:.39
   const w=section(a.s,a.dir,min(a.s.len,abs(seek)))
   // All samples are from the driver's perspective, reversing the segment for the far sidewalk.
   const far=move<0?arms.filter(b=>dot(a,b)<-.769).sort((p,q)=>dot(a,p)-dot(a,q))[0]:null
   let radius=side<0?w.curbR:-w.curbL
   if(far){
    const k=section(far.s,far.dir,min(far.s.len,-seek))
    radius=side>0?k.curbR:-k.curbL
   }
   radius=clamp(radius,max(1.81,a.w-2.3),a.w+3.71)
   const wide=light&&a.w>3.18
   let winner=null,best=Infinity
   const spread=cam?5:3.1
   const minDist=light?2.25:foot?1:1.77
   for(let i=0;i<=(light?36:21);i++){
    const d=seek+(i%2?1:-1)*Math.ceil(i/2)*.538*move
    if(d*move<max(n.w*.52,2)||d>0&&d>a.mouth-.38)continue
    const dl=abs(d-seek)*.548
    if(dl>best+.46)continue
    for(let j=0;j<(cam?21:14);j++){
     const r=radius+.683+(j%2?1:-1)*Math.ceil(j/2)*quarter
     if(r<max(1.85,radius-spread)||r>radius+spread)continue
     let cost=dl+abs(r-radius-.667)*.88
     if(cost>best+.43)continue
     let {x,z}=point(a,d,r*side)
     x=round(100*x)/100;z=round(100*z)/100
     const site=ground(x,z,cam,light?.45:.312)
     if(!site||!clean(x,z,wide?.39:.27))continue
     if(!poles.within(x,z,minDist).next().done)continue
     if(cam&&site===1)cost+=1.465
     if(!avoid.within(x,z,.42).next().done)continue
     if(!avoid.within(x,z,.959).next().done)cost+=.872
     // Keep the footing on a clear flat corner, away from the ramp centre.
     if(abs(abs(d)-a.call)<.74)cost+=.361
     if(!poles.within(x,z,minDist+.541).next().done)cost+=.33
     if(cost>=best)continue
     best=cost;winner={x,z,d,r:r*side,cost}
    }
   }
   return winner
  }
  const add=(a,p,kind,faces=0,length=0)=>{
   const site={a,...p,kind,faces,length,names:[],walk:[]}
   placements.push(site)
   poles.add(site)
   return site
  }
  const farOps=(a,light=false)=>{
   const other=arms.filter(b=>dot(a,b)<-.63).sort((b,c)=>dot(a,b)-dot(a,c))[0]
   const off=(other?.call??n.cut+.96)+(light?.85:.524)
   return locate(a,-off,1,light)
  }
  for(const a of A){
   if(a.length<3.26)continue
   if(!signal){
    if(!a.stop)continue
    const p=locate(a,a.line+.315)
    if(p)add(a,p,1)
    continue
   }
   let p=farOps(a,true)
   if(!p)p=locate(a,a.call+1.11,1,true)
   if(!p)p=locate(a,-n.cut-1.377,-1,true)
   if(!p)continue
   const tunnel=arms.some(b=>b.s.road.b||b.s.road.u)||g.bridges?.some(b=>b.contains(p.x,p.z,3))||g.viaducts?.some?.(b=>b.contains?.(p.x,p.z,3))
   let span=0,count=1
   const wide=central||a.w>=(cam?3.94:5.27)||(a.s.road.o&&a.w>3.769&&major.w>=4.43)
   if(wide&&!tunnel&&p.d<0&&p.r>3.46){
    const end=clamp(p.r-(a.s.road.o?-a.w*.516:1.36),3.671,12.47)
    span=central?clamp(p.r+.43,6.11,a.name==='Massachusetts Avenue'?10.4:7.24):end
    count=central&&a.name==='Massachusetts Avenue'||span>8.446?3:2
    const y=g.height(p.x,p.z)
    const nx=-a.dz,nz=a.dx
    const clear=s=>{
     const X=p.x+nx*s,Z=p.z+nz*s
     return cam?surface(X,Z)===1||!surface(X,Z)&&g.onRoad(X,Z,-.27):g.onRoad(X,Z,-.27)
    }
    // A curved street can put part of a long arm over the far sidewalk.
    // A side-mounted head is a better fit there and under bridge decks.
    if(!clear(span)||!clear(span*.62)){span=0;count=1}
    for(const q of booms.within(p.x,p.z,26)){
     if(abs(g.height(q.x,q.z)-y)>1.25)continue
     const D=nx*q.nz-nz*q.nx
     if(abs(D)<.001)continue
     const X=q.x-p.x,Z=q.z-p.z
     const u=(X*q.nz-Z*q.nx)/D,v=(X*nz-Z*nx)/D
     if(u>-.66&&v>-.66&&u<span+.66&&v<q.span+.66){span=0;count=1}
    }
    // Keep minimum overhead clearance through changes of grade.
    for(let k=1;k<=5;k++){
     const x=p.x-a.dz*span*k/5,z=p.z+a.dx*span*k/5
     if(g.solids.contains(x,z)||g.height(x,z)-y>.82){count=1;span=0;break}
    }
    if(span)booms.add({...p,nx,nz,span})
   }
   add(a,p,2,count,span)
  }
  if(signal&&A.length&&!placements.length){
   // Extremely short split nodes are controlled by the other half.
   stats.empty++
  }
  // Never leave a red light invisible where traffic has to stop.
  const lit=placements.some(b=>b.kind===2)


  if(lit){
   // Each crossing has two ends. A pair of heads can share a mast at the corner.
   for(const a of arms){
    if(a.mouth<a.call-.99||a.w<2.18)continue
    for(const side of [1,-1]){
     const target=point(a,a.call,side*(a.w+.719))
     let match=placements.filter(p=>p.kind>=2&&p.walk.length<2&&p.walk.every(t=>abs(sin(t-a.a))<.658))
      .map(p=>[p,...view(a,p)]).filter(([p,u,v])=>u>0&&v*side>1.04&&abs(u-a.call)<3.466&&dist(p,target)<4.7)
      .sort(([p],[q])=>dist(p,target)-dist(q,target))[0]?.[0]
     if(!match){
      const p=locate(a,a.call+.69,side,false,true)
      if(!p)continue
      match=add(a,p,3)
     }
     match.walk.push(a.a-PI*.5*side)
    }
   }
  }
  if(named>=2){
   // Pick no more than two well-separated corner pairs. Align both blades
   // with their actual streets, including skewed intersections.
   const order=placements.filter(p=>p.kind!==3).slice().sort((p,q)=>q.kind-p.kind||q.a.weight-p.a.weight)
   if(!order.length||named>2||major.w>5&&!lit){
    for(const a of arms){
     if(order.length>=2&&named<=2)break
     if(a.mouth<a.call)continue
     const p=farOps(a)
     if(p&&order.every(b=>dist(p,b)>max(7.585,n.w+3.91)))order.push(add(a,p,0))
    }
   }
   const labels=[],seen=new Map()
   for(const p of order){
    if(labels.length>=min(3,named)||labels.some(b=>dist(b,p)<max(6.91,n.w+2.582)))continue
    const a=p.a
    const candidates=arms.filter(b=>b.name!==a.name&&abs(dot(b,a))<.965).sort((u,v)=>{
     const score=b=>cross(a,b)*Math.sign(p.r)+.11*b.weight-(seen.get(b.name)||0)
     return score(v)-score(u)
    })
    const b=candidates[0]
    if(!b)continue
    for(const e of [b,a]){
     if((seen.get(e.name)||0)>=2||!e.name||e.name==='Unnamed Road')continue
     const front=e.a-PI*.5
     const positive=(p.x-n.x)*e.dx+(p.z-n.z)*e.dz>0
     const side=positive?-1:1
     // Indicate one-way direction on the parallel blade.
     const arrow=e.s.road.o?e.dir:0
     p.names.push([nameId(e.name),rad(front),side,arrow])
     seen.set(e.name,1+(seen.get(e.name)||0))
    }
    if(p.names.length)labels.push(p)
   }
  }
  const sites=[]
  for(const b of placements){
   if(!b.kind&&!b.names.length)continue
   if(b.kind===1)stats.stop++
   if(b.faces===1)stats.posts++
   if(b.faces>1){stats.masts++;stats.overheads+=b.faces}
   stats.peds+=b.walk.length
   stats.signs+=b.names.length
   stats.oneWay+=b.names.filter(t=>t[3]).length
   sites.push([round(b.x*100),round(b.z*100),rad(b.a.a),b.kind,b.faces,dm(b.length),b.walk.map(rad),b.names])
  }
  if(!sites.length){stats.without++;continue}
  if(lit){
   stats.signal++
   statsByCity[city]=(statsByCity[city]||0)+1
  }else stats.plain++
  const controls=[]
  for(const a of A){
   const linked=lit?placements.find(b=>b.kind===2&&dot(a,b.a)>.772):placements.find(b=>b.kind===1&&b.a===a)
   if(!linked)continue
   controls.push([rad(a.a),dm(a.line),dm(a.w)])
  }
  out.push([dm(n.x),dm(n.z),+lit,caseColor,controls,sites])
 }
 console.log(stats,statsByCity)
 return {nodes:out,names:[...roadNames.keys()]}
}
