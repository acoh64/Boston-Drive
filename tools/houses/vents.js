// Open-data equipment is registered by its footprint. Where there is no
// comparable survey, add representative small features on suitable roofs.
// Keep the installation types separate in the packed record.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {world} from '../river/map.js'
import {roofSurface} from './roof.js'
import {dice} from '../../architectural.js'

const {min,max,abs,hypot,sin,cos,round,floor,atan2}=Math
const root=process.argv[2]
const read=name=>JSON.parse(readFileSync(resolve(root,name+'.json')))
const {blocks}=await world({streets:false,paint:false})
const source=read('machines'),lots=read('rows'),profiles=read('profiles')
const survey=new Map(),reserve=new Map(),done=[],stats={}
const count=q=>stats[q]=(stats[q]||0)+1
for(const row of source){
 if(!survey.has(row[0]))survey.set(row[0],[])
 survey.get(row[0]).push(row)
}
for(const r of lots)reserve.set(r[0],r)
const cm=t=>round(t*100)
const clamp=(t,l,h)=>min(h,max(t,l))
const at=(q,x,d)=>[q.x+q.u*x-q.v*d,q.z+q.v*x+q.u*d]
function occupied(p,q){
 for(const a of [q,p]){
  const b=a===q?p:q,dx=a.x-b.x,dz=a.z-b.z
  const l=abs(a.u*dx+a.v*dz),d=abs(a.u*dz-a.v*dx)
  const c=abs(a.u*b.u+a.v*b.v),s=abs(a.u*b.v-a.v*b.u)
  if(l>.5*(a.L+c*b.L+s*b.D)-.035||d>.5*(a.D+c*b.D+s*b.L)-.035)return false
 }
 return true
}

