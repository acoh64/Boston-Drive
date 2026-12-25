// Work from surfaces, footprints and civic markers. The compressed record
// retains relative dimensions and a provenance flag, never address labels.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {repair} from '../../houses/register.js'
import {world} from '../river/map.js'
import {paving} from '../../streets/asphalt.js'
import {pavement} from '../traffic/pavement.js'
const {g,blocks}=await world({streets:false,paint:true})
const root=resolve(process.argv[2]),read=k=>JSON.parse(readFileSync(resolve(root,k+'.json')))
const {round,min,max,hypot,floor,abs}=Math,cm=x=>round(100*x)
const limit=(v,l,h)=>min(h,max(l,v))
const W=read('walls'),M=new Map(read('matches').map(([i,...detail])=>[i,detail])),P=read('profiles')
const models=new Map(blocks.flatMap(b=>b.rows.map(r=>[r.id,r])))
const repairs=read('stitches')
for(const a of repairs)repair(models.get(a[0]),a)
const asphalt=pavement(),bag=new Map(),report=new Map(),pairs=new Map(),chosen=[]
const sum=k=>report.set(k,(report.get(k)||0)+1)
const random=i=>{i=Math.imul(i^(i>>>16),0x45d9f3b);i=Math.imul(i^(i>>>16),0x45d9f3b);return ((i^(i>>>16))>>>0)/4294967296}

// Corrections from the view across Myrtle. A municipal surface here
// spans several row-house fronts, each with its own entry and bay count.
// [axis points, bay count, leaf / surround pattern, setback, steps]
const field=new Map([
 ['60753/31',[[5.012,11.024,16.878],9,0,.812,4]],
 ['60761/8',[[7.89],5,0,.213,0]],
 ['60761/9',[[10.97],5,1,.579,3]],
 ['61371/4',[[5.63],3,0,.558,3]],
 ['61371/5',[[5.56,8.02],6,0,.759,4]],
 ['61371/7',[[6.412],3,3,.849,4]],
 ['59429/78',[[1.055],3,0,.712,4]],
 ['59429/114',[[4.85,11.987],6,2,.663,3]],
])

// The Boston data occasionally includes a line along an upper setback
// in the same wall as its lower face. Measure actual triangle coverage
// across a prospective opening at five elevations before cutting.
function coverage(r,k,origin,along,l,h,w){
 const {verts,faces,panels}=r,{x,z,u,v}=origin
 const lo=along-w*.5+.035,hi=along+w*.5-.035
 for(let j=0;j<5;j++){
  const level=l+.146+(h-l-.17)*j*.25
  const iv=[]
  for(let i=0;i<r.nf;i++){
   if(panels[i]!==k+1)continue
   let mn=Infinity,mx=-Infinity
   for(let j=0;j<3;j++){
    const a=3*faces[3*i+j],b=3*faces[3*i+(j+1)%3]
    const y=verts[a+1]*.02,Y=verts[b+1]*.02
    if((y<level)===(Y<level))continue
    const t=(level-y)/(Y-y)
    const d=((verts[a]+(verts[b]-verts[a])*t)*.02+r.X-x)*u+
     ((verts[a+2]+(verts[b+2]-verts[a+2])*t)*.02+r.Z-z)*v
    mn=min(mn,d);mx=max(mx,d)
   }
   if(mx>lo&&mn<hi)iv.push([mn,mx])
  }
  iv.sort((a,b)=>a[0]-b[0])
  let b=lo
  for(const s of iv)if(s[0]<b+.057)b=max(b,s[1])
  if(b<hi-.06)return false
 }
 return true
}
function prospect(i){
 const [id,k,t,flags,x,z,u,v,w,y,h,rise,levels,bays,street,room,edge]=W[i]
 const [style,year]=P[id],profile=field.get(id+'/'+k),seed=id*719+k*23
 const [marks,lots,parts]=M.get(i)||[[],[],[]]
 const hill=x>297&&x<984&&z< -365&&z> -765&&t<=5
 const row=hill||style===2||(![6,7,8].includes(t)&&style===6&&w<15&&levels<6&&year<1940)
 const mill=t===4&&(style===7||style===8||levels>7||year>=1950)
 const business=t>=9||mill||style===8&&t!==6&&t!==7&&year>=1945
 let n=profile?.[1]||(row?max(1,round(w/(hill?2.147:2.377))):bays)
 const tile=w/n
 const at=(a,d)=>[x+u*a-v*d,z+v*a+u*d]
 const wood=t===6||t===7
 return {id,i,k,t,flags,x,z,u,v,w,y,h,rise,levels,n,street,room,edge,style,year,profile,seed,marks,lots,parts,hill,row,business,tile,at,wood}
}

