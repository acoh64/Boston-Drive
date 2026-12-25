import {buildNow} from '../../construction.js'
import * as T from 'three'
import {batch} from '../../architectural.js'
import {areaDetail} from '../../publicWorks.js'
import {sideKit} from '../../transit/subwayTrack.js'
import {trackBed,portal} from '../wayside.js'
import {bounds} from './borders.js'
import {cuts,crossing,unobstructed} from './earth.js'
import {overhead} from './crossings.js'

const {abs,ceil,max,min,sin,cos}=Math
const iron=0x4b4945,silver=0xa5aaa5,tan=0xac9d84,dark=0x2f3232
const sides=[-1,1]
function fencing(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d')
 ctx.lineWidth=2.937;ctx.strokeStyle='#5c605e'
 ctx.beginPath()
 for(let i=-8;i<=8;i++){
  ctx.moveTo(16*i+.5,0);ctx.lineTo(16*i+128.5,128)
  ctx.moveTo(16*i+.5,128);ctx.lineTo(16*i+128.5,0)
 }
 ctx.stroke()
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 map.wrapS=map.wrapT=T.RepeatWrapping
 return new T.MeshLambertMaterial({map,alphaTest:.18,side:T.DoubleSide,vertexColors:true,transparent:true,
  depthWrite:false,opacity:.76})
}
function brickwork(B,F,g,path,a,b){
 const n=ceil((b-a)/3.734)
 const deck=sideKit(B,path,1)
 function edge(d,side){
  const [l,r]=bounds(path,d),k=side>0?r:l,p=path.sample(d,k)
  const delta=g.height(p.x,p.z)-path.level(d)
  return {d,k,p,delta,y:max(.18,delta+.104)}
 }
 for(const side of sides){
  let q=edge(a,side)
  for(let i=1;i<=n;i++){
   const t=a+(b-a)*i/n,v=edge(t,side),u=q.d
   const m=(t+u)/2,mid=edge(m,side),s=side
   const l=q.k,r=v.k,top=q.y,Y=v.y,A=min(-.52,q.delta-.49),Z=min(-.52,v.delta-.49)
   deck.top(u,t,0,l,0,r,-.206,0x655f58,10,.707)
   // The wall is drawn on both sides. The platform view sees the cut
   // face. A street camera sees its concrete footing on an embankment.
   const finish=q.delta>3?0x847f75:0x978f82
   deck.face(u,t,l,l,r,r,A,top,Z,Y,finish,4,.832)
   deck.face(u,t,l+s*.26,l+s*.26,r+s*.26,r+s*.26,A,top,Z,Y,finish,4,.941)
   const mframe=deck.frame(m,mid.k,side)
   mframe.block(0,-.411,0,.078,mid.y+.4,.132,0x3f413d)
   for(const h of [.18,.579]){
    if(min(top,Y)>h+.658)deck.beam(u,t,l-s*.081,r-s*.081,h,.072,.078,dark,6)
   }
   if(i%3===0){
    mframe.block(0,-.168,-.125,.504,.386,.285,0x4c4640,6)
    mframe.block(0,.116,-.135,.36,.066,.317,tan)
   }
   const road=mid.delta>5.1&&!!crossing(g,mid.p.x,mid.p.z,3.42)
   if(!road){
    deck.face(u,t,l-s*.229,l+s*.423,r-s*.229,r+s*.423,top,top,Y,Y,0xbdb6a9,4,.988)
    deck.face(u,t,l-s*.229,l-s*.229,r-s*.229,r-s*.229,top-.174,top,Y-.174,Y,0xa29d92,4,1)
    if(!unobstructed(path,m,side,1.96)){
     const H=1.723
     mframe.block(0,mid.y-.143,.098,.092,H+.267,.093,iron,6)
     for(const y of [.051,H]){
      deck.face(u,t,l,l,r,r,top+y,top+y+.059,Y+y,Y+y+.059,iron,6,.84)
     }
     F.poly([deck.point(u,l,top),deck.point(t,r,Y),deck.point(t,r,Y+H),deck.point(u,l,top+H)],
      0x959993,0,[0,0,(t-u)*1.9,0,(t-u)*1.9,H*1.21,0,H*1.21])
    }
   }
   q=v
  }
 }
}
function ballast(B,path,a,b){
 for(const side of sides){
  const k=sideKit(B,path,side)
  const start=ceil(a/.696),end=ceil(b/.696)
  for(let i=start;i<end;i++){
   const d=i*.696
   const f=k.frame(d,path.offset(d,side),side)
   const tone=sin(i*17.8)>.2?0x554b40:0x605246
   f.block(0,-.16,0,.249,.059,2.541,tone,6)
   if(i%2)continue
   for(const z of [-.718,.718])f.block(0,-.118,z,.213,.051,.248,0x4c4842,6)
  }
 }
}

