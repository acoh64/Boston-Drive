import {shrub} from '../../publicWorks.js'
import {word,curtain,doors} from './fixtures.js'
import {university} from './agganis.js'
const brick=0x9d5342,limestone=0xd5c9b5,rail=0x606969,steel=0x929c9f

export function fitRec(kit){
 const {B,trim,art,face,light,level}=kit
 const bu=university(art)
 const K=face(58169,58,59,11.3),{f,t,w}=K
 const white=0xd8d8d3
 // The street drops more than three metres between the main entrance and Buick.
 const feet=(a,d)=>{
  const p=f.p(a,0,d)
  return level(p[0],p[2])-11.3
 }
 f.block(0,-3,.11,w,20.47,.429,white,6)
 f.block(0,15.63,.34,w+.19,1.403,.341,white,6)
 f.block(0,17.087,.35,w+.33,.401,.785,steel)
 for(let i=0;i<10;i++){
  const span=w/10,X=span*(i-4.5),p=feet(X,.627)
  const point=f.p(X,0,0),args=[point[0],point[2],K.args[2],K.args[3],11.3]
  const column={f:B.frame(...args),t:trim.frame(...args),w:span-.249}
  f.block(X,p-.657,.381,span+.047,2.211,.23,0xb69a82,5)
  curtain(column,1.439,15.465,.532,1.772,4,0x9abece,rail)
  if(i>=4)curtain(column,p+.263,1.423,.536,1.772,1,0x96abb3,rail)
  for(let k=0;k<4;k++){
   f.block(X,1.277+k*3.511,.739,span,.398,.723,white,6)
   for(let j=0;j<3;j++)t.block(X,3.874+k*3.511+.214*j,.822,span,.052,.451,0xb4bab6)
  }
  if(i%2===0){
   t.lathe(X-span*.5,.725,[[.488,p-.776],[.472,p+.794],[.246,p+1.056,steel],[.246,15.672,steel],[.33,16.468]],0xbbbab5,10)
   t.block(X-span*.5,16.242,.721,.918,.715,.867,white)
  }
 }
 const y=12.128
 for(let i=48;i<56;i++){
  const pane=face(58169,i,i+1,y)
  pane.f.block(0,-.569,.11,pane.w+.051,17.423,.38,white,6)
  curtain(pane,.47,14.711,.333,1.905,4,0xc2d5dc,white)
  for(let k=1;k<14;k++)pane.t.block(0,4.857+.707*k,.477,pane.w+.136,.08,.15,white)
  for(const h of [4.766,14.716,15.589,16.351]){
   pane.f.block(0,h,.5,pane.w+.262,.288,.744,white)
   pane.t.block(0,h-.234,.612,pane.w+.287,.068,.403,steel)
  }
  if(i<50||i===55)continue
  pane.f.block(0,3.707,1.151,pane.w+.361,.228,2.131,steel)
  pane.f.block(0,3.903,1.581,pane.w+.427,.834,1.138,white,5)
  if(i<54)doors(pane.t,0,.737,.488,Math.max(1,Math.floor(pane.w/1.185)),1.09,2.66)
  pane.t.block(0,3.649,1.733,pane.w-.072,.092,.261,0xffe9be,16)
  pane.f.block(0,-.41,1.231,pane.w+.326,1.147,2.265,0x985847,2)
  light(pane.f,0,3.519,1.494,.747)
 }
 const entry=face(58169,51,54,y)
 // Broad stepped brick plaza, steel handrails and low planted retaining walls.
 for(let j=0;j<6;j++){
  const length=5.376-.373*j
  entry.f.block(0,j*.137-.862,length/2+.46,14.388,.91,length,0xbfb8aa,4)
  entry.f.block(0,.017+j*.137,length+.459,14.475,.068,.14,limestone)
 }
 for(const a of [-7.1,-2.239,2.239,7.1]){
  for(let j=0;j<4;j++)entry.t.block(a,.658-.23*j,3.74+.697*j,.051,1.104,.051,rail)
  entry.t.beam([a,1.763,3.71],[a,1.066,5.876],.044,rail,8)
  entry.t.beam([a,1.763,3.71],[a,1.763,2.92],.042,rail,8)
  entry.t.beam([a,1.066,5.876],[a,1.066,6.142],.042,rail,8)
 }
 const short=word(art,'FitRec','#cd1a2b','#fff9f2','bold 77px Arial',279,104)
 for(const s of [-1,1]){
  const p=entry.f.p(8.244*s,0,4.31),h=level(p[0],p[2])-y
  entry.f.block(8.244*s,h-.392,4.31,2.171,1.164,4.92,brick,2)
  entry.f.block(8.244*s,h+.723,4.31,2.284,.148,5.081,limestone,4)
  for(let j=0;j<4;j++)shrub(trim,entry.t,8.244*s,h+.813,2.57+1.18*j,1.23,.836,0x566a3a,j,4)
  entry.t.lathe(6.131*s,2.233,[[.377,.723],[.377,3.942]],white,12)
 }
 short(t,-40.457,10.09,1.413,4.903,1.752)
 bu(f,37,10.151,1.393,5.27,2.591)
}

