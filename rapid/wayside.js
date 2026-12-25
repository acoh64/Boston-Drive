import * as T from 'three'
import {batch} from '../architectural.js'
import {areaDetail} from '../publicWorks.js'
import {aperture,roofOpenings} from '../storrowTunnel.js'
import {sideKit} from '../transit/subwayTrack.js'
import {charles,westMouth,eastMouth,redPath} from './red.js'
const {floor,abs,max,min,ceil}=Math
const plate=0x626462,earth=0x292827,warm=0xf9c14b,trim=0x24292a
const white=0xeeeeeb,black=0x121a1c,brass=0xb08448,steel=0xb3b9b5
const steps=[-1,1]

export function trackBed(B,path,start,end,tunnel=false,station=false){
 const n=max(1,ceil((end-start)/3.6))
 for(const s of steps){
  const {frame,beam,wall,face,top,pair}=sideKit(B,path,s)
  const lane=d=>path.offset(d,s)
  function side(d){
   return s*(abs(lane(d))+2.365)
  }
  for(let j=0;j<n;j++){
   const d=start+(end-start)*j/n,D=start+(end-start)*(j+1)/n
   const l=lane(d),L=lane(D),a=side(d),A=side(D)
   pair(d,D,l,L,true)
   const i=l+s*1.155,I=L+s*1.155
   beam(d,D,i,I,.014,.129,.125,trim,6)
   beam(d,D,i,I,.18,.055,.227,station?0xb99f73:0xd0c3a4,6)
   if(!tunnel)continue
   top(d,D,0,a,0,A,-.209,earth,4,1)
   // Split the bore where the running tracks diverge vertically. A
   // single high partition also fills the gap on the grade transitions.
   if(s===1){
    const h=path.level(d,-1)-path.level(d,1),H=path.level(D,-1)-path.level(D,1)
    if(abs(h)+abs(H)>.0001)face(d,D,0,0,0,0,min(h,0)-.28,max(h,0)+5.17,min(H,0)-.28,max(H,0)+5.17,0x605952,4,1)
   }
   const wallColor=floor((d+D)/662)%2?0x928c7d:0x86796b
   wall(d,D,a,A,-.25,4.064,wallColor,4,1)
   face(d,D,a,a-s*.935,A,A-s*.935,4.042,4.939,4.042,4.939,wallColor,4,.73)
   top(d,D,0,a-s*.932,0,A-s*.932,4.935,0x71645c,4,.84)
   beam(d,D,a-s*.176,A-s*.176,-.21,.63,.372,0x665e56,4)
   for(const y of [1.103,1.257,1.966,2.157,3.143]){
    beam(d,D,a-s*.103,A-s*.103,y,.072,.083,y===1.257?0x7c4f34:trim,6)
   }
   if(abs(l)>3.18)beam(d,D,s*.21,s*.21,.15,.45,.34,trim,6)
  }
  for(let j=ceil(start/3.867);j*3.867<end;j++){
   const d=j*3.867,f=frame(d,lane(d),s)
   f.block(0,.059,1.157,.211,.162,.231,0x6b614f)
   if(!tunnel)continue
   const u=frame(d,side(d),s),width=abs(lane(d))
   u.block(0,1.032,-.035,.176,2.373,.157,0x584e48)
   for(const y of [1.129,1.284,1.988,2.173,3.182])
    u.block(0,y,-.113,.116,.159,.144,plate,6)
   if(!(j%2)){
    u.block(0,.22,-.14,.151,3.911,.163,plate,6)
    u.beam([0,3.925,-.144],[0,4.843,-1.045],.088,plate,5)
    u.block(0,4.774,-(width+3.25)*.5,.167,.197,width+1.457,plate,6)
    if(s>0&&width>2.01)u.block(0,-.193,-(width+2.364),.152,5.114,.151,plate,6)
   }
   if((j+(s>0?0:2))%5===1){
    u.block(0,2.641,-.201,1.366,.467,.112,trim)
    u.block(0,2.769,-.264,1.218,.14,.11,j%4===0?0xffdbb6:0xe1fbff,16)
    u.block(0,2.551,-.261,1.417,.051,.167,plate,6)
   }
   if(j%11===4){
    u.block(0,.431,-.279,1.276,1.82,.336,trim,6)
    u.block(0,.451,-.46,1.172,1.716,.069,0x778178)
    u.block(.318,1.024,-.51,.134,.296,.101,brass)
    u.block(0,1.656,-.511,.35,.263,.025,warm)
    for(let k=0;k<5;k++)u.block(0,.569+.058*k,-.511,.934,.036,.025,trim)
   }
   if(j%21===8){
    const signal=frame(d,lane(d),s),out=path.layout?2.183:1.759
    signal.block(0,0,out,.159,2.99,.14,trim)
    signal.block(0,1.754,out,.187,1.134,.473,black)
    for(let k=0;k<3;k++){
     const y=1.985+.322*k,go=k===2&&j%3!==1,slow=k===1&&j%3===1
     signal.beam([-.071,y,out],[-.134,y,out],.108,go?0x58ffae:slow?0xffc543:0x38312e,9,go||slow?16:6)
     signal.block(-.097,y+.154,out,.298,.026,.337,trim)
    }
   }
  }
 }
}

