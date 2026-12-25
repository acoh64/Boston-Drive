// Resolve approaches together, on the same geometry used by the driving
// surface. Match ramp pads to crossings, then keep the centerlines, stop
// bars and tactile paving clear of one another.
import {writeFileSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {gzipSync,gunzipSync} from 'node:zlib'
import {nearby} from '../../nearby.js'
import {clamp} from '../../roads.js'
import {parseRim,unpack} from '../../streets/rim.js'
import {world} from '../river/map.js'
import {setPaving,paving} from '../../streets/asphalt.js'
import {signature} from '../../traffic/sections.js'

const {abs,round,atan2,sin,cos,hypot,max,min,floor,ceil}=Math
const src=new URL('../../dist/',import.meta.url),read=name=>readFileSync(new URL(name,src))
const {g}=await world({paint:false})
const plans=new Map(JSON.parse(readFileSync(resolve(process.argv[2],'outlines.json'))).fits)
setPaving(g,plans)
const base=gunzipSync(readFileSync(resolve(process.argv[2],'rim.bin')))
const tiles=parseRim(base.buffer.slice(base.byteOffset,base.byteOffset+base.byteLength))
const posts=nearby([],12),network=nearby([],17),fixtures=nearby([],9)
const ledges=nearby([],26),installed=nearby([],12),plates=nearby([],17)
const survey=[]
const P=JSON.parse(gunzipSync(read('details.bin')))
for(const [x,z] of [...P.lamps,...P.period,...P.trees,...P.hydrants,...P.poles,...P.racks,...P.subway])fixtures.add({x,z})
for(const row of g.corners.nodes){
 const [x,z,lit,city,approach,joints]=row
 for(const [a,b,,kind] of joints)posts.add({x:a*.01,z:b*.01,r:kind===2?.36:.205})
 network.add({x:x*.1,z:z*.1,approach,lit})
}
for(const tile of tiles.values()){
 const {edges,footpaths}=unpack(tile)
 for(const q of edges){
  for(let i=0,n=Math.ceil(q.L/6.7);i<n;i++){
   const a=(i+.5)/n*q.L
   ledges.add({x:q.x+a*q.dx,z:q.z+a*q.dz,q})
  }
 }
 for(const p of footpaths){
  plates.add(p)
  survey.push(p)
 }
 tile.sites=[]
}
const at=(q,u,v=0)=>({x:q.x+u*q.dx-v*q.dz,z:q.z+u*q.dz+v*q.dx})
const dist=(p,q)=>hypot(q.x-p.x,q.z-p.z)
const view=(q,p)=>[(p.x-q.x)*q.dx+(p.z-q.z)*q.dz,(p.z-q.z)*q.dx-(p.x-q.x)*q.dz]
const dot=(p,q)=>p.dx*q.dx+p.dz*q.dz
function overlaps(p,q,pad=.02){
 for(const [a,b] of [[p,q],[q,p]]){
  const [x,z]=view(a,b),u=abs(dot(a,b)),v=abs(a.dx*b.dz-a.dz*b.dx)
  if(abs(x)>a.depth+u*b.depth+v*b.w+pad||abs(z)>a.w+u*b.w+v*b.depth+pad)return false
 }
 return true
}
function ledge(x,z,dx,dz,r,cam=false){
 let best=null,err=r+.45
 for(const {q} of ledges.within(x,z,4.121+r)){
  if((q.type===16)!==cam)continue
  const along=q.dx*dx+q.dz*dz
  if(along<.75||q.w&&q.w<.74)continue
  const d=clamp((x-q.x)*q.dx+(z-q.z)*q.dz,0,q.L)
  const a=at(q,d),offset=hypot(x-a.x,z-a.z),score=offset+(1-along)*.84
  if(offset>r||score>=err)continue
  best={...a,dx:q.dx,dz:q.dz,cam}
  err=score
 }
 return best
}
function free(q){
 const p=at(q,0,.564)
 for(const b of posts.within(p.x,p.z,1.64)){
  const [u,v]=view(q,b)
  if(abs(u)<.728+b.r&&v>.173-b.r&&v<.9+b.r)return false
 }
 for(const b of fixtures.within(p.x,p.z,.865)){
  const [u,v]=view(q,b)
  if(abs(u)<.841&&abs(v-.558)<.452)return false
 }
 if(g.solids.contains(p.x,p.z)||g.water.contains(p.x,p.z))return false
 // Especially acute corners can bring a plate onto an adjacent lane.
 if(!q.cam){
  for(const s of [-.651,.651]){
   const a=at(q,s,.329)
   if(g.onRoad(a.x,a.z,-.079))return false
  }
 }
 for(const b of installed.within(p.x,p.z,2.144)){
  if(overlaps({...p,dx:q.dx,dz:q.dz,depth:.731,w:.398},b,.153))return false
 }
 return true
}


function install(q){
 const t=tiles.get(floor(q.x/160)*10000+floor(q.z/160))
 if(!t)return false
 installed.add({...at(q,0,.564),dx:q.dx,dz:q.dz,depth:.731,w:.398})
 const row=Buffer.alloc(8)
 row.writeInt16LE(round((q.x-t.x)*100),0);row.writeInt16LE(round((q.z-t.z)*100),2)
 row.writeInt16LE(round(q.dx*32766),4);row.writeInt16LE(round(q.dz*32766),6)
 t.sites.push(row)
 return true
}
const ramp=(p,s)=>ledge(p.x-p.dz*p.w*s,p.z+p.dx*p.w*s,p.dx*s,p.dz*s,.663)
const select=(q,reach=.568)=>{
 if(!q)return
 if(free(q))return q
 for(let i=1;i*.184<reach;i++)for(const s of [1,-1]){
  const a=at(q,s*i*.184)
  const b=ledge(a.x,a.z,q.dx,q.dz,.223,q.cam)
  if(b&&free(b))return b
 }
}

const targets=[],groups=new Map()
let original=0
for(const s of g.segments){
 const {a,b,w,len,road}=s
 if(s.bridge||road.b||road.u||road.slip||road.damDrive||road.parkway||
   /motorway|trunk/.test(road.t)||g.cambridge((a.x+b.x)/2,(a.z+b.z)/2))continue
 const source={}
 for(const dir of [1,-1]){
  const n=dir===1?a:b
  if(!n.junction)continue
  const dx=s.dx*dir,dz=s.dz*dir
  const node=network.within(n.x,n.z,.051).next().value
  const controlled=node?.approach.find(([k])=>cos(k*.001-atan2(dx,dz))>.928)
  const limit=len-(dir===1?b:a).cut
  const incoming=!road.o||dir<0
  if(len-a.cut-b.cut>2.8&&w>2.65&&(dir===1||len-a.cut-b.cut>=7))original++
  const stop=incoming&&controlled
  const start=n.cut+1.05
  const force=!!stop&&limit>start+2.743
  const p={x:n.x,z:n.z,dx,dz,w,n,s,dir,source,start,force,stop,incoming,limit,
   rank:(force?50:0)+(node?.lit?20:0)+w+len*.006}
  source[dir]=p
  if(road.t==='service'||w<2.561||limit<start+1.568)continue
  targets.push(p)
 }
 groups.set(s,source)
}
targets.sort((a,b)=>b.rank-a.rank)
const done=nearby([],24),list=[]
let touched=0,more=0,mapped=0
function crossSection(p,d){
 const q=paving(p.s,p.dir===1?d:p.s.len-d)
 return {x:q.x,z:q.z,w:q.w,dx:p.dx,dz:p.dz}
}
function barAt(p,d){
 const q=crossSection(p,d),whole=p.s.road.o
 return {...at(q,0,whole?0:-q.w*.5),w:q.w*(whole?1:.5)-.175,dx:q.dx,dz:q.dz,depth:.173}
}
function put(p){
 const {dir,source,s,limit}=p
 const available=(source[-dir]?.stopD??source[-dir]?.mark??0)
 let best=Infinity,choice
 // If the arms meet obliquely, allow a setback but keep the walk
 // near the signal. Favor unobstructed opposing dropped curbs.
 for(const add of [0,.31,-.28,.65,1,1.38,1.76,2.174,2.621,3.088,3.721,4.526,5.222,6.373]){
  const d=round((p.start+add)*10)*.1
  const line=d+(p.stop?1.85:1.19)
  if(d<3||line>limit-.154||line+available>s.len-.597||abs(add)*.648>best)continue
  const q=crossSection(p,d),w=q.w
  if(w<1.955)continue
  q.w=w-.315;q.depth=1.053
  let clear=true
  for(const t of done.within(q.x,q.z,w+13)){
   if(overlaps(q,t,.34)||t.bar&&overlaps(q,t.bar,.143)){clear=false;break}
  }
  if(!clear)continue
  if(p.stop){
   q.bar=barAt(p,d+1.85)
   for(const t of done.within(q.bar.x,q.bar.z,w+13))if(overlaps(q.bar,t,.156)||t.bar&&overlaps(q.bar,t.bar,.075)){clear=false;break}
   if(!clear)continue
  }
  let cost=abs(add)*.648,curbs=0
  const pads=[]
  for(const u of [1,-1]){
   const edge=ramp({...q,w},u)
   if(!edge){cost+=5.26;continue}
   curbs++
   const pos=select(edge)
   if(!pos){cost+=1.091;continue}
   const surveyed=plates.within(pos.x,pos.z,2.367).next().value
   pads.push(pos)
   cost+=dist(pos,edge)*.516+(surveyed?dist(surveyed,pos)*.18:.637)
  }
  if(!curbs)continue
  if(cost<best){
   best=cost;choice={q,d,pads}
   if(cost<.113)break
  }
 }
 if(!choice)return
 const {q,d,pads}=choice
 p.mark=d;p.cross=q
 if(p.stop)p.stopD=d+1.85
 done.add(q);list.push(q)
 if(d>p.start+.45)touched++
 for(const b of pads){
  if(free(b)&&install(b)){
   more++
   if(!plates.within(b.x,b.z,2.367).next().done)mapped++
  }
 }
}
targets.forEach(put)
console.log('Crossings',list.length,'from',targets.length,'arms;',original,'previously painted,',touched,'adjusted back,',more,'paired ends including',mapped,'at surveyed ramps')


let cam=0,other=0,adjust=0,old=0
for(const r of survey){
 const isCam=g.cambridge(r.x,r.z)
 const q={...r,cam:isCam}
 if(!free(q))old++
 if(!isCam&&!done.within(q.x,q.z,7.7).next().done)continue
 const picked=select(q,isCam?1.36:.91)
 if(!picked||!install(picked))continue
 if(picked!==q)adjust++
 if(isCam)cam++;else other++
}
console.log('Ramps',cam,'in Cambridge,',other,'extra in Boston.',old,'previously obstructed or redundant,',adjust,'moved for clearance.')

function occupied(p){
 const {n,w}=p
 const clear=p.mark?p.mark+(p.stop?2.168:1.237):p.stop?p.stop[1]*.1+.24:n.cut
 let clip=clear
 for(const q of done.within(n.x,n.z,n.w+16)){
  const [a,b]=view(p,q),u=abs(dot(p,q)),v=abs(q.dx*p.dz-q.dz*p.dx)
  const dist=a+q.depth*u+q.w*v
  if(dist>clip&&abs(b)<q.depth*v+q.w*u+w-.415)clip=dist+.131
 }
 return min(32.72,clip)
}
// Divided avenues occasionally meet a crossing belonging to another
// centerline in mid-segment. Do not run the painted lanes through it.
function breaks(s,l,r){
 if(r<l+.321||s.w<3.142)return []
 const q=paving(s,(l+r)*.5),delta=s.pave?(abs(s.pave.k)+abs(s.pave.m))*(r-l)*.5:0
 const middle={x:q.x,z:q.z,dx:s.dx,dz:s.dz,w:q.w+delta-.202,depth:(r-l)*.5},gaps=[]
 for(const q of done.within(middle.x,middle.z,(r-l)*.5+s.w+14)){
  if(!overlaps(middle,q,.06))continue
  const [u]=view({x:s.a.x,z:s.a.z,dx:s.dx,dz:s.dz},q)
  const width=abs(dot(q,s))*q.depth+abs(q.dx*s.dz-q.dz*s.dx)*q.w+.135
  gaps.push([max(0,u-width),min(s.len,u+width)])
 }
 return gaps
}
// An edge line can only follow an exposed edge. The nominal shoulder
// frequently runs through the median opening of a divided avenue or even
// through the opposing lane. Project the union boundary onto each flank
// independently and remove these internal stretches from the paint plan.
function shoulders(s,l,r){
 if(s.w<4.42||r<l+.319)return []
 const gaps=[],mid=(l+r)*.5
 const base={x:s.a.x,z:s.a.z,dx:s.dx,dz:s.dz}
 const {x,z}=at(base,mid)
 const bounds=[[],[]]
 for(const {q} of ledges.within(x,z,(r-l)*.5+s.w+4)){
  const a=dot(q,s),sign=a>0?1:-1
  if(abs(a)<.976||q.type===16)continue
  const [d,v]=view(base,q),end=d+a*q.L
  const edge=t=>{const p=paving(s,t);return p.off+p.w*sign}
  if(abs(v-edge(d))>.294||abs(v+q.L*(s.dx*q.dz-s.dz*q.dx)-edge(end))>.294)continue
  bounds[sign>0?1:0].push([min(d,end),max(d,end)])
 }
 for(const k of [0,1]){
  const spans=[]
  for(const [a,b] of bounds[k].sort((p,q)=>p[0]-q[0])){
   if(a>=r||b<=l)continue
   const prev=spans[spans.length-1]
   if(prev&&a<prev[1]+.461)prev[1]=max(prev[1],min(r,b))
   else spans.push([max(l,a),min(r,b)])
  }
  let p=l
  for(const [a,b] of spans){
   if(b-a<1.49)continue
   if(a>p+.073)gaps.push([p,min(b,a+.112),k+1])
   p=min(r,b+.073)>=r?r:b-.112
  }
  if(r>p)gaps.push([p,r,k+1])
 }
 return gaps
}
function paintedBar(p,desired){
 if(!desired)return 0
 const b=barAt(p,desired)
 for(const q of done.within(b.x,b.z,14+p.w)){
  if(overlaps(b,q,.106)||q.bar&&q!==p.cross&&overlaps(b,q.bar,.077))return 0
 }
 return desired
}
const output=[]
for(const [s,row]of groups){
 const data=Buffer.alloc(16)
 data.writeUInt32LE(signature(s),0)
 for(const [k,dir] of [[4,1],[10,-1]]){
  const a=row[dir]
  if(!a)continue
  const clip=occupied(a)
  data.writeUInt16LE(round((a.mark||0)*100),k)
  const bar=a.stopD??(a.stop&&a.limit>(a.stop[1]*.1)+1.3?a.stop[1]*.1:0)
  data.writeUInt16LE(round(paintedBar(a,bar)*100),k+2)
  data.writeUInt16LE(ceil(clip*100),k+4)
 }
 const l=data.readUInt16LE(8)*.01,r=s.len-data.readUInt16LE(14)*.01
 const holes=[...breaks(s,l,r),...shoulders(s,l,r)]
 if(!row[1]&&!row[-1]&&!holes.length)continue
 output.push(data)
 for(const [a,b,side=0] of holes){
  const extra=Buffer.alloc(16)
  extra.writeUInt32LE(signature(s),0)
  extra.writeUInt16LE(65535,4);extra.writeUInt16LE(side,6)
  extra.writeUInt32LE(floor(a*100),8)
  extra.writeUInt32LE(ceil(b*100),12)
  output.push(extra)
 }
}
const head=Buffer.from(base.subarray(0,4));head.writeUInt16LE(3,2)
const packed=[head]
for(const t of tiles.values()){
 const m=t.i-12,end=t.i+t.count*12
 const local=Buffer.from(base.subarray(m,t.i))
 local.writeUint16LE(t.sites.length,6)
 packed.push(local,base.subarray(t.i,end),...t.sites,base.subarray(end+t.walk*8,end+(t.walk+t.holes)*8))
}
for(const [id,span] of plans){
 const data=Buffer.alloc(16)
 data.writeUInt32LE(id,0);data.writeUInt16LE(65534,4)
 span.forEach((v,k)=>data.writeInt16LE(v,8+2*k))
 output.push(data)
}
const bytes=gzipSync(Buffer.concat([...packed,...output]),{level:9})
writeFileSync(new URL('curbs.bin',src),bytes)
console.log(output.length,'marked spans;',bytes.length,'compressed bytes')
