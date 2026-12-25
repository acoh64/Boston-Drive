import * as T from 'three'
import {air} from '../../atmosphere.js'
import {batch} from '../../architectural.js'
import {random} from '../../roads.js'
import {crowd} from '../../crowd/render.js'
import {extras} from '../../crowd/body.js'
import {links} from '../../crowd/limbs.js'
import {dresser} from '../../pedestrians.js'
import {word} from './fixtures.js'
import {site,bench} from '../../publicWorks.js'
import {panelAtlas} from '../../panels.js'

const {cos,sin,PI,abs,min,max,atan2,hypot,floor}=Math
const cx=112.456,cz=21.893,hw=15.384,hh=9.945,curve=3.65,iceY=3.526
const dark=0x263032,rust=0x874a2d,white=0xf4f2dd,warm=0xffe5af
const M=new T.Matrix4(),tmp=new T.Matrix4(),from=new T.Vector3(),to=new T.Vector3(),pole=new T.Vector3()
const sides=[-1,1]
function boots({select,pocket,mid}){
 for(const k of [4,7]){
  select(k)
  pocket(0,-124,-58,7,12,151,0xa6b4b9)
  if(mid)for(const z of [9,-154])pocket(0,-94,z,14,23,22,0x484d54)
 }
}

// Alternate a wide push and a short recovery. Skates stay level on the
// loaded leg and lift at the toe on the return. Solve knees and elbows
// between the moving targets and the leaning upper body.
function glide(p,write,t){
 const q=t*p.beat+p.phase,sway=.084*cos(q),hip=.883+.026*cos(2*q-.648)
 const flex=.279+.058*sin(2*q)+p.style*.084,turn=p.turn
 const roll=.095*sin(q)+.154*turn
 M.makeRotationZ(roll).multiply(tmp.makeRotationX(-flex)).setPosition(sway,hip,0)
 write(0,M)
 from.set(0,.52,0).applyMatrix4(M)
 write(1,tmp.makeRotationY(.258*turn+.156*cos(q*.342)).setPosition(from))
 for(const s of sides){
  const k=s<0?2:5,a=s<0?8:11
  const push=(1+s*cos(q))*.5,recover=max(0,s*sin(q))**2
  from.set(.091*s,-.009,0).applyMatrix4(M)
  to.set(s*(.089+push*.261)+sway,.135+.148*recover,-.103+push*.325+.061*recover)
  links(write,k,from,to,pole.set(.123*s,0,-1),.425,.425)
  tmp.makeRotationY(-s*push*.27).setPosition(to)
  write(k+2,tmp)
  from.set(s*.203,.413,.017).applyMatrix4(M)
  to.set(s*(.484+p.style*.126),-.104+turn*s*.058,-.164-s*.196*cos(q)).applyMatrix4(M)
  links(write,a,from,to,pole.set(s*.284,-.863,.674),.297,.319,true)
 }
}
export const skating={pose:glide,clothing:boots,allowed:extras.beard|extras.long|extras.bun|extras.hood|extras.scarf|extras.cap}
function skate(scene,g,axes){
 const rand=random(121424),people=[],show=crowd(scene,14,{kit:skating,local:true,name:'401 Park skaters',contrast:.429})
 const [x,z,u,v]=axes
 // Constant arclength around two nested stadium ovals, with a separate
 // speed for each lane. The approach curves follow tangent continuity.
 for(const [index,n,speed,r] of [[0,8,3.53,8.004],[1,6,2.741,5.762]]){
  const run=10.574,total=PI*r*2+run*2
  for(let j=0;j<n;j++){
   const kid=index===1&&j%3===0
   const p={...dresser(rand),beat:3.473+rand()*1.248,phase:rand()*2*PI,r,run,total,speed,
    start:total*(j+rand()*.396+index*.68)/n,base:iceY+.012,alpha:1,turn:0,react:0,helmet:true}
   p.bag=false
   if(kid){p.scale*=.746;p.beat*=1.214}
   people.push(p)
  }
 }
 return (time,X,Z)=>{
  for(const p of people){
   const {r,run,total}=p,progress=(time*p.speed+p.start)%total
   const s=progress>total/2?-1:1,d=progress%(total/2)
   const turn=max(0,(d-run)/r)
   const a=s*(min(d,run)-run/2+r*sin(turn)),b=-s*r*cos(turn)
   p.x=x+u*(cx+a)-v*(cz+b);p.z=z+v*(cx+a)+u*(cz+b)
   p.range=hypot(p.x-X,p.z-Z)
   p.yaw=atan2(s*(u*cos(turn)-v*sin(turn)),s*(v*cos(turn)+u*sin(turn)))
   p.turn=max(0,min(1,(d-run+1.55)/3.1,(total/2-d)/1.55))
  }
  show(people,g,time)
  return people
 }
}

