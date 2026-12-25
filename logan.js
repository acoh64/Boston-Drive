import * as T from 'three'
import {panelAtlas,rect,ink} from './panels.js'
import {batch} from './architectural.js'
import {course} from './course.js'
import {sin,cos,hypot,PI} from './roads.js'

const stone=0xb8b5ac,steel=0x5c6870,alu=0xc2c7c8,black=0x202833,red=0xbc2332
const colours={A:'#1375ae',B:'#c52635',C:'#e28b1c',E:'#732a83',P:'#246290'}
const stations={A:'Terminal A',B:'Terminal B',C:'Terminal C',E:'International',P:'Central Parking'}
function lettering(signs,id,destination,second='',symbol=id){
 const name=[id,destination,second,symbol].join('-')
 return signs.plate(name,520,105,(c,w,h)=>{
  rect(c,0,0,w,h,'#152328')
  rect(c,5,5,93,95,colours[id],3)
  ink(c,symbol,51,58,80,84)
  ink(c,destination,118,second?37:57,47,w-151,'#f9f9f8','bold','left')
  if(second)ink(c,second,119,81,27,w-148,'#ecf3fa','normal','left')
 })
}

function structures(art,signs,label,rings,garage){
 const park=label==='P'||garage,e=label==='E',b=label==='B'
 const h=park?16.6:b?15.81:e?20:14.3
 const color=e?0x9b2035:park?0xa6a49c:0xbbbec0
 const top=[]
 const lid=rings.map(r=>r.map(p=>{top.push([p[0],h,p[1]]);return new T.Vector2(...p)}))
 for(const ids of T.ShapeUtils.triangulateShape(lid[0],lid.slice(1)))art.poly(ids.map(i=>top[i]),park?0x858379:e?red:0x929493)
 for(const rim of rings)for(let i=0;i<rim.length;i++){
  const [x,z]=rim[i],[X,Z]=rim[(i+1)%rim.length]
  const w=hypot(X-x,Z-z)
  if(w<.04)continue
  const f=art.frame(.5*(x+X),.5*(z+Z),(X-x)/w,(Z-z)/w)
  const {panel,block}=f
  // The upper road passes THROUGH the short end of the B garage.
  const open=garage&&Math.max(z,Z)>-830
  if(open){
   panel(0,-.27,0,w,6.82,0x373e41,6)
   panel(0,11.74,0,w,h-11.69,0x373e41,6)
  }else panel(0,-.27,0,w,h+.31,park?0x373e41:color,6)
  if(w<1.55)continue
  if(park){
   for(let j=0;j<5;j++){
    if(open&&(j===2||j===3))continue
    const y=.02+j*3.32
    panel(0,y,.03,w,2.76,0x22272b,7)
    block(0,y+2.05,.13,w,.99,.27,stone,5)
    panel(0,y+1.84,.07,w,.09,0xd3d6cd)
    if(w>4.2)panel(0,y+1.71,.06,w*.86,.047,0xbeaa8c,16)
   }
   const n=Math.max(1,Math.round(w/8.2))
   for(let j=0;j<n;j++){
    const a=w*((.5+j)/n-.5)
    if(open){
     block(a,-.09,.22,.59,6.64,.49,0xbcb7a8,4)
     block(a,11.68,.22,.59,h-11.45,.49,0xbcb7a8,4)
    }else block(a,-.09,.22,.59,h+.27,.49,0xbcb7a8,4)
    block(a,0,.42,.72,.69,.27,0x999692)
    if(w>50&&j%6===3){
     const s=lettering(signs,'P',garage?'Terminal B parking':'Central parking','Elevators  •  Lobbies')
     block(a,3.81,.63,5.49,1.29,.24,black)
     s(f,a,3.87,.759,5.36)
    }
   }
  }else{
   // Curtain wall with a glazed ground-floor strip behind the canopy.
   const n=Math.max(1,Math.ceil(w/(b?2.18:3.55)))
   for(const [y,height] of [[.18,4.07],[6.03,4.41],[10.68,e?5.34:2.14]]){
    if(e&&y>10)continue
    panel(0,y-.09,.036,w,height+.24,0x273035)
    for(let j=0;j<n;j++){
     const a=w*((j+.5)/n-.5)
     panel(a,y,.068,w/n-.062,height,j%4===2?0x95b1bc:0x9daeba,11)
     panel(a,y+height*.721,.073,w/n,.076,0xc1c6c1)
    }
   }
   block(0,4.39,.41,w,1.47,.93,0xc8cccc,6)
   block(0,4.37,.86,w,.17,.19,0x666d73)
   if(!e){
    block(0,h-.88,.22,w,.76,.7,alu,6)
    panel(0,h-1.46,.06,w,.48,0x707e86,7)
   }else{
    // Folded, overhanging red aluminum roof on Terminal E.
    const high=p=>12.38+2.23*sin(p[0]*.034+p[1]*.018)
    const side=(t,thick=0)=>{
     const p=f.p((t-.5)*w,0,0),y=high(p)
     return [f.p((t-.5)*w,y,.1+thick),f.p((t-.5)*w,y+2.4,4.1+thick),f.p((t-.5)*w,19.99,2.5+thick)]
    }
    const a=side(0),q=side(1)
    art.poly([a[0],q[0],q[1],a[1]],0x821934)
    art.poly([a[1],q[1],q[2],a[2]],0xe03246,6)
   }
   if(w>37){
    const count=Math.floor(w/62)+1
    for(let j=0;j<count;j++){
     const x=((j+.5)/count-.5)*w
     lettering(signs,label,stations[label],'Boston Logan')(f,x,4.43,.968,6.08)
    }
   }
  }
 }
}
function tower(art){
 // The two concrete shafts, open slot and black control cab occupy
 // their surveyed footprint. Total roof height is 86.87 metres.
 const f=art.frame(4655.8,-1306.3,.526,-.85048)
 for(const s of [-1,1]){
  f.block(12.6*s,0,0,6.93,72.8,8.83,0xada99c,5)
  f.block(12.6*s,72.6,0,7.8,4.22,10.38,stone,6)
  for(const side of [-1,1]){
   for(let i=-2;i<=2;i++)f.block(12.6*s+i*1.14,2,4.45*side,.23,69.5,.29,0x9b9487)
   f.panel(12.6*s,74.7,side*5.21,7.66,.77,0x302e31,7)
  }
 }
 f.block(0,63,0,24,5.91,7.66,stone,5)
 f.block(0,68,0,24,3.4,7.62,0x353e45,7)
 f.block(0,70.2,0,24,1.8,8.76,stone,6)
 f.lathe(0,0,[[4.1,71],[5.4,74],[7.51,75],[7.61,76.1],[6.5,76.2],[6.5,78.2],[7.4,82.53,0x253f50,11],[7.72,82.63],[7.65,83.92],[5.13,84.6],[2.88,86.87],[0,86.87]],0x262c31,16)
 for(let i=0;i<16;i++){
  const a=i*PI/8
  f.beam([6.51*cos(a),78.1,6.51*sin(a)],[7.42*cos(a),82.62,7.42*sin(a)],.11,0x21252b,5)
  if(i%2)f.beam([6.01*cos(a),83.51,6.01*sin(a)],[6.01*cos(a),87.34+i%4,6.01*sin(a)],.043,steel)
 }
 f.lathe(0,0,[[.32,86],[.24,91.5],[.21,91.64,0xfd3b19,16],[0,91.8]],steel,8)
}
function concourse(art,signs,r,group,store,upper){
 const path=course(r.p)
 const n=Math.ceil(path.length/6.7),w=path.length/n
 const arc=r.p.length>6
 const {sample}=path
 for(let j=0;j<n;j++){
  const s=sample(w*(j+.5),0,1.6),f=art.frame(s.x,s.z,-s.dz,s.dx)
  const a=sample(w*j,0,1.2),b=sample(w*(j+1),0,1.2)
  const pt=(p,d,y)=>[p.x-p.dz*d,y,p.z+p.dx*d]
  function band(x,y,X,Y,col,t=0){
   art.poly([pt(a,x,y),pt(b,x,y),pt(b,X,Y),pt(a,X,Y)],col,t,[0,0,w/2.4,0,w/2.4,1,0,1])
  }
  for(const side of [1,-1]){
   band(5.22*side,0,5.22*side,.18,0xb7afa4)
   band(5.22*side,.18,10.04*side,.18,stone,5)
   band(5.11*side,.039,5.24*side,.039,0xf6b932)
  }
  if(arc)continue
  // The lower curb is sheltered by the departures viaduct.
  band(10,5.75,-6.65,5.75,0x878580,6)
  band(10,6.64,-6.65,6.64,0x5c5e62,4)
  const out=sample(w*(j+.5),-6.65,1.6)
  if(!upper||upper.project(out.x,out.z).distance>7.96){
   band(-6.65,5.75,-6.65,7.28,0xbbb9ae,5)
   band(-6.65,7.28,-6.13,7.28,0xddd8cd)
  }
  f.block(0,5.29,0,13.27,.46,.47,0x8f8c87,5)
  for(const x of [-5.94,6.25]){
   f.block(x,.14,0,.73,5.37,.94,stone,5)
   f.block(x,4.79,0,1.63,.61,.96,0xaeaaa2)
  }
  for(let h=-1;h<=1;h++){
   f.lathe(5.648,w*h/3,[[.166,.15],[.175,.34],[.169,.88],[.154,.93,0xf6c443],[.153,1.02],[0,1.07]],stone,8)
  }
  for(const x of [-3.7,.1,4.23,8]){
   f.block(x,5.52,0,.34,.21,4.96,0x42484b)
   f.block(x,5.5,0,.26,.041,4.83,0xfff4cc,16)
  }
  store.push({x:s.x,z:s.z,color:0xfff3cd,power:.83})
  if(j%6===1){
   const slot=group+j,west=s.x<4655&&s.dz>0
   const info=west?['Gates B1 – B19','Baggage Claim 3 & 4']:['Gates B20 – B40','Baggage Claim 1 & 2']
   const board=lettering(signs,'B',...info)
   f.block(3.21,3.92,0,5.23,1.17,.21,black)
   board(f,3.21,3.964,.113,5.19)
   const gate=art.frame(s.x-s.dz*9.05,s.z+s.dx*9.05,-s.dx,-s.dz)
   gate.block(0,.22,0,6.42,4.38,1.03,steel,6)
   for(let i=-2;i<=2;i++){
    gate.panel(i*1.23,.29,.526,1.15,3.11,0xadbfbd,11)
    gate.panel(i*1.23,1.26,.55,1.15,.088,0xd9dedb)
   }
   const a=lettering(signs,'B','Arrivals   '+(slot%12+1),'Passengers only')
   a(gate,0,3.49,.538,4.66,.99)
   for(const v of [-1,1])gate.block(v*.56,.18,.57,.064,3.23,.08,alu)
   if(j%12===1){
    f.block(-2.59,4.11,0,5.36,1.18,.19,black)
    lettering(signs,'B','Terminal exit   ↑','C  •  E  •  Rental cars')(f,-2.59,4.15,.105,5.28)
   }
  }
 }
}
function airfield(art,airport){
 for(const [ref,path] of airport.runways){
  const runway=course(path),count=Math.ceil(runway.length/8),w=runway.length/count
  const thick=ref==='15R/33L'?23:20
  for(let j=0;j<count;j++){
   const p=runway.sample((j+.5)*w),f=art.frame(p.x,p.z,-p.dz,p.dx)
   // Flat ribbons with short longitudinal spans follow the real terrain.
   const band=(a,y,width,spread,c,t=0)=>{
    const l=a-width/2,r=a+width/2,d=spread/2
    art.poly([f.p(l,y,-d),f.p(r,y,-d),f.p(r,y,d),f.p(l,y,d)],c,t,[0,0,width/4,0,width/4,spread/4,0,spread/4])
   }
   band(0,.042,thick*2,w+.31,0x515353,4)
   if(j%4<2)band(0,.077,.48,w+.03,0xe7e4db)
   for(const s of [-1,1]){
    band(s*(thick-1),.074,.42,w+.03,0xeae6d8)
    if(j%4===1)f.block(s*(thick+.71),.21,0,.32,.22,.24,0x98baef,16)
    if(j>1&&j<6)for(let i=0;i<6;i++)band(s*(2+i*2.86),.081,1.39,w+.01,0xe7e4dd)
   }
  }
 }
 for(const line of airport.bridges){
  const {sample,length}=course(line)
  if(length<2)continue
  const p=sample(length*.5),f=art.frame(p.x,p.z,-p.dz,p.dx)
  f.block(0,3.87,0,2.88,3.45,length,0xbcbfbe,7)
  f.block(0,3.46,0,3.11,.47,length,steel)
  f.block(0,1.06,length*.28,1.3,2.6,1.4,steel)
  f.block(0,.06,length*.28,3.05,1.16,1.37,black)
 }
}
function approach(g,art,signs){
 const directions=[
  [4163,-1340,-.155,-.988,'B','Terminal B  →','Passenger pickup'],
  [4549,-1232,-.91,-.414,'A','Terminal A','Delta  •  WestJet'],
  [4444,-1688,.904,.428,'E','Terminal E','International arrivals']
 ]
 for(const [x,z,dx,dz,k,title,sub] of directions){
  const f=art.frame(x,z,-dz,dx)
  const size=k==='B'?6.83:5.81
  for(const s of [-1,1]){
   const u=size*s,X=x-u*dz,Z=z+u*dx
   if(!g.onRoad(X,Z,.15)){
    f.beam([u,0,0],[u,7.91,0],.158,steel,8)
    f.block(u,-.09,0,.67,.99,.62,stone)
   }else{
    f.beam([u,7,0],[u-3*s,8.44,0],.092,steel)
    f.block(u,7.64,0,.14,.86,.22,steel)
   }
  }
  for(const h of [6.54,7.25,7.94])f.block(0,h,0,size*2+.29,.12,.19,steel)
  for(let j=0;j<12;j++){
   const u=(j/6-1)*size
   f.beam([u,j%2?6.55:7.94,0],[u+size/6,j%2?7.94:6.55,0],.068,steel,4)
  }
  f.block(0,6.13,.21,8.42,1.95,.29,black)
  lettering(signs,k,title,sub)(f,0,6.21,.361,8.21,1.79)
 }
}

