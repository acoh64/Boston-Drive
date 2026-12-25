import {fanlight,windowUnit,gilded} from './elevations.js'
import {doorTree} from './sidewalk.js'
import {ink} from '../panels.js'
const stone=0xc1ad94,vein=0xac8c70,steel=0x363e40,black=0x222728,offwhite=0xd5c4a8
const green=0x679086
// This lobby faces Gloucester. The canopy is a section of a barrel vault,
// with a glass roof and trusses in front of three separate sets of doors.
export function hynes(ctx,q,glassWall,glassEntry){
 const {f,B,r,glass,signs}=ctx,{block,p,beam,panel}=f
 const d=-5.296,w=q.width
 const local=(x,y,z)=>p(x,y,z+d)
 r.block(0,-.082,-8.222,w,.18,6.746,stone)
 r.block(0,.031,-11.032,w,13.382,.446,0xc3b297)
 r.block(0,12.703,-8.097,w,.673,6.987,0xc4c6bd)
 for(let j=0;j<=10;j++){
  const x=(j-5)*2.393
  r.block(x,12.592,-8.19,.206,.121,4.856,0xf6f4e4,32)
 }
 block(0,13.046,d-.07,w,16.12,.728,stone,5)
 for(let i=-1;i<=1;i++){
  const x=i*8.328
  glassEntry(ctx,x,.11,d+.063,6,6.897,2.911,black)
  glassWall(ctx,x,3.19,d+.116,6.872,5.695,5,3,steel,.096)
  block(x,2.91,d+.199,6.836,1.038,.495,black)
  fanlight(B,f,x,8.794,d+.129,3.377,stone,{bays:7,mid:true,depth:.246,rib:steel,trim:vein})
  block(x,8.89,d-.223,7.744,4.271,.299,stone,5)
  for(const s of [-1,1])r.block(x+s*3.507,0,d-2.836,.354,12.95,5.885,0xbdaea1)
  if(i===0){
   const plaque=signs.plate('hynes',781,114,(c,W,H)=>{
    ink(c,'JOHN B. HYNES',W/2,39,41,W-39,'#ead5ac','bold 44px Georgia,serif')
    ink(c,'VETERANS MEMORIAL CONVENTION CENTER',W/2,87,22,W-43,'#e0c69b')
   })
   plaque(f,x,2.988,d+.465,6.556,.892)
  }
  for(let j=0;j<7;j++)r.block(x+(j-3)*1.008,3.785,d-2.526,.054,.053,3.772,0xffffff,32)
 }
 for(let i=-1.5;i<=1.5;i++){
  const X=i*8.328
  block(X,-.184,d+.067,1.543,13.558,1.35,stone,5)
  block(X,-.134,d+.185,1.591,1.657,1.346,vein,4)
  for(let j=0;j<6;j++)block(X,2.676+j*1.401,d+.194,1.586,.175,1.142,vein,5)
  doorTree(f,X,d+1.816)
  for(let k=-1;k<=1;k++)beam([X,4.783,d+.84],[X+k*1.538,6.664,.534],.083,steel)
  beam([X,6.664,d+.84],[X,6.664,1.743],.13,steel,6)
 }
 for(let j=0;j<3;j++)windowUnit(f,(j-1)*8.342,15.297,d+.353,4.648,9.804,offwhite,{frame:steel,divide:.485,sashes:4,muntins:true})
 for(const s of [-1,1]){
  block(s*(w/2-.127),.011,d*.5,.398,6.68,-d+.735,stone,5)
  for(let j=0;j<2;j++){
   const x=s*(w/2-1.37-j*1.145)
   f.lathe(x,1.492,[[.169,.022],[.134,.131],[.102,.677],[.153,.786],[.057,.921]],black,8)
  }
 }
 // Curved glass roof grid and the lead-coated copper ridge behind it.
 const n=34
 const point=(i,j)=>{
  const x=(i/n-.5)*28.584,u=j/8,h=8.633*Math.sqrt(Math.max(0,1-(x/14.73)**2))
  return [x,6.854+(1-u)*h,d+.061+u*7.006]
 }
 const at=(i,j)=>glass.p(...point(i,j))
 for(let i=0;i<n;i++)for(let j=0;j<8;j++){
  ctx.panes.poly([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],0xdbe6e8)
  beam(point(i,j),point(i,j+1),i%4?.032:.076,steel,4)
  beam(point(i,j),point(i+1,j),j%2?.027:.059,steel,4)
 }
 for(let k of [0,n]){
  beam(point(k,0),point(k,8),.133,steel)
  beam([point(k,0)[0],6.66,d],point(k,0),.121,steel)
  beam([point(k,0)[0],6.66,d],point(k,8),.11,steel)
 }
 block(0,6.551,.534,28.613,.242,.316,steel)
 for(let j=0;j<=n;j+=2){
  const a=point(j,6.587)
  beam([a[0],6.744,.534],a,.052,steel,4)
  if(j<n)beam([a[0]+.8,6.705,.534],a,.037,steel,4)
 }
 block(0,6.643,1.791,28.771,.251,.488,black)
 block(0,6.508,1.763,28.801,.127,.416,steel)
 for(let i=0;i<=n;i++)block(28.581*(i/n-.5),6.746,1.957,.064,.316,.309,steel)
 gilded(ctx,f,'H Y N E S   C O N V E N T I O N   C E N T E R',0,6.533,2.056,12.411,.346,'#ebd5b2')

 const right=139.368,left=-29.536
 const cap=(x,Y,Z)=>local(x,Y,Z)
 block((left+right)/2,28.413,d-.211,right-left,.897,.561,stone,5)
 B.poly([cap(left,28.889,.866),cap(right,28.889,.866),cap(right,31.862,-5.6),cap(left,31.862,-5.6)],green)
 for(let x=left;x<=right;x+=1.052)beam([x,28.925,d+.92],[x,31.927,d-5.617],.029,0x548479,4)
 block((left+right)/2,28.791,d+.728,right-left,.227,.515,0x608174)
 for(const [lo,hi,cnt]of [[left,-13.304,2],[13.356,right,15]]){
  const span=(hi-lo)/cnt
  for(let j=0;j<cnt;j++){
   const x=lo+span*(j+.5),d0=d+.273+(j%2)*.149
   const base=lo<0?4.384:5.901
   block(x,base,d0-.356,span,28.656-base,.886,stone,5)
   for(let i=0;i<2;i++)windowUnit(f,x+(i-.5)*span*.491,7.416,d0+.196,1.706,4.121,offwhite,{frame:steel,divide:.398})
   const two=j%3!==1
   for(let i=0;i<(two?2:1);i++){
    const X=x+(two?(i-.5)*span*.457:0)
    windowUnit(f,X,15.148,d0+.321,two?3.378:4.033,11.648,offwhite,{frame:steel,sashes:two?2:3,muntins:true,divide:.483})
   }
   for(let y of [12.586,14.194,20.196,27.437])block(x,y,d0+.117,span,.276,.209,vein)
   for(let s of [-1,1])block(x+s*(span*.5-.11),base,d0+.327,.226,28.532-base,.577,stone,5)
   if(lo>0&&x<112.22){
    block(x,-.188,d0-.325,span,6.211,.646,stone,5)
    for(let s of [-1,1]){
     const X=x+s*span*.243
     panel(X,.134,d0+.084,3.174,5.21,0x777b79,11)
     block(X,3.224,d0+.129,3.343,.644,.137,steel)
     block(X,.13,d0+.13,.097,3.337,.159,steel)
     block(X-1.849,-.03,d0+.2,.552,6.142,.473,stone,5)
    }
   }
  }
 }
 for(let j=0;j<13;j++){
  const x=26.184+j*6.358
  if(j===5||j===10)continue
  const Y=.869,d1=d+6.895
  f.lathe(x,d1,[[.149,-.103],[.121,.135],[.087,Y-.032],[.042,Y+.096]],black,8)
 }
 // Rooftop roundhouse and circular skylight over the escalators.
 f.lathe(-1.7,d-21.336,[[10.12,28],[10.12,37.195],[10.38,37.315],[10.26,37.727],[.112,38.143,green]],0xb48760,48,2)
}
