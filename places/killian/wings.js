import {stone,pale,lintel,granite,edge,shadow,iron,bronze,concrete,pier,window,bay,podium,inscription,garland,stairs,passage,roof,cornice,brackets} from './limestone.js'
import {base,flanks,crest} from './plan.js'
import {ionic,stoneText} from '../rogers.js'
import {names} from './pavilions.js'

const {abs,PI,cos,sin,round}=Math

// Plaza elevations from the southern face of Building 1 clockwise.
// The smaller three courses of carving above read as relief at distance.
const panels=[
 ['COPERNICVS','DARWIN','LEONARDO DA VINCI','ARCHIMEDES','FARADAY'],
 ['ARISTOTLE','NEWTON','FRANKLIN','PASTEVR','LAVOISIER']
]
function relief(V,f,x,y,z,name,w){
 const size=name.length>=14?.835:1.016
 const width=Math.min(name.length*.828,10.849)
 f.block(x,y-.382,z-.114,w,1.886,.47,pale,4)
 inscription(V,f,x,y+.053,z+.137,width,name,size)
 cornice(f,x,y+1.203,z+.121,w,.668,true)
 f.block(x,y+2.081,z-.177,w,1.924,.509,stone,5)
 f.block(x,y+3.865,z,w+.331,.149,.751,granite)
 f.block(x,y+4.006,z,w+.452,.169,.838,pale)
 const code=names(V.art,name)
 code(f,x,y+2.146,z+.104,w*.863,1.588)
}
function face(V,f,width,name,entry,high=false){
 // End pavilions are 14–15 metres square. A freestanding pair on
 // the court elevation returns to pilasters on the other two faces.
 const x=0
 f.block(x,-3.28,-.297,width,19.817,.586,stone,5)
 podium(f,x,-.079,width)
 for(const s of [-1,1])pier(f,s*(width*.5-.841),-.064,.036,1.323,14.531)
 for(const s of [-1,1])f.block(4.861*s,.096,.074,1.321,14.186,.314,stone,4)
 f.block(x,14.417,.141,width,.357,.656,lintel)
 f.block(x,14.771,.117,width+.18,.179,.919,pale)
 f.block(x,14.943,.148,width+.409,.246,.931,granite)
 relief(V,f,x,15.448,.333,name,width)
 if(entry){
  for(const s of [-1,1])ionic(V.B,f,s*2.628,1.017,.767)
  f.block(x,10.403,.714,7.44,.369,2.859,lintel)
  f.block(x,10.755,.699,7.611,.464,2.872,pale)
  cornice(f,x,11.143,1.986,7.603,.346,true)
  for(const s of [-1,1])f.block(s*3.11,11.264,1.457,.31,.426,1.377,granite)
  window(V,f,x,0,.108,3.832,10.572,15,2)
  window(V,f,x,12.32,.231,2.238,1.695,3,1)
  passage(f,x,.25,2.987)
  const from=(high?3.854:3.48)-crest
  f.block(x,from-.151,.995,13.006,-from+.152,1.996,granite,4)
  stairs(V,f,x,4.975,12.948,from,high?8:10,3.131)
 }else{
  f.block(x,10.432,.237,7.735,.547,.84,lintel)
  cornice(f,0,10.948,.614,7.762,.516,true)
  for(const s of [-1,1])pier(f,s*3.011,-.01,.159,.992,10.564)
  window(V,f,x,.421,.166,4.731,9.973,16,2)
  window(V,f,x,12.244,.171,2.342,1.696,3,1)
 }
}
function pavilion(V,q,front){
 const {first:x,sign:s,start,end}=q
 const width=front?14.537:14.841,length=front?14.488:14.765
 const z=front?end:start,mid=z+length*.5,c=(x+width*.5)*s
 const names=panels[+(s>0)]
 V.f.block(c,-3.66,mid,width-.242,23.273,length-.24,stone,5)
 V.f.block(c,19.597,mid,width+.077,.18,length+.195,pale)
 V.f.block(c,19.771,mid,width-.551,.053,length-.566,0x79766e)
 face(V,V.frame(s*x,mid,0,s).f,length,names[front?1:4],true,!front)
 face(V,V.frame(c,z+length).f,width,names[front?0:3],false)
 if(front)face(V,V.frame(c,z,-1,0).f,width,names[2],false)
 // The west and east portals mirror each other across the lawn.
 for(let j=0;j<12;j++){
  V.S.post(s*(x-.51),z+.627+j*1.21,.459)
 }
 for(const i of [-1,1])V.S.post(s*(x-1.029),mid+i*2.628,.726)
 for(const k of [-1,1])V.S.post(s*(x-3.377),mid+k*3.052,.246)
 V.S.light(V.scene,s*(x-2.02),mid,4.32,0xffd190,.827)
}
// The elevation begins at zero in each local frame. Modes correspond to
// laboratory bays, court ranges with a full-height glass ribbon and the
// short service ranges looking into the two light wells.
function range(V,x,z,u,v,w,n,key,{portal=-1,court=false,service=false,sign,open=-1}={}){
 const f=V.frame(x,z,u,v).f
 const D=V.details.frame(x,z,u,v).f
 const d=w/n,m=w*.5,h=service?16.694:15.379
 f.block(m,-3.764,-.247,w,h+3.764,.479,key,5)
 podium(f,m,-.044,w)
 const head=service?16.221:court?16.141:15.46
 for(let i=0;i<n;i++){
  const a=(i+.5)*d
  const use=service?3:i===portal?4:court&&i!==open?2:0
  bay(V,f,a,d,.27,use)
  if(i<n-1){
   if(court||i===portal||i===portal-1||i%4===1)pier(f,a+d*.5,-.036,.066,court?1.036:.879,head-.814)
   else f.block(a+d*.5,.095,.075,.919,head-.81,.311,stone,4)
  }
  if(i===portal){
   f.block(a,3.786,.318,d-.497,.262,.72,pale)
   f.block(a,4.037,.187,d-.622,.264,.457,lintel)
   window(V,f,a,4.442,.48,d*.563,3.873,6,1)
   const start=V.S.Y(x+u*a-4.568*v,z+v*a+4.568*u)-crest
   f.block(a,start-.18,.635,6.099,-start+.17,1.435,granite)
   stairs(V,f,a,5.146,6.07,start,13,3.812)
   for(const k of [-1,1]){
    f.block(a+k*3.253,start,2.466,.651,-start+.317,4.817,stone,4)
    f.block(a+k*3.253,.26,2.466,.739,.111,4.94,pale)
   }
  }
 }
 f.block(m,head-.916,.109,w,.233,.736,lintel,4)
 f.block(m,head-.695,.051,w,.827,.473,stone,4)
 if(!service&&!court){
  f.block(m,11.176,.272,w,.139,.521,lintel)
  f.block(m,11.312,.189,w,.387,.621,stone)
  f.block(m,11.686,.179,w,.121,.746,pale)
  if(sign){
   f.block(m,11.154,.407,w*.437,.689,.301,pale,4)
   stoneText(V.art,sign,891)(f,m,11.161,.569,w*.417,.653)
  }
 }
 cornice(f,m,head,.244,w)
 brackets(D,m,head,.244,w)
 f.block(m,head+1.352,.052,w,.553,.35,stone,5)
 f.block(m,head+1.88,.145,w,.136,.548,pale)
 for(const i of [-1,1])pier(f,m+i*(m-.464),0,.033,.849,head-.672)
}


