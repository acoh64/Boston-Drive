import * as T from 'three'
import {course} from './course.js'
import {profile} from './decks.js'
import {batch} from './architectural.js'
import {areaDetail} from './publicWorks.js'
import {lamp} from './spans.js'
import {clamp} from './roads.js'
import {recordPavement} from './ride/pavement.js'

const {abs,min,max,sin,cos,hypot,ceil}=Math
const smooth=t=>clamp(t,0,1)**2*(3-2*clamp(t,0,1))

// Branches share one surface at each merge. The ramps to Storrow and the
// road over Charlesgate are distinct levels even where their outlines cross.
export function interchange(g,roads,name,courses){
 const all=[],members=new Set(),limits=[]
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
 for(const [ids,w,entry,exit,fn] of courses){
  const path=[]
  for(const i of ids){
   const road=roads[i]
   members.add(road);path.push(...road.p)
  }
  const line=course(path),n=line.length
  const part={...line,entry,exit,w,ids,fn}
  for(const p of line.points){
   x0=min(x0,p.x);x1=max(x1,p.x);z0=min(z0,p.z);z1=max(z1,p.z)
  }
  if(entry)limits.push({...line.sample(0),w})
  if(exit){
   const p=line.sample(n)
   limits.push({...p,dx:-p.dx,dz:-p.dz,w})
  }
  part.grade=(x,z,d)=>{
   const blend=smooth(min(entry?d:100,exit?n-d:100)/9.5)
   const y=g.height(x,z)
   return y+max(0,fn(d,n,x,z)-y)*blend
  }
  all.push(part)
 }
 function close(x,z,m){
  return x>x0-6.23-m&&x<x1+6.23+m&&z>z0-6.23-m&&z<z1+6.23+m
 }
 function best(x,z,skip,keep=0){
  let hit,score=-1e5
  for(const arm of all){
   if(arm===skip)continue
   const q=arm.project(x,z)
   const gap=arm.w-q.distance
   if(gap>score){
    score=gap
    hit={...q,arm,gap}
    if(score>=keep)break
   }
  }
  return hit
 }
 function height(x,z){
  if(!close(x,z,14))return g.height(x,z)
  const q=best(x,z,null,Infinity)
  return q.arm.grade(x,z,q.d)
 }
 function contains(x,z,m=0){
  return close(x,z,m)&&best(x,z,null,-m).gap>=-m
 }
 function wall(x,z,r){
  const q=best(x,z,null,r+.126)
  if(name==='Bowker Overpass'&&z<=498.37&&z>482&&abs(x+1427.9)<5.7-r)return false
  if(q.gap>r+.111||height(x,z)-g.height(x,z)<.33)return false
  for(const a of limits){
   const u=x-a.x,v=z-a.z
   if(u*a.dx+v*a.dz<4.85&&abs(u*a.dz-v*a.dx)<a.w+4.2&&u*u+v*v<114)return false
  }
  return true
 }
 const b={name,all,height,wall,contains,best,viaduct:true}
 for(const s of g.segments)if(members.has(s.road))s.bridge=b
 return b
}
export function bowker(g,data){
 const roads=data.roads
 if(roads[8169]?.p[0][0]!==-1529.9||roads[8167]?.n!=='Charlesgate')return []
 g.canalStreets=Object.fromEntries([8156,8157,8158,8142].map(i=>[i,roads[i]]))
 const deck=(name,arms)=>interchange(g,roads,name,arms)
 // Westbound loop rises after it has cleared the eastbound carriageway.
 const turn=(d,n,x,z)=>profile([[-325,1.72],[-304,1.965,.052],[-283,4.23,.077],[-268,5.49,.027]],-z)
 const curved=(d,n,x,z)=>{
  const t=clamp((-x-1423)/24,0,1)
  const y=profile([[1423,3.19,.093],[1461,6.4,.056],[1494,7.15],[1534,6.82,-.032],[1568,5.54,-.054],[1626,1.85,-.029],[1660,1.37],[1732,1.489]],-x)
  return t*y+(1-t)*turn(d,n,x,z)
 }
 const crown=8.75
 const loop=deck('Storrow Drive westbound ramp',[
  [[7784,8143],3.295,true,false,curved],
  [[7785,8145],3.295,true,false,curved],
  [[8144,7782],3.384,false,true,curved]
 ])
 const bow=deck('Bowker Overpass',[
  [[8124,8169,8125],6.133,true,true,
   (d,n,x)=>profile([[-1572,1.856],[-1544,3.197,.079],[-1496,7.34,.037],[-1466,7.87],[ -1412,7.32,-.032],[-1346,3.44,-.044],[-1325,3.068],[ -1299,1.78],[-1232,.12]],x)],
  [[8117,8166,8167],5.733,true,false,
   (d,n,x,z)=>profile([[498,crown],[667,9.633],[715,8.683,-.037],[734,7.44,-.093],[759,4.945,-.084],[772.4,4.218]],z)],
  [[7847,8170],3.283,true,false,
   (d,n)=>profile([[0,1.855],[26,3.158,.079],[84,7.548,.055],[122,crown],[n,crown]],d)],
  [[8172],3.283,true,false,(d,n)=>profile([[0,1.64],[31,3.33,.097],[77,8.048,.071],[98,crown],[n,crown]],d)],
  [[8171],3.283,false,true,(d,n,x,z)=>profile([[359.9,1.836],[376,2.755,.098],[416,7.842,.089],[441,crown],[499,crown]],z)],
  [[8173,7783],3.283,false,true,(d,n)=>profile([[0,crown],[78,crown],[97,7.877,-.062],[156,3.098,-.036],[n,2.4]],d)],
  [[8141,8147],3.23,false,true,(d,n)=>profile([[0,8.683,.037],[31,9.415],[47,8.974,-.056],[98,4.027,-.092],[n,1.89]],d)],
  [[7857,8148],3.23,true,false,(d,n)=>profile([[0,2.46],[28,5.49,.147],[56,9.413,.014],[n-17,9.175,-.027],[n,8.683,-.037]],d)]
 ])
 return g.viaducts=[loop,bow]
}

