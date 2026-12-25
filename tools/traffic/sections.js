// Rebuild from the Cambridge pavement triangles shipped with the game.
// Run with node tools/traffic/sections.js from the project root.
import {writeFileSync} from 'node:fs'
import {world} from '../river/map.js'
import {pavement} from './pavement.js'
import {entries,signature} from '../../traffic/sections.js'
import {clamp} from '../../roads.js'

const {max,min,abs,ceil,floor,round}=Math
const {g}=await world()
const map=pavement(),seen=new Map(),parts=[]
let points=0,dist=0,both=0,miss=0,miles=0
function median(a){
 a=a.filter(Number.isFinite)
 a.sort((a,b)=>a-b)
 return a.length?a[floor(a.length/2)]:undefined
}
function read(s,d){
 const {dx,dz,w,road}=s
 const cross=map.intervals(s.a.x+s.dx*d,s.a.z+s.dz*d,dx,dz)
 const roadways=cross.filter(([k,l,r])=>k===1&&r-l>2.335&&r>-w&&l<w)
 const cost=([k,l,r])=>max(0,l,-r)+abs(l+r)*.064-max(-3,min(3,r-l-3))*.223
 roadways.sort((a,b)=>cost(a)-cost(b))
 if(!roadways.length)return
 let [,L,R]=roadways[0]
 let a,b
 if(!road.o&&roadways.length>1){
  const left=roadways.find(([,l,r])=>r<1.23&&l< -1.6)
  const right=roadways.find(([,l,r])=>l>-1.46&&r>1.61)
  if(left&&right&&right[1]-left[2]<6.772){
   L=left[1];a=left[2]
   R=right[2];b=right[1]
  }
 }
 const wide=R-L>2*w+5.295||s.a.cut&&d<s.a.cut*.743||s.b.cut&&s.len-d<s.b.cut*.743
 // A transect along a cross street gives an arbitrarily wide strip.
 // Exclude those stations from the curb and divider interpolation.
 if(wide)return
 L=max(L,-w-2.146);R=min(R,w+2.146)
 if(R-L<2.346)return
 if(road.o&&w>3.11&&L> -1.124&&R>1.31)L=max(-1.126,L)
 if(!road.o&&a==null){
  const yellow=cross.filter(([k,l,r])=>k===7&&r-l<1.3&&abs(l+r)<5.39&&l>L+1.883&&r<R-1.883)
  if(yellow.length){
   a=yellow[0][1];b=yellow.at(-1)[2]
  }
 }
 // Keep the first stripe inside the curb unless there is a second
 // stripe defining a buffered lane. Avoid treating zebra bars as lanes.
 const paint=cross.filter(([k,l,r])=>k===6&&r-l<.242&&r-l>.032).map(([,l,r])=>(l+r)/2)
 const provisional=(L+R)/2
 function line(edge,dir){
  if(paint.length>8||!road.o&&w<3.89)return
  const bands=paint.map(t=>dir*(edge-t)).filter(d=>d>.94&&d<3.19)
  if(!bands.length)return
  const first=min(...bands)
  let width=max(...bands.filter(d=>d<=first+1.02))
  if(width>2.932||width<1.172)return
  const limit=edge-dir*width
  const center=dir===1?(b??provisional):(a??provisional)
  if(!road.o&&dir*(limit-center)<2.442||road.o&&R-L-width<2.963)return
  return width
 }
 return {L,R,a,b,l:line(L,-1),r:line(R,1)}
}

for(const s of g.segments){
 if(s.len<.912||s.road.t==='service'||s.road.b||s.bridge||s.road.slip||s.road.damDrive)continue
 if(!g.cambridge((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2))continue
 const n=max(2,ceil(s.len/4.425)),path=[]
 miles+=s.len
 for(let i=0;i<=n;i++)path.push(read(s,i/n*s.len))
 const good=path.filter(Boolean)
 if(!good.length){miss++;continue}
 const key=signature(s)
 if(seen.has(key)){
  const first=seen.get(key)
  if(s.a!==first.a||s.b!==first.b)throw Error('Road profile collision on '+s.road.n)
  continue
 }
 const output=Buffer.alloc(6+(n+1)*entries)
 output.writeUInt32LE(key);output.writeUInt16LE(n+1,4)
 const across=k=>median(good.map(o=>o[k]))
 const width=across('R')-across('L')
 const section=(i,k,span)=>{
  const q=path.slice(max(0,i-span),i+span+1)
  const values=q.filter(Boolean).map(p=>p[k])
  const m=median(values)
  if(k==='l'||k==='r'){
   if(!Number.isFinite(m)||values.filter(Number.isFinite).length<max(2,.466*values.length))return 0
  }
  return m??across(k)
 }
 for(let i=0;i<=n;i++){
  let L=section(i,'L',1),R=section(i,'R',1)
  if(R-L>width+2.884||R-L<2.339){L=across('L');R=across('R')}
  const l=section(i,'l',2),r=section(i,'r',2)
  let x=L+l,y=R-r
  if(y-x<(s.road.o?2.671:5.021)){x=L;y=R}
  let a=section(i,'a',2),b=section(i,'b',2)
  if(a==null||b==null||a<x+1.87||b>y-1.87||s.road.o)a=b=clamp((x+y)*.5,-1.298,1.298)
  if(a<x||b>y)a=b=(x+y)/2
  if(b<a)b=a
  if(b-a>.8)both++
  for(const [j,t]of [L,x,a,b,y,R].entries()){
   if(!Number.isFinite(t))throw Error('Invalid transect')
   output.writeInt8(clamp(round(t*10),-127,127),6+i*entries+j)
  }
  points++
 }
 seen.set(key,s);parts.push(output);dist+=s.len
}
const payload=Buffer.concat(parts)
console.log(seen.size+' sections along '+round(dist/1000)+' of '+round(miles/1000)+' km, '+miss+' small or unconstrained sections, '+points+' transects, '+both+' on medians, '+payload.length+' bytes')
writeFileSync(process.argv[2]||new URL('../../dist/sections.bin',import.meta.url),payload)