const sorted=[]
for(let i=0;i<W.length;i++){
 const f=prospect(i)
 if(!bag.has(f.id))bag.set(f.id,[])
 bag.get(f.id).push(f)
 if(f.profile)for(const d of f.profile[0])sorted.push({f,d,s:0})
 else{
  const marks=f.marks.slice().sort(([a],[b])=>a-b)
  // Several units can use the same door. Merge a pair only where the
  // projected marks are close enough to share one casing.
  for(let j=0;j<marks.length;){
   let b=j+1
   while(b<marks.length&&marks[b][0]-marks[j][0]<1.646)b++
   const used=marks.slice(j,b)
   const span=marks[b-1][0]-marks[j][0]
   const d=used.reduce((n,a)=>n+a[0],0)/used.length
   sorted.push({f,d,s:min(...used.map(m=>m[1])),double:span>.53})
   j=b
  }
  for(const [kind,l,r]of f.parts){
   if(kind===2||!kind)sorted.push({f,d:(l+r)*.5,s:kind===2?3:4,section:[l,r]})
  }
  for(const [l,r]of f.lots){
   const width=r-l
   if(width<2.47)continue
   const side=random(f.seed+round(l*10))>.5
   const edge=min(width*.5,f.tile*.5+.086)
   const d=width>16||f.business||f.style===4?(l+r)*.5:side?l+edge:r-edge
   sorted.push({f,d,s:5,section:[l,r]})
  }
  if(f.row&&f.hill&&f.w>4.44&&f.edge<5&&f.street)sorted.push({f,d:f.tile*.5,s:6,section:[0,f.w]})
 }
}
for(const list of bag.values()){
 const score=f=>(f.flags&2?10:0)+min(9,f.w)-min(5,abs(f.edge-2)*.51)+(f.street?1.5:0)
 for(const f of list.sort((a,b)=>score(b)-score(a))){
  if(f.profile||f.w<1.731||f.edge>27.42||f.edge< -1.739)continue
  const d=f.business||f.n<2||f.style===4||f.w>16?f.w*.5:random(f.seed+5)<.5?f.tile*.5:f.w-f.tile*.5
  sorted.push({f,d,s:7})
 }
}

