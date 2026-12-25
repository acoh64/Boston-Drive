import * as T from 'three'
import {batch,dice} from './architectural.js'
import {areaDetail,site} from './publicWorks.js'
import {sculpture} from './forms.js'
import {stations} from './wharves.js'
import {panelAtlas,rect,ink} from './panels.js'
import {tech,mercury,dinghyHull,offsetBoat,rig} from './dinghy.js'
import {PI,cos,sin,abs,clamp,hypot} from './roads.js'

const {min,max}=Math
const arrivals=[
 ['mit','wood',tech,0,16.58,PI,[0,10.4]],
 ['cbi','community',mercury,10,-46.04,0,[10,-38.39]]
]
export function rigging(g){
 const berths={}
 for(const [id,club,boat,x,z,head,place] of arrivals){
  const station=stations[club],survey=site(null,g,...station)
  const [X,Z]=survey.world(x,z)
  const yaw=head-station[2]
  const [a,b]=survey.world(...place)
  berths[id]={id,club,boat,start:{x:X,z:Z,yaw},gate:{x:a,z:b},survey}
 }
 g.moorings.launch=berths
 return berths
}
const ivory=0xf2f1e9,blue=0x324a7a,navy=0x1e3853,silver=0xbec6cb,wood=0x966344,red=0xad3237
function dockSail(B,f,boat,n,art,slack,club){
 const {H,mast,boom,foot,L}=boat
 const odd=n%2
 const cloth=club==='harvard'?0xb32138:odd?0xcd2730:ivory
 const tag=odd||club==='harvard'?'#fff9e5':'#cb373b'
 const p=(u,v)=>{
  const y=boom+.029+v*(H-boom-.207),width=foot*(1-v+.077*sin(PI*v))
  const x=slack*width*(.116*sin(u*PI)+u*.186)+.014*u*sin(v*31+n)
  return f.p(x,y+.074*u*(1-v),offsetBoat(boat,y)+width*u)
 }
 for(let i=0;i<7;i++){
  const a=i/7,b=(i+1)/7
  for(let k=0;k<4;k++){
   const u=k/4,v=(k+1)/4
   B.poly([p(u,a),p(v,a),p(v,b),p(u,b)],cloth,0,null,[.93,.982,1,.946])
  }
  f.beam([0,boom+.024+a*(H-boom-.207),offsetBoat(boat,boom+a*(H-boom))],[0,boom+.084+a*(H-boom-.207),offsetBoat(boat,boom+a*(H-boom))],.043,silver,4)
 }
 const num=art.plate('sail'+n+tag,86,82,c=>{
  ink(c,n,43,43,76,84,tag,'700')
 })
 const logo=art.plate(club+tag,72,83,c=>{
  ink(c,club==='harvard'?'H':'T',36,45,71,68,tag,'bold 72px Georgia')
 })
 const lettering=(plate,u,v,w,h)=>{
  // Lay characters against the convex side. The same cloth is translucent
  // from the far bank, so the back of the number reads in reverse.
  for(const side of [-1,1]){
   const q=(a,b)=>{const pt=p(a,b);return [pt[0]+side*(f.p(.036,0,0)[0]-f.p(0,0,0)[0]),pt[1],pt[2]+side*(f.p(.036,0,0)[2]-f.p(0,0,0)[2])]}
   plate.face([q(u+w,v),q(u,v),q(u,v+h),q(u+w,v+h)])
  }
 }
 lettering(num,.189,.43,.48,.141)
 lettering(logo,.154,.701,.429,.084)
 const z=offsetBoat(boat,boom)
 f.beam([0,boom,z],[slack*.186*foot,boom+.046,z+foot],.039,silver,6)
 f.beam([0,.411,L*.39],[slack*.153*foot,boom,z+foot*.848],.009,0xd2c5ba,4)
}
// An eight and a pair of smaller racing shells, including their rigger
// frames and alternating sweep oars. +X runs toward the bow.
function shell(B,f,n,tint,row=false,t=0){
 const L=n===8?17.39:n===4?13.412:n===2?10.02:8.31
 const {loft,oval}=sculpture(B,f)
 const half=L*.5
 loft('x',[[-half,.251,0,.011,.009],[-half*.874,.142,0,.122,.097],[-half*.606,.056,0,.149,.219],[0,.046,0,.177,.294],[half*.633,.077,0,.157,.212],[half*.88,.172,0,.097,.084],[half,.274,0,.012,.006]],tint,9)
 oval(half,.275,0,.042,.042,.042,ivory,7,5)
 for(let j=0;j<n;j++){
  const x=(j-(n-1)*.5)*1.437
  f.block(x,.188,0,.993,.051,.346,0x253241)
  f.block(x-.238,.232,0,.316,.051,.27,0x686963)
  for(let s of n<=2?[1,-1]:j%2?[1]:[-1]){
   for(let k of [-1,1])f.beam([x+.374*k,.247,s*.211],[x+.23,.344,s*.893],.019,silver,4)
   if(row){
    const k=sin(t)*.738
    f.beam([x+.23-k,.416,-s*.154],[x+.23+k*2.22,.161,s*3.229],.03,0x252e34)
    f.beam([x+.23+k*2,.221,s*2.931],[x+.23+k*2.512,.038,s*3.595],.065,navy,4)
   }
  }
 }
 return L
}
function punt(B,f,tint,cover=true){
 const rings=[[-2.46,.566,.025],[-2.215,.246,.487],[-1.714,.193,.831],[-.521,.163,.988],[1.027,.139,.977],[2.308,.121,.871]]
 for(let s of [-1,1]){
  let old
  for(let [z,y,w] of rings){
   const q=[[0,y-.303,z],[s*w*.744,y-.14,z],[s*w*.99,y+.278,z],[s*w,y+.322,z],[0,y+(cover?.473:.168),z]]
   if(old)for(let i=1;i<q.length;i++)B.poly([old[i-1],old[i],q[i],q[i-1]].map(p=>f.p(...p)),[navy,ivory,tint,silver,cover?blue:ivory][i])
   old=q
  }
  B.poly([f.p(0,-.142,2.306),f.p(.849*s,.025,2.306),f.p(.86*s,.454,2.306),f.p(0,.508,2.306)],tint)
 }
 if(!cover){
  f.block(0,.282,.13,.684,.644,.757,ivory)
  f.block(0,.865,.028,.647,.302,.168,0x568093)
  f.block(0,.387,1.134,1.41,.389,.332,blue)
 }
 f.block(0,-.317,2.527,.236,.828,.191,0x3e4752)
 f.block(0,.334,2.564,.519,.531,.516,0x34383e)
 f.block(0,.635,2.567,.536,.054,.531,red)
}
// A very small number of batches for all the docked craft. State from
// this pass doubles as the collision map when out sailing or on foot.
export function fleet(scene,g){
 if(!g.moorings)return
 const {hit,berth}=g.moorings
 const launch=rigging(g),r=dice(75053)
 let count=0
 for(const [key,station] of Object.entries(stations)){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.617,metalness:.076})
  const group=new T.Group(),B=batch(T,mat),S=site(B,g,...station),art=panelAtlas(512,{lit:true})
  const a=station[2],local=(x,z,yaw,y=0)=>S.F(x,z,cos(yaw),-sin(yaw),y)
  function tie(x,z,t,L,W,o=0,along=false){
   const [X,Z]=S.world(x,z)
   const f=local(x,z,t,g.height(X,Z)-.025)
   berth(X,Z,t-a-(along?PI/2:0),L*.503,W*.51)
   if(o){
    const pt=[0,.196,-L*.63]
    const P=f.p(...pt)
    const p=B.frame(P[0],P[2])
    p.lathe(0,0,[[.137,-.069],[.202,.085],[.16,.192],[.036,.268],[.001,.271]],o===1?ivory:0xf59329,9)
    f.beam([0,.377,-L*.428],pt,.014,0xf7e8c5,4)
   }
   count++
   return f
  }
  function row(x,z,t,boat,n=0,ashore=false,covered=false){
   const f=ashore?local(x,z,t,1.023):tie(x,z,t,boat.L,boat.W)
   dinghyHull(B,f,boat,{full:false,trim:n%2?red:navy,cover:covered?blue:0,ashore,bare:!n})
   if(n)dockSail(B,f,boat,n,art,r()>.5?1:-1,key)
   if(ashore){
    const [X,Z]=S.world(x,z)
    berth(X,Z,t-a,boat.L*.47,boat.W*.49)
    for(let i of [-1,1]){
     f.block(0,-.437,i*.887,1.384,.091,.205,wood)
     for(let s of [-1,1]){
      f.block(s*.541,-.399,i*.887,.097,.372,.121,wood)
      f.block(s*.541,-.077,i*.887,.154,.063,.152,0x29262b)
     }
    }
    count++
   }
   return f
  }
  if(key==='wood'){
   let n=0
   for(let x=-69.76;x<82;x+=4.83){
    if(abs(x)<7.66)continue
    row(x,13.16+.123*r(),-PI*.5,tech,n<16&&x> -44?++n:0,false,x< -57)
   }
   for(let x=-71;x<81;x+=3.04){
    if(abs(x)<9||x>29&&x<35||x> -42&&x<48&&r()<.23)continue
    row(x,8.71,PI,tech,0,true)
   }
   for(let i of [-1,1])punt(B,tie(i*87,3.63,PI,5.44,1.973),i===1?red:navy,false)
   for(let i=0;i<6;i++)if(abs(-47+i*14)>10)punt(B,tie(-47+i*14,33.81+r()*2,-1.609+.22*r(),5.51,2.27,1),navy,true)
  }else if(key==='community'){
   const slope=.02
   for(let x=-25.53;x<55;x+=2.155){
    if(abs(x-10)<6.25)continue
    const f=row(x,-41.943-x*slope,0,mercury,0,false,r()<.28)
    f.beam([0,.417,2.21],[0,.534,3.358],.012,0xadb4a7,4)
   }
   for(let x=-47;x<24;x+=2.183)if(x< -31||x> -25)row(x,-31.01-x*.017,PI,mercury)
   for(let i=0;i<12;i++){
    const x=5.776*i-69,z=-63.33+x*.245
    if(x< -30)row(x,z,-.21,mercury,0,false,true)
   }
   for(let x=-12;x<61;x+=7.32){
    for(let j=0;j<3;j++){
     const z=-83.974-j*14.62+r()*.56
     if(abs(x-10)<16)continue
     const [X,Z]=S.world(x,z)
     if(!g.water.contains(X,Z)||hit(X,Z,3.4))continue
     punt(B,tie(x,z,-.233+.4*r(),5.27,2.25,1),blue,true)
    }
   }
   for(let s of [-1,1]){
    const x=s>0?35.12:-13.7
    const f=local(x,-22.638,-.286,1.751)
    f.lathe(0,0,[[.436,-1.243],[.374,-1.112],[.12,-1.086],[.107,-.311],[.383,-.274]],silver,12)
    dinghyHull(B,f,mercury,{full:false,bare:false,ashore:true})
    dockSail(B,f,mercury,s>0?4:12,art,-1,key)
    berth(...S.world(x,-22.638),-.286-a,2.49,.935)
   }
   for(let x of [-64,-67.2,-70.6])punt(B,tie(x,-38.3,0,5.312,1.95),red,false)
  }else if(key==='harvard'){
   let n=0
   for(let x=37;x<78;x+=2.35)row(x,4.054,PI,tech,0,true)
   for(let x=38;x<76;x+=5.248)row(x,8.101,-PI*.5,tech,++n)
   punt(B,tie(80.82,3.21,PI,5.311,1.981),red,false)
  }else if(key==='resch'){
   for(let z of [-24.1,-10.44,2.746])shell(B,tie(-26,z,0,17.5,1.538,0,true),8,z>0?red:ivory)
   punt(B,tie(-32.546,7.43,-1.632,5.357,1.961),red,false)
  }else{
   for(let i=0;i<3;i++){
    const x=-31+12.141*i,z=-29.62
    const q=S.world(x,z)
    if(g.water.contains(...q)&&!hit(...q,3.6))shell(B,tie(x,z,0,10.378,1.892,0,true),2,ivory)
   }
  }
  art.finish(group,'Collegiate fleet · sail numbers')
  group.add(B.mesh('Alongside · '+key))
  areaDetail(scene,'Docked fleet · '+key,station[0],station[1],656,group)
 }
 for(const a of Object.values(launch)){
  const {x,z,yaw}=a.start
  const active=rig(a.boat,a.id==='cbi'?18:17,{crew:false,full:false})
  const wood=a.id==='mit',toDock=wood?2.799:3.386
  const dockX=x+toDock*sin(yaw),dockZ=z+toDock*cos(yaw)
  const h=g.height(dockX,dockZ)-.028
  active.root.position.set(dockX,h,dockZ)
  const line=batch(T,active.root.children[0].material),f=line.frame(0,0)
  const yd=(wood?.586:.504)-h
  for(const hand of [-1,1]){
   const w=hand*.993,z=wood?2.478:3.211
   f.block(w,yd-.005,z,.194,.027,.062,silver)
   for(const k of [-1,1])f.block(w+k*.055,yd,z,.033,.073,.052,silver)
   f.beam([w-.162,yd+.087,z],[w+.162,yd+.087,z],.023,silver)
   const foot=[hand*a.boat.W*.298,wood?.398:.418,a.boat.L*.495]
   const point=t=>foot.map((v,i)=>v*(1-t)+[w,yd+.047,z][i]*t-(i===1?.097*sin(PI*t):0))
   for(let k=0;k<9;k++)f.beam(point(k/9),point((k+1)/9),.0145,ivory)
   for(const k of [-1,1])f.beam([w-.079,yd+.038,z+.043*k],[w+.077,yd+.055,z-.043*k],.012,ivory)
  }
  active.root.add(line.mesh('Stern lines'))
  active.root.rotation.y=yaw
  active.set(.148,.194,1.433,0,0,0,0)
  const group=new T.Group()
  group.add(active.root)
  a.moored=areaDetail(scene,'Main launch · '+a.id,x,z,440,group)
  const choices=g.activities??=[]
  choices.push({...a.gate,name:a.id==='mit'?'MIT Wood Pavilion':'Community Boating',
   action:a.id==='mit'?'Sail the Tech':'Sail a Mercury',r:6.44,play:a.id,
   available:p=>!p.deck&&!!g.moorings.dock(p.x,p.z,.09)})
 }
 g.moorings.count=count
 return launch
}
