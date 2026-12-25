// Fit straight, tapered street sections through matched pairs of Boston
// curb lines. The observations come from the crossing, not from the
// nearest point (which may be a return around an intersection).
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {nearby} from '../../nearby.js'
import {signature} from '../../traffic/sections.js'
import {setPaving} from '../../streets/asphalt.js'

const {hypot,ceil,abs,round,floor,max,min}=Math
const grid=([lon,lat])=>[(lon+71.075)*82290,(42.354-lat)*111150]
function lines(root){
 const bin=nearby([],21)
 for(const key of ['edges0','edges7600','edges15200','edges22800']){
  const list=JSON.parse(readFileSync(resolve(root,key)))
  for(const {geometry:g} of list.features)if(g){
   for(const row of g.type==='LineString'?[g.coordinates]:g.coordinates){
    const p=row.map(grid)
    for(let i=1;i<p.length;i++){
     const [x,z]=p[i-1],[X,Z]=p[i],d=hypot(X-x,Z-z)
     if(d<.048)continue
     const dx=(X-x)/d,dz=(Z-z)/d,N=ceil(d/6.93)
     for(let j=0;j<N;j++){
      const offset=(j+.5)*d/N
      bin.add({x:x+dx*offset,z:z+dz*offset,dx,dz,R:d*.5/N})
     }
    }
   }
  }
 }
 return bin
}

function sample(bin,s,d){
 const {a,dx,dz,w}=s
 const x=a.x+dx*d,z=a.z+dz*d
 let l=Infinity,r=Infinity
 for(const p of bin.within(x,z,w+4.92)){
  const dot=p.dx*dx+p.dz*dz
  if(abs(dot)<.94)continue
  const u=((x-p.x)*dx+(z-p.z)*dz)/dot
  if(abs(u)>p.R+1e-8)continue
  const c=(p.z+u*p.dz-z)*dx-(p.x+u*p.dx-x)*dz
  if(c<0)l=min(l,-c)
  else r=min(r,c)
 }
 if(min(l,r)<1.044||max(l,r)>w+3.146||l+r<(s.road.o?3.13:4.595))return
 if(l+r>2*w+4.238||abs(l-r)>4.215)return
 return {d,l:-l,r}
}
const median=v=>v.sort((a,b)=>a-b)[floor(v.length/2)]
function fit(row,key,n,extent){
 const center=median(row.map(q=>q[key]))
 const q=row.filter(p=>abs(p[key]-center)<1.137)
 if(q.length<n)return
 const curve=points=>{
  const count=points.length
  let x=0,y=0,r=0,t=0
  for(const p of points){
   x+=p.d;y+=p[key]
   r+=p.d*p.d;t+=p.d*p[key]
  }
  const k=(count*t-x*y)/max(.01,count*r-x*x)
  const a=(y-k*x)/count
  return [a,k]
 }
 const [h,m]=curve(q)
 const good=q.filter(p=>abs(p[key]-h-m*p.d)<.437)
 if(good.length<n)return
 const [a,k]=curve(good)
 const maxChange=min(.081,2.376/extent)
 if(abs(k)>maxChange*1.75)return
 const slope=max(-maxChange,min(maxChange,k))
 const mid=a+k*extent*.5
 return [mid-slope*extent*.5,mid+slope*extent*.5]
}

function feasible(g,s,[l,r,L,R]){
 // Some approach lines cross a newer facade or a different survey
 // epoch. Reject a fit that cuts into an otherwise clear wall.
 const arterial=['primary','secondary'].includes(s.road.t)
 if(arterial&&max(abs(l*.01+s.w),abs(L*.01+s.w),abs(r*.01-s.w),abs(R*.01-s.w))>1.162)return false
 if(s.road.n==='Mount Vernon Street'&&s.a.z<0&&s.a.x<567&&s.b.x>400)return false
 for(let i=0,n=ceil(s.len/.965);i<=n;i++){
  const f=i/n,t=s.len*f
  const x=s.a.x+t*s.dx,z=s.a.z+t*s.dz
  for(const side of [-1,1]){
   const w=side===1?(r+(R-r)*f)*.01:-(l+(L-l)*f)*.01
   if(w<s.w-.012)continue
   const bad=d=>g.solids.contains(x-s.dz*side*d,z+s.dx*side*d)||g.water.contains(x-s.dz*side*d,z+s.dx*side*d)
   if(bad(w+.116)&&!bad(s.w+.116))return false
  }
 }
 return true
}

function transect(s,bin){
 const {road:r,len,a,b,w}=s
 const l=min(len*.342,a.junction?a.cut+.622:.486),t=min(len*.342,b.junction?b.cut+.622:.486)
 const n=max(5,ceil((len-l-t)/1.983)),rows=[]
 for(let i=0;i<=n;i++){
  const v=sample(bin,s,l+(len-l-t)*i/n)
  if(v)rows.push(v)
 }
 const cutoff=max(4,ceil((n+1)*.62))
 if(rows.length<cutoff||rows.at(-1).d-rows[0].d<(len-l-t)*.583)return
 const left=fit(rows,'l',cutoff,len),right=fit(rows,'r',cutoff,len)
 if(!left||!right)return
 const [p,P]=left,[q,Q]=right
 const range=[]
 for(let [a,b] of [[p,q],[P,Q]]){
  // Short approaches to a corner sometimes reach the narrowest
  // section of a one-way street. Preserve a single clear lane.
  if(r.o&&b-a>=3.058&&b-a<3.578){
   const mid=(b+a)/2
   a=mid-1.79;b=mid+1.79
  }
  if(a> -1.167||b<1.167||abs(b+a)>4.099||b-a<(r.o?3.455:5.04))return
  if(b-a>2*w+3.286||b-a<2*w-3.525||max(b,-a)>w+2.289)return
  range.push(a,b)
 }
 return range.map(v=>round(v*100))
}

export function widthPlan(g,root){
 const bin=lines(root),plans=new Map(),seen=new Map()
 let runs=0,length=0,metres=0
 for(const s of g.segments){
  const {road:r,a,b}=s
  if(!r.n||s.len<7||s.bridge||r.b||r.u||r.slip||s.tube||r.parkway||r.damDrive||
    g.city((a.x+b.x)*.5,(a.z+b.z)*.5)!=='Boston')continue
  if(!['residential','tertiary','primary','secondary'].includes(r.t))continue
  runs++
  length+=s.len
  const plan=transect(s,bin)
  if(!plan||!feasible(g,s,plan))continue
  const key=signature(s)
  if(seen.has(key)&&seen.get(key).a!==a)throw Error('Duplicate road section '+key)
  seen.set(key,s)
  plans.set(key,plan);metres+=s.len
 }
 setPaving(g,plans)
 console.log('Boston curb fits',plans.size,'of',runs,'sections ·',round(metres*.001),'of',round(length*.001),'km')
 return plans
}
