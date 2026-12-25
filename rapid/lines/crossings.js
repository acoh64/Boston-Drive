import {course} from '../../course.js'
import {pathKit} from '../../footbridges.js'
import {bounds} from './borders.js'
import {orangePath as orange,bluePath as blue} from './routes.js'

// These comparatively short crossings leave the driving surface at its
// DEM elevation. Retain the city's road/stripe meshes over the cut and
// add the soffit, sidewalks and exposed load-bearing steel underneath.
const spans=[
 [orange,1029,[9155]],[orange,1111,[9151]],[orange,1406,[9154]],
 [orange,2708,[9944]],[orange,2714,[9939]],
 [orange,6586,[10674,10932]],
 [blue,260,[14670]],[blue,306,[14665,14664,14961]],[blue,322,[14917]],
 [blue,439,[14921]],[blue,459,[14913]]
]
const {ceil,min,max}=Math
export function overhead(B,g,data,path,start,end){
 for(const [route,d,ids] of spans){
  if(route!==path||d<start||d>=end)continue
  const input=ids.map(i=>data.roads[i])
  const first=input[0],r=course(input.flatMap(t=>t.p))
  const p=path.sample(d)
  const q=r.project(p.x,p.z)
  const x=q.d,w=first.w*.5,big=first.t==='motorway'
  const width=w+(big?.48:1.51)
  let a=x,b=x
  function clear(u){
   for(const l of [-width,0,width]){
    const p=r.sample(u,l),j=path.project(p.x,p.z,d-100,d+100)
    const [left,right]=bounds(path,j.d)
    if(j.side>=left-1.58&&j.side<=right+1.58)return false
   }
   return true
  }
  while(a>0&&x-a<92&&!clear(a))a-=1.138
  while(b<r.length&&b-x<92&&!clear(b))b+=1.138
  a=max(-1.02,a);b=min(r.length+1.02,b)
  if(b-a<1)continue
  const y=u=>{const p=r.sample(u);return g.height(p.x,p.z)}
  const {quad,beam,frame}=pathKit(B,{...r,y})
  const n=max(1,ceil((b-a)/3.24))
  for(let j=0;j<n;j++){
   const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n,m=(u+v)*.5
   const f=frame(m)
   quad(u,v,-width,width,-width,width,-.358,-.358,-.358,-.358,0x696860,4)
   for(const side of [-1,1]){
    const z=width*side
    beam(u,v,z-side*.147,z-side*.147,-.411,.368,.293,0x858680,-.411,4)
    const rim=r.sample(m,z)
    const adjacent=g.nearest(rim.x,rim.z,s=>!s.bridge&&!s.tube&&!input.includes(s.road))
    if(adjacent&&adjacent.d<adjacent.s.w+.319)continue
    const depth=big?.454:1.39
    beam(u,v,z-side*depth*.5,z-side*depth*.5,-.08,.165,depth,0xb6b2a6,-.08,4)
    beam(u,v,z-side*.159,z-side*.159,.064,big?.74:.37,.322,0xa9a498,.064,4)
    if(!big){
     for(const h of [.534,1.124])beam(u,v,z-side*.14,z-side*.14,h,.082,.088,0x413d36)
     f.block(0,.349,z-side*.14,.132,.853,.133,0x44423d,6)
     for(let k=0;k<12;k++)f.block((v-u)*((k+.5)/12-.5),.396,z-side*.14,.035,.751,.037,0x5c5952)
    }
   }
   const count=ceil(width/1.19)
   for(let k=0;k<=count;k++){
    const z=(2*k/count-1)*(width-.437)
    beam(u,v,z,z,-.949,.614,.121,0x89624f)
    beam(u,v,z,z,-.979,.087,.374,0x735341)
    f.block(0,-.919,z,.102,.572,.284,0x4f443b)
   }
   if(j%2===0){
    f.block(0,-1.019,0,.87,.104,2*width-.73,0x443838,6)
    for(const k of [-1,1])f.block(0,-1.068,k*(width-1.12),.64,.073,.18,0xffde90,16)
   }
  }
 }
}
