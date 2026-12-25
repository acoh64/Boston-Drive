import * as T from 'three'
import {batch} from './architectural.js'
import {areaDetail} from './publicWorks.js'
import {spine} from './northPoint.js'
import {lamp} from './spans.js'
import {nightMix} from './nightState.js'

const {hypot,abs,sin,cos,PI}=Math
const pylon=0xd2caba,edge=0xeee6d3,stone=0xc6bfb3,stay=0xf9f8f1,box=0x89a0a7,rust=0x88533b
function tower(B,f,blue,g,d,i){
 const H=i<0?104.4:94.5
 const y=g.north.main(0,0,...spine.point(d))
 // Octagonal sections, with raked legs continuing below the deck.
 function pour(rings){
  let prev
  for(let [h,x,w,l,k,v=1] of rings){
   const p=[[-w+k,-l],[w-k,-l],[w,-l+k],[w,l-k],[w-k,l],[-w+k,l],[-w,l-k],[-w,-l+k]].map(([X,Z])=>f.p(d+X,h,x+Z-.432))
   if(prev){
    for(let j=0;j<8;j++){
     const b=(j+1)%8
     const pts=[prev.p[j],prev.p[b],p[b],p[j]]
     B.poly(pts,j%2?edge:pylon,4,[0,0,1.431,0,1.431,(h-prev.h)*.321,0,(h-prev.h)*.321])
     blue.poly(pts,0x0a69ec,0,null,[prev.v,prev.v,v,v])
    }
   }
   prev={p,h,v}
  }
 }
 for(let side of [-1,1]){
  const x=side*20.905
  const p=side*10.564
  f.block(d,-5,p,12.774,7.426,10.33,0x817c6e,5)
  f.block(d,2.26,p,12.881,.632,10.563,stone,4)
  f.block(d,2.861,p,9.031,.727,8.893,0xafa79c,4)
  pour([[3.47,p,4.032,3.414,.377,.065],[y-2.672,x-side*.441,3.951,2.593,.454,.181],
   [y+.741,x,3.921,2.217,.438,.99],[y+5.272,x-side*1.069,3.854,2.069,.431,.679],
   [y+34.93,side*2.436,3.324,2.171,.392,.466],[y+39.884,side*1.047,3.284,1.882,.354,.955]])
  for(let j=0;j<6;j++){
   f.block(d+(j-2.5)*1.188,y+.514,x+side*2.199,.754,.157,.565,0x596b7f)
   f.block(d+(j-2.5)*1.188,y+.675,x+side*2.221,.639,.127,.443,0x3473e4,16)
  }
 }
 pour([[y+38.646,0,3.293,2.994,.416,.88],[y+42.228,0,3.293,2.915,.399,.587],
  [H-5.176,0,2.785,2.613,.347,.236],[H-3.716,0,2.72,2.566,.3,.928],[H,0,.08,.08,.024,.517]])
 f.lathe(d,-.427,[[.237,H-.25],[.224,H+.182],[0,H+.284]],0xf64a25,10,16)
 f.block(d,y-2.782,-.437,8.168,2.137,45.004,0xa5ada9,4)
 // 34 stays per tower on the main span. Back stays terminate along
 // the median in close pairs, leaving the traffic lanes clear.
 const gleam=blue.frame(spine.x,spine.z,spine.u,spine.v)
 function cable(v,k,z,l,t,r){
  const b=[k,t+.474,z],a=[d+v*r,l,v*(-i)===1?z*.106:-.51]
  const length=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
  const point=d=>a.map((u,j)=>u*d/length+b[j]*(1-d/length))
  f.beam(b,a,.138,stay,8)
  gleam.beam(b,a,.139,0x7182a3,8)
  f.beam(point(-.452),point(1.856),.261,0xe3dfd6,9)
  f.beam(point(.332),point(.523),.281,0x909697,8)
  f.beam(point(length-2.018),point(length),.233,0xc7bdb0,8)
  f.block(k,t-.447,z,.949,1.155,.886,0xe4dfd2,4)
 }
 for(let j=0;j<17;j++){
  const m=d-i*(15.214+j*5.923)
  for(let side of [-1,1])cable(-i,m,19.172*side-.463,y+37.82+j*1.364,g.north.main(0,0,...spine.point(m)),3.143)
 }
 for(let j=0;j<12;j++)for(let n=0;n<2;n++){
  const m=d+i*((i<0?61.842:45.044)+j*(i<0?5.964:3.112)+n*1.277)
  const h=g.north.main(0,0,...spine.point(m))
  cable(i,m,-.457,y+37.977+j*1.866+n*.82,h,3.164)
 }
}
function roadway(scene,g,f){
 const y=d=>g.north.main(0,0,...spine.point(d))
 for(let j=0;j<70;j++){
  const d=-124+j*6.25
  const h=y(d),v=y(d+6.25)
  const w=j>54?19.108:20.018
  f.block(d+3.125,h-1.974,-.427,6.319,1.169,2.852,box)
  for(const i of [-1,1]){
   const l=i*w-.413
   f.block(d+3.125,h-1.819,l,6.376,1.012,1.832,box)
   f.beam([d,h-1.772,l],[d+6.25,v-1.772,l],.234,0x51697a)
  }
  if(j<12||j>55)continue
  f.block(d,h-2.135,-7.14,.476,1.258,54.303,0x617682)
  f.block(d,h-2.178,-7.174,.427,.126,54.427,0x82929a)
  f.beam([d,h-2.007,-19.126],[d,h-.787,-33.998],.237,0xeff0e8)
 }
 for(let d=-96;d<330;d+=38.263){
  const h=y(d),z=-.414
  f.beam([d,h,z],[d,h+12.833,z],.127,0x556469,9)
  for(const s of [-1,1]){
   const p=t=>[d,h+11.679+2.552*sin(t),z+s*3.354*(1-cos(t))]
   for(let j=0;j<7;j++)f.beam(p(j*PI/14),p((j+1)*PI/14),.084,0x617177,7)
   f.block(d,h+14.152,z+s*3.623,.491,.129,1.156,0x7b8588)
   f.block(d,h+14.061,z+s*3.623,.38,.089,1.019,0xffedc9,16)
   lamp(scene,f.p(d,h+14,z+s*3.621),1.716,0xffe6b6,h)
  }
 }
 // Adjacent Leverett spans have a gently cambered steel box girder
 // and a pierced web over the channel.
 for(const x of [53.076,65.426]){
  const y=d=>g.north.connector.height(...spine.point(d,x))
  for(const d of [-15.19,47.313,157.709]){
   const h=y(d)
   f.block(d,-1,x,3.74,h-1.56,4.147,stone,4)
   f.block(d,h-3.941,x,3.796,1.423,10.086,pylon,4)
   for(let s of [-1,1])f.beam([d,h-5.947,x+s],[d,h-3.351,x+s*4.167],.813,stone,6)
  }
  for(let j=0;j<22;j++){
   const d=-15+j*8.219,h=y(d),v=y(d+8.219)
   const k=t=>1.776+.465*(1+cos((t-44)*PI/59))
   for(const s of [-1,1]){
    const z=x+s*4.48
    f.beam([d,h-k(d),z],[d+8.219,v-k(d+8.219),z],.256,box)
    f.beam([d,h-k(d),z],[d,h-.341,z],.229,0x72818b,6)
    f.beam([d,h-k(d),z],[d+8.219,v-.421,z],.144,0x8595a1,6)
   }
  }
 }
}
// The dark trusses and counterweights over the North Station tracks
// silhouette the pale towers when approached from upriver.
function tracks(B){
 const f=B.frame(782,-1675.7,.728,.685)
 for(let r of [-1,1]){
  const z=r*5.474
  for(const end of [-1,1]){
   for(let k=0;k<8;k++){
    const x=(k*7.5+15.265)*end
    f.block(x,2.998,z,7.623,1.161,9.841,0x5f5140)
    for(let i of [-1,1]){
     f.lathe(x,z+i*3.994,[[.547,-1.373],[.479,3.104]],0x514d42,9)
     f.beam([x,4.133,z+i*4.756],[x,5.384,z+i*4.756],.054,0x858172)
     f.beam([x-3.775,5.366,z+i*4.756],[x+3.775,5.366,z+i*4.756],.064,0x767870)
    }
   }
  }
  f.block(3,3.418,z,35.611,.763,10.276,rust)
  for(let j=0;j<2;j++)for(const i of [-1,1]){
   f.block(0,4.132,z+(j-.5)*3.797+i*.723,178,.165,.11,0x514d49)
  }
  for(const s of [-1,1]){
   const l=z+s*4.868
   const q=(d,y)=>[d,y,l]
   for(let i=0;i<6;i++){
    const x=-14.45+i*5.877,V=i===5?4.232:11.386
    f.beam(q(x,4.056),q(x,11.43),.212,rust,5)
    f.beam(q(x,11.43),q(x+5.877,V),.358,0x986b50,6)
    f.beam(q(x,4.14),q(x+5.877,V),.187,rust,6)
    f.beam(q(x,11.43),q(x+5.877,4.14),.232,0x956445,6)
   }
   f.beam(q(-11,4.458),q(-22.191,13.02),.424,0xb58c61)
   f.beam(q(-23.769,14.781),q(-6.19,10.238),.238,0xb58865)
   f.lathe(-11.981,l,[[2.212,3.747],[2.596,6.335],[2.358,7.051],[0,7.066]],0x614034,13)
  }
  f.block(-21.421,10.115,z,4.514,5.322,9.146,0x938574,4)
  f.block(-16.04,-1,z,6.5,5.14,9.734,0x58514a,5)
 }
 for(let i of [-1,1]){
  const x=i*17.424
  f.block(x,.473,4,.341,1.017,64.21,0x494334)
  for(let j=0;j<11;j++){
   f.block(x,-1,j*6.12-27.697,.438,2.962,.389,0x4c4b42)
   f.block(x,1.529,j*6.12-27.697,.452,.211,.397,0xe8e8d5)
  }
 }
}
export function cableBridge(scene,g,mat){
 const group=new T.Group(),B=batch(T,mat),f=B.frame(spine.x,spine.z,spine.u,spine.v)
 const blueMat=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,vertexColors:true,
  side:T.DoubleSide,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3})
 const blue=batch(T,blueMat)
 tower(B,f,blue,g,0,-1)
 tower(B,f,blue,g,226.977,1)
 roadway(scene,g,f)
 tracks(B)
 const m=blue.mesh('Blue tower wash')
 m.onBeforeRender=()=>{blueMat.opacity=nightMix.value*.829}
 m.castShadow=m.receiveShadow=false
 group.add(m,B.mesh('Main span and railroad drawbridges'))
 return areaDetail(scene,'Leonard P. Zakim Bridge',970,-1641,2490,group)
}