export function cutBed(g,path,start,end,half){
 const count=ceil((end-start)/18),cuts=[]
 for(let i=0;i<count;i++){
  const a=start+(end-start)*i/count-.041,b=start+(end-start)*(i+1)/count+.041
  cuts.push(aperture([path.sample(a,-half),path.sample(b,-half),path.sample(b,half),path.sample(a,half)]))
 }
 const cut=roofOpenings(cuts)
 ;(g.railCuts??=[]).push({l:min(...cuts.map(s=>s.l)),r:max(...cuts.map(s=>s.r)),
  t:min(...cuts.map(s=>s.t)),b:max(...cuts.map(s=>s.b)),cut})
}

export function cutRed(g){
 cutBed(g,redPath,westMouth,charles-357,3.518)
 // The road-only corner atlas puts the Memorial Drive blade in the
 // Kendall cut. Move drawing and collision together to the ramp sidewalk.
 const corner=g.corners?.nodes.find(row=>row[0]===-4254&&row[1]===-8694)
 const post=corner?.[5].find(([x,z])=>x===-43218&&z===-87465)
 if(post){post[0]=-43581;post[1]=-86528}
}

export function portal(B,path,d,dir,half,g,high=5.04){
 // Origin faces out of the tunnel. A short dark collar runs back under
 // the street roof to occlude daylight during a camera transition.
 const a=path.sample(d),y=path.level(d,dir)
 const f=B.frame(a.x,a.z,a.dx*dir,a.dz*dir,y)
 for(const side of steps){
  const l=side*(half+.32)
  f.block(-.594,-.527,l,1.252,high+.843,.69,0x88847d,4)
  f.block(-.213,high-.353,l,1.101,.691,.797,0xa69882,4)
  f.block(.051,.149,l,.117,1.821,.53,0x393932)
  for(let j=0;j<6;j++)f.block(.123,.234+.279*j,l,.052,.129,.452,warm)
  f.block(-.123,high-.343,side*(half-.355),.16,.109,.519,white,16)
 }
 const height=max(.527,g.height(a.x,a.z)-y-high+.12)
 f.block(-.776,high,0,1.775,height,2*half+1.472,0x838278,4)
 f.block(-.716,high+height,0,1.915,.087,2*half+1.633,plate,6)
 f.block(-9,4.975,0,18,.088,2*half+.31,black)
}
export function connectBridge(scene,g,mat){
 const B=batch(T,mat)
 const p=redPath
 trackBed(B,p,westMouth,charles-521)
 for(const s of steps){
  const {face,frame,top}=sideKit(B,p,s)
  for(let d=westMouth;d<charles-357;d+=3.6){
   const D=min(d+3.6,charles-357),side=s*3.493
   if(d<charles-521)top(d,D,0,side,0,side,-.216,earth,4,1)
   function rise(k){
    const q=p.sample(k,side)
    return max(.07,g.height(q.x,q.z)-p.level(k,s)+.085)
   }
   face(d,D,side,side,side,side,-.41,rise(d),-.41,rise(D),0x969590,4,.95)
   face(d,D,side,side+s*.218,side,side+s*.218,rise(d),rise(d),rise(D),rise(D),0x888684,4,.89)
   if(d<charles-399){
    const f=frame(d,side,s)
    f.block(.527,-.174,-.054,.161,rise(d)+.167,.129,0x4b535c,6)
   }
  }
 }
 portal(B,p,westMouth,1,3.472,g,4.64)
 const group=new T.Group()
 group.add(B.mesh('Red Line · Cambridge portal and Main Street walls'))
 areaDetail(scene,'Red Line · Main Street',-472,-875,1386,group)
}
