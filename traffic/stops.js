import * as T from 'three'
import {coveredStops} from '../streets/headhouses.js'
import {nearby} from '../nearby.js'
import {batch} from '../architectural.js'
import {bench} from '../publicWorks.js'
import {panelAtlas,ink,rect} from '../panels.js'
import {staticGeometry} from '../staticBuffers.js'

const {hypot,sin,cos,atan2,PI,abs,min}=Math
const iron=0x383b3a,steel=0xa4a79d,coal=0x20262a,chrome=0xc6c9c9,pewter=0x686c68
const gold='#ffc729',black='#14171e',scarlet='#c8282e',paper='#f9f7ed'
const mit=1399811978
// Along is positive in the bus direction. Right points into the sidewalk.
export function along(s,along,right){
 return {x:s.x+along*s.dx-right*s.dz,z:s.z+along*s.dz+right*s.dx}
}

// Reserve space before trees and curb meters are generated. Densely
// packed platforms sometimes share a single shelter.
export function curbPlan(g){
 const net=g.transit
 if(!net)return
 const shelter=[],benches=[],poles=[],parts=[],fixtures=nearby([],15)
 const claimed=(x,z,space=0)=>{
  for(const q of fixtures.within(x,z,3.74+space)){
   const dx=x-q.x,dz=z-q.z
   if(abs(dx*q.s.dx+dz*q.s.dz)<q.w+space&&abs(dx*q.s.dz-dz*q.s.dx)<q.r+space)return true
  }
  return false
 }
 const add=(s,p,w,r)=>{
  fixtures.add({...p,s,w,r})
  return {...p,a:s.yaw-PI/2,y:.069}
 }
 for(const s of net.stops){
  for(const other of net.stand.within(s.x,s.z,1.209)){
   if(other.index<s.index){s.twin=other;break}
  }
  if(!s.twin){
   const flag=add(s,{x:s.x,z:s.z,lines:s.lines.slice()},.156,.145)
   s.flag=flag
   // Split the angle between approaching traffic and the waiting area.
   flag.a+=1.021
   poles.push(flag)
  }else{
   s.flag=s.twin.flag
   s.flag?.lines.push(...s.lines)
  }
 }
 function reserve(s,covered){
  const w=covered?2.14:1.021,r=covered?.867:.424
  const long=s.id===mit
  for(const u of long?[-25.136,-23.036]:[-5.913,-3.083,3.977,-9.69,7.051]){
   for(const d of long?[3.313,2.693,1.971]:[1.168,1.812,.552,-.029,2.347]){
    const q=along(s,u,d)
    if(claimed(q.x,q.z,1.533))continue
    let valid=true
    const y=g.height(q.x,q.z)
    for(const a of [-w,0,w])for(const b of [-r,r]){
     const {x,z}=along(s,u+a,d+b)
     if(!g.inBounds(x,z)||g.onRoad(x,z,.043)||g.collides(x,z,.156)||g.solids.contains(x,z)||claimed(x,z,.198)||abs(g.height(x,z)-y)>.216)valid=false
    }
    if(!valid)continue
    const item=add(s,q,w,r)
    if(long)item.a-=.121
    s.seating={...item,w,r,covered,u,d}
    if(covered){
     shelter.push(item)
     const px=-sin(item.a),pz=-cos(item.a)
     const point=(x,z)=>({x:item.x-pz*x-px*z,z:item.z+px*x-pz*z})
     for(const a of [-1.996,1.996])for(let j=0;j<4;j++)parts.push(point(a,-.639+j*.392))
     for(let j=-3;j<=3;j++)parts.push(point(j*.501,-.688))
    }else benches.push(item)
    for(let j=-2;j<=2;j++)parts.push(along(s,u+j*.429,d+(covered?.351:0)))
    return true
   }
  }
 }
 for(const s of net.stops){
  if(coveredStops.has(s.id))continue
  if((s.shelter&&!reserve(s,true)||!s.shelter&&s.bench)&&!s.twin)reserve(s,false)
 }
 net.obstacles=claimed
 net.street={shelter,benches,poles,parts}
 const base=g.clearFixture
 g.clearFixture=(x,z)=>claimed(x,z,.561)||base?.(x,z)
}