export function iceSheet(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const c=canvas.getContext('2d'),rand=random(714)
 c.fillStyle='#e6edf5';c.fillRect(0,0,512,512)
 for(let i=0;i<1200;i++){
  const x=rand()*1024-256,z=rand()*1024-256,r=45+rand()*371,t=rand()*2*PI
  c.strokeStyle=rand()>.3?'#ffffff6b':'#90a5be3e'
  c.lineWidth=.34+rand()**6*3.8
  c.beginPath();c.arc(x,z,r,t,t+.096+rand()*.64);c.stroke()
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshPhongMaterial({map,color:0xe5ebf0,emissive:0x2f3b49,shininess:48,specular:0xabbcd2})
}

function boards(group,axes,mat){
 const B=batch(T,mat),f=B.frame(...axes.slice(0,4),iceY)
 const art=panelAtlas(512)
 const patches=batch(T,iceSheet())
 const name=word(art,'THE RINK   /   401 PARK','#1a4e40','#fffbdf','900 32px Arial',481,79)
 const district=word(art,'T H E    F E N W A Y','#fbf7ed','#254a45','bold 29px Georgia',481,79)
 const woods=art.plate('Snowfall',481,79,(c,w,h)=>{
  c.fillStyle='#d9e6e0';c.fillRect(0,0,w,h)
  for(let i=0;i<24;i++){
   const x=i*22,a=12+15*(1+sin(i*1.8))
   c.fillStyle=i%2?'#31726a':'#679178'
   c.beginPath();c.moveTo(x-24,h);c.lineTo(x,a);c.lineTo(x+24,h);c.fill()
  }
  c.fillStyle='#fffdf1'
  for(let i=0;i<95;i++){c.beginPath();c.arc(i*71%w,i*i*17%h,i%2+1,0,PI*2);c.fill()}
 })
 function quad(a,b,pane,n){
  const [x,z]=a,[X,Z]=b,seg=hypot(X-x,Z-z)
  const pt=(u,h)=>u?f.p(X,h,Z):f.p(x,h,z)
  const edge=(l,h)=>[pt(0,l),pt(1,l),pt(1,h),pt(0,h)]
  const triangle=[f.p(cx,0,cz),pt(1,0),pt(0,0)]
  patches.poly(triangle,white,0,triangle.flatMap(([x,_,z])=>[x*.137,z*.137]))
  B.poly(edge(-.89,-.049),dark)
  B.poly(edge(-.048,.086),0xffb725)
  B.poly(edge(.081,.853),white,4)
  B.poly(edge(.846,.938),0xa3312a)
  f.beam([x,.931,z],[X,.931,Z],.064,white,6)
  f.block(x,.03,z,.047,.877,.055,0xb1b6a9)
  if(seg>3.95){
   const label=pane===floor(n/2)?name:pane%2?woods:district
   const dx=-(Z-z)/seg,dz=(X-x)/seg
   for(const s of sides){
    const q=(a,h)=>f.p(a[0]+s*dx*.012,h,a[1]+s*dz*.012)
    const l=s>0?a:b,r=s>0?b:a
    label.face([q(l,.134),q(r,.134),q(r,.794),q(l,.794)])
   }
  }
 }
 const pts=[]
 for(let j=0;j<4;j++){
  const x=cx+(j===0||j===3?1:-1)*(hw-curve),d=cz+(j<2?1:-1)*(hh-curve)
  for(let i=0;i<=8;i++){
   const t=(j+i/8)*PI/2
   pts.push([x+curve*cos(t),d+curve*sin(t)])
  }
 }
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[(i+1)%pts.length]
  const n=max(1,floor(hypot(b[0]-a[0],b[1]-a[1])/4.431))
  const at=j=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]
  for(let j=0;j<n;j++)quad(at(j),at(j+1),j,n)
 }
 const barrier=B.mesh('401 Park · rink boards'),floorMesh=patches.mesh('401 Park · ice')
 floorMesh.receiveShadow=true;floorMesh.castShadow=false
 group.add(barrier,floorMesh)
 art.finish(group,'401 Park · boards lettering')
}


