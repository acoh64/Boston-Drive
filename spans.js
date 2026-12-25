import * as T from 'three'
import {batch} from './architectural.js'
import {cycleWidth} from './decks.js'
import {recordPavement} from './ride/pavement.js'
import {areaDetail} from './publicWorks.js'
import {panelAtlas,rect,ink} from './panels.js'

const {min,abs,max,cos,sin,PI}=Math
export const granite=0xc6bdb4,lintel=0xd5cfc4,iron=0x263135,brass=0x907444,green=0x365953
const charcoal=0x515354,concrete=0xc5bdb1
export function lamp(scene,p,power=1,color=0xffdaa5,ground){
 const [x,y,z]=p
 ;(scene.userData.streetLights??=[]).push({x,y,z,color,power,ground})
}
function metal(art,style){
 const gold=style==='balustrade',black=style==='transit',mass=style==='smoot'
 const w=640,h=208
 return art.plate(style,w,h,c=>{
  if(style==='bu'){
   c.strokeStyle='#829394';c.lineWidth=7
   for(let x=-180;x<830;x+=102)for(const s of [-1,1]){
    c.beginPath();c.moveTo(x,0);c.lineTo(x+s*208,h);c.stroke()
   }
   rect(c,0,19,w,7,'#819798');return
  }
  const col=gold?'#816339':black?'#2f3537':'#466560',edge=gold?'#bd9d71':black?'#495150':'#64847b'
  const N=mass?17:gold?12:20,p=w/N
  function bar(x,y,b,k){
   rect(c,x,y,b,k,col)
   rect(c,x+1,y,b<25?1.8:3,k,edge)
  }
  for(let i=0;i<N;i++){
   const x=p*(i+.5)
   if(gold){
    for(const side of [-1,1]){
     c.beginPath();c.arc(x+side*16,61,10,0,2*PI);c.strokeStyle=col;c.lineWidth=5;c.stroke()
     c.beginPath();c.arc(x+side*15,149,10,0,2*PI);c.stroke()
    }
    for(const y of [21,181])bar(x-12,y-4,24,10)
    bar(x-9,92,18,23)
   }
   bar(x-3.7,10,7.4,190)
   if(black){
    c.beginPath();c.moveTo(x-5,22);c.lineTo(x,1);c.lineTo(x+5,22);c.fillStyle=col;c.fill()
   }
  }
  for(const y of gold?[9,186]:black?[25,98,177]:[5,184]){
   rect(c,0,y,w,11,col);rect(c,0,y,w,3,edge)
  }
 })
}
function smoots(B,art,b,P){
 const mark=art.plate('Smoot tick',128,12,(c,w,h)=>rect(c,0,0,w,h,'#f2eee4'))
 const where=(d,x1,x2,h)=>[P(d-h/2,.158,x1),P(d-h/2,.158,x2),P(d+h/2,.158,x2),P(d+h/2,.158,x1)]
 for(let i=0;i<=364;i++){
  const d=-36.1+1.7018*i,l=-9.8
  mark.face(where(d,-9.96,i%10?-9.47:-8.65,.046))
  if(i%10===0||i===182||i===364){
   const text=i===364?'364.4 ± 1 EAR':i===182?'HALFWAY':i===0?'0 SMOOTS':String(i)
   const w=i%10===0&&i?113:324
   const id=art.plate(text,w,82,(c,w,h)=>{
    ink(c,text,w*.5,44,66,w-4,'#f6f4e5','900')
    if(i===100||i===300)rect(c,12,74,w-22,4,'#f7ecce')
   })
   id.face(where(d+.354,l,l+(w===113?.609:1.725),.426))
  }
 }
}
// All deck vertices sample the same profile as the axles. Pavement shares
// the dry, wet and snow shaders of the streets on the two banks.
export function span(scene,g,b,mat,make){
 const root=new T.Group(),B=batch(T,mat),art=panelAtlas(1024,{lit:true})
 const L=b===g.bridges[0],H=b===g.bridges[1]
 const surf={},f=B.frame(b.x,b.z,b.u,b.v)
 const y=(d,l=0)=>b.height(...b.point(d,l))
 const P=(d,v,l)=>f.p(d,y(d,l)+v,l)
 function frame(d,l,dir=1){
  return B.frame(...b.point(d,l),dir*b.u,dir*b.v,y(d,l))
 }
 function stripe(k,points){
  if(k==='road')recordPavement(b,points)
  const m=g.pavement[k]
  ;(surf[k]??=batch(T,m.mat)).poly(points,0xffffff,0,points.flatMap(([x,,z])=>[x/m.tile,z/m.tile]))
 }
 // Extrude a longitudinal section. Edge values are local distances from
 // the alignment. Vertical offsets can vary between the two ends.
 function run(d,D,l,L,w,v,h,color,V=v,tex=0){
  const point=(a,q,r)=>P(a?D:d,(a?V:v)+r*h,(a?L:l)+w*q*.5)
  const a=point(0,-1,0),b=point(0,1,0),c=point(1,1,0),e=point(1,-1,0)
  const A=point(0,-1,1),F=point(0,1,1),C=point(1,1,1),E=point(1,-1,1)
  const u=(D-d)/2.4
  B.poly([A,F,C,E],color,tex,[0,0,0,w/2.4,u,w/2.4,u,0])
  B.poly([a,e,c,b],color,0,null,.57)
  B.poly([e,a,A,E],color,0,null,.84)
  B.poly([b,c,C,F],color,0,null,.77)
 }
 function ribbon(k,d,D,l,r,q=l,t=r,v=.012){
  stripe(k,[P(d,v,l),P(d,v,r),P(D,v,t),P(D,v,q)])
 }
 function line(k,d,D,l,q,w=.115){
  ribbon(k,d,D,l-w*.5,l+w*.5,q-w*.5,q+w*.5)
 }
 function fence(style,d,D,l,L,v=0){
  const t=style==='transit',h=t?1.32:1.17
  metal(art,style).face([P(d,v,l),P(D,v,L),P(D,v+h,L),P(d,v+h,l)])
  const col=t?iron:style==='smoot'?green:brass
  run(d,D,l,L,.121,v+h-.082,.094,col)
  run(d,D,l,L,.1,v,.092,col)
  const base=frame(d,l)
  base.block(0,v-.062,0,.129,h+.11,.12,col)
  base.block(0,v-.072,0,.234,.155,.225,col)
  if(t)base.block(0,v+h,0,.129,.086,.128,col)
 }
 const kit={scene,g,b,root,B,art,y,P,f,frame,run,stripe,line,ribbon,fence}
 const expansion=(d,l,r)=>{
  ribbon('edge',d-.057,d+.057,l,r,l,r,.019)
  ribbon('paint',d+.02,d+.043,l,r,l,r,.021)
 }
 const width=(d,s)=>b.edges(d,s)[1]
 const end=b.b
 for(const s of [-1,1]){
  const inner=d=>s*b.edges(d,s)[0],edge=d=>s*width(d,s)
  const n=Math.ceil((b.b-b.a)/(L?2.63:3.184))
  for(let i=0;i<n;i++){
   const d=b.a+(end-b.a)*i/n,D=b.a+(end-b.a)*(i+1)/n
   const l=edge(d),r=edge(D),a=inner(d),e=inner(D)
   const barrier=L?.404:H?.294:.529,thick=L?.474:.381
   const reverse=s<0
   if(reverse)ribbon('road',d,D,l,a,r,e,.006)
   else ribbon('road',d,D,a,l,e,r,.006)
   // Deck soffit and cantilever over the outer girders.
   const right=l+2.79*s,Right=r+2.79*s
   const q=P(d,-thick,a),Q=P(D,-thick,e),p=P(d,-thick,right),R=P(D,-thick,Right)
   B.poly([p,q,Q,R],0x777674)
   B.poly([R,p,P(d,.062,right),P(D,.062,Right)],concrete,4)
   B.poly([q,Q,P(D,.007,e),P(d,.007,a)],charcoal)
   const merge=H&&(s>0&&d< -22&&D> -34.2||d< -63.06)
   if(!merge){
    run(d,D,l+1.39*s,r+1.39*s,2.8,-.025,.171,0xc8c1b5,-.025,4)
    run(d,D,l+.115*s,r+.115*s,.24,-.078,barrier+.078,concrete)
    run(d,D,l+.109*s,r+.109*s,.16,.587,.13,0xbfc5c4)
    frame(d,l+.109*s).block(0,barrier-.01,0,.147,.634-barrier,.122,0x898b88)
    run(d,D,right-.097*s,Right-.097*s,.222,.146,.138,concrete)
    if(!L&&!H&&(d<49||d>164)){
     run(d,D,right-.182*s,Right-.182*s,.361,.252,1.032,granite,.252,4)
     run(d,D,right-.182*s,Right-.182*s,.416,1.284,.142,lintel)
    }else if(!L||abs(d+70.81)>5.8&&abs(d-2.65)>5.8)fence(H?'smoot':L?'balustrade':'bu',d,D,right-.114*s,Right-.114*s,.25)
    line('paint',d,D,l-.227*s,r-.227*s)
   }
   if(L){
    run(d,D,a-.126*s,e-.126*s,.306,-.049,.678,concrete)
    fence('transit',d,D,a-.128*s,e-.128*s,.589)
    line(s===-1?'gold':'paint',d,D,a+.212*s,e+.212*s,.102)
   }
   if(i%8===4){
    expansion(d,min(l,a)+.125,max(l,a)-.125)
    if(!merge)run(d,d+.022,l+s*1.454,l+s*1.454,2.46,.145,.005,0x686660)
   }
   if(L&&d>177&&s>0&&i%3===1)line('paint',d,D,a+s*3.688,e+s*3.688)
   if(!L&&s>0)for(const m of [-1,1])line('gold',d,D,.137*m+(H?0:1.475),.137*m+(H?0:1.475),.102)
   if(!H&&!L){
    const strip=-1.594*s
    const path=[P(d,.013,l),P(d,.013,l+strip),P(D,.013,r+strip),P(D,.013,r)]
    B.poly(path,0x8fab75,4,[0,0,0,1,1,1,1,0])
   }
   if(!H&&!L&&s<0&&i%3===1)line('paint',d,D,-1.766,-1.766,.133)
  }
  for(let d=b.a+3;d<end-3;d+=L?4.86:6.1){
   const D=min(d+(L?4.86:6.1),end-3),r=edge(d),R=edge(D)
   const lane=d=>cycleWidth(b,d,s)
   const a=edge(d)-s*lane(d),e=edge(D)-s*lane(D)
   if(H&&s>0&&d<-17&&D> -33)continue
   line('paint',d,D,a,e,.135)
   if(!L&&!H&&d>9&&d<168){
    const post=frame(d,a+.071*s)
    post.block(0,.01,0,.05,.748,.05,0xf3efe3)
    post.block(0,.36,0,.055,.087,.055,0xbaa683)
   }
   if(L||H){
    line('paint',d,D,r-s*1.571,R-s*1.571,.124)
    const dir=s>0?1:-1
    line('paint',d+.27,d+.22+dir*(lane(d)-1.671),a,r-s*1.578,.158)
    const l=(a+r-s*1.571)*.5
    if(width(d,s)>7.8&&(d<183||H)){
     const base=frame(d,l)
     base.block(0,0,0,.178,.066,.178,0xf9f3e4)
     base.block(0,.045,0,.059,.789,.059,0xf8f7ee)
     base.block(0,.712,0,.061,.043,.061,0xc4c0b8)
    }
   }
  }
 }
 if(H)smoots(B,art,b,P)
 make(kit)
 for(const key in surf){
  const m=surf[key].mesh(b.name+' · '+key)
  m.castShadow=false
  root.add(m)
 }
 root.add(B.mesh(b.name+' · masonry and steel'))
 art.finish(root,b.name+' · ironwork')
 const [x,z]=b.point((b.a+b.b)*.5)
 areaDetail(scene,b.name,x,z,1180+(b.b-b.a)*.5,root)
 return kit
}
