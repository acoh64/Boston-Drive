import {lamp} from '../../spans.js'
import {along,across,point} from './ground.js'
import {lobby,floor,jade,patina,iron,red,steel,light,black,brick,sides,shore} from './islands.js'
import {walk,pier,roundel,threshold} from './shelter.js'

const {abs,ceil}=Math
const north=14302.52,south=14335.23,mid=(north+south)*.5
const west=3.47,east=shore-west
const sand=0xb9b7a7,roof=0x919a92,eave=5.17,ridge=8.371
const landing=(d,l,h=lobby)=>point(d,l,h)

function concourse(scene,B,G,art){
 // Leave actual openings for all four flights through the mezzanine.
 const f=along(B,mid,0,lobby)
 function deck(a,b,l,r){
  f.block(.5*(a+b)-mid,-.641,.5*(l+r),b-a,.641,r-l,0xb7b0a2,4)
  for(const x of [a,b])f.block(x-mid,-.76,.5*(l+r),.094,.122,r-l,iron)
 }
 deck(north,south,east,shore-1.413)
 deck(north,south,shore+1.413,-1.413)
 deck(north,south,1.413,west)
 for(const l of [0,shore]){
  deck(14315.54,14329.366,l-1.417,l+1.417)
  deck(north,14309.38,l-1.417,l+1.417)
  for(const side of sides){
   for(const [a,b] of [[14309.38,14315.53],[14329.38,south]]){
    const z=l+side*1.487
    f.block(.5*(a+b)-mid,.03,z,b-a,1.007,.13,steel,6)
    f.block(.5*(a+b)-mid,1.036,z,b-a,.069,.146,iron)
   }
  }
 }
 for(let i=0;i<6;i++){
  const d=north+1.618+i*5.89,u=across(B,d,shore*.5,lobby)
  const w=west-east-.353
  if(i>1&&i<5){
   u.block(0,-1.054,0,w,.429,.276,jade,6)
   u.block(0,-1.084,0,w,.077,.533,iron)
  }else{
   for(const x of [-6.872,6.872])u.block(x,-1.02,0,6.277,.398,.239,jade)
  }
  u.block(0,4.267,0,w,.277,.156,jade)
  for(const s of sides){
   u.block(6.155*s,4.11,0,8.24,.215,.252,light,16)
   if(i%2===0)lamp(scene,u.p(5.348*s,4.101,0),.748,0xffddae,lobby)
  }
 }
 // Fare gates in the lobby, with amber readers and red paddle doors.
 for(let j=0;j<=5;j++){
  const x=-3.99+j*1.57
  f.block(x,0,-8.479,.288,1.016,1.729,steel,6)
  f.block(x,1.013,-8.479,.316,.174,1.742,iron)
  f.block(x,1.189,-9.025,.217,.023,.221,0xf3a538,32)
  if(j<5)f.block(x+.437,.198,-8.478,.652,.754,.061,red)
 }
 f.block(-.069,2.721,-8.482,6.122,1.101,.18,black)
 art.door(along(B,mid+.069,-8.482,lobby,-1),0,2.761,.108,6.038,1.019)
 for(const x of [-2.449,2.449])f.block(x,3.812,-8.482,.056,1.391,.054,steel)
 // Floor-to-ceiling bands of teal metalwork frame the glazed hall.
 function wall(d,l,dir,len,end){
  const t=end?across(B,d,l,lobby,dir):along(B,d,l,lobby,dir)
  const n=ceil(len/2.31),w=len/n
  for(let i=0;i<n;i++){
   const x=w*(i+.5)-len/2
   const inlet=!end&&abs(x*dir+12.227)<(dir<0?2.392:1.93)
   if(!inlet){
    t.block(x,-.34,0,w,.902,.241,0xac7862,2)
    t.block(x,.489,.046,w,.164,.309,0xddcbb3)
    G.poly([t.p(x-w/2,.611,0),t.p(x+w/2,.611,0),t.p(x+w/2,3.642,0),t.p(x-w/2,3.642,0)],0x7098a7)
    t.block(x,2.663,0,w,.092,.112,patina)
    t.block(x-w/2,0,0,.123,3.676,.112,jade)
   }
   t.block(x,3.526,0,w,1.511,.24,sand,6)
   t.panel(x,4.241,.128,w-.11,.401,iron,7)
  }
  t.block(0,-.624,.091,len,.298,.321,jade,6)
  t.block(0,3.429,.079,len,.123,.331,jade)
  t.block(0,4.936,.109,len+.334,.277,.662,jade)
  t.block(0,4.953,.456,len+.342,.11,.077,red)
  if(end){
   t.block(0,3.546,.225,6.417,1.148,.135,black)
   art.name(t,0,3.58,.31,6.266,1.078)
  }
 }
 for(const s of sides){
  wall(s<0?north:south,shore*.5,s,west-east,true)
  wall(mid,s<0?east:west,s,south-north,false)
  const q=along(B,mid,s<0?east:west,lobby,s)
  const half=(south-north)*.5+.502
  B.poly([q.p(-half,eave,0),q.p(half,eave,0),q.p(0,ridge,0)],0x9eb2a9,6,[0,0,13.6,0,6.8,1.3])
  for(const c of sides)q.beam([0,ridge,.127],[half*c,eave,.127],.124,jade,5)
  q.panel(0,eave+.055,.021,9.331,1.7,iron,7)
  art.t(q,0,eave+.041,.18,2.261)
  const low=mid+half*s
  const panel=(l,r,dy,c)=>B.poly([f.p(0,ridge+dy,l),f.p(0,ridge+dy,r),
   f.p(low-mid,eave+dy,r),f.p(low-mid,eave+dy,l)],c,6,[0,0,(r-l)*.418,0,(r-l)*.418,7.172,0,7.172])
  panel(east-.47,west+.47,0,roof)
  panel(east-.47,west+.47,-.156,light)
  for(let i=0;i<=22;i++){
   const z=east-.423+(west-east+.842)*i/22
   panel(z-.038,z+.038,.034,0x637d72)
   if(i%4===1)f.beam([0,ridge-.185,z],[low-mid,eave-.293,z],.192,patina,4)
  }
 }
 f.block(0,ridge-.074,shore/2,.409,.116,west-east+.969,patina)
}