import {pathKit} from './footbridges.js'
import {ink,rect,panelAtlas} from './panels.js'
const salt=0xc3bdb3,steel=0x93614c,rail=0xa9a9a1
function overhead(B,art,frame,station,sides,labels){
 const f=frame(station),c=0xa9aa9f
 for(const x of [-sides,sides]){
  f.block(0,.02,x,.598,1.14,.49,salt)
  for(const s of [-.31,.31]){
   f.beam([s,.91,x],[s,6.47,x],.084,c)
   f.beam([s,5.69,x],[s,5.69,0],.073,c)
   f.beam([s,6.47,x],[s,6.47,0],.071,c)
   for(let j=0;j<7;j++)f.beam([s,5.69+(j%2)*.78,x*(1-j/7)],[s,6.47-(j%2)*.78,x*(1-(j+1)/7)],.039,c,4)
  }
 }
 for(let i=0;i<2;i++){
  const texts=labels[i],a=(i-.5)*4.85
  f.block(-.387,5.14,a,.14,2.098,4.64,rail)
  const place=art.plate(texts.join(' '),472,218,(c,w,h)=>{
   rect(c,0,0,w,h,'#efefe6',9)
   rect(c,4,4,w-8,h-8,'#0f664e',8)
   ink(c,texts[0],236,54,55,433,'#fffdf4','600')
   ink(c,texts[1],236,121,56,433,'#fffdf4','600')
   c.translate(236,182);c.rotate(i?-.393:.32)
   rect(c,-6,-20,12,28,'#fffdf4')
   c.beginPath();c.moveTo(-22,0);c.lineTo(0,19);c.lineTo(22,0);c.closePath();c.fillStyle='#fffdf4';c.fill()
  })
  const p=(u,v)=>f.p(-.466,5.147+v,a+u)
  place.face([p(-2.31,0),p(2.31,0),p(2.31,2.08),p(-2.31,2.08)])
 }
}
export function overpasses(scene,g,mat,north=false){
 const list=north?g.north.ramps:g.viaducts
 if(!list?.length)return
 const sector=()=>({B:batch(T,mat),surf:{},root:new T.Group()})
 const center=sector(),blocks=north&&g.north.express?[sector(),sector(),sector()]:[]
 const art=north?null:panelAtlas(1024,{lit:true})
 const columns=[]
 for(const b of list)for(const a of b.all){
  const {w,length:n}=a,main=w>5.1,both=a.ids[0]===8117,shallow=a.ids[0]===7857
  // The roadway, paint, steel and barriers share cross-sections. Resolve
  // each deck height only once per coordinate during mesh construction.
  const levels=new Map()
  function y(d){
   if(levels.has(d))return levels.get(d)
   const {x,z}=a.sample(d)
   const h=b.express?a.grade(x,z,d):b.height(x,z)
   levels.set(d,h)
   return h
  }
  let {B,surf}=center
  let {pos:P,beam,quad,frame}=pathKit(B,{...a,y})
  function ribbon(k,d,D,l,r,v=.01){
   const points=[P(d,l,v),P(d,r,v),P(D,r,v),P(D,l,v)]
   if(k==='road')recordPavement(b,points)
   const m=g.pavement[k]
   ;(surf[k]??=batch(T,m.mat)).poly(points,0xffffff,0,points.flatMap(([x,,z])=>[x/m.tile,z/m.tile]))
  }
  const cable=north&&(b===g.north.zak||b.express)
  let next=13.33,last=-45
  const ds=[]
  for(const p of a.points)if(p.len){
   const count=ceil(p.len/3.858)
   for(let j=0;j<count;j++)ds.push(p.d+p.len*j/count)
  }
  ds.push(n)
  for(let j=0;j<ds.length-1;j++){
   const d=ds[j],D=ds[j+1],t=(d+D)/2,mid=a.sample(t)
   if(blocks.length){
    const part=mid.z> -2130?center:blocks[mid.z< -3210?2:mid.z< -2640?1:0]
    if(part.B!==B){
     B=part.B;surf=part.surf
     ;({pos:P,beam,quad,frame}=pathKit(B,{...a,y}))
    }
   }
   const q=frame(t)
   const clearance=y(t)-g.height(mid.x,mid.z)
   const h=shallow?.574:main?.842:.694
   const lip=w+.137
   const rising=clearance<1.96&&(a.entry&&t<69||a.exit&&t>n-77)
   ribbon('road',d,D,-lip,lip,.012+(main?.005:0))
   quad(d,D,-lip,lip,-lip,lip,-.294,-.294,-.294,-.294,0x7e7971)
   if(both){
    for(const z of [-.101,.101])ribbon('gold',d,D,z-.059,z+.059,.033)
   }else if(main&&j%3===1){
    for(const z of w>8?[-4.17,0,4.17]:[-1.86,1.86])ribbon('paint',d,D,z-.074,z+.074,.033)
   }
   for(const s of [-1,1]){
    const l=s*w,edge=s*lip,p=a.sample(t,l,1.87)
    const gap=b.best(p.x,p.z,a,Infinity)?.gap
    const join=gap>-.41
    quad(d,D,edge,edge,edge,edge,-.302,.019,-.302,.019,salt,4)
    if(rising){
     quad(d,D,edge,edge,edge,edge,-2.25,-.298,-2.25,-.298,salt,4,.797)
    }else{
     for(const v of main?[.283,.842]:[.747]){
      const e=v*l
      quad(d,D,e,e,e,e,-h-.277,-.286,-h-.277,-.286,steel,0,[.732,.464,.464,.732])
      beam(d,D,e,e,-h-.317,.076,.398,steel)
      q.block(0,-h-.238,e,.064,h-.045,.25,0x7d4d3d)
     }
    }
    if(mid.z>482&&mid.z<498.32&&abs(mid.x+1427.9)<8.75)continue
    if(join||clearance<.329||a.entry&&t<4||a.exit&&t>n-4)continue
    ribbon(s<0&&!both?'gold':'paint',d,D,l-s*.362-.063,l-s*.362+.063,.032)
    beam(d,D,l,l,-.079,.351,.318,salt,-.079,4)
    quad(d,D,l-s*.15,l-s*.068,l-s*.15,l-s*.068,.265,.495,.265,.495,salt)
    beam(d,D,l,l,.487,.325,.158,salt)
    beam(d,D,l,l,.808,.047,.215,rail)
    if(j%3===0)q.block(0,.846,l,.131,.07,.086,s<0?0xf0b54a:0xf6f1d9,32)
    if(!cable&&j%11===4&&s===(both&&j%2?-1:1)){
     const c=0x90928c
     q.block(0,.598,l,.335,.529,.279,c)
     q.beam([0,.988,l],[0,8.53,l],.079,c,7)
     let h0=8.53,z=l
     for(let i=0;i<6;i++){
      const e=(i+1)*.26,h=8.53+sin(e)*2.32,Z=l-s*2.32*(1-cos(e))
      q.beam([0,h0,z],[0,h,Z],.056,c,6)
      h0=h;z=Z
     }
     q.block(0,h0-.081,z-s*.417,.398,.173,1.052,0x737977)
     q.block(0,h0-.111,z-s*.463,.343,.033,.796,0xffdfa1,16)
     lamp(scene,q.p(0,h0-.16,z-s*.463),1.267,0xffcf91,y(t))
    }
   }
   // The stacked viaduct and railway share steel bents. Their supports
   // are placed as a set so that a pier cannot pierce another roadway.
   if(b.express&&mid.z< -2109)continue
   if(north&&g.expressClear?.(mid.x,mid.z,3.12))continue
   if(clearance<3.097||t<next||t-last<18||b.best(mid.x,mid.z,a,Infinity)?.gap>0)continue
   if(cable&&mid.x>802&&mid.x<1116||north&&b===g.north.connector&&mid.z< -1528&&mid.z> -1695)continue
   if(north&&mid.x>518&&mid.x<767&&g.north.entry.project(mid.x,mid.z).distance<8.669)continue
   const under=g.nearest(mid.x,mid.z,s=>s.bridge!==b)
   const path=g.esplanade.path(mid.x,mid.z,5.4)
   if(under&&under.d<under.s.w+2.78||path&&hypot(path.x-mid.x,path.z-mid.z)<path.w+1.888)continue
   if(columns.some(r=>hypot(r.x-mid.x,r.z-mid.z)<4.6))continue
   if(g.water.contains(mid.x,mid.z)&&t-last<32)continue
   columns.push(mid)
   next=t+(main?22:23);last=t
   const thick=main?4.477:2.716
   const y0=-max(clearance+.49,g.water.contains(mid.x,mid.z)?y(t)+1:0)
   q.block(0,y0,0,1.64,-h-1.29-y0,thick,0xa7a399,4)
   q.block(0,y0,0,2.049,.944,thick+.425,0x93918b,4)
   q.block(0,-h-1.356,0,1.85,.954,w*1.825,salt,4)
   for(const side of [-1,1]){
    q.block(0,-h-.423,side*w*.78,1,.139,.665,0x383936)
    q.beam([0,-h-2.095,side*thick*.3],[0,-h-1.283,side*w*.802],.431,salt,4)
   }
   if(clearance>4.4)g.addPost(mid.x,mid.z,1.146)
  }
  if(a.ids[0]===8117)overhead(B,art,frame,n-57,5.626,[['Storrow Dr','WEST'],['Storrow Dr','EAST']])
 }
 for(const [i,{B,surf,root}] of blocks.entries()){
  const [x,z,r]=[[226,-2350,1043],[-96,-2901,1014],[-192,-3445,1051]][i]
  for(const k in surf){
   const m=surf[k].mesh('I-93 · '+k)
   m.castShadow=false;root.add(m)
  }
  root.add(B.mesh('Northern Expressway · girders and guardrails'))
  areaDetail(scene,'Northern Expressway · span '+(i+1),x,z,r,root)
 }
 const {B,surf,root}=center
 if(!north){
  forkLips(B,surf.road,g.pavement.road.tile)
  canalCrossings(B,g)
 }
 for(const k in surf){
  const m=surf[k].mesh((north?'North Point':'Bowker')+' · '+k)
  m.castShadow=false;root.add(m)
 }
 root.add(B.mesh((north?'North Point':'Charlesgate')+' · plate girders, lighting and piers'))
 if(north){areaDetail(scene,'North Point ramps',742,-1745,1424,root);return}
 art.finish(root,'Charlesgate · signs')
 areaDetail(scene,'Bowker Overpass',-1451,486,937,root)
}