// In the side wings a floor and a ceiling bridge across the gap for the
// Infinite Corridor. Never close this opening with a full-depth box.
function twoFloors(f,x,z,w,d){
 f.block(x,-3.712,z,w,3.714,d,stone,4)
 f.block(x,4.63,z,w,5.559,d,stone,5)
 f.block(x,14.68,z,w,2.63,d,stone,5)
}
export function wings(V){
 for(const q of flanks){
  const {sign:s,start:a,end:b,first:x,street:m,inside:j,wall:t}=q
  const f=V.f
  function across(l,r,z,n,forward=true,params={}){
   const u=forward?1:-1
   const X=u===s?l:r
   range(V,X*s,z,u,0,r-l,n,stone,params)
  }
  function side(w,l,r,n,inside=true,params={}){
   const v=inside?s:-s
   range(V,w*s,v>0?l:r,0,v,r-l,n,stone,params)
  }
  // No. 3 and No. 4, the arms parallel to the main lawn.
  const west=s<0
  const depth=73.641,edge=x+.53
  const halfX=(25.4+depth)*.5
  twoFloors(f,s*halfX,-15.884,depth-25.4,19.013)
  f.block(s*halfX,-3.379,-22.856,depth-25.4,20.68,5.078,stone,5)
  f.block(s*halfX,-3.361,-5.176,depth-25.4,20.684,10.926,stone,5)
  f.block(s*(edge+depth)/2,-3.433,40.421,depth-edge,20.763,89.417,stone,5)
  f.block(s*(edge+depth)/2,16.831,39.711,depth-edge,1.078,88.335,lintel)
  across(25.169,edge,.374,7,true,{court:true})
  side(edge,.32,a,20,true,{court:true,open:10})
  side(depth,-4.25,79.847,19,false,{service:true})
  across(25.398,depth,-25.405,11,false,{service:true})
  roof(f,s*halfX,-15.967,depth-25.363,18.932,17.255)
  const attic=V.frame(s*(edge+depth)/2,40.06,0,s).f
  roof(attic,0,0,89.43,depth-edge,17.199)
  // Books of laboratories facing Mass Ave and the east campus.
  const north=west?-1.544:-1.159
  f.block(s*(m+j)/2,-3.539,39.812,m-j,20.506,81.724,stone,5)
  side(m,north,83.103,20,false,{portal:west?12:13})
  side(j,north,79.81,19,true,{service:true})
  roof(V.frame(s*(m+j)/2,39.416,0,s).f,0,0,81.939,m-j,16.943)
  if(!west){
   f.block(99.918,-3.667,40.865,7.395,19.629,13.551,stone,5)
   side(96.213,34.11,47.667,3,true,{portal:1})
  }
  // Buildings 1 (west) and 2 (east) frame the two smaller courts.
  pavilion(V,q,false);pavilion(V,q,true)
  const e=s===-1?68.797:67.904,L=(e+m)*.5,W=m-e
  f.block(s*L,-3.586,89.622,W,20.292,19.667,stone,5)
  f.block(s*L,-3.659,(145.18+t)/2,W,19.838,t-145.19,stone,5)
  f.block(s*(j+m)/2,-3.552,122.119,m-j,19.643,46.771,stone,5)
  across(e,m,79.637,12,false,{service:true})
  across(e,j,99.511,8,true)
  across(e,j,145.095,8,false)
  across(e,m,t+.06,13,true)
  side(j,99.422,145.21,11,true,{portal:5})
  side(m,83.07,t+.016,17,false,{sign:west?'PIERCE ENGINEERING LABORATORY':'SIMONS BUILDING'})
  roof(f,s*L,89.714,W,19.589,16.461)
  roof(f,s*L,(145.146+t)/2,W,t-145.141,16.264)
  const high=V.frame(s*(j+m)/2,122.336,0,s).f
  roof(high,0,0,45.367,m-j,16.021)
  if(!west){
   high.block(0,16.215,1.537,43.648,2.368,14.667,0xd0cec6,5)
   high.block(0,18.553,1.537,43.927,.19,14.938,pale)
   for(let i=-10;i<=10;i++)V.sash.open(high,i*2.066,16.284,8.893,1.947,2.237,2,1)
  }
 }
}