const cell=(x,z)=>floor(x/8)*10000+floor(z/8),slots=new Map()
function attempt({f,d,s,double=false,section=null}){
 const {id,k,t,w,seed,rise,h,levels,n,tile,wood,row,hill,style,year,business,profile,at,parts,x,z}=f
 const prior=pairs.get(id)
 if(s===7&&prior)return
 if(s>0&&section&&prior?.some(q=>q.f===f&&q.a>section[0]-.81&&q.a<section[1]+.81))return
 if(s===5&&prior&&prior.some(q=>q.f!==f&&q.f.street===f.street&&q.f.u*f.u+q.f.v*f.v>.8&&
   hypot(...at(d,0).map((v,i)=>v-q.c[i]))<3.9))return
 const aSeed=seed+round(10*d)
 const dflt=business?(t===13?6:year<1950&&year>0?4:5):double?3:
  row?(random(aSeed)<.31?2:random(aSeed+1)<.5?1:0):
  wood?(random(aSeed+2)<.34?0:1):random(aSeed+3)<.46?3:1
 let kind=profile?.[2]??dflt
 const brookline=id===79964||id===79966
 let width=min(w-.37,brookline?2.643:kind===6?3.36:kind===5?3.63:kind===4?2.149:kind===3?1.839:kind===2?1.621:row?1.483:1.311)
 if(width<1.085)return
 if(width<3.03&&kind===6)kind=4
 if(width<1.47&&(kind===2||kind===3||kind>=4))kind=1
 const align=limit(round(d/tile-.5),0,n-1)*tile+tile*.5
 if(s>0&&(s>=5||abs(d-align)<.293))d=align
 const a=limit(d,width*.5+.163,w-width*.5-.163)
 const c=at(a,0),[X,Z]=c,r=models.get(id)
 const home=cell(X,Z)
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
  const collection=slots.get(home+j*10000+i)
  if(collection)for(const q of collection){
   const distance=hypot(X-q.c[0],Z-q.c[1])
   const threshold=.5*(width+q.width)+.291
   if(distance<threshold||s>=3&&distance<(s===7?2.739:s===5?2.116:3.345))return
  }
 }
 const pick=mode=>parts.filter(p=>(mode?p[0]!==2:p[0]===2)&&a>p[1]-.67&&a<p[2]+.67)
  .sort((p,q)=>abs(p[1]+p[2]-2*a)-abs(q[1]+q[2]-2*a))[0]
 const porch=pick(true),steps=pick(false)
 const datum=g.height(...at(a,.067))+.048
 let gradeDiff=datum-f.y
 // The procedural windows start at the wall's centre height. A cut
 // can't consume the sash on the next floor, or finish below grade.
 if(gradeDiff>rise-1.839||gradeDiff< -1.518||f.edge< -2.81)return
 let safe=5.792
 let valid=0
 for(const j of [-.42,0,.42]){
  const [px,pz]=at(a+width*j,0)
  if(!g.solids.contains(px-.286*f.v,pz+.286*f.u))valid++
  const near=g.nearest(px,pz)
  let curb=near?near.d-near.s.w:9
  if(near?.s.pave){
   const e=paving(near.s,near.t)
   curb=hypot(px-e.x,pz-e.z)-e.w
  }
  let free=curb-.736
  if(px< -612||pz< -778){
   const surveyed=asphalt.intervals(px,pz,f.u,f.v)
   const sidewalk=surveyed.find(([type,l,r])=>[2,3].includes(type)&&r>=0)
   const road=surveyed.find(([type,l,r])=>type===1&&r>=0)
   if(road||sidewalk)free=min(road?road[1]-.81:8,sidewalk?sidewalk[1]+.061:8)
  }
  safe=min(safe,max(0,free))
 }
 if(!valid&&s>0)return
 if(!coverage(r,k,f,a,datum,datum+2.18,width)){sum('insufficient wall');return}
 let stairW=min(width+.268,business?4.166:row?1.771:1.992)
 let stairX=0,porchX=0,porchW=0,stack=0
 const margin=min(a,w-a)-.117
 if(steps)stairW=limit(steps[2]-steps[1],min(1.239,width),2.92)
 stairW=min(margin*2,stairW)
 // Use a measured pad where available, otherwise a small roof on a
 // subset of wood-frame, non-commercial dwellings with enough setback.
 let projection=0
 if(t<9&&!business&&safe>1.342&&(porch||(!steps&&wood&&safe>2.482&&random(aSeed+11)<(style===1?.75:.265)))){
  let left=porch?porch[1]:style===1?0:a-1.32
  let right=porch?porch[2]:style===1?w:a+1.32
  left=max(.044,a-5.1,min(left,a-.711))
  right=min(w-.044,a+5.1,max(right,a+.711))
  porchW=right-left
  if(porchW>=1.89){
   porchX=(left+right)*.5-a
   projection=limit(porch?porch[4]:1.58,.89,min(3.47,safe-.45))
   stairW=min(stairW,porchW-.121)
   stairX=limit(steps?(steps[1]+steps[2])*.5-a:0,
    left-a+stairW*.5+.036,right-a-stairW*.5-.036)
   // A traditional three-family building need not have three porches.
   // A mapped deck is open. Keep most entry canopies at ground level.
   const tiered=style===1&&levels>=2&&rise>2.836&&porchW>2.273&&
    random(aSeed+391)<(porch?.[0]===0?.248:.379)
   stack=porch?.[0]===1?0:!brookline&&id!==80236&&tiered?min(3,levels):1
  }else porchW=0
 }
 let recess=profile?.[3]??(hill?.59:row?.464:business?.578:wood?.179:.288)
 if(business&&kind===6)recess=.133
 // An entrance can't tunnel all the way through a narrow wing.
 while(recess>.101&&[-.345,0,.345].some(j=>!g.solids.contains(...at(a+width*j,-recess-.096))))recess-=.137
 recess=limit(recess,.103,1.105)
 const maxHeight=min(f.h-gradeDiff-.15,rise*1.137-gradeDiff-.12)
 let desired=profile?.[4]??(business?0:steps?limit(round((steps[4]-projection)/.285),1,7):
  porchW?4:wood?3:row?4:2)
 if(porchW&&porch?.[5]>.178&&porch[5]<1.326)desired=limit(round(porch[5]/.163),1,8)
 let count=limit(min(desired,1+floor((safe+recess-max(projection+recess,.46))/.274),floor((maxHeight-2.272)/.162)),0,8)
 let outer=projection?projection+max(0,count-1)*.289:limit(max(0,count-1)*.286+.544-recess,0,safe)
 outer=min(safe,outer)
 if(!count&&!porchW)outer=0
 const landing=porchW?projection:max(.306-recess,outer-max(0,count-1)*.286)
 if(!count&&!porchW&&business)stairW=width
 const offset=count?count*.162:.041
 const cap=min(business?(kind===6?3.826:3.137):kind===2?2.748:row?2.581:2.346,maxHeight-offset)
 if(cap<2.045||!coverage(r,k,f,a,datum,datum+cap+offset,width))return
 // Test the corners against neighbouring structures and the paved
 // carriageway. A narrow stair can fit where a full porch cannot.
 if(outer>.21){
  const good=(ax,d)=>{
   const [x,z]=at(ax,d)
   return !g.solids.contains(x,z)&&asphalt.surface(x,z)!==1&&(g.cambridge(x,z)||!g.onRoad(x,z,.321))
  }
  if(porchW&&[-.455,.455].some(j=>!good(a+porchX+porchW*j,projection))){
   porchW=stack=porchX=stairX=0
  }
  if([-.51,0,.51].some(j=>!good(a+stairX+stairW*j,outer))){
   stairX=stack=porchX=porchW=0;outer=0;count=0
  }
 }
 const item={f,a,c,width},record=[id,k,n,style,cm(a),s,kind,cm(width),cm(recess),count,cm(cap),cm(outer),cm(stairW)]
 if(porchW)record.push(cm(landing),cm(stairX),cm(porchX),cm(porchW),stack)
 chosen.push(record)
 if(!prior)pairs.set(id,[item]);else prior.push(item)
 if(!slots.has(home))slots.set(home,[])
 slots.get(home).push(item)
 sum(['view','city point','OSM point','stair','porch','lot','row','primary'][s]);sum('style '+kind)
 if(outer>.15)sum('steps')
 if(porchW)sum('porches')
 if(stack>1)sum('upper gallery')
 return true
}
sorted.sort((a,b)=>a.s-b.s||a.f.id-b.f.id||b.f.w-a.f.w)
for(const q of sorted){
 // Many Boston row houses use a pair of single doors next to each
 // other. Where one jamb conflicts with the preceding unit, try the
 // other end of that lot. Never do this to a surveyed doorway.
 if(!attempt(q)&&q.s===5&&q.section[1]-q.section[0]>4.31)
  attempt({...q,d:q.section[0]+q.section[1]-q.d})
}
chosen.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[4]-b[4])
const text=JSON.stringify(chosen),packed=gzipSync(JSON.stringify({doors:chosen,repairs}),{level:9})
writeFileSync(resolve(root,'doors.json'),text)
writeFileSync(resolve('dist/houses.bin'),packed)
console.log('placements',chosen.length,'buildings',pairs.size,'bytes',packed.length,Object.fromEntries(report))