// Taper the two edges between the two-way trunk and four one-way slip
// roads. Leave the middle free for cars taking the inside ramp.
function forkLips(B,road,tile){
 const f=B.frame(-1427.9,498.3,1,0,8.75)
 for(const s of [-1,1]){
  const edge=s>0?6.69:8.24
  const p=(t,y,q=0)=>f.p(s*(5.752+(edge-5.752)*t+q),y,-16.7*t)
  const face=(y,h,q,Q,c)=>B.poly([p(0,y,q),p(1,y,q),p(1,h,Q),p(0,h,Q)],c)
  const slab=[p(0,.008,-2.774),p(0,.008,.15),p(1,.008,.15),p(1,.008,-2.774)]
  road.poly(slab,0xffffff,0,slab.flatMap(([x,,z])=>[x/tile,z/tile]))
  face(-.41,.007,.15,.15,salt)
  face(.007,.25,-.175,-.175,salt)
  face(.25,.46,-.175,-.076,salt)
  face(.46,.81,-.076,-.076,salt)
  face(.81,.81,-.079,.081,rail)
  face(.81,.03,.081,.151,salt)
  face(.016,.016,-.426,-.304,0xe1ded4)
 }
 for(const s of [-1,1]){
  const l=s*.122
  B.poly([f.p(l-.055,.034,0),f.p(l+.055,.034,0),f.p(l-.814,.035,-31.85),f.p(l-.924,.035,-31.85)],0xebc773)
 }
}
function canalCrossings(B,g){
 for(const i of [8156,8157,8158,8142]){
  const r=g.canalStreets[i],w=r.w/2,a=course(r.p)
  const y=d=>{const {x,z}=a.sample(d);return g.height(x,z)}
  const {beam,frame}=pathKit(B,{...a,y})
  for(const s of [-1,1]){
   const l=s*(w+1.671),n=ceil(a.length/2.936)
   beam(-.585,a.length+.585,l-s*.816,l-s*.816,-.452,.543,1.722,0xc8bfb2,-.452,4)
   beam(-.583,a.length+.583,l,l,-2.529,2.758,.41,0xaa9c8b)
   beam(-.583,a.length+.583,l,l,.231,.132,.47,0xc2b19d)
   beam(-.583,a.length+.583,l,l,1.167,.139,.32,0xccbca6)
   for(let j=0;j<=n;j++){
    const f=frame(a.length*j/n,l)
    f.block(0,.269,0,.407,1.077,.381,0xb2a492,4)
    f.block(0,1.303,0,.489,.117,.44,0xcbb9a2)
    if(j===n)continue
    for(let u=1;u<12;u++)f.block((a.length/n)*u/12,.321,0,.056,.878,.061,0x3a514d)
   }
  }
 }
}