function stopFlag(art,s){
 const services=s.lines
 const list=[...new Set(services.map(o=>o.line.ref))].slice(0,8)
 const head=art.plate('T flag',146,409,(c,w,h)=>{
  c.beginPath();c.arc(73,73,72,PI,2*PI);c.fillStyle=gold;c.fill()
  rect(c,1,72,w-2,h-73,paper,5)
  c.strokeStyle=black;c.lineWidth=7
  c.beginPath();c.arc(73,40,28,0,PI*2);c.stroke()
  rect(c,55,26,36,9,black);rect(c,68,34,10,26,black)
  rect(c,14,83,w-28,39,black,11)
  ink(c,'BUS',73,104,32,86,paper,'900')
  rect(c,4,306,w-8,71,scarlet,4)
  ink(c,'NO STOPPING',73,320,16,132,paper,'900')
  ink(c,'TOW ZONE',73,340,19,123,paper,'900')
  ink(c,'←           →',73,360,29,129,paper)
  rect(c,4,381,w-8,23,gold)
  ink(c,'BUS STOP',73,395,17,125,black,'900')
  for(const y of [131,295]){
   c.beginPath();c.arc(73,y,3,0,PI*2);c.fillStyle='#626668';c.fill()
  }
 })
 const routes=art.plate('Services '+list.join('/')+(list.length===1?services[0].line.destination:''),122,144,(c,w,h)=>{
  rect(c,0,0,w,h,paper)
  const n=list.length,k=n>3?2:1,rows=Math.ceil(n/k)
  for(let i=0;i<n;i++){
   const y=rows===1?24:(Math.floor(i/k)+.5)*(rows>1?119:95)/rows
   const x=k===1?61:30+(i%2)*62
   ink(c,list[i],x,y,n===1?41:n>6?22:n>4?26:31,k===1?94:55,black,'900')
  }
  if(n<2)ink(c,services[0].line.destination.replace(' Square',' Sq'),61,60,17,119,black)
  rect(c,3,123,116,2,'#d4d4ce')
  ink(c,'MBTA',61,136,13,91,black,'900')
 })
 return (f,z)=>{
  head(f,0,2.14,z,.427,1.149)
  routes(f,0,2.55,z+.003,.346,.399)
 }
}

function support(f){
 f.block(0,-.126,0,.065,3.163,.048,pewter)
 for(const s of [-1,1]){
  f.block(s*.039,.074,0,.019,2.986,.061,steel)
  for(let i=0;i<19;i++)f.block(0,.225+i*.095,s*.025,.013,.014,.004,coal)
 }
 f.block(0,0,0,.108,.088,.085,iron)
}
function waiting(B,G,f,t){
 // Swept anodized canopy, flush glass sides, safety dots, route
 // cabinet and a slatted bench. Crossbars hold the curved roof.
 const profile=z=>2.592-.176*z*z
 for(let i=0;i<12;i++){
  const a=(i-6)*.172,b=a+.172,h=profile(a),H=profile(b)
  const pt=(x,y,z)=>f.p(x,y,z)
  B.poly([pt(-2.307,h,a),pt(-2.307,H,b),pt(2.307,H,b),pt(2.307,h,a)],0x647275)
  for(const y of [-.061,.024]){
   for(const x of [-2.276,2.276])f.beam([x,h+y,a],[x,H+y,b],.045,iron,5)
  }
 }
 for(const z of [-1.007,.969]){
  f.block(0,2.281,z,4.681,.141,.113,iron)
  f.block(0,2.407,z,4.655,.045,.133,pewter)
 }
 for(const x of [-1.984,1.984]){
  f.block(x,2.228,0,.11,.146,1.999,iron)
  for(const z of [-.739,.56]){
   f.block(x,-.136,z,.106,2.469,.096,iron)
   f.block(x,.025,z,.165,.176,.147,pewter)
  }
  for(const y of [.237,1.101,2.127])f.block(x,y,-.09,.063,.043,1.293,iron)
  const u=t.p(x,.207,-.74),v=t.p(x,2.233,.56)
  G.poly([u,t.p(x,.207,.56),v,t.p(x,2.233,-.74)],0x88bdc5)
  for(let j=0;j<11;j++)f.block(x,1.463,-.633+j*.113,.021,.022,.024,0xededdf)
 }
 for(const x of [-.771,.66])f.block(x,.079,-.717,.056,2.206,.06,iron)
 t.panel(0,.214,-.72,3.934,2.063,0x8abac5)
 for(const y of [.225,1.017,2.155])f.block(0,y,-.72,3.984,.051,.08,iron)
 for(let j=-16;j<=16;j++)f.block(j*.113,1.463,-.72,.025,.022,.024,0xededdf)
 bench(f,-.162,-.333,2.259,pewter,iron)
 f.block(0,2.244,-.36,3.318,.055,.345,0xffedbe,16)
 f.block(0,2.291,1.012,1.264,.13,.039,steel)
 f.block(1.984,.16,-.081,.16,2.036,1.212,iron)
 f.block(1.984,.228,-.081,.165,1.882,1.106,chrome)
 f.block(1.984,.338,-.081,.168,1.66,1.027,coal)
}


