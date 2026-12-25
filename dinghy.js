import * as T from 'three'
import {moving} from './daylight/mobility.js'
import {batch,dice} from './architectural.js'
import {ink,rect} from './panels.js'
import {staticTexture} from './staticBuffers.js'
import {clamp} from './roads.js'
import {townie} from './townie.js'

const {sin,cos,PI,pow,sqrt,max,min,abs}=Math
const gel=0xecece2,dull=0xd4d9d1,metal=0xa1abad,carbon=0x2a3337,rope=0xe5ddca,wood=0xa47646
// Dimensions in metres. Station zero is the bow. Each tuple describes
// station, half-breadth fraction, sheer, and bottom relative to the water.
export const tech={key:'tech',L:3.81,W:1.524,mast:-.978,H:5.785,boom:1.163,foot:2.445,sloop:false,
 stations:[[0,.012,.509,.348],[.025,.111,.498,.027],[.075,.304,.463,-.08],[.164,.578,.406,-.167],[.254,.791,.371,-.196],[.387,.956,.346,-.234],[.482,.995,.336,-.248],[.567,1,.339,-.236],[.695,.947,.348,-.194],[.8,.853,.363,-.124],[.902,.737,.384,-.048],[1,.598,.4,.036]]}
export const mercury={key:'mercury',L:4.572,W:1.651,mast:-.619,H:6.478,boom:1.071,foot:2.481,sloop:true,
 stations:[[0,.009,.623,.509],[.024,.091,.591,.139],[.058,.221,.555,-.013],[.137,.464,.493,-.101],[.24,.728,.453,-.171],[.331,.869,.411,-.221],[.481,.982,.383,-.232],[.569,1,.365,-.219],[.676,.972,.358,-.199],[.789,.896,.369,-.128],[.887,.792,.387,-.069],[1,.623,.421,-.013]]}

