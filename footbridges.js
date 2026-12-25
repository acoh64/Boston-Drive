import * as T from 'three'
import {batch} from './architectural.js'
import {areaDetail,bench} from './publicWorks.js'
import {panelAtlas,rect,ink} from './panels.js'
import {lamp} from './spans.js'

const {abs,min,max,ceil}=Math
const pale=0xdfded5,wall=0xd5d1c8,green=0x697f79,iron=0x435558,chrome=0xc1c9c9,slate=0x434948
function bridgeSign(art,text){
 const exit=text==='Copley Square',low=/′/.test(text)
 return art.plate(text,402,66,(c,w,h)=>{
  const bg=exit?'#18704c':low?'#eaa52b':'#e4e2d1',stroke=exit?'#f0f5eb':'#242525'
  rect(c,0,0,w,h,stroke,6)
  rect(c,3,3,w-6,h-6,bg,6)
  if(exit){
   ink(c,text,168,36,43,298,stroke,'600')
   c.beginPath();c.moveTo(344,56);c.quadraticCurveTo(344,18,375,18);c.strokeStyle=stroke;c.lineWidth=6;c.stroke()
   c.beginPath();c.moveTo(367,6);c.lineTo(387,17);c.lineTo(366,32);c.fillStyle=stroke;c.fill()
  }else ink(c,(low?'CLEARANCE  ':'')+text,w/2,h*.54,46,375,stroke,'800')
 })
}
function grid(art,apple,stairs){
 return art.plate(apple?'cable':stairs?'angle':'horizontal',404,194,c=>{
  if(apple){
   for(let i=0;i<9;i++)rect(c,0,11+i*21,404,2.45,'#acb8bb')
  }else if(stairs){
   for(let x=0;x<403;x+=20.2)rect(c,x,0,4,194,'#68645e')
   for(const y of [0,159,185])rect(c,0,y,404,5,'#8b8a7c')
  }else for(const y of [42,83,128,183]){
   rect(c,0,y,404,9,'#d8d6c9');rect(c,0,y+8,404,3,'#a9a898')
  }
 })
}
// Shared sweep for curving ramps, stairs and longitudinal girders. Include
// every corner in the subdivision to preserve hard mitres on the box turns.
export function pathKit(B,b){
 const pos=(d,l=0,h=0)=>{
  const q=b.sample(d,0,.998)
  const {dx,dz}=b.sample(d+.013)
  const dot=q.dx*dx+q.dz*dz
  const m=l/max(.727,dot)
  return [q.x-q.dz*m,b.y(d)+h,q.z+q.dx*m]
 }
 const frame=(d,l=0,side=1)=>{
  const q=b.sample(d,l,1.487)
  return B.frame(q.x,q.z,q.dx*side,q.dz*side,b.y(d))
 }
 function quad(d,D,l,r,L,R,h,k,H,K,col,t=0,lux=1){
  const a=pos(d,l,h),p=pos(d,r,k),q=pos(D,R,K),z=pos(D,L,H)
  B.poly([a,p,q,z],col,t,[0,0,(r-l+k-h)/2.4,0,(R-L+K-H)/2.4,(D-d)/2.4,0,(D-d)/2.4],lux)
 }
 function beam(d,D,l,L,y,h,w,c,Y=y,t=0){
  const a=l-w/2,e=l+w/2,A=L-w/2,E=L+w/2
  quad(d,D,a,e,A,E,y+h,y+h,Y+h,Y+h,c,t)
  quad(d,D,e,a,E,A,y,y,Y,Y,c,0,.52)
  quad(d,D,a,a,A,A,y,y+h,Y,Y+h,c,t,[.755,.979,.979,.755])
  quad(d,D,e,e,E,E,y+h,y,Y+h,Y,c,t,[.919,.76,.76,.919])
 }
 return {pos,frame,quad,beam}
}
function supports(scene,g,B,b,{pos,frame,beam}){
 const apple=b.style==='appleton',concert=b.style==='fiedler',west=b.name==='BU West'
 for(const d of b.posts){
  const {x,z}=b.sample(d),top=b.y(d),h=top-g.height(x,z),f=frame(d)
  if(h<(apple?1.14:.8))continue
  if(apple){
   const r=b.link?.167:.248,u=b.w-.69
   f.lathe(0,0,[[r+.29,-h-.36],[r+.25,-h+.118],[r+.07,-h+.178,iron],[r,-h+.222],[r,-min(h-.216,2.274)]],green,12)
   const fork=-min(h-.3,2.523)
   for(const side of [-1,1]){
    f.beam([0,fork,0],[0,-.464,side*u],r*.747,iron,9)
    f.beam([0,-.614,side*u],[0,-.411,side*u],r*.953,green,9)
    f.block(0,-.516,side*u,.758,.166,.438,iron)
   }
   if(!b.link){
    f.block(0,-.442,0,.288,.079,.23,0xffe6ad,16)
    lamp(scene,f.p(0,-.524,0),.527,0xffe0a4)
   }
   if(d===136||d===76)for(const s of [-1,1]){
    f.beam([0,-h+.161,0],[s*1.421,-.459,s*2.355],.182,green,9)
   }
   if(d===147||d===50){
    const q=b.sample(d,b.w+.384,2)
    bench(B.frame(q.x,q.z,-q.dx,-q.dz,g.height(q.x,q.z)),0,0,2.366,0x486b52)
   }
  }else if(concert){
   const r=d>60&&d<145?.599:.366
   f.lathe(0,0,[[r+.17,-h-.16],[r+.17,-h+.138],[r,-h+.252],[r,-.784],[r+.16,-.59],[r+.18,-.351]],wall,16,4)
  }else{
   const w=west?.57:.692
   f.block(0,-h-.52,0,w,h+.123,west?2.069:1.337,0xa39e92,4)
   f.block(0,-.834,0,w+.268,.435,1.886,0xbfbbaa,4)
   if(d<15||d>b.length-15)f.block(0,-h-.276,0,1.552,.513,1.7,0xabaa99,4)
  }
  if(!g.onRoad(x,z,-.73))g.addPost(x,z,apple?.299:.526)
 }
 if(!b.arch)return
 const [a,c]=b.arch
 const y=d=>-.664-3.87*((d-(a+c)*.5)*2/(c-a))**2
 for(const d of b.arch){
  const f=frame(d),[x,Y,z]=pos(d),h=Y-g.height(x,z)
  f.block(0,-h-.34,0,2.24,h-3.872,4.173,0xb9afa3,4)
  f.block(0,-4.321,0,2.451,.152,4.29,0xd3cec5)
 }
 const m=B.frame(0,0)
 for(let i=0;i<42;i++){
  const d=a+(c-a)*i/42,D=d+(c-a)/42
  for(const l of [-1.145,1.145]){
   m.beam(pos(d,l,y(d)),pos(D,l,y(D)),.216,green,9)
   if(i%2===0){
    m.beam(pos(d,l,y(d)),pos(d,l,-.296),.092,iron,6)
    m.beam(pos(d,l,y(d)),pos(D,l,-.311),.084,iron,6)
   }
  }
  if(i%4===0)frame(d).beam([0,y(d),-1.182],[0,y(d),1.182],.092,green,7)
 }
}
function section(scene,g,B,art,b){
 const apple=b.style==='appleton',concert=b.style==='fiedler',west=b.name==='BU West'
 const kit=pathKit(B,b),{pos,frame,quad,beam}=kit
 supports(scene,g,B,b,kit)
 const depth=concert?.493:apple?.384:west?.837:.746
 const tone=apple?0x657c80:concert?0xdedcda:west?0x827668:0x97a7a0
 const rail=apple?chrome:west?0x796e5f:pale
 const points=new Set([0,b.length])
 for(const {d,len} of b.points){
  if(!len)continue
  const n=ceil(len/(apple?1.80:2.33))
  for(let i=0;i<n;i++)points.add(d+i*len/n)
 }
 const treads=[]
 for(const [a,end] of b.stair){
  const n=ceil(abs(b.y(a)-b.y(end))/.172)
  for(let i=0;i<=n;i++){
   const d=a+i*(end-a)/n
   treads.push(d)
   points.add(d)
  }
 }
 const edges=Array.from(points).sort((x,y)=>x-y)
 const wires=grid(art,apple,west)
 let post=-99
 for(let i=1;i<edges.length;i++){
  const d=edges[i-1],D=edges[i],k=(d+D)*.5
  if(D-d<.00001)continue
  const w=b.width(d),W=b.width(D)
  const stairs=b.stair.some(([a,e])=>k>=a&&k<e)
  const bot=stairs?-.129:0
  if(stairs){
   const j=treads.findIndex(v=>v>k),y=b.y((treads[j-1]+treads[j])/2)+.081
   const m=y-b.y(d),e=y-b.y(D)
   quad(d,D,-w,w,-W,W,m,m,e,e,0xc5c1b6,4)
   quad(d,d,-w,w,-w,w,m-.273,m-.273,m,m,0x918d82,4)
   quad(D,D,-W,W,-W,W,e,e,e-.281,e-.281,0xabaa99,4)
  }else{
   quad(d,D,-w,w,-W,W,0,0,0,0,0xbebcb2,4)
   if(i%2===0)quad(d,d+.026,-w,w,-w,w,.003,.003,.003,.003,0x6d6d68)
  }
  quad(d,D,w,-w,W,-W,-.21,-.21,-.21,-.21,0x7e796c,4,.74)
  if(abs(d-post)>.37)post=d
  for(const s of [-1,1]){
   const l=w*s,r=W*s
   quad(d,D,l,l,r,r,-depth,bot, -depth,bot,tone,0,[.68,1,1,.68])
   beam(d,D,l-.095*s,r-.095*s,-depth-.009,.073,.242,tone)
   if(apple)beam(d,D,l-.64*s,r-.64*s,-.495,.386,.284,iron)
   const near=(b.arch&&s===1&&(k>74.2&&k<79.9||k>133&&k<138.7))||b.link&&k<3.46
   if(near)continue
   if(concert){
    beam(d,D,l-.104*s,r-.104*s,-.16,1.286,.234,wall,-.16,4)
    beam(d,D,l-.074*s,r-.074*s,1.129,.074,.304,pale)
    beam(d,D,l-.238*s,r-.238*s,.885,.064,.106,slate)
    if(i%3===1)frame(d,l,s).block(0,-.185,-.131,.029,1.316,.237,0x9e988c)
    continue
   }
   const a=l-.078*s,c=r-.078*s,h=apple?1.274:1.117
   wires.face([pos(d,a,.064),pos(D,c,.064),pos(D,c,h),pos(d,a,h)])
   beam(d,D,a,c,h-.03,.074,.091,rail)
   if(apple){
    beam(d,D,a-.108*s,c-.108*s,.974,.066,.071,chrome)
    beam(d,D,a-.116*s,c-.116*s,.949,.026,.035,0xfff2bb,.949,16)
   }
   if(post===d){
    const f=frame(d,a,s)
    f.block(0,-.066,0,.075,h+.079,.092,rail)
    f.block(0,-.057,0,.146,.166,.153,tone)
   }
  }
  if(i%2===1&&!stairs)frame(d).block(0,-depth+.047,0,.122,depth-.201,w*1.944,tone)
 }
 if(apple){
  for(let d=3;d<b.length;d+=7.23)lamp(scene,pos(d,1.02,.831),.243,0xffedbc,b.y(d))
 }
 for(const [d,s,text] of b.signs){
  const q=frame(d,s*(b.width(d)+.068),s)
  const w=text==='Copley Square'?4.201:text.includes('′')?3.76:1.327,h=w*.176
  q.block(0,-depth*.49-h*.5,0,w,h,.162,slate)
  bridgeSign(art,text)(q,0,-depth*.49-h*.5,.083,w,h,0xffffff,1.14)
 }
}
export function footbridges(scene,g,mat){
 for(const b of g.trails){
  if(b.link||b.style==='north'||b.style==='lagoon'||b.style==='garden')continue
  const group=new T.Group(),B=batch(T,mat),art=panelAtlas(512,{lit:true})
  const list=[b,...b.links.map(v=>v.route)]
  for(const t of list)section(scene,g,B,art,t)
  const q=b.sample(b.length/2)
  group.add(B.mesh(b.name+' · deck and structure'))
  art.finish(group,b.name+' · steel rails and signs')
  areaDetail(scene,b.name,q.x,q.z,b.arch?940:732,group)
 }
}
