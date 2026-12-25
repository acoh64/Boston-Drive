import * as T from 'three'
import {batch,dice} from './architectural.js'
import {areaDetail} from './publicWorks.js'
import {staticTexture} from './staticBuffers.js'
import {rect} from './panels.js'
const {hypot,abs,cos,sin,PI,max,min,floor}=Math

function decking(){
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const a=c.getContext('2d'),r=dice(229)
 rect(a,0,0,1024,512,'#423934')
 for(let i=0;i<16;i++){
  const y=i*32,col=r()*24
  rect(a,0,y,1024,30.24,'rgb('+(159+col)+','+(143+col)+','+(123+col)+')')
  rect(a,0,y+.5,1024,1.16,'#ffefce8c')
  for(let j=0;j<613;j++){
   rect(a,r()*1272-225,y+1.35+r()*27,r()*196+16,r()*1.6+.254,r()<.575?'#45332219':'#fff4d51f')
  }
  for(let j=0;j<4;j++){
   const x=36+r()*942,b=y+r()*20+6
   a.beginPath();a.ellipse(x,b,21*r()+4,r()*3.25+.85,r()*.13-.065,0,2*PI)
   a.fillStyle='#4c342455';a.fill()
  }
  const j=floor(r()*5)*204.8+1
  rect(a,j,y,1.26,31,'#463934')
  for(let x=0;x<1024;x+=204.8)for(const b of [5,23]){
   a.fillStyle='#564a3b';a.beginPath();a.arc(x+4,y+b,1.59,0,2*PI);a.fill()
   if(abs(x+1-j)<.01){a.beginPath();a.arc(x-4,y+b,1.59,0,2*PI);a.fill()}
  }
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=12;map.wrapS=map.wrapT=T.RepeatWrapping
 staticTexture(map)
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.847,metalness:0,vertexColors:true})
}

export function lifeRing(B,f,x,y,z,r=.386){
 const amber=0xee6529,white=0xf1eedd
 let last
 for(let i=0;i<=32;i++){
  const a=i*PI/16,tone=i%8<2?white:amber,ring=[]
  for(let j=0;j<6;j++){
   const b=j*PI/3,q=r*(.77+.22*cos(b))
   ring.push(f.p(x+q*cos(a),y+q*sin(a),z+r*.223*sin(b)))
  }
  if(last)for(let j=0;j<6;j++){
   const k=(j+1)%6
   B.poly([ring[j],ring[k],last[k],last[j]],tone)
  }
  last=ring
  const u=a+PI/16
  const rope=t=>[x+r*1.063*cos(t),y+r*1.063*sin(t),z-.039]
  if(i<32)f.beam(rope(a),rope(u),.009,0xebe0bd,3)
 }
}
function float(B,W,d){
 const {id,p,h,apron:i}=d
 // The sloped aluminum gangway is a separate quadrilateral so
 // triangulation cannot run a diagonal into the middle of the deck.
 const deck=d.gangway?p.filter((_,j)=>j!==i+1&&j!==i+2):p
 let n=0,u=0,v=0
 for(let j=0;j<p.length;j++){
  const k=(j+1)%p.length,a=p[k][0]-p[j][0],b=p[k][1]-p[j][1],l=hypot(a,b)
  if(l>n){u=a/l;v=b/l;n=l}
 }
 const axis=p[0]
 const point=([x,z],Y=h)=>[x,Y,z]
 function wood(q,y=h){
  W.poly(q.map(p=>point(p,y)),0xffffff,0,q.flatMap(([x,z])=>[((x-axis[0])*u+(z-axis[1])*v)/4.66,((z-axis[1])*u-(x-axis[0])*v)/2.326]))
 }
 const faces=T.ShapeUtils.triangulateShape(deck.map(([x,z])=>new T.Vector2(x,z)),[])
 for(const f of faces)wood(f.map(j=>deck[j]))
 if(d.gangway){
  const spur=p.slice(i,i+4)
  const pts=spur.map(p=>point(p,d.rise(...p)))
  W.poly(pts,0xe7e3d5,0,[0,0,0,1.47,1,1.47,1,0])
  const f=B.frame(0,0),white=0xc2c5c3
  for(const side of [0,1]){
   const [x,y,z]=pts[side===0?0:3],[X,Y,Z]=pts[side===0?1:2]
   const at=(k,h)=>[x+(X-x)*k,y+(Y-y)*k+h,z+(Z-z)*k]
   const N=Math.ceil(hypot(X-x,Z-z)/1.485)
   for(let t=0;t<=N;t++){
    f.beam(at(t/N,-.043),at(t/N,1.122),.046,white)
    if(t<N)for(const s of [-1,1])f.beam(at(t/N,.548+s*.397),at((t+1)/N,.548-s*.397),.023,white)
   }
   for(const a of [-.05,.115,.964,1.092])f.beam(at(0,a),at(1,a),a<0?.114:.037,white)
  }
 }
 const outboard=[813542635,825626937,821142164,827906313].includes(id)
 for(let j=0;j<deck.length;j++){
  const [x,z]=deck[j],[X,Z]=deck[(j+1)%deck.length],n=hypot(X-x,Z-z)
  if(n<.037)continue
  const a=(X-x)/n,b=(Z-z)/n,f=B.frame(x,z,a,b,h)
  f.block(n/2,-.467,0,n,.454,.154,0x847560,4)
  f.block(n/2,-.313,0,n,.168,.207,0x403e37)
  f.block(n/2,-.075,0,n,.087,.184,0xb1a289)
  if(d.gangway&&j===i)continue
  const m=floor(n/(outboard?6.102:8.143))
  for(let j=0;j<m;j++){
   const x=n*(j+.5)/m
   f.block(x,0,0,.212,.038,.122,0x717978)
   f.block(x,.038,0,.088,.067,.096,0xa6abad)
   f.beam([x-.198,.128,0],[x,.1,0],.031,0x9ca5a6,5)
   f.beam([x+.198,.128,0],[x,.1,0],.031,0x9ca5a6,5)
   if(j%3===0||!outboard){
    f.lathe(x-1.37,0,[[.129,-.843],[.139,.424],[.134,.514,0xada5a0],[.027,.566]],0x5a5043,8)
    f.lathe(x-1.37,0,[[.144,.301],[.144,.408]],0xeaebe0,8)
   }
  }
 }
}
export function floatingDocks(scene,g,mat){
 const wood=decking()
 for(const d of g.moorings.pontoons){
  if(d.id==='steps')continue
  const W=batch(T,wood),B=batch(T,mat),group=new T.Group()
  float(B,W,d)
  group.add(W.mesh('Timber planks'),B.mesh('Cleats, piles and flotation'))
  areaDetail(scene,'Charles River · floating dock',d.x,d.z,752,group)
 }
}
