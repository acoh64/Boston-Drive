import * as T from 'three'
import {parkPaths,parkBenches,treeSurvey,riverBank,parkLamps} from './riverSurvey.js'
import {batch,dice} from './architectural.js'
import {site,areaDetail,bench} from './publicWorks.js'
import {nearby} from './nearby.js'
import {course} from './course.js'
import {clamp} from './roads.js'
import {panelAtlas} from './panels.js'
import {lamp} from './spans.js'

const {abs,hypot,min,max,sin,cos,PI,ceil}=Math
const green=0x2b4943
// Replace the simplified game trails beside the Charles. The two main shared
// use paths remain connected chains for joggers and bike riders.
export function promenades(data,g){
 const poly=data.parks[1064]
 function inPark(x,z){
  if(x< -2922||x>435||z< -1198||z>384)return false
  let inside=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [a,b]=poly[j],[c,d]=poly[i]
   if(b>z!==d>z&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
  }
  return inside
 }
 const patch=(x,z)=>inPark(x,z)||z<-1148&&z> -1379&&x>283&&x<477-(z+1314)*.364||x>=174&&x<302&&z<-635&&z> -788&&x<242-(z+705)*.79
 const sample=nearby([],12),keep=new Map(),all=[]
 data.paths=data.paths.filter(p=>{
  const [x,z]=p[0],[X,Z]=p.at(-1)
  return !patch((x+X)/2,(z+Z)/2)&&!(patch(x,z)&&patch(X,Z))
 })
 for(const [i,k,w,pts] of parkPaths){
  if(i===1293720483||i===114011283)continue
  const q=pts.slice()
  q.asphalt=k!==2;q.width=w
  data.paths.push(q)
  const path=course(q)
  keep.set(i,q)
  for(let d=0;d<=path.length;d+=1.216)sample.add({...path.sample(d),w:w*.5})
  all.push({i,path,kind:k,w})
 }
 const bike=[1084266785,1115824699,1117419503,1115824698,1117419501,1117419502,1115824695,1115824694,150052469,304374267]
 const main=course(bike.flatMap(i=>keep.get(i)))
 const shore=riverBank.map(p=>course(p))
 const lines=nearby([],28)
 for(const line of shore)for(let d=0;d<line.length;d+=4.977)lines.add({...line.sample(d),line})
 function close(bank,x,z,r){
  let hit,best=r*r
  for(const a of bank.within(x,z,r)){
   const l=(a.x-x)**2+(a.z-z)**2
   if(l<best){hit=a;best=l}
  }
  return hit
 }
 g.esplanade={main,all,shore,inPark,patch,
  path:(x,z,r=12)=>close(sample,x,z,r),
  water:(x,z,r=138)=>close(lines,x,z,r)}
}
function fixtures(scene,g,mat){
 const {path,water,patch}=g.esplanade
 const old=g.clearFixture
 // Preserve clearances and unique forecourts before suppressing generic
 // street furniture inside the park.
 const allowed=(x,z,w)=>!old?.(x,z)&&!g.water.contains(x,z)&&!g.solids.contains(x,z)&&!g.onRoad(x,z,w)
 const random=dice(5577)
 const palette=[0x8cb066,0xa7b951,0x739b4b,0x678c42,0xe3b452,0xd3862c,0xb45c32,0x868c4b,0xb7be5b]
 const ok=(x,z,buffer)=>{
  const a=path(x,z,4)
  return !a||hypot(a.x-x,a.z-z)>a.w+buffer
 }
 const planted=g.planted??=[]
 const seats=[],posts=[],used=nearby([],4)
 for(const [x,z] of parkBenches){
  if(!allowed(x,z,.25)||!ok(x,z,-.64)||!used.within(x,z,1.638).next().done)continue
  const a=path(x,z,13),b=water(x,z)
  if(!a)continue
  const {dx,dz}=a
  let side=(a.z-z)*dx-(a.x-x)*dz
  if(b&&hypot(x-b.x,z-b.z)<29)side=(b.z-z)*dx-(b.x-x)*dz
  const s=Math.sign(side||1)
  seats.push({x,z,u:s*dx,v:s*dz});used.add({x,z});g.addPost(x,z,.411)
 }
 for(const [x,z] of parkLamps){
  if(!allowed(x,z,.1)||!ok(x,z,-.06)||!used.within(x,z,1).next().done)continue
  const a=path(x,z,19)
  let sign=1
  if(a)sign=(a.z-z)*a.dx-(a.x-x)*a.dz>0?1:-1
  const u=a?a.dx*sign:1,v=a?a.dz*sign:0
  const y=g.height(x,z)
  posts.push({x,z,u,v});used.add({x,z});g.addPost(x,z,.096)
  lamp(scene,[x-v*.99,y+5.44,z+u*.99],.858,0xffda9d,y)
 }
 for(const [x,z] of treeSurvey){
  if(!allowed(x,z,.2)||!ok(x,z,.17)||!used.within(x,z,1.22).next().done)continue
  const s=.818+random()**.689*.786
  const c=palette[Math.floor(random()*palette.length)]
  planted.push({x,z,s,a:random()*2*PI,c,park:true});used.add({x,z})
 }
 // Instancing avoids repeating every slat and bolt down the length of the river.
 const p=batch(T,mat),f=p.frame(0,0)
 f.lathe(0,0,[[.193,-.25],[.194,.164],[.141,.208],[.14,.628],[.101,.749],[.091,1.078],[.068,1.126],[.057,5.635]],green,9)
 f.block(0,5.552,.577,.119,.081,1.245,green)
 f.beam([0,5.193,0],[0,5.55,.811],.044,green,6)
 f.block(0,5.484,1.141,.406,.191,.826,0x253837)
 f.block(0,5.449,1.141,.344,.048,.697,0xffe3b2,16)
 const b=batch(T,mat)
 bench(b.frame(0,0),0,0,1.89,0x426049,0x213c36)
 for(const [list,master] of [[posts,p.mesh('Promenade lights')],[seats,b.mesh('Riverside benches')]]){
  const bins=new Map()
  for(const q of list){
   const i=Math.floor(q.x/400)*100+Math.floor(q.z/400)
   if(!bins.has(i))bins.set(i,[])
   bins.get(i).push(q)
  }
  const m=new T.Matrix4()
  for(const bin of bins.values()){
   const o=new T.InstancedMesh(master.geometry,mat,bin.length)
   o.name=master.name;o.castShadow=o.receiveShadow=true
   bin.forEach(({x,z,u,v},i)=>o.setMatrixAt(i,m.makeRotationY(-Math.atan2(v,u)).setPosition(x,g.height(x,z),z)))
   o.computeBoundingSphere()
   scene.add(o)
  }
 }
 g.clearFixture=(x,z)=>old?.(x,z)||patch(x,z)
}
// A keyed ring of wedge-shaped stones follows the intrados. The two
// original west spans have wider shoulder stones and painted iron pickets.
function lagoon(B,S,art,b){
 const west=b.w>2.2
 const {length:L,w}=b
 const q=b.sample(0)
 const f=B.frame(q.x,q.z,q.dx,q.dz)
 const p=(d,y,z)=>f.p(d,y,z)
 const start=west?.228:.202
 const arch=t=>-.224+(b.y(L*.5)-.347)*Math.sqrt(max(0,1-((t-.5)/(.5-start))**2))
 const bars=art.plate('lagoon',327,165,c=>{
  c.fillStyle=west?'#293934':'#344641'
  for(let i=0;i<14;i++)c.fillRect((i+.5)*327/14-1.65,0,3.3,165)
  c.fillRect(0,0,327,6);c.fillRect(0,143,327,6)
 })
 const stone=west?0x9a8e7f:0xa19582,r=dice((q.x*716)|0)
 const n=70
 for(let j=0;j<n;j++){
  const c=j/n,C=(j+1)/n,d=L*c,D=L*C,Y=b.y(d),H=b.y(D),a=arch(c),A=arch(C)
  B.poly([p(d,Y,-w),p(d,Y,w),p(D,H,w),p(D,H,-w)],0xb8b1a5,4,[0,0,0,1.8,.12,1.8,.12,0])
  B.poly([p(d,a,w),p(d,a,-w),p(D,A,-w),p(D,A,w)],0x796f67,5)
  for(const s of [-1,1]){
   const l=s*w
   B.poly([p(d,a,l),p(D,A,l),p(D,H,l),p(d,Y,l)],stone,5,[d/2,a/2,D/2,A/2,D/2,H/2,d/2,Y/2])
   const z=l+.056*s
   B.poly([p(d,a,z),p(D,A,z),p(D,min(H,A+.327),z),p(d,min(Y,a+.327),z)],0xc1af97,4,null,.674+r()*.291)
   B.poly([p(d,a,l),p(d,a,z),p(D,A,z),p(D,A,l)],0x5f5147)
   if(j%5===0){
    const e=(j+5)*L/n,Z=b.y(e),W=l-.138*s
    f.block(d,Y-.083,W,.096,1.294,.103,green)
    f.block(d,Y-.094,W,.191,.26,.191,green)
    f.beam([d,Y+1.168,W],[e,Z+1.168,W],.049,green,7)
    bars.face([p(d,Y+.151,W),p(e,Z+.151,W),p(e,Z+1.169,W),p(d,Y+1.169,W)])
    f.beam([d,Y+.062,l-.09*s],[e,Z+.062,l-.09*s],.108,0xcebeab,5)
   }
  }
 }
 for(const d of [0,L])for(const s of [-1,1]){
  const l=s*(w+.037)
  f.block(d,b.y(d)-.414,l,.51,1.519,.533,stone,5)
  f.block(d,b.y(d)+1.095,l,.628,.163,.634,0xd6c7ad,4)
  if(q.x>30&&d===L)f.lathe(d,l,[[.238,1.579],[.328,1.731],[.198,1.856],[.396,2.009],[.476,2.443],[.394,2.668],[.514,2.779],[.498,2.863],[.024,2.859]],stone,16)
 }
}