export function logan(scene,g,data,material){
 const {airport,roads}=data
 if(!airport)return []
 const signs=panelAtlas(2048,{brightness:1.24}),lights=[]
 const art=batch(T,material)
 tower(art)
 // Covered bridges were embedded in the ground layer of the vector tiles.
 // Raise the actual walkways between the garage and terminals.
 for(const [y,h,p] of airport.skywalks){
  const path=p.map(q=>new T.Vector2(...q))
  for(const ids of T.ShapeUtils.triangulateShape(path,[])){
   for(const v of [y,y+h])art.poly(ids.map(i=>[p[i][0],v,p[i][1]]),v===y?0x626968:stone)
  }
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],w=hypot(X-x,Z-z)
   if(w<.06)continue
   const f=art.frame((x+X)/2,(z+Z)/2,(X-x)/w,(Z-z)/w)
   f.panel(0,y,0,w,h,alu,6)
   if(h>=4){
    const count=Math.ceil(w/1.71)
    for(let k=0;k<count;k++)f.panel(((k+.5)/count-.5)*w,y+h*.23,.031,Math.max(.05,w/count-.095),h*.56,0x8aa4ba,11)
    f.panel(0,y+h*.11,.03,w,.15,0x364358)
   }
  }
 }
 for(const [k,groups] of Object.entries(airport.blocks)){
  for(const [j,p] of groups.entries())structures(art,signs,k,p,k==='B'&&j===1)
 }
 scene.add(art.mesh('Boston Logan • terminals and twin-shaft tower'))
 const field=batch(T,material)
 airfield(field,airport)
 scene.add(field.mesh('Boston Logan • runway and gate hardware'))
 const curb=batch(T,material)
 let i=0
 for(const r of roads)if(r.n==='Terminal B')concourse(curb,signs,r,(i++)*4,lights,g.departures?.path)
 approach(g,curb,signs)
 scene.add(curb.mesh('Terminal B • covered arrivals'))
 signs.finish(scene,'Boston Logan • terminal signs')
 return lights
}