export function dinghyHull(B,f,boat,{full=true,trim=0x224967,cover=0,ashore=false,bare=true}={}){
 const {L,W,mast,H,sloop}=boat,foot=sloop?.384:.328
 const beam=W*.5,deck=boat.stations
 for(let s of [-1,1]){
  let old
  for(const [t,w,y,b] of deck){
   const x=beam*w*s,z=L*(t-.5)
   const v=(a,h)=>f.p(x*a,h,z)
   const poly=full?[
    [v(0,b),0],[v(.423,b+.027),dull],[v(.689,b+.092),gel],[v(.828,b*.657+y*.343),gel],
    [v(.913,b*.415+y*.585),gel],[v(.947,b*.289+y*.711),gel],[v(.957,b*.273+y*.727),trim],
    [v(.996,y-.052),gel],[v(1.012,y-.034),trim],[v(1.011,y-.009),carbon],[v(1,y+.009),gel],
    [v(.938,y+.014),gel],[v(.864,y-.009),dull],[v(.695,y-.024),gel],[v(.681,.101),dull],[v(0,.052),0xafc4c4]
   ]:[[v(0,b),0],[v(.796,b*.74+y*.26),dull],[v(.977,y-.053),gel],[v(1,y),trim],[v(.705,y-.027),gel],[v(.664,.107),dull],[v(0,.082),0xb0b9ba]]
   if(old){
    for(let i=1;i<poly.length;i++){
     const q=[old[i-1][0],poly[i-1][0],poly[i][0],old[i][0]]
     B.poly(s===1?q:q.reverse(),poly[i][1])
    }
    const fore=t<=(sloop?.337:.267),aft=t>.954
    if(fore||aft||cover){
     const a=full?11:4
     const q=[old[a][0],poly[a][0],v(0,y+(cover&&!fore?.161:0)),old.top]
     B.poly(s===1?q:q.reverse(),fore||aft?gel:cover)
    }
   }
   poly.top=v(0,y+(cover?.161:0));old=poly
   if(!t||t===1){
    const k=full?10:3
    for(let i=0;i<k;i++)B.poly([poly[i][0],poly[i+1][0],v(0,y)],t?gel:dull)
   }
  }
  if(!cover){
   f.block(beam*.768*s,foot-.061,.151,.199,.041,L*.362,dull)
   f.block(beam*.759*s,foot-.029,.25,.143,.027,L*.271,0xc5cfcd)
   if(full)for(let j=0;j<3;j++)f.block(s*beam*.759,foot-.002,.254+(j-1)*.352,.097,.003,.293,0xbec8c1)
  }
  if(sloop||bare)f.beam([.715*s,foot-.021,-.135],[0,H*.821,mast+.127],full?.0059:.0089,metal,4)
  if(full&&!cover){
   f.block(.686*s,foot+.025,-.116,.072,.083,.096,metal)
   for(const z of [-.693,.021,1.103]){
    f.block(s*.584,foot+.021,z,.131,.046,.095,carbon)
    f.block(s*.584,foot+.067,z,.108,.037,.073,metal)
   }
   const line=s>0?0xc45043:0x7598bd
   for(let i=0;i<7;i++){
    const knot=k=>[s*.423+.113*cos(k*2.418),.088+i*.004,.048+.199*sin(k*2.418)]
    f.beam(knot(i),knot(i+1),.009,line)
   }
  }
 }
 if(!cover){
  // Centerboard trunk, thwart, inspection port and hiking straps.
  f.block(0,.067,.163,.132,.304,L*.312,gel)
  f.block(0,.365,.204,.135,.043,L*.217,wood)
  f.block(0,.409,.197,.056,.012,L*.152,carbon)
  f.block(0,.314,-.172,W*.789,.041,.196,dull)
  for(const s of [-1,1])f.beam([.28*s,.129,-.188],[.28*s,.111,1.011],.027,0x2a3645,5)
  if(!ashore)f.block(0,-.628,.078,.052,.638,.474,0x425562)
  f.lathe(0,-L*.389,[[.104,.48],[.104,.528],[.093,.531],[.006,.532,gel]],metal,10)
 }
 // Aluminum rig, rake, spreaders, and bow painter.
 const tip=mast+.18
 f.beam([0,foot-.067,mast],[0,H,tip],.042,metal,full?12:6)
 f.beam([0,H,tip],[0,H+.027,tip],.061,carbon,7)
 if(bare||!sloop)f.beam([0,H*.82,mast+.136],[0,sloop?.572:.492,-L*.473],full?.006:.011,metal,4)
 if(!bare&&full){
  for(const k of [-1,1])f.beam([k*.046,.497,mast-.016],[k*.048,H,tip],.006,k>0?0xdb3544:rope,4)
  f.beam([0,.547,mast],[0,.562,-L*.413],.013,rope,5)
  f.block(0,.567,-L*.426,.165,.044,.043,metal)
 }else if(bare){
  f.beam([0,.897,mast],[0,.896,mast+L*.491],.041,metal,6)
  f.beam([0,H*.746,mast+.139],[0,.896,mast+L*.466],.009,rope,4)
 }
 if(!ashore){
  f.block(0,.169,L*.5+.036,.089,.266,.083,metal)
  if(bare)f.block(0,0,L*.5+.078,.048,.489,.094,0x574139)
 }
 return B
}
export function offsetBoat(boat,z){return boat.mast+.18*(z-.32)/(boat.H-.32)}
export function sailArt(boat,num,theme='club'){
 const cbi=boat.sloop,red=!cbi&&num%2===1&&theme==='club',crimson=theme==='harvard'
 const cv=document.createElement('canvas')
 cv.width=512;cv.height=1024
 const c=cv.getContext('2d'),r=dice(9418+num)
 const bright=red?'#f04341':crimson?'#af2844':'#fffcf1',color=red||crimson?'#fff7de':cbi?'#263960':'#ce2234'
 const tint=c.createLinearGradient(0,0,412,1014)
 tint.addColorStop(0,bright);tint.addColorStop(.55,red?'#db2a32':crimson?'#8f2335':'#e6e7df');tint.addColorStop(1,bright)
 rect(c,0,0,512,1024,tint)
 for(let i=0;i<1024;i+=2)rect(c,0,i,512,.667,'rgba(22,46,77,'+(.024+r()*.085)+')')
 for(let i=0;i<512;i+=2)rect(c,i,0,.62,1024,'rgba(255,255,255,.046)')
 const line=(x,y,u,v,w,col)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 for(let i=0;i<9;i++){
  const y=i*126+11
  line(0,y,512,y-22,3,'#443f4127');line(0,y+3,512,y-19,1.26,'#ffffff83')
  c.setLineDash([2.3,1.83]);line(0,y-3,512,y-25,.84,'#22181369');c.setLineDash([])
 }
 rect(c,0,0,7,1024,'#eee8dc')
 rect(c,7,0,2,1024,'#777a8351')
 for(let i=0;i<27;i++)rect(c,1,13+i*38,5,3,'#152126')
 if(cbi){
  c.save();c.translate(66,233);c.scale(-1,1);c.scale(.84,.87)
  c.beginPath();c.moveTo(-44,-20);c.lineTo(-4,-4);c.lineTo(2,11);c.lineTo(-37,1);c.closePath()
  c.fillStyle=color;c.fill();ink(c,'CC',24,6,38,56,color,'italic 900');c.restore()
 }else{
  ink(c,crimson?'H':'T',66,206,99,79,color,'bold 99px Georgia')
  if(!crimson)ink(c,'M I T',65,266,26,92,color,'900')
 }
 c.save();c.translate(127,427);if(cbi)c.scale(-1,1)
 ink(c,String(num),0,0,136,176,color,'700');c.restore()
 for(let i=1;i<=3;i++)line(106*i,233*i,163*i,226*i,8,'#fff6d1bb')
 const mat=new T.MeshLambertMaterial({map:staticTexture(new T.CanvasTexture(cv)),side:T.DoubleSide,emissive:new T.Color(bright).multiplyScalar(.058)})
 mat.map.colorSpace=T.SRGBColorSpace
 mat.map.anisotropy=4
 return mat
}

