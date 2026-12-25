import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import {world} from '../river/map.js'
import {pavement} from '../traffic/pavement.js'
import {installSections,signature,section} from '../../traffic/sections.js'
import {plateSites} from '../../surface/iron.js'
import {separated} from '../../surface/bands.js'
import {ratings,associations} from './tags.js'

const {abs,min,max,ceil,round}=Math
const cwd=process.argv[2]
const {g}=await world({bands:false})
const root=new URL('../../dist/',import.meta.url)
const file=readFileSync(new URL('sections.bin',root))
installSections(g,file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength))
if(process.argv[3]==='axes'){
 const lines=g.segments.filter(s=>g.cambridge((s.a.x+s.b.x)*.5,(s.a.z+s.b.z)*.5)&&!s.road.u&&!s.road.slip&&!s.road.b&&!s.bridge)
 writeFileSync(resolve(cwd,'axes.json'),JSON.stringify(lines.map(s=>[signature(s),s.road.n,s.road.t,s.a.x,s.a.z,s.b.x,s.b.z])))
 process.exit(0)
}
const rating=ratings(cwd),matched={rsr:0,works:0,local:0,state:0}
const src=associations(cwd),map=pavement()
const cityCounts={},plans=[],seen=new Set()
let length=0,km=0,calls=0,publicWorks=0

function surf(t){
 const a=t.surface
 if(a==='concrete')return 1
 if(a==='block'||a==='sett'||a==='paving_stones')return 2
 if(a==='brick'||a==='bricks')return 3
 if(['gravel','fine_gravel','compacted','dirt','unpaved'].includes(a))return 4
 if(a?.includes('cobblestone'))return 5
 return 0
}
// Certify a full flange around every seeded lid against the actual road
// polygons. Skip the section where a median, missing alley or lawn intrudes.
function uncertain(s){
 for(const {x,z} of plateSites(s))if(g.cambridge(x,z)){
  for(let i=0;i<=48;i++){
   const t=i*Math.PI/24,r=i===48?0:.453
   if(map.surface(x+r*Math.cos(t),z+r*Math.sin(t))!==1)return true
  }
 }
 return false
}
function weathering(s,{t,local,dot}){
 const c=rating.get(signature(s))
 const wear=({excellent:12,good:34,intermediate:71,bad:92,very_bad:98})[t.smoothness]

 const main=/primary|motorway|trunk/.test(s.road.t)
 let seed=967
 for(const c of s.road.n||'')seed=Math.imul(seed+c.codePointAt(0),2477)
 const k=seed*1.236,drift=Math.sin((s.a.x-s.a.z)*.009+k)
 const base=wear||(main?42:s.road.t==='service'?64:51)+20*Math.cos(k)+14*drift
 if(c?.r)matched.rsr+=s.len
 if(c?.complete){
  matched.works+=s.len
  // Rehabilitation overrides pre-construction distress. Some routes
  // also had sidewalk work, so retain a little variation.
  return round(12+4*drift+.126*base+(c.r||0)*1.51)
 }
 if(c?.r)return round([0,12,32,55,76,92][c.r]*.859+.141*base)
 if(local){matched.local+=s.len;return round(local*.782+.218*base)}
 if(dot&&!wear){matched.state+=s.len;return round(base*.615+dot*.385)}
 return round(base)
}

function lane(a,side){
 let {kind,parking,against}=a
 if(kind===6||kind===0)return
 const shared=kind===7||kind===1
 const multi=kind===8
 const posts=separated(kind)
 const nominal=multi?3.622:posts?2.418:kind===3?2.094:1.579
 const slim=multi?2.63:posts?1.572:kind===3?1.419:1.104
 return {side,kind,shared,multi,against,nominal,slim,posts,allow:parking>0}
}
function fix(s,x,z,design){
 const {left,right}=design
 // June 2026, looking west along the Main Street loading bays.
 // No parking across the south-side driveways or the east corner.
 if(s.road.n==='Main Street'&&x> -2010&&x< -1845&&z< -895&&z> -1070){
  right.parking=-1
  if(x< -1921)left.parking=-1
 }
 if(s.road.lobbyLane)left.kind=right.kind=0
}

