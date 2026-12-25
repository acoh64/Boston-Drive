import {redGates} from './gates.js'
import {pavement} from '../walkSpace.js'

const {hypot,abs,sin,cos,atan2,PI}=Math
const pref={
 alfcl:['alewife'],davis:['busway'],portr:['escal'],harsq:['square','church'],
 cntsq:['ibmass','obmass'],knncl:['sbmain','nbmain'],chmnl:['main'],pktrm:['tremontw','tremonte'],
 dwnxg:['summer'],sstat:['main'],brdwy:['main'],andrw:['dotave'],jfk:['busway'],
 astao:['foley','revol'],masta:['main'],rugg:['forsyth'],aport:['buses'],bbsta:['dartmn','dartms'],
 north:['causewaye'],haecl:['congress'],mvbcl:['square'],aqucl:['atlantic'],state:['devonshire']
}
const direction={chmnl:[.461,-.884],harsq:[0,1],cntsq:[.789,.613],pktrm:[.607,-.795]}
export function access(g,path,gates=path.gates||redGates){
 const entrances=gates.filter(row=>row[4]!==2).map(([id,key,x,z,dir])=>
  ({id,key,x,z,dir,stop:path.lookup.get(id),line:path.key}))
 const limit=14
 function door(p){
  if(!p||p.deck||g.under||g.aboard)return
  let pick,best=limit*limit
  for(const gate of entrances){
   const dx=p.x-gate.x
   if(abs(dx)>limit)continue
   const d=dx*dx+(p.z-gate.z)**2
   if(d<best){best=d;pick=gate}
  }
  return pick
 }
 function options(stop,dir){
  const primary=pref[stop.id],key=primary?.[dir<0?1:0]||primary?.[0]
  const rows=entrances.filter(p=>p.id===stop.id&&(!p.dir||p.dir===dir))
  const cost=a=>a.key===key?-1:hypot(a.x-stop.x,a.z-stop.z)
  return rows.sort((a,b)=>cost(a)-cost(b))
 }
 function park(stop,dir=1){
  const s=options(stop,dir)[0]||stop
  const above=stop.id==='ccmnl'?'Austin Street':stop.id==='sull'?'Maffa Way':null
  const bridge=above&&g.nearest(s.x,s.z,t=>t.road.n===above&&!t.tube&&!t.bridge&&t.len>8,true)
  const head=bridge||g.nearest(s.x,s.z,t=>!t.tube&&!t.bridge&&!t.road.u&&!t.road.b&&t.road.n&&t.road.t!=='service'&&
   t.len>8&&g.inBounds(t.a.x,t.a.z)&&g.inBounds(t.b.x,t.b.z),true)||g.nearest(s.x,s.z,null,true)
  return head&&{...head,name:stop.name+' · '+path.name}
 }
 function outside(stop,dir,car=g.player){
  let best,score=Infinity
  const bias=direction[stop.id]
  for(const a of options(stop,dir)){
   const heading=a.yaw??(bias?atan2(...bias):atan2(car.x-a.x,car.z-a.z))
   for(const radius of [6.2,8.45,4.03,10.41,2.23,12.95]){
    for(let i=0;i<28;i++){
     const turn=(i%2?1:-1)*Math.ceil(i/2)*PI/14
     const yaw=heading+turn,x=a.x+sin(yaw)*radius,z=a.z+cos(yaw)*radius
     const street=path.key==='red'?null:g.nearest(x,z,s=>!s.bridge&&!s.tube)
     const road=street?street.d<street.s.w+.213:g.surfaceRoad(x,z,.213)
     const loss=abs(turn)+abs(radius-6.2)*.128+(road?9:0)
     if(loss>=score||door({x,z})!==a||hypot(x-car.x,z-car.z)<3.91||!pavement(g,car,x,z))continue
     const cost=loss+(g.pedBlocked?.(x,z,.284)?5:0)
     if(cost>=score)continue
     score=cost
     best={x,z,yaw,fov:73,pitch:a.pitch??(stop.id==='chmnl'?.174:.005),rapidGate:stop,rapidLine:path.key,dir}
    }
   }
   if(score<3.5)break
  }
  return best
 }
 return {entrances,door,park,outside}
}