function columbia(B,G,g,art){
 const start=[1844.69,10.788,3624.559]
 const top=landing(14240.911,.189),branch=landing(14258.1,shore)
 walk(B,G,art,start,top,5.032,'glass')
 walk(B,G,art,[1847.031,lobby,3629.02],branch,3.197,'glass')
 walk(B,G,art,landing(14253.621,0,floor),top,2.768,'open',true)
 walk(B,G,art,landing(14269.164,shore,floor),branch,2.622,'open',true)
 // Side piers sit within the platform, clear of the running rails.
 for(const [d,l] of [[14240.123,0],[14257.666,shore]]){
  for(const s of sides){
   const [x,,z]=landing(d,l+s*1.433)
   pier(B,g,x,z,lobby-.416,.539,false)
  }
 }
 const door=B.frame(1844.69,start[2],-1,0,start[1])
 threshold(B,art,door,5.159)
 door.block(0,3.43,0,5.268,.259,.679,patina,6)
 for(const x of [-2.701,2.701]){
  door.block(x,-.37,-1.043,.544,4.361,2.148,brick,2)
  door.block(x,3.978,-1.04,.695,.193,2.233,sand)
 }
 door.block(0,3.628,0,.171,1.338,.095,iron)
 roundel(B,art,1844.69,14.311,3624.513,1,0,.746)
}

function sydney(B,G,g,art){
 const street=[1834,3.289,3712.74],top=[1841.16,lobby,3701.18]
 walk(B,G,art,landing(14305.36,west),top,3.451,'glass')
 walk(B,G,art,street,top,3.121,'glass',true)
 threshold(B,art,B.frame(1834,3712.74,.8501,.5266,street[1]),3.926)
 for(const [x,z] of [[1840.03,3702.65],[1842.02,3700.01]])pier(B,g,x,z,lobby-.426,.68)
 for(const s of sides)g.addPost(1834+1.683*s,3712.74+1.041*s,.22)
 // Exit-only crossing toward the south end of Sydney Street.
 const h=9.606
 walk(B,G,art,landing(14394.14,shore-1.372,h),landing(14394.14,17.277,h),2.827,'low')
 for(const [l,d] of [[0,14377.64],[shore,14382.84]]){
  const up=d+9.267
  walk(B,G,art,landing(d,l,floor),landing(up,l,h),2.604,'low',true)
  walk(B,G,art,landing(up,l,h),landing(14392.836,l,h),2.613,'low')
  for(const s of sides){
   const [x,,z]=landing(14394.14,l+s*1.27)
   pier(B,g,x,z,h-.451,.428,false)
  }
 }
 const [x,,z]=landing(14394.14,17.277,h)
 const ff=B.frame(x,z,.9955,-.095,g.height(x,z))
 ff.block(0,-.319,0,3.104,h-g.height(x,z)+2.938,3.673,brick,2)
 ff.block(0,h-g.height(x,z)+2.525,0,3.34,.267,3.893,patina)
 ff.block(0,0,1.881,2.391,2.318,.119,iron,7)
 art.exit(ff,0,2.421,1.908,2.351)
}
export function hall(scene,g,B,G,art){
 concourse(scene,B,G,art)
 columbia(B,G,g,art)
 sydney(B,G,g,art)
}