import {jets} from './spray.js'
// The park's mapped shore is used for both the water and the retaining lip.
// Darker wet stone sits along the waterline, with reeds on the soft banks.
function shoreline(g,pieces,bin){
 const r=dice(9301)
 const rocks=[0x776c60,0x898576,0x857669,0xa09786,0x9b8d7e]
 for(const [j,b] of g.esplanade.shore.entries()){
  const {points}=b
  for(let k=0;k<points.length-1;k++){
   const {x,z,dx,dz,len}=points[k],n=ceil(len/2.124)
   if(!len)continue
   const back=g.water.contains(x+len*.5*dx-.772*dz,z+len*.5*dz+.772*dx)?-1:1
   const hold=j===1&&x< -479||j===0&&x< -433&&x> -846
   for(let i=0;i<n;i++){
    const t=i*len/n,p=x+t*dx,q=z+t*dz
    const {B}=bin(p,q)
    const y=g.height(p,q),w=len/n
    const f=B.frame(p,q,dx,dz,y)
    const h=g.height(p+dx*w,q+dz*w)-y,top=.154+r()*.034
    function stone(a,c,u,v,col,lit){
     B.poly([f.p(0,c,a*back),f.p(w,h+c,a*back),f.p(w,h+v,u*back),f.p(0,v,u*back)],col,4,[0,0,w*.53,0,w*.53,.51,0,.51],lit)
    }
    if(hold){
     stone(-.129,-.176,-.129,top,0x8c8076,.822)
     stone(-.143,top,.36,top,0xb3a99a,.9+r()*.26)
     stone(.35,top,.456,-.132,0xae9c87,1)
     f.block(.011,.055,.11*back,.017,.134,.513,0x736f64)
    }else{
     stone(-.193,-.089,.584,.047,0x767663,.78+r()*.239)
     const submerged=rocks[(r()*rocks.length)|0]
     const a=f.p(-.1,-.163,-.224*back),c=f.p(w+.08,h-.127,-.27*back)
     const m=f.p(w*.76,.063+r()*.116,-.129*back),e=f.p(w*.253,h+.115,-.069*back)
     B.poly([a,c,m,e],submerged,4)
     B.poly([m,e,f.p(0,.037,.612*back),f.p(w,h-.09,.57*back)],rocks[(r()*rocks.length)|0],4)
     if(r()<.52&&j<2){
      const bridge=g.trails.some(t=>t.style==='lagoon'&&t.near(p,q,4)&&t.project(p,q).distance<t.w+1.22)
      if(!bridge)for(let l=0;l<7;l++){
       const a=r()*w,b=(r()*.724+.124)*back,u=.136+r()*.59
       B.poly([f.p(a,-.093,b),f.p(a+.144,-.013,b+.078),f.p(a+.87*(r()-.5),u,b+.686*(r()-.5))],r()>.5?0x808840:0x9c9c48,0,null,[.54,.73,1])
      }
     }
    }
   }
  }
 }
 const {B,group}=bin(-391,-110)
 const f=B.frame(-390.6,-109.7),y=g.height(-390.6,-109.7)-.02
 f.lathe(0,0,[[.715,y-.113],[.734,y+.112],[.631,y+.179],[0,y+.158]],0x263934,18)
 jets(group,[[-390.6,y+.129,-109.7,5.851,2.371,3742],[-390.6,y+.125,-109.7,3.73,4.22,2184]])
}
export function esplanade(scene,g,mat){
 const bins=new Map()
 function bin(x,z){
  const i=Math.floor(x/355),j=Math.floor(z/355),id=i*100+j
  if(!bins.has(id)){
   const B=batch(T,mat),S=site(B,g,0,0)
   bins.set(id,{B,S,x:(i+.5)*355,z:(j+.5)*355,art:panelAtlas(512,{lit:true}),group:new T.Group()})
  }
  return bins.get(id)
 }
 fixtures(scene,g,mat)
 for(const b of g.trails){
  if(b.style!=='lagoon')continue
  const a=b.points[0],{B,S,art}=bin(a.x,a.z)
  lagoon(B,S,art,b)
 }
 shoreline(g,bins,bin)
 for(const {B,group,art,x,z} of bins.values()){
  group.add(B.mesh('Esplanade stonework and shoreline'))
  art.finish(group,'Lagoon islands')
  areaDetail(scene,'The Esplanade',x,z,620,group)
 }
}