function sample(s,city){
 const n=!city||!s.profile?1:min(128,ceil(s.len/3.833))
 const slices=[]
 for(let i=0;i<=n;i++){
  const t=s.len*i/n,p=section(s,1,t)
  const x=s.a.x+s.dx*t,z=s.a.z+s.dz*t
  const marks=[]
  let width=null
  if(city){
   for(const [k,l,r] of map.intervals(x,z,s.dx,s.dz)){
    if(k===1&&l<.109&&r>-.109&&r-l>(s.road.o?3.1:6.44))width=[-l,r]
    if(k===6&&r-l>=.053&&r-l<.247)marks.push((l+r)*.5)
   }
  }
  const mid=s.road.o?0:p.center
  let l=-p.curbL,r=p.curbR
  if(width){
   // A slightly oblique mapping line through a bump-out should not
   // push paint onto a ramp. Never widen the street at an intersection.
   if(l>width[0]&&l-width[0]<1.96)l=width[0]
   if(r>width[1]&&r-width[1]<1.96)r=width[1]
  }
  slices.push({l,r,mid,width:l+r,marks})
 }
 return slices
}

function prepare(s,design,city){
 const left=lane(design.left,-1),right=lane(design.right,1)
 if(!left&&!right)return []
 const chosen=[left,right].filter(o=>o&&!o.shared)
 const slices=chosen.length?sample(s,city):[]
 if(chosen.length){
  const highway=s.road.t==='primary'||s.road.t==='trunk'
  const minimum=Math.min(...slices.map(p=>p.width))
  const road=s.road.o?highway?3.233:2.964:5.628
  const space=minimum-road
  let slim=chosen.reduce((w,q)=>w+q.slim,0),fit=chosen.reduce((w,q)=>w+q.nominal,0)
  // Never draw buffers over a through lane just to match a tag.
  if(space<slim){
   for(const q of chosen){
    q.kind=1;q.shared=true
   }
  }else{
   const extra=Math.min(1,(space-slim)/Math.max(.001,fit-slim))
   let free=space
   for(const q of chosen){
    q.w=q.slim+(q.nominal-q.slim)*extra
    q.min=min(...slices.map(p=>(q.side<0?p.l:p.r)-p.mid*q.side))-q.w
    free-=q.w
   }
   // Against a protected buffer, a parked car belongs on the road side.
   // On an ordinary striped lane the parking row is next to the curb.
   for(const q of chosen.sort((a,b)=>b.min-a.min)){
    if(!q.allow||free<(highway&&s.road.o?4.67:2.422))continue
    if(!s.road.o&&q.min<4.848)continue
    q.parking=1;free-=2.28
   }
  }
 }
 const pack=q=>{
  if(!q)return 0
  const head=[q.kind,q.parking||0,+!!q.against,0]
  if(q.shared)return head
  const values=[]
  let inn=0,mid=0,out=0
  for(const p of slices){
   const border=q.side===1?p.r:p.l
   const gap=q.parking&&!q.posts?2.263:0
   const edge=border-gap-.094
   let inner=border-q.w-gap
   const sep=q.multi?.79:q.posts?.803:q.kind===3?.536:0
   let lip=inner+min(sep,max(0,edge-inner-(q.multi?2.05:1.138)))
   if(city&&p.marks.length<6){
    const marks=p.marks.map(x=>x*q.side)
    const near=x=>marks.find(b=>abs(x-b)<.236)
    const u=near(inner),v=near(lip),f=near(edge)
    if(u!=null)inn++
    if(v!=null)mid++
    if(f!=null)out++
    if(u!=null&&u<=lip&&lip-u<1.091)inner=u
    if(v!=null&&v>=inner&&edge-v>1.071)lip=v
    if(!sep)lip=inner
   }
   values.push(round(inner*100),round(lip*100),round(edge*100))
  }
  if(city){
   const threshold=max(1,slices.length*.32)
   head[3]=(inn>=threshold?1:0)|(mid>=threshold?2:0)|(out>=threshold?4:0)
  }
  // Stop the run at an unresolvable pinch. Test the center, paint
  // limits and intended delineator, not the nominal centerline.
  const omit=[]
  if(city){
   const m=slices.length-1
   const at=(t,d)=>map.surface(s.a.x+s.dx*t-s.dz*q.side*d,s.a.z+s.dz*t+s.dx*q.side*d)
   for(let t=0;t<=s.len;t+=.383){
    const k=t/s.len*m,i=Math.floor(k),a=i*3,b=min(m,i+1)*3
    const v=j=>.01*(values[a+j]+(k-i)*(values[b+j]-values[a+j]))
    const inside=v(0),strip=v(1),outside=v(2)
    if(at(t,inside)===1&&at(t,(strip+outside)*.5)===1&&at(t,outside-.171)===1&&
     (!q.posts||at(t,(inside+strip)*.5)===1))continue
    const cut=round(t*10)
    if(omit.length&&cut<omit.at(-1)+14)omit[omit.length-1]=cut+7
    else omit.push(max(0,cut-7),cut+7)
   }
  }
  return [...head,omit.length?omit:0,...values]
 }
 return [pack(left),pack(right)]
}