function plaza(kit,axes,mat){
 const {g,trim,light}=kit,[x,z,u,v]=axes
 const f=trim.frame(...axes.slice(0,4),0)
 // Drape the court on the measured slope so the surrounding paths
 // remain continuous with the curb and the market's covered entrance.
 const B=batch(T,mat),ground=(a,d)=>g.height(x+u*a-v*d,z+v*a+u*d)
 const fill=(x0,x1,z0,z1,h,c,texture)=>{
  const n=Math.ceil((x1-x0)/2.212),m=Math.ceil((z1-z0)/2.498)
  function pt(i,j){
   const a=x0+i*(x1-x0)/n,d=z0+j*(z1-z0)/m
   return f.p(a,ground(a,d)+h,d)
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const points=[pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j)]
   B.poly(points,c,texture,[0,0,1,0,1,1,0,1],.927+.072*sin(5.115*i+.61*j))
  }
 }
 fill(80.104,135.494,1.695,40.421,.062,0xc7b8a1,5)
 fill(96.121,128.489,11.749,32.263,.116,0x719445,4)
 for(let i=0;i<15;i++){
  const x=97.2+2.1*i
  for(const d of [11.656,32.362])f.block(x,ground(x,d)+.045,d,2.099,.094,.204,0xaaa395)
 }
 const plan=site(trim,g,x,z,atan2(v,u))
 for(const [a,d]of [[102,8.9],[121.2,8.9],[131.658,15],[131.356,28.791],[93,36.5],[86.95,36.1]]){
  plan.tree(a,d,.6,0x96af59,.067)
  plan.ground(a,d).block(0,.032,0,1.484,.052,1.484,0x675848,4)
 }
 for(const d of [16.8,21.894,26.83]){
  bench(plan.F(93.436,d,0,-1,ground(93.436,d)+.062))
  plan.post(93.436,d,.39)
 }
 const poles=[[95.523,11.284],[103.976,10.056],[129.525,11.272],[95.523,33.166],[104.173,33.446],[129.525,33.16]]
 const height=8.936
 for(const [a,d]of poles){
  const base=ground(a,d)
  f.block(a,base,d,.216,height-base+.402,.224,rust)
  f.block(a,base,d,.306,.392,.312,dark)
  f.block(a,height-.477,d,.012,.956,.244,0x624232)
  const [X,,Z]=f.p(a,0,d)
  g.addPost(X,Z,.18)
 }
 for(const [j,k] of [[0,4],[1,3],[1,5],[2,4],[0,3],[2,5],[3,4],[4,5]]){
  const [a,b]=poles[j],[X,Z]=poles[k],n=Math.ceil(hypot(a-X,b-Z)/2.387)
  const pt=i=>[a+(X-a)*i/n,height-1.064*sin(PI*i/n)+(j===1?.223:0),b+(Z-b)*i/n]
  for(let i=0;i<n;i++){
   const [x,y,z]=pt(i)
   f.beam([x,y,z],pt(i+1),.014,dark,4)
   if(!i)continue
   f.block(x,y-.119,z,.072,.114,.072,metallic)
   f.lathe(x,z,[[.047,y-.281],[.077,y-.237],[.068,y-.14],[.037,y-.106]],warm,7,16)
   f.beam([x,y-.315,z],[x,y-.299,z],.088,dark,7)
   if(i%4===2)light(f,x,y-.196,z,.217,warm,ground(x,z))
  }
 }
 const mesh=B.mesh('401 Park · lawn and plaza')
 mesh.castShadow=false
 kit.detail.add(mesh)
}

const metallic=0x434339
export function marketGreen(kit,axes,mat){
 const {g,scene}=kit,[x,z,u,v]=axes
 const X=x+cx*u-cz*v,Z=z+cx*v+cz*u
 const old=g.skipTree
 function local(a,b){return [(a-X)*u+(b-Z)*v,(b-Z)*u-(a-X)*v]}
 g.skipTree=p=>{
  if(old?.(p))return true
  if(abs(p.x-X)>56||abs(p.z-Z)>56)return false
  const [s,d]=local(p.x,p.z)
  return s> -32&&s<23&&d> -22&&d<16
 }
 plaza(kit,axes,mat)
 let draw,group,active=false,held=false,people=[]
 function inside(a,b,r){
  if(abs(a-X)>24+r||abs(b-Z)>24+r)return false
  const [l,d]=local(a,b)
  return hypot(max(0,abs(l)-hw+curve),max(0,abs(d)-hh+curve))<curve+r+.084
 }
 function step(a,b){
  const winter=air.bdSeason.value===3
  if(!winter&&!active&&!held)return
  if(!active&&winter){
   const close=(p,r)=>p&&Number.isFinite(p.x)&&inside(p.x,p.z,r)
   held=!!(close(g.player,g.player?.truck?4.814:2.792)||close(g.onFoot,.463))
  }
  if(!winter)held=false
  active=winter&&!held
  const near=active&&(a-X)**2+(b-Z)**2<258**2
  if(group)group.visible=near
  if(!near)return
  if(!group){
   group=new T.Group();group.name='The Rink at 401 Park'
   boards(group,axes,mat)
   scene.add(group)
  }
  if(!draw)draw=skate(group,g,axes)
  people=draw(air.bdTime.value,a,b)
 }
 return {x:X,z:Z,step,get people(){return people},get active(){return active},
  blocks(a,b,r){return active&&inside(a,b,r)}}
}
