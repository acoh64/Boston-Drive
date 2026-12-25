import {markMain,motorLane} from './main.js'
import {signature,section} from '../traffic/sections.js'

const {floor,min,max,abs}=Math

export const separated=k=>k===4||k===5||k===8
const reserved=k=>separated(k)||k===2||k===3
export const here=(s,side)=>side>0?s.cycle?.right:s.cycle?.left

export function installBands(g,buffer){
 const rows=JSON.parse(new TextDecoder().decode(buffer))
 const sources=new Map(rows.map(row=>[row[0],row]))
 let n=0
 const read=q=>q&&q[0]?{kind:q[0],parking:q[1],against:q[2],strip:reserved(q[0]),
  separated:separated(q[0]),line:q[3],gaps:q[4],points:q.slice(5)}:null
 for(const s of g.segments){
  const row=sources.get(signature(s))
  if(!row)continue
  const [,pavement,aging,a,b]=row
  s.roadSkin=pavement
  if(s.profile&&!s.pave)s.mappedKerb=true
  if(row[6])s.noCovers=true
  if(row[5])s.pinches=row[5]
  s.roadAging=aging/100
  if(a||b){
   const left=read(a),right=read(b)
   s.cycle={left,right,lanes:!!(left?.strip||right?.strip)}
   if(s.cycle.lanes){
    const flags=s.cycle
    flags.free=0
    for(const sign of [-1,1]){
     if(here(s,sign)?.strip)continue
     let w=1e3
     for(let i=0;i<=8;i++){
      const t=s.len*i/8,q=section(s,1,t)
      const l=autoEdge(s,t,-1,-q.curbL,false),r=autoEdge(s,t,1,q.curbR,false)
      w=min(w,l+r)
     }
     if(w>(s.road.o?5.497:7.968))flags.free|=sign>0?2:1
    }
   }
   n++
  }
  markMain(s)
  if(s.main)g.onMain=true
 }
 return n
}

// Lateral distances are positive from the routing line towards this
// side of the street. In order, from center to edge, the design stores
// the vehicular line, the edge of the riding space and the outer edge.
export function unmarked(lane,t,plus=0){
 const list=lane.gaps
 if(!list)return false
 for(let i=0;i<list.length;i+=2)if(t>=.1*list[i]-plus&&t<=.1*list[i+1]+plus)return true
 return false
}

export function bikeEdge(s,t,side,out={}){
 const lane=here(s,side)
 if(!lane?.strip)return null
 const p=lane.points,n=p.length/3-1
 const k=min(n,max(0,t*(n/s.len))),i=3*floor(k),j=min(n*3,i+3),r=k-floor(k)
 const inner=(p[i]+r*(p[j]-p[i]))*.01
 const lip=(p[i+1]+r*(p[j+1]-p[i+1]))*.01
 const edge=(p[i+2]+r*(p[j+2]-p[i+2]))*.01
 out.band=lane
 out.inner=inner;out.lip=lip;out.edge=edge
 out.mid=(lip+edge)*.5;out.width=edge-lip;out.buffer=lip-inner
 return out
}

const ref={}
export function autoEdge(s,t,side,limit,parked){
 const q=bikeEdge(s,t,side,ref)
 if(!q)return limit-(parked?2.26:0)
 return q.inner-(q.band.parking&&q.band.separated?2.227:0)
}

export function trafficEdges(s,sign,t,q,near,far,out){
 const d=sign>0?t:s.len-t
 if(s.main)return motorLane(s,sign,d,out)
 near=near&&!!(s.cycle.free&(sign>0?2:1))
 far=far&&!!(s.cycle.free&(sign>0?1:2))
 let l=-autoEdge(s,d,-sign,-q.curbL,far),r=autoEdge(s,d,sign,q.curbR,near)
 if(!s.road.o){
  // Keep the actual yellow centerline if there is room for both cars.
  const center=s.pave?(q.curbL+q.curbR)*.5:q.center
  const line=min(r-2.618,max(l+2.618,center))
  l=r-l>5.236?line:(l+r)*.5
 }
 out.l=l;out.r=r
 return out
}

// A surveyed meter can predate a cycle track. Keep the meter if it
// still fits its row, otherwise locate the *car* in the protected bay.
// A negative distance denotes no parking. Recheck both ends of a car.
export function parkOffset(s,t,side,original,car){
 const q=bikeEdge(s,t,side,ref)
 if(!q){
  if(s.cycle?.lanes&&!(s.cycle.free&(side>0?2:1)))return -1
  if(!s.mappedKerb)return original
  let bound=Infinity,inner=-Infinity
  for(const k of [-1,-.48,0,.48,1]){
   const d=t+car.halfLength*k
   const u=section(s,side,side>0?d:s.len-d)
   bound=min(bound,u.curbR)
   inner=max(inner,u.curbL)
  }
  const p=s.pinches
  if(p)for(let j=0;j<p.length;j+=3){
   if(p[j+2]*side<=0||t+car.halfLength<p[j]*.5-.32||t-car.halfLength>p[j+1]*.5+.32)continue
   bound=min(bound,.05*abs(p[j+2]))
  }
  if(bound-inner<(s.road.o?5.02:6.285))return -1
  const offset=bound-1.119
  if(offset<1.611||abs(offset-original)>2.044)return -1
  return offset
 }
 if(!q.band.parking)return -1
 const offset=q.band.separated?q.inner-1.119:q.edge+1.191
 if(offset<2.338||abs(original-offset)>3.412)return -1
 for(const dt of [-2.38,2.38]){
  const e=bikeEdge(s,t+dt,side,ref)
  if(e.band.separated?e.inner-offset<.992:offset-e.edge<.992)return -1
 }
 return offset
}