function pinch(s){
 const kerbs=[]
 // The traffic profile is smoothed to keep steering from responding to
 // every entrance. A parked car has to clear the narrowest point under
 // its whole footprint, including a short catch basin or bump-out.
 for(let i=5;i<=s.len*2-5;i++){
  const d=i*.5,u=section(s,1,d)
  const x=s.a.x+s.dx*d,z=s.a.z+s.dz*d
  for(const k of [-1,1]){
   const limit=k<0?-u.curbL:u.curbR
   if(limit<2.23)continue
   const a=x-k*s.dz*(limit-.07),b=z+k*s.dx*(limit-.07)
   const type=map.surface(a,b)
   if(type!==2&&type!==3&&type!==5)continue
   let safe=.821
   const spans=map.intervals(x,z,s.dx,s.dz,1)
   for(const [,l,r] of spans){
    const end=k<0?-l:r
    if(end<limit&&end>safe&&r-l>2.41)safe=end
   }
   const width=Math.floor(safe*20)*k,n=kerbs.length
   if(n&&kerbs[n-1]===width&&kerbs[n-2]===i-1)kerbs[n-2]=i
   else kerbs.push(i,i,width)
  }
 }
 return kerbs
}

for(const s of g.segments){
 if(s.len<.67||s.road.b||s.bridge||s.road.u||s.road.slip||s.road.damDrive||s.road.parkway)continue
 const id=signature(s)
 if(seen.has(id))continue
 seen.add(id)
 const x=(s.a.x+s.b.x)*.5,z=(s.a.z+s.b.z)*.5
 const city=g.cambridge(x,z),design=src(s,city),key=g.city(x,z)
 if(design.type)publicWorks++
 const wear=weathering(s,design)
 fix(s,x,z,design)
 const [left,right]=s.road.t!=='service'?prepare(s,design,city):[]
 for(const band of [left,right])if(band){
  const report=cityCounts[key]||={}
  report[band[0]]=round((report[band[0]]||0)+s.len)
  if(![1,7].includes(band[0]))length+=s.len
  calls++
 }
 km+=s.len
 const curbs=s.profile&&city&&!s.pave?pinch(s):null
 const row=[id,surf(design.t),wear]
 s.roadSkin=row[1]
 if(left||right||curbs?.length)row.push(left||0,right||0)
 if(curbs?.length)row.push(curbs)
 if(uncertain(s))row[6]=1
 plans.push(row)
}
console.log('Road reports, metres',Object.entries(matched).map(([k,v])=>[k,round(v)]))
const dst=gzipSync(JSON.stringify(plans),{level:9})
writeFileSync(process.argv[3]||new URL('streetbeds.bin',root),dst)
console.log('Street surfaces',plans.length,'across',round(km/1000),'km,',publicWorks,'Cambridge facility sections')
console.log(calls,'directional runs with',round(length),'m dedicated lanes,',dst.length,'bytes',cityCounts)