// The 881 parcel shares its mesh with a rear wing.
export function college(kit){
 const {art,face,light}=kit
 const bu=university(art)
 for(const [id,i,j,label,n,h,stone] of [
  [58392,20,21,'Student Health Services',881,7.968,false],
  [58312,2,3,'College of General Studies',871,14.62,true]
 ]){
  const {f,t,w}=face(id,i,j)
  f.block(0,-.859,.156,w,h+.863,.378,stone?0xb79575:0xa45342,2)
  f.block(0,h-.232,.196,w,.294,.712,limestone)
  const p=w/9
  for(let a=-4;a<5;a++){
   const x=a*p
   for(let y=.88;y<h-2.64;y+=3.58){
    if(y<4.07&&Math.abs(a)<1.6)continue
    t.block(x,y-.143,.384,p-.7,.166,.48,limestone)
    t.panel(x,y,.363,p-.925,2.283,0xe4e1db,11)
    for(const s of [-1,0,1])t.block(x+s*(p-.958)*.49,y,.397,.072,2.276,.096,rail)
    t.block(x,y+1.634,.391,p-.926,.069,.103,rail)
   }
  }
  f.block(0,-.13,.346,p*2.97,4.599,.881,limestone,5)
  f.panel(0,.12,.819,8.292,3.38,0xcdcfcb,11)
  doors(t,0,.177,.968,4,1.102,2.663)
  f.block(0,3.221,1.069,10.681,.201,2.446,0x6d665e)
  word(art,label,'#b01529','#fff3df','bold 32px Georgia',571,65)(t,0,3.438,1.07,8.831,.932)
  bu(t,-6.83,3.912,.584,2.727,1.387)
  word(art,String(n),'#252420','#eee6d7','bold 61px Arial',157,73)(t,0,2.89,1.191,.927,.377)
  light(f,0,3.152,1.292)
 }
}

// The survey groups the arena, gym and both high-rise residence wings
// in one parcel. Dress the actual upper walls independently. Coordinates
// in this table are wall endpoints, followed by the surveyed parapet top.
export function studentVillage({between}){
 for(const [x,z,X,Z,top,count,bottom] of [
  [-3362.81,189.17,-3366.89,214.32,60.38,8,31],
  [-3366.89,214.32,-3349.33,217.11,60.38,6,28],
  [-3364.84,219.24,-3353.04,221.14,60.38,4,28],
  [-3349.33,217.11,-3342.45,174.1,60.38,14,13],
  [-3342.45,174.1,-3359.94,171.28,60.38,6,13],
  [-3360.04,171.21,-3362.81,189.17,60.38,6,41],
  [-3402.45,187.09,-3390.39,188.89,66.34,4,31],
  [-3387.79,184.53,-3380.94,141.92,70.72,14,28],
  [-3380.94,141.92,-3397.24,139.19,70.72,6,13],
  [-3396.48,139.39,-3403.43,182.06,70.72,14,17],
  [-3403.39,175.65,-3404.36,181.91,66.52,2,18],
  [-3404.36,181.91,-3387.79,184.53,70.72,6,31],
  [-3359.93,171.37,-3382.84,167.66,41,8,13],
  [-3385.25,184.91,-3363.08,188.48,41,8,26]
 ]){
  const {f,w,t}=between([x,z],[X,Z],0),bay=w/count
  f.panel(0,bottom,.1,w+.09,top-bottom,0xa05946,2)
  f.block(0,top-.52,.111,w+.26,.398,.387,limestone,5)
  f.block(0,top-.11,.152,w+.343,.132,.526,rail)
  for(let j=0;j<=count;j+=2){
   f.block((j-count*.5)*bay,bottom,.168,.36,top-bottom-.495,.219,0x98523e,2)
  }
  for(let level=0;top-3.58-level*3.03>=bottom;level++){
   const y=top-3.58-level*3.03
   if(level===1||level%5===4)f.block(0,y-.13,.14,w+.16,.161,.317,limestone,5)
   for(let i=0;i<count;i++){
    const a=(i+.5-count/2)*bay,corner=count===4&&i>0&&i<3
    const width=bay*(corner?.952:.749),high=corner?2.81:1.865
    const Y=y+(corner?.093:.621)
    f.panel(a,Y-.061,.156,width+.164,high+.149,0x453e37)
    f.panel(a,Y,.169,width,high,0xd0d3d0,8)
    t.panel(a,Y+.068,.194,.072,high-.104,0x8b9290)
    t.panel(a,Y+.656,.194,width,.073,0xb5b6ac)
    t.block(a,Y-.092,.183,width+.203,.097,.241,0xcbb99c,5)
   }
  }
 }
}