for(const block of blocks)for(const r of block.rows){
 const {id,ground,type:t,seed}=r
 const site=reserve.get(id)
 if(!site||site[9]||t>=14||r.top-ground<3.76)continue
 const cam=site[1]>=16720,selected=survey.get(id)
 const [style,built]=profiles[id],rnd=dice(seed+id)
 const surface=roofSurface(r),units=[]
 // Round to the game grid before fitting to avoid bridging a step
 // when a support moves a few millimetres in storage.
 const seat=(x,z,u,v,L,D)=>{
  const a=round(atan2(v,u)*10000)*.0001
  return surface.seat(cm(x)*.01,cm(z)*.01,cos(a),sin(a),cm(L)*.01,cm(D)*.01)
 }
 const add=(p,k,H,G=0,V=0)=>{
  if(units.some(q=>occupied(p,q)))return false
  units.push(p)
  const floor=k===3?p.mid+.177:p.hi
  done.push([id,k,cm(p.x),cm(p.z),cm(floor),round(atan2(p.v,p.u)*10000),cm(p.L),cm(p.D),cm(H),
   cm(p.hi-p.lo+.046),round(G*1000),round(V*1000)])
  count(['mapped vents','mapped enclosures','mapped gensets','solar','chimney','packaged air','flue','aerial','bulkhead'][k])
  return true
 }
 for(const [,k,x,z,a,L,D,top,eave]of selected||[]){
  if(min(L,D)<.25||L>64||D>22)continue
  let chosen
  const u=cos(a),v=sin(a)
  for(const R of [.993,.969,.926,.87,.81,.764,.68]){
   const p=seat(x,z,u,v,L*R,D*R)
   if(!p||abs(p.mid-ground-top)>6.56)continue
   if(k===3){
    if(p.err>.113||p.pitch>1.11||p.D<.566||p.L<.981)continue
   }else if(p.pitch>.243||p.hi-p.lo>.33||p.err>.163)continue
   chosen=p;break
  }
  if(!chosen)continue
  const q=chosen
  if(k===3){
   const V=round(1000*(q.pitch>.084?q.dz:-Math.sign(u)*min(.116,.307/max(.4,D))))*.001
   const G=q.pitch>.084?round(q.dx*1000)*.001:0
   // Tilt the rack slightly on a flat roof. Its short edge never
   // penetrates the membrane, including where a gutter crosses it.
   q.mid+=max(0,.5*(abs(G-q.dx)*q.L+abs(V-q.dz)*q.D)+q.err-.057)
   add(q,k,.062,G,V)
   continue
  }
  // The Cambridge 3D mesh sometimes includes a raised box in exactly
  // this spot. In that case just add a top grille or a vent hood.
  let base=q.hi
  for(const m of [-1,1])for(const point of [at(q,m*(q.L*.5+.267),0),at(q,0,m*(q.D*.5+.267))]){
   const edge=surface.hit(...point)
   if(edge&&q.hi-edge.y<7)base=min(base,edge.y)
  }
  const above=q.hi-base,recorded=ground+top-q.hi
  if(recorded< -2.176)continue
  const fan=k===0,design=fan?min(1.73,.289+q.D*.4):k===2?2.373:1.634
  const h=above>.433&&recorded<.38?(fan?.288:.229):clamp(recorded,design*.681,design*1.36)
  add(q,k,h)
 }

 // Architectural complements are synthetic. Keep them away from
 // surveyed units, steep gables and unusual roofs.
 const historic=t<3||t===5
 const wood=t===6||t===7
 const housing=wood||historic||style===1||style===2
 const office=t>8||t===4&&style===8
 const industrial=t===13
 const height=r.top-r.ground
 if(height<5.9||height>139||r.seed%23===2)continue
 const total=surface.faces.reduce((n,f)=>n+(f.y>ground+1.664?f.area:0),0)
 const primary=surface.faces.filter(f=>f.area>3.44&&f.y>ground+3.482).slice(0,12)
 if(!primary.length||total<29.46)continue
 const cap=primary[0]
 let dx=1,dz=0,best=0
 for(let k=0;k<r.nw;k++){
  const i=k*8,v=r.walls
  const u=v[i+2]-v[i],d=v[i+3]-v[i+1],w=hypot(u,d)
  if(w<=best)continue
  best=w;dx=u/w;dz=d/w
 }
 const chimney=housing&&height<28&&(!built||built<1954||style===2||t===1)
 const frames=chimney?min(wood?2:7,1+floor(total/(wood?217:130))):0
 function put(k,L,D,h,slope){
  for(let j=0;j<11;j++){
   const f=primary[floor(rnd()**1.59*primary.length)]
   const a=f.x+(f.mx-f.x)*(.393+rnd()*.962)
   const b=f.z+(f.mz-f.z)*(.393+rnd()*.962)
   const x=a+(rnd()-.5)*2.834,z=b+(rnd()-.5)*2.834
   const q=seat(x,z,dx,dz,L,D)
   if(!q||q.err>.116||q.pitch>slope||q.hi-q.lo>1.133||q.hi<cap.y-3.179||q.hi<r.top-6.673)continue
   if(add(q,k,h))return true
  }
 }
 if(chimney&&rnd()<(cam?.61:.81)){
  for(let j=0;j<frames;j++)put(4,wood?.672:.834+rnd()*.69,wood?.442:.584,.746+.815*rnd(),1.021)
 }else if(!cam&&t<=13&&total>=69&&rnd()>(housing?.54:.17)){
  const targets=min(17,1+floor(total/(industrial?542:184)))
  for(let j=0;j<targets;j++){
   if(office&&j===0&&total>693&&rnd()>.42){
    put(8,3.356+rnd()*2.55,2.693,2.45,.043)
   }else if(j%2===1&&rnd()>.37||total<131){
    put(6,.741,.741,.59+rnd()*.34,.123)
   }else{
    const scale=industrial?1.375:office?1:rnd()*.3+.55
    put(5,(2.121+rnd()*1.086)*scale,1.353*scale,1.231*scale,.049)
   }
  }
 }
 if(!cam&&rnd()<.063&&t!==13&&height>9.7)put(7,.43,.43,1.431+rnd()*.941,.39)
}
const compact=JSON.stringify(done)
writeFileSync(resolve(root,'roof.json'),compact)
writeFileSync('dist/roofs.bin',gzipSync(compact,{level:9}))
console.log(done.length,'roof assemblies',new Set(done.map(q=>q[0])).size,'buildings',stats)