// Follow the mast or forestay and the boom with an actual membrane.
// A tack passes the battens through a slack state before they fill on
// the other side. The force that drives the boat also controls camber.
function cloth(boat,material,jib=false,full=true){
 const cols=full?18:6,rows=full?25:8
 const count=(cols+1)*(rows+1),position=new T.BufferAttribute(new Float32Array(count*3),3),uv=new T.BufferAttribute(new Float32Array(count*2),2)
 const geo=new T.BufferGeometry(),ind=[],{L,mast,H,boom,foot}=boat
 const y0=jib?.552:boom+.062,y1=jib?H*.819:H-.119
 const tip=offsetBoat(boat,y1),fore=-L*.477
 const chord=jib?1.558:foot
 const stations=[]
 for(let i=0;i<=rows;i++){
  const t=i/rows,v=1-t,z=(jib?fore:offsetBoat(boat,y0))*v+t*tip
  const h=t*y1+v*y0,b=(jib?.011:.126)*sin(PI*t)
  const w=(v+b+.011)*chord
  stations.push({w,z,h,t})
  for(let j=0;j<=cols;j++){
   const k=i*(cols+1)+j
   uv.setXY(k,j/cols*(w/chord),t)
   if(i*j)ind.push(k-cols-2,k-cols-1,k-1,k-1,k-cols-1,k)
  }
 }
 geo.setAttribute('position',position);geo.setAttribute('uv',uv);geo.setIndex(ind)
 const sail=new T.Mesh(geo,material)
 sail.name=jib?'Mercury · jib':'Radial-cut mainsail'
 sail.castShadow=true;sail.receiveShadow=true
 function update(a,load,time=0){
  let idx=0
  const bend=Math.tanh(a*8),wind=clamp(load,0,1)
  for(const {w,z,h,t} of stations){
   const dir=(jib?.535:1)*a+bend*t*t*.117*(1.56-wind),c=cos(dir),s=sin(dir)
   for(let j=0;j<=cols;j++){
    const u=j/cols
    const belly=bend*(.042+.087*wind)*sin(pow(u,.911)*PI)*w*(.414+.722*sin(t*PI))
    const ripple=(1-wind)*u*u*(.009+.043*sin(PI*t))*sin(31.2*t-12*time+11*u)
    const e=belly+ripple
    position.setXYZ(idx++,u*w*s+e*c,h+u*(1-t)*(jib?.371:.059),z+u*w*c-e*s)
   }
  }
  position.needsUpdate=true
  geo.computeVertexNormals()
 }
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,H*.512,0),H*.745)
 update(.194,.88)
 return {sail,update,clew:target=>target.fromBufferAttribute(position,cols)}
}
function tackle(root,n,shade=0xf8f2da){
 const attr=new T.BufferAttribute(new Float32Array(n*6),3)
 const g=new T.BufferGeometry()
 g.setAttribute('position',attr)
 const line=new T.LineSegments(g,new T.LineBasicMaterial({color:shade}))
 line.frustumCulled=false;root.add(line)
 return (...points)=>{
  let p=0
  for(let i=1;i<points.length;i++){
   attr.setXYZ(p++,...points[i-1]);attr.setXYZ(p++,...points[i])
  }
  attr.needsUpdate=true
 }
}
function steering(boat,mat){
 const B=batch(T,mat),f=B.frame(0,0)
 const {L}=boat
 f.block(0,-.584,.106,.049,1.052,.199,0x626461)
 f.block(0,-.264,.167,.062,.671,.155,dull)
 f.block(0,.263,.046,.065,.233,.073,carbon)
 f.beam([0,.467,.093],[0,.541,-L*.318],.027,wood,7)
 f.beam([0,.539,-L*.289],[0,.541,-L*.323],.034,carbon,6)
 const rudder=B.mesh('Tiller and rudder')
 rudder.position.set(0,0,L*.5+.073)
 return rudder
}
export function rig(boat,num,{crew=true,theme='club',full=true}={}){
 const root=new T.Group(),mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.07,roughness:.43})
 const B=batch(T,mat),X=batch(T,mat)
 const {L,H,W,mast,sloop,foot,boom}=boat
 dinghyHull(B,B.frame(0,0),boat,{full,bare:false,trim:sloop?0x244d89:num%2?0xb82e37:0x243a6a})
 const hull=B.mesh(sloop?'Community Boating · Mercury':'MIT · Tech dinghy')
 const arm=X.frame(0,0)
 arm.beam([0,0,0],[0,.044,foot+.034],.045,metal,9)
 for(let at of [.035,.346,.654,1]){
  const z=foot*at
  arm.beam([0,.018,z-.024],[0,.018,z+.027],.054,carbon,8)
  arm.block(0,-.084,z,.044,.084,.043,metal)
 }
 const spar=X.mesh('Boom')
 const base=offsetBoat(boat,boom)
 spar.position.set(0,boom,base)
 const main=cloth(boat,sailArt(boat,num,theme),false,full)
 const jib=sloop?cloth(boat,new T.MeshLambertMaterial({side:T.DoubleSide,color:0xf6f0dc,emissive:0x282522}),true,full):null
 root.name=hull.name+' #'+num
 const rudder=steering(boat,mat)
 root.add(hull,spar,main.sail,rudder)
 if(jib)root.add(jib.sail)
 const hand=crew?townie(T,{pfd:true}):null
 if(hand)root.add(hand.root)
 const mainSheet=tackle(root,6,0xd6d0b8),front=jib?tackle(root,2,0xc84729):null,clew=new T.Vector3()
 const burgeeB=batch(T,mat),point=[0,H+.018,mast+.18]
 burgeeB.poly([[0,0,0],[0,.174,0],[0,.116,.517]],sloop?0xfbca44:0xe5473d)
 const vane=burgeeB.mesh('Wind pennant')
 vane.position.set(...point);root.add(vane)
 const extension=new T.Mesh(new T.CylinderGeometry(.016,.016,1,6),new T.MeshLambertMaterial({color:0x323238}))
 root.add(extension)
 const hA=new T.Vector3(),hB=new T.Vector3(),n=new T.Vector3(),up=new T.Vector3(0,1,0)
 function set(a,load,wind,steer,heel,now,dt){
  spar.rotation.y=a
  main.update(a,load,now)
  if(jib){
   jib.update(a,load,now)
   front([-.687,.382,.037],jib.clew(clew).toArray(),[.687,.382,.037])
  }
  const co=cos(a),si=sin(a)
  const onArm=t=>[si*t*foot,boom-.044,base+co*t*foot]
  rudder.rotation.y=-steer*.496
  vane.rotation.y=wind+.106*sin(8.41*now)
  const s=Math.tanh(a*19),x=-W*.351*s,z=boat.sloop?.847:.799
  const y=sloop?.382:.358
  if(hand){
   hand.root.position.set(x,y-.006*sin(now),z)
   hand.root.rotation.y=-s*.797
   hand.sit(dt,{sail:s>=0?-1:1,turn:steer,heel:heel*1.48-.105*s,gaze:s*.4+steer*.287})
  }
  mainSheet([0,y,-.228],onArm(.337),[0,.469,-.148],onArm(.647),onArm(.657),[0,.449,.227],[x*.608,y+.246,z-.181])
  hA.set(-L*.315*sin(rudder.rotation.y),.546,L*.5+.073-L*.315*cos(rudder.rotation.y))
  hB.set(x*.751,y+.352,z+.156)
  extension.position.lerpVectors(hA,hB,.5)
  n.copy(hB).sub(hA)
  extension.scale.y=n.length()
  extension.quaternion.setFromUnitVectors(up,n.normalize())
 }
 set(.616,.77,1.385,0,0,0,.012)
 moving(root)
 return {root,hull,vane,rudder,spar,hand,set,boat}
}