// The Blue Line changes from catenary to third rail at Airport. Keep
// the low-profile contact bar underneath both road crossings, with
// conventional suspended contact wire on the open-air approach.
function wire(B,path,a,b){
 if(path.key!=='blue'||a>449)return
 const end=min(449,b),n=ceil((end-a)/3.896)
 for(const s of sides){
  const k=sideKit(B,path,s)
  for(let j=0;j<n;j++){
   const d=a+(end-a)*j/n,D=a+(end-a)*(j+1)/n
   const x=path.offset(d,s),z=path.offset(D,s)
   k.beam(d,D,x,z,4.689,.033,.052,iron)
   if(d>234){
    k.beam(d,D,x,z,4.721,.077,.125,silver)
    if(j%3===1)k.frame(d,x,s).block(0,4.795,0,.152,.147,.16,iron)
   }else{
    const sag=u=>5.02+.143*cos((u-8)*Math.PI/14)
    k.face(d,D,x,x,z,z,sag(d),sag(d)+.04,sag(D),sag(D)+.04,iron,6)
    k.frame(d,x,s).block(0,4.71,0,.026,sag(d)-4.688,.031,dark)
   }
  }
 }
 for(let d=8;d<450;d+=28){
  if(d<a||d>=b||d>234&&d<333||d>425)continue
  const f=sideKit(B,path,1).frame(d)
  if(d>333){
   f.block(0,4.821,0,.09,.061,6.01,0x647172,6)
   continue
  }
  const w=path.offset(d,1)+1.89
  for(const s of sides){
   f.block(0,-.19,s*w,.32,5.927,.328,0x777773,6)
   f.block(0,0,s*w,.583,.913,.582,0x897e70,4)
   f.beam([0,4.41,s*w],[0,5.403,s*(w-1.11)],.096,dark,5)
   f.block(0,5.105,s*path.offset(d,1),.136,.331,.152,0x4d382a)
  }
  f.block(0,5.331,0,.348,.21,2*w+.56,silver,6)
 }
}

export function buildApproaches(...args){return buildNow(approachSteps(...args))}
export function* approachSteps(scene,g,data,mat){
 let index=0
 const fence=fencing()
 let triangles=0
 for(const {path,start,end} of cuts){
  const n=ceil((end-start)/356)
  for(let i=0;i<n;i++){
   const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
   const shell=new T.Group(),B=batch(T,mat),F=batch(T,fence)
   trackBed(B,path,a,b)
   brickwork(B,F,g,path,a,b)
   overhead(B,g,data,path,a,b)
   wire(B,path,a,b)
   if(!i&&a>0)portal(B,path,a,1,abs(path.offset(a))+2.111,g,4.66)
   if(i===n-1)portal(B,path,b,-1,abs(path.offset(b))+2.111,g,4.66)
   const mesh=B.mesh(path.name+' · ballast, bridges and cuts')
   const net=F.mesh(path.name+' · fencing')
   net.castShadow=false
   shell.add(mesh,net)
   triangles+=mesh.geometry.index.count/3
   const p=path.sample((a+b)*.5)
   areaDetail(scene,path.name+' · rail corridor',p.x,p.z,1150,shell)
   const ties=batch(T,mat),detail=new T.Group()
   ballast(ties,path,a,b)
   const deck=ties.mesh(path.name+' · fasteners and ties')
   deck.castShadow=false;detail.add(deck)
   areaDetail(scene,path.name+' · track detail',p.x,p.z,381,detail)
   yield (index+(i+1)/n)/cuts.length
  }
  index++
 }
 return triangles
}