function posters(art,k){
 const [title,credit,bg,light]=[
  ['NIGHT GAME','PITCH BY PITCH  •  8 PM','#203b34','#edf0d6'],
  ['THE BURGER','PROSPECT ST   •   CENTRAL SQ','#991e20','#f6dd97'],
  ['THE ROTARY','BOSTON SPORTS RADIO','#091c2b','#ffe769'],
  ['NEXT STOP','SPRING IN THE PUBLIC GARDEN','#126b88','#ffffff']
 ][k]
 return art.plate('City poster '+k,287,471,(c,w,h)=>{
  rect(c,0,0,w,h,bg)
  const dot=(x,y,r,color)=>{c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,PI*2);c.fill()}
  ink(c,title,143,66,67,239,light,'900')
  ink(c,credit,143,119,22,248,light)
  if(k===0){
   dot(138,266,107,'#13232b')
   dot(154,278,91,'#faf3d5')
   for(let s of [-1,1])for(let i=-10;i<=10;i++){
    const x=148+s*(38+i*i*.293),y=269+i*7.61
    c.beginPath();c.strokeStyle=scarlet;c.lineWidth=3.971
    c.moveTo(x+8,y-6);c.lineTo(x-3,y);c.lineTo(x+7,y+4);c.stroke()
   }
  }else if(k===1){
   dot(144,279,106,'#f69d37')
   rect(c,23,248,243,148,bg)
   for(const [i,col]of ['#d14a39','#87a337','#efb127','#62371f','#f8aa50'].entries())rect(c,27,248+i*21,232,i>2?33:21,col,10)
   for(let i=0;i<20;i++)dot(72+3*i+i%3*34,215+sin(i*1.13)*19,2,light)
  }else if(k===2){
   for(let j=0;j<32;j++){
    const h=14+125*(.5+.5*sin(j*1.34))*(.5+.5*cos(.675*j))
    rect(c,22+j*7.74,266-h*.5,5,h,light,2)
   }
   ink(c,'PRESS T',143,354,21,187,light,'bold')
  }else{
   dot(186,216,61,'#fac757')
   for(let i=0;i<6;i++)rect(c,0,288+i*16,w,8,'#bde3ea')
   dot(122,253,55,light);dot(168,198,17,light)
   rect(c,158,198,19,67,light,7);rect(c,179,198,16,6,'#df702d')
   dot(172,194,2,black)
  }
  ink(c,'B O S T O N    D R I V E',143,429,17,221,light)
 })
}
export function curbArt(scene,g,staticPool){
 const net=g.transit
 if(!net)return ()=>{}
 const {poles,parts,shelter,benches}=net.street
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.413,metalness:.277,vertexColors:true,side:T.DoubleSide})
 const glass=new T.MeshPhongMaterial({vertexColors:true,opacity:.294,side:T.DoubleSide,transparent:true,shininess:64,depthWrite:false})
 const polesGeo=batch(T,mat),sills=batch(T,mat),B=batch(T,mat),G=batch(T,glass)
 support(polesGeo.frame(0,0));bench(sills.frame(0,0),0,0,1.889,0x875530,iron)
 waiting(B,G,B.frame(0,0),G.frame(0,0))
 const list=[]
 function pool(B,m,items,name,shadows){
  if(!items.length)return
  const shape=staticGeometry(B.mesh(name).geometry)
  shape.name=name
  list.push(staticPool(scene,shape,m,items,167,shadows))
 }
 pool(polesGeo,mat,poles,'Bus stop blades',true)
 pool(sills,mat,benches,'Curb benches',true)
 pool(B,mat,shelter,'Glasshouse frames',true)
 pool(G,glass,shelter,'Wind panels',false)
 const art=panelAtlas(1024,{lit:true,brightness:1.078,pack:true})
 const ads=panelAtlas(1024,{pack:true})
 const f=(q,off=0)=>B.frame(q.x,q.z,cos(q.a+off),-sin(q.a+off),g.height(q.x,q.z)+q.y)
 for(const q of poles){
  const paint=stopFlag(art,q)
  paint(f(q),.034);paint(f(q,PI),.034)
 }
 for(const [i,q]of shelter.entries()){
  const a=f(q)
  for(const s of [-1,1]){
   const r=z=>a.p(1.984+s*.086,.343,-.081+z),u=z=>a.p(1.984+s*.086,1.989,-.081+z)
   const w=.508*s
   posters(ads,(i+(s<0?1:0))%4).face([r(w),r(-w),u(-w),u(w)])
  }
 }
 for(const m of [...art.finish(scene,'Bus service flags'),...ads.finish(scene,'Shelter posters')])staticGeometry(m.geometry)
 for(const q of poles)g.addPost(q.x,q.z,.084)
 for(const q of parts)g.addPost(q.x,q.z,.21)
 const was=g.pedBlocked
 g.pedBlocked=(x,z,r=.266)=>net.obstacles(x,z,r)||was?.(x,z,r)
 return (x,z)=>{for(const draw of list)draw(x,z)}
}
