// Storrow's two shallow cut-and-cover structures share the city's actual
// grade. Remove the ramp openings from the surface mesh, then sweep the
// roadway, walls and ceiling along the alignments used for tire contact.
import {course} from './course.js'
import {clamp} from './roads.js'
import {profile} from './decks.js'

const {abs,min,max,hypot}=Math
const start=[-321.2,-54.8],west=[-211.8,-94.8],fork=[-89.8,-142]
const north=[141.4,-254.8],top=[167.56,-319.726],out=[78.97,-201.794]
const branch=[[-59.6,-158.3],[-49.3,-164.1],[-40,-169],[-30.8,-173.3],[-20.8,-177.5],[81.2,-214.5],[95.9,-220],[105.8,-224.2],[114.4,-228.5],[123.2,-234.2],[127.9,-238.4],[131.7,-242.4],[137.6,-249.6]]
const trunk=[start,west,[-127.5,-125.9],[-114.7,-131.2],[-103.5,-135.8],fork,...branch,north,[148.9,-267.6],[154.2,-279],top]
const turnout=course(trunk),junction=turnout.project(...fork).d
// Pull the ramp off the right-hand side in the widened part of the tunnel.
// Draw the open chamber as one road before the triangular nose.
const gore=junction+51.721,offset=d=>clamp((d-junction)*.159,0,8.224)
const split=[fork,...[12,24,35,44,51.721].map(d=>{
 const p=turnout.sample(junction+d,offset(junction+d),6)
 return [p.x,p.z]
}),[-28.6,-164.49],[4.5,-176.4],out]
const berkStart=[34.663,-177.128],berkEnd=[169.908,-295.824]
const berk=[berkStart,[92.7,-197.8],[99.1,-200.1],[104.6,-202.3],[112.4,-206.1],[120.2,-210.2],[126.7,-214.6],[133,-219.8],[138.6,-225.8],[144,-232.8],[153.3,-246.4],[158.6,-256.1],[165.2,-273.3],berkEnd]
export function restoreTunnel(data){
 const r=data.roads
 if(r[10906]?.p.at(-1)[0]!==-211.8)return
 const add=(p,w,n,cut=0)=>r.push({p,w,n,o:1,t:'motorway',b:0,cut})
 r[10906].p.pop()
 r[10912].p=[top,[181.1,-361]]
 r[10335].p=[out,...r[10335].p.slice(1)]
 r[10330].p=[berkEnd,[174.5,-317.8],[181.1,-361]]
 add(trunk.slice(0,6),10.176,'Storrow Drive',1)
 add(trunk.slice(5),10.176,'Storrow Drive',1)
 add(split,5.922,'Arlington Street Exit',2)
 add([[-4.2,-148.1],[-3.3,-154.5],[-1.4,-159.1],[1.4,-163.2],[5,-166.1],[9.8,-168.2],berkStart],5.734,'Berkeley Street Ramp')
 add(berk,5.734,'Berkeley Street Underpass',3)
}
// Convex difference. Keep each outside piece. Only the surviving portion
// on the inside of this plane continues to the next edge.
function subtract(face,cut,keep){
 let q=face
 for(const edge of cut.edges){
  const inside=[],outside=[]
  let a=q.at(-1),u=edge(a)
  for(const b of q){
   const v=edge(b)
   if((u<0)!==(v<0)){
    const t=u/(u-v),p=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
    inside.push(p);outside.push(p)
   }
   ;(v>=0?inside:outside).push(b)
   a=b;u=v
  }
  if(outside.length>=3)keep.push(outside)
  if(inside.length<3)return
  q=inside
 }
}
export function aperture(p){
 const xx=p.map(a=>a.x),zz=p.map(a=>a.z)
 const edges=p.map(({x,z},i)=>{
  const {x:X,z:Z}=p[(i+1)%4]
  return ([a,b])=>(X-x)*(b-z)-(Z-z)*(a-x)
 })
 return {l:min(...xx),r:max(...xx),t:min(...zz),b:max(...zz),edges}
}
export function roofOpenings(cuts){
 const x0=min(...cuts.map(p=>p.l)),x1=max(...cuts.map(p=>p.r))
 const z0=min(...cuts.map(p=>p.t)),z1=max(...cuts.map(p=>p.b))
 return ({arr:a,idx,uv},id)=>{
  const result=[]
  const box=id==='stone'||id==='lawn',texture=id==='stone'?12:6
  for(let i=0;i<idx.length;i+=3){
   const m=idx[i],n=idx[i+1],o=idx[i+2],A=m*3,C=n*3,D=o*3
   const l=min(a[A],a[C],a[D]),r=max(a[A],a[C],a[D])
   if(l>x1||r<x0){result.push(m,n,o);continue}
   const t=min(a[A+2],a[C+2],a[D+2]),b=max(a[A+2],a[C+2],a[D+2])
   if(b<z0||t>z1){result.push(m,n,o);continue}
   let faces
   for(const cut of cuts){
    if(cut.r<l||cut.l>r||cut.b<t||cut.t>b)continue
    const pieces=[]
    for(const face of faces||[[[a[A],a[A+2]],[a[C],a[C+2]],[a[D],a[D+2]]]])subtract(face,cut,pieces)
    faces=pieces
    if(!faces.length)break
   }
   if(!faces){result.push(m,n,o);continue}
   for(const face of faces){
    const k=a.length/3
    for(const [x,z] of face){
     a.push(x,a[A+1],z)
     if(box)uv.push(x/texture,z/texture)
    }
    for(let j=2;j<face.length;j++)result.push(k,k+j-1,k+j)
   }
  }
  return result
 }
}
const key=(x,z)=>x>=-331&&x<=186&&z>=-328&&z<=-44
function lane(g,p,w,F,C,id){
 const line=course(p),L=line.length
 const entrance=F&&line.project(...F).d,exit=line.project(...C).d
 const bottom=-3.911
 const h=d=>{
  const s=line.sample(d),dist=g.height(s.x,s.z)
  if(entrance&&d<entrance)return profile([[0,dist],[entrance,bottom]],d)
  if(d>exit)return profile([[exit,bottom],[L,dist]],d)
  return bottom
 }
 const start=id===2?line.project(...split[5]).d:0
 const edge=(d,side)=>id===1&&side>0&&d>junction-57&&d<gore-.001?
    w+(8.224+2.961-w)*((d-junction+57)/108.721)**1.63:w
 return {...line,h,w,id,start,edge,entrance,exit}
}
function at(lane,d,s,extra=0){
 return lane.sample(d,s*(lane.w+extra),5.6)
}
export function storrowTrench(g){
 const segments=g.segments.filter(s=>s.road.cut)
 if(!segments.length)return
 const main=lane(g,trunk,5.088,west,north,1)
 const exit=lane(g,split,2.961,null,[4.5,-176.4],2)
 const ramp=lane(g,berk,2.867,[112.4,-206.1],[144,-232.8],3)
 const lines=[main,exit,ramp],cuts=[]
 for(const s of lines){
  for(const [f,l] of [[0,s.entrance],[s.exit,s.length]]){
   if(!l)continue
   const points=[f,...s.points.map(p=>p.d).filter(d=>d>f+.024&&d<l-.024),l]
   for(let j=1;j<points.length;j++){
    const a=points[j-1]+(j===1?.057:0),b=points[j]-(j===points.length-1?.057:0)
    cuts.push(aperture([at(s,a,-1,.232),at(s,b,-1,.232),at(s,b,1,.232),at(s,a,1,.232)]))
   }
  }
 }
 function locate(x,z){
  let best
  for(const s of lines){
   const p=s.project(x,z)
   if(p.d<s.start-.01)continue
   if(best&&best.distance-best.s.w<p.distance-s.w)continue
   best={...p,s}
  }
  return best
 }
 const height=(x,z)=>{
  if(!key(x,z))return g.height(x,z)
  const p=locate(x,z)
  if(p.distance>8&&p.d<junction||p.distance>13)return g.height(x,z)
  const s=p.s,top=g.height(x,z)
  if(s.entrance&&p.d<.012||s.length-p.d<.012)return top
  // On the outer edge of a bend a nearest-segment projection can jump
  // across the corner. Solve in the same averaged frame as the road strip.
  let d=p.d
  for(let i=0;i<2;i++){
   const a=s.sample(d,0,5.6)
   d=clamp(d+(x-a.x)*a.dx+(z-a.z)*a.dz,0,s.length)
  }
  const blend=clamp(min(s.entrance?d:100,s.length-d)/5,0,1)
  return top+(s.h(d)-top)*blend
 }
 function test(x,z,r,ground){
  if(!key(x,z))return
  let on=false
  for(const s of lines){
   const p=s.project(x,z)
   if(p.distance>s.w+8||p.d<s.start-.108)continue
   const w=s.edge(p.d,p.side),margin=w-p.distance
   const low=s.entrance&&p.d<=s.entrance+.08||p.d>s.exit-.08
   const d=min(s.length-p.d,s.entrance?p.d:Infinity)
   if(d<.101&&p.distance<w+r) return
   if(ground){
    if(!low)continue
    // Leave enough space for a rental box to straddle the lip before
    // its centre of mass changes level.
    if(d>Math.max(3.422,(g.player?.halfLength||0)+.32)&&margin>=-r-.48)return true
    continue
   }
   if(margin>=r+.185)return false
   if(margin>=-r-1.87)on=true
  }
  return on||undefined
 }
 const deck={name:'Storrow Drive',trench:true,lines,gore,junction,locate,height,contains:(x,z,m)=>test(x,z,-m,false)!=null}
 for(const s of segments)s.bridge=deck
 const oldStep=g.driveLevel,oldWall=g.deckWall,oldClear=g.clearFixture,oldView=g.viewHeight
 g.trench=deck
 g.cutTerrain=roofOpenings(cuts)
 g.clearFixture=(x,z)=>oldClear?.(x,z)||key(x,z)&&lines.some(s=>s.project(x,z).distance<s.w+2.34)
 g.deckWall=(x,z,r,b)=>{
  if(b===deck)return test(x,z,r,false)
  if(!b&&test(x,z,r,true))return true
  return oldWall(x,z,r,b)
 }
 g.driveLevel=p=>{
  const {x,z}=p
  if(!g.under&&key(x,z)&&(!g.over||g.over===deck)){
   const a=locate(x,z),s=a.s,d=min(s.length-a.d,s.entrance?a.d:100)
   if(d>.022&&(g.over===deck||d<1.317&&a.distance<s.w-.176)){
    g.over=deck;g.driveHeight=height
    return
   }
  }
  if(g.over===deck)g.over=null
  oldStep(p)
 }
 g.viewHeight=(x,z)=>{
  if(key(x,z)){
   const a=locate(x,z),s=a.s
   if(a.distance<s.w-.212&&(s.entrance&&a.d<s.entrance||a.d>s.exit))return height(x,z)
  }
  return oldView(x,z)
 }
 g.submerged=(x,z,extra=0)=>{
  if(g.over!==deck)return false
  const a=locate(x,z),s=a.s
  return (!s.entrance||a.d>s.entrance-extra)&&a.d<s.exit+extra
 }
 return deck
}
