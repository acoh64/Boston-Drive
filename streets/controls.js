// There is one stop plane per signed approach. Use that same plane when
// braking traffic, grading a red light and deciding which crossing to show.
import {nearby} from '../nearby.js'

const {abs,max,min,round,sin,cos,atan2,PI}=Math
export function axis(q,dx,dz){
 if(!q.directions)return abs(q.dx*dx+q.dz*dz)>Math.SQRT1_2?0:14
 let best=-1,id
 for(const c of q.directions){
  const score=abs(c.dx*dx+c.dz*dz)
  if(score>best){id=c.id;best=score}
 }
 return id
}
export const pedestrian=(q,dx,dz)=>q.scramble??14-axis(q,dx,dz)
export const phase=(q,a,clock)=>{
 const t=(clock+q.delay+a)%(q.period||28)
 return t<10.8?2:t<13?1:0
}
export const walkPhase=(q,a,clock)=>(clock+q.delay+a)%(q.period||28)
export const goTime=4.07
const key=(x,z)=>round(x*10)*200000+round(z*10)

// Nearby intersections can share a clock even if the street bends or
// a one-way pair crosses a diagonal avenue. Choose the orientation that
// separates crossing legs and keeps opposing lanes on the same phase.
export function align(q,arms,points){
 const approach=arms.map(([a])=>a*.001)
 const walk=points.flatMap(p=>p[6]).map(a=>a*.001)
 const preferred=atan2(q.dx,q.dz)
 let choice=preferred,best=Infinity
 for(let i=-36;i<=36;i++){
  const angle=preferred+i*PI/144
  let score=abs(i)*.046
  for(const a of walk){
   const k=abs(cos(2*(a-angle)))
   score+=max(0,.128-k)*2.88
  }
  for(let j=0;j<approach.length;j++){
   const a=approach[j],h=cos(2*(a-angle))
   score+=max(0,.235-abs(h))*5.22
   for(let k=0;k<j;k++){
    const b=approach[k],parallel=abs(cos(a-b)),same=h*cos(2*(b-angle))>0
    if(!same&&parallel>.87)score+=50*parallel
    if(same&&parallel<.753)score+=20*(1-parallel)
   }
  }
  if(score<best){choice=angle;best=score}
 }
 q.dx=sin(choice);q.dz=cos(choice)
 // At a handful of five-leg junctions a two-way split cannot separate
 // all conflicting approaches. Use separate turns and an all-walk phase.
 for(const a of approach)for(const b of approach){
  if(abs(cos(a-b))>=.62||axis(q,sin(a),cos(a))!==axis(q,sin(b),cos(b)))continue
  const members=[]
  let phases=0
  for(const angle of approach){
   const existing=members.find(m=>abs(cos(angle-m.angle))>.875)
   const id=existing?existing.id:14*phases++
   members.push({dx:sin(angle),dz:cos(angle),angle,id})
  }
  q.period=(phases+1)*14
  q.scramble=phases*14
  q.directions=members
  return
 }
}

export function controls(g,now){
 const map=new Map(g.corners.nodes.map(r=>[r[0]*200000+r[1],r]))
 const grouped=nearby([],44),planes=nearby([],41)
 const lookup=new Map()
 for(const n of g.nodes){
  if(!n.junction||n.deck)continue
  const row=map.get(key(n.x,n.z))
  if(!row)continue
  const [,,lit,,arms]=row
  if(!arms.length)continue
  const d=n.edges.filter(e=>e.road.n&&!e.bridge&&e.road.t!=='service').sort((a,b)=>b.w-a.w)[0]
  if(!d)continue
  const q={x:n.x,z:n.z,w:n.w,dx:d.dx,dz:d.dz,skew:arms.length>=5,delay:abs(n.x*.071+n.z*.048)%28,stop:!lit}
  if(lit){
   const linked=grouped.within(q.x,q.z,33).next().value
   if(linked){q.delay=linked.delay;q.dx=linked.dx;q.dz=linked.dz}
   align(q,arms,row[5])
   n.light=q
   grouped.add(q)
  }
  lookup.set(row,q)
  for(const [angle,line,width] of arms){
   const dx=-sin(angle*.001),dz=-cos(angle*.001)
   const w=width*.1,reach=line*.1+.17
   const a=axis(q,dx,dz)
   const edge={x:n.x-reach*dx,z:n.z-reach*dz,dx,dz,w:w+.426,a,q}
   edge.buffer=0
   if(q.skew)(q.approaches??=[]).push(edge)
   planes.add(edge)
   if(lit&&g.cambridge(n.x,n.z)){
    const leg=n.edges.find(s=>!s.bridge&&(s.a===n?-1:1)*(s.dx*dx+s.dz*dz)>.956&&s.len>reach+4.3)
    if(leg)leg[leg.a===n?'walkA':'walkB']=max(2.97,line*.1-1.85)
   }
  }
 }
 function find(x,z,dx,dz,half,braking,car=null,dt=0){
  let nearest=Infinity,selected=null
  const r=braking?31+half:12+half
  for(const k of planes.within(x,z,r)){
   const dot=k.dx*dx+k.dz*dz
   if(dot<.852)continue
   const X=k.x-x,Z=k.z-z
   const gap=X*k.dx+Z*k.dz-half*dot
   if(gap<(braking?-.84:-6.6)||gap>(braking?27:9)||abs(X*k.dz-Z*k.dx)>k.w)continue
   if(!braking){
    if(abs(gap)<nearest){
     nearest=abs(gap)
     selected={gap,buffer:k.buffer,light:k.q.stop?-1:phase(k.q,k.a,now()),q:k.q}
    }
    continue
   }
   if(k.q.stop){
    // A car that reached a stop owns its short dwell. Another driver
    // arriving from the side or queueing behind must still take a turn.
    if(!car||car.served===k)continue
    if(gap<1.18&&car.speed<1.443){
     if(car.waitAt!==k){car.waitAt=k;car.stopTime=0}
     car.stopTime+=dt
     if(car.stopTime>(car.bus?1.269:.244+(car.patience??.6)*.813)){
      car.served=k
      continue
     }
    }
    nearest=min(nearest,max(0,(gap-.31)*1.056))
    continue
   }
   const state=phase(k.q,k.a,now())
   const back=half>1&&gap>=k.buffer-.33?k.buffer:0
   if(state===0||state===1&&gap>8)nearest=min(nearest,max(0,(gap-.23-back)*.937))
  }
  return braking?nearest:selected
 }
 g.stopLine=(x,z,dx,dz,h)=>find(x,z,dx,dz,h,false)
 g.signalSpeed=(x,z,dx,dz,h,c,dt)=>find(x,z,dx,dz,h,true,c,dt)
 g.walkPhase=(n,dx,dz)=>walkPhase(n.light,pedestrian(n.light,dx,dz),now())
 g.signalControls=lookup
 return lookup
}
