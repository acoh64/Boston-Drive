import * as T from 'three'
import {batch,dice} from '../architectural.js'
import {site,areaDetail,bench} from '../publicWorks.js'
import {panelAtlas,ink,rect} from '../panels.js'
import {air} from '../atmosphere.js'
import {bistro} from './showcases.js'
import {upper,windowUnit,cornice,gilded,fanlight} from './elevations.js'
import {doorTree} from './sidewalk.js'

const {round,min,max,sin,cos,PI,hypot}=Math
const brick=0x9e543c,brick2=0x8d4533,sand=0xc7b298,bronze=0x564334,gold=0xb9914d,iron=0x2c302f
const metal=0xbec5c1,glint=0xd9d6ce,tan=0xd4c5ae,ivory=0xf1e8d5,glass=0xc6d8e7
const steel=0x434749,black=0x202523,smoke=0x454b4c

function lenox(ctx,q){
 if(q.number!=='704')return
 const {B,signs,f}=ctx
 const {block}=f
 const w=28.802,m=w/2-9.599/2
 const opts={n:9,levels:7,body:0x964932,shade:0xcca67f,start:9.859,top:33.691,keys:true,size:.546,lit:.621,sill:.22,frame:bronze}
 upper(ctx,q,{...opts,from:m-w*.5,to:m+w*.5,crown:false,quoin:true,dentils:true})
 upper(ctx,q,{...opts,from:m-w*.5,to:m+w*.5,start:33.616,top:40.287,levels:2,arch:2,n:10,lit:.532,dentils:true,band:0xceaa82,shade:tan})
 upper(ctx,q,{from:m-w*.5,to:m+w*.5,start:4.758,top:9.811,n:9,sashes:2,levels:1,body:0xb66e4f,shade:sand,pier:bronze,size:.673,lit:.62})
 for(let j=0;j<=4;j++){
  const x=m+w*((j+.236)/4.481-.5)
  block(x,10.082,.21,.411,23.352,.139,0x8f4731,2)
  block(x,32.838,.257,.699,.585,.318,0xbb784f)
 }
 cornice(f,m,33.563,.261,w,0xb66b47,tan)
 for(const s of [-1,1]){
  block(m+s*(w/2-1.44),33.693,.044,2.906,6.37,.574,0x99503d,2)
  windowUnit(f,m+s*(w/2-1.44),34.907,.42,1.518,3.231,sand,{sashes:2})
  fanlight(B,f,m+s*(w/2-1.44),38.122,.483,.792,0xa86446,{trim:tan,bays:3})
 }
 // Thin red letters on a visible open metal frame above the masonry.
 for(let j=0;j<6;j++){
  const x=m+(j-2.5)*2.581
  const c=0x4f4940
  f.beam([x,40.17,-.341],[x,45.244,-.341],.059,c,4)
  f.beam([x,40.181,-6],[x,44.677,-.348],.04,c,4)
 }
 for(const y of [42.036,44.762])block(m,y,-.258,13.117,.086,.1,smoke)
 const neon=signs.plate('rooftop-lenox',645,153,(c,W,H)=>{
  c.lineJoin='round';c.shadowBlur=8;c.shadowColor='#ec190e'
  ink(c,'LENOX',W/2,76,156,609,'#f1261b','900 157px Arial Black,Arial,sans-serif')
 })
 neon(f,m,41.496,-.166,13.609,4.284)
 const end=B.frame(q.x-4.798*q.u,q.z-4.798*q.v,-q.v,q.u,q.datum)
 upper({...ctx,f:end},q,{...opts,from:-27.89,to:.012,depth:.314,quoin:true})
 upper({...ctx,f:end},q,{...opts,from:-27.89,to:.012,start:33.616,top:40.287,levels:2,arch:2,n:10,lit:.532,dentils:true,band:0xceaa82,shade:tan})
}
function hotel(ctx,q){
 const {f,signs,B}=ctx,{block,panel}=f,w=q.width
 const start=q.height-.061
 const front=q.kind==='hotel'
 if(front){
  // The painted canopy joins the line of bronze and brass glazed doors.
  const k=0x4c403a
  block(0,3.666,1.878,16.92,.297,3.867,k)
  block(0,3.601,1.896,16.851,.066,3.81,gold)
  for(let j=0;j<19;j++)block((j-9)*.855,3.553,1.85,.019,.047,3.63,sand)
  for(let x of [-7.73,-5.245,5.245,7.73]){
   f.lathe(x,3.616,[[.142,-.051],[.137,.269],[.096,.271],[.099,3.732]],bronze,10)
   for(let z=0;z<3;z++)block(x,3.52,.795+z*1.095,.12,.042,.13,0xffdc96,16)
  }
  const fan=signs.plate('fan',176,153,(c,W,H)=>{
   for(let i=0;i<=10;i++){
    const a=PI*(.076+.0848*i)
    c.fillStyle=i%2?'#e4c294':'#c29450'
    c.beginPath();c.moveTo(W/2,122);c.lineTo(W/2+82*cos(a),124-82*sin(a));c.lineTo(W/2+82*cos(a+.234),124-82*sin(a+.234));c.fill()
   }
  })
  for(let s of [-1,1])fan(f,s*6.435,4.597,.361,1.68,1.725)
  gilded(ctx,f,'MANDARIN ORIENTAL',0,3.631,3.829,6.126,.361,'#f5dcaa','bold')
  for(let s of [-1,1])for(let j=0;j<=2;j++)doorTree(f,s*(6.128+j*.882),3.113)
 }
 const heights={bank:33.234,hotel:43.038}
 const high=heights[q.kind]??(q.axis< -387?34.328:33.226)
 if(q.axis< -397&&q.axis> -431){
  upper(ctx,q,{start,top:11.126,levels:1,body:sand,shade:tan,frame:bronze,n:round(w/3.84),sashes:2,lit:.723,size:.774,grain:5,header:true})
  block(0,10.986,-3.315,w,.209,7.243,metal)
  return
 }
 const shade=q.axis> -365?0xbca58b:0xb89e84
 upper(ctx,q,{start,top:high,depth:.233,levels:round((high-start)/3.781),n:round(w/3.53),grain:5,body:shade,shade:tan,frame:bronze,sashes:2,size:.754,header:true,pier:shade,band:sand,lit:.731,division:.715})
 if(front)for(let j=-2;j<=2;j++){
  const x=j*4.591
  block(x,6.336,.224,.62,34.65,.848,0xaa9276,5)
  for(let y=9.12;y<36.33;y+=7.342)block(x,y,.632,.662,.446,.176,sand,5)
 }
}
function pruGlass(ctx,q){
 const {f}=ctx,{block,panel}=f
 if(q.kind==='lobby'){
  const m=-13.598
  // The external glass screen is divided by thin aluminium fins.
  block(m,16.777,.131,36.27,72.773,.319,metal)
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   const x=m+(j-7.5)*2.263,y=16.941+i*4.511
   panel(x,y,.338,2.244,4.441,0xe7f1fa,11)
   block(x-1.103,y,.413,.067,4.499,.273,0xb2c3cc)
   block(x,y,.386,2.303,.143,.175,0x4e5b66)
  }
  block(m,16.35,.368,36.6,.615,1.319,glint)
  for(let j=-2;j<=2;j++){
   f.lathe(m+8.861*j,.338,[[.391,.109],[.396,16.39]],ivory,14)
  }
 }
 const w=q.width
 block(0,5.326,-.021,w-.05,11.34,.147,steel)
 for(let i=0;i<3;i++){
  const x=(i-1)*w*.295
  for(let j=0;j<4;j++)panel(x,5.644+2.539*j,.113,w*.29,2.499,0x9bbaba,11)
  block(x-w*.147,5.511,.202,.101,10.133,.315,iron)
 }
 if(q.kind==='restaurant')gilded(ctx,f,'Del Frisco’s',0,8.993,.302,w-.438,1.126,'#f7edcd','italic bold')
}
function north(ctx,q){
 const {f}=ctx,{block}=f
 switch(q.number){
  case '885':{
   const l=-q.width/2-1.671
   upper(ctx,q,{from:l,to:l+20.356,start:3.991,top:19.522,levels:4,depth:-3.967,body:brick,n:6,shade:tan,header:true,keys:true,muntins:true,lit:.596})
   block(0,3.744,-1.768,q.width,.293,4.263,sand)
   break
  }
  case '867':
   upper(ctx,q,{start:3.953,top:25.384,n:4,levels:6,body:brick2,size:.582,shade:tan,keys:true,quoin:true,dentils:true,arch:32,lit:.539})
   break
  case '855':{
   const central=q.kind==='lobby',d=central?.318:.272,h=central?43.068:36.051
   if(central){
    upper(ctx,q,{start:q.height-.095,top:33.008,levels:7,n:1,sashes:6,grain:2,size:.844,body:0x7e4033,shade:0x99614b,depth:d,lit:.442,sill:.288})
    upper(ctx,q,{start:33.008,top:h,levels:2,n:1,sashes:6,grain:6,size:.97,body:edge,shade:metal,depth:d,lit:.954,sill:.038})
    block(0,7.129,.432,q.width,.112,.858,metal)
   }else{
    upper(ctx,q,{start:q.height-.092,top:h,levels:9,n:3,size:.781,body:0x884338,shade:0xc0a38c,pier:0x874032,band:0x70352d,lit:.496,sashes:3,division:.876,sill:.241,depth:d})
    for(const k of [7.556,29.061,32.417,35.936])block(0,k,d+.057,q.width,.42,.637,0xcab6a2,5)
    upper(ctx,q,{start:36,top:42.773,levels:2,depth:-1.322,n:3,body:0xc6b498,shade:metal,grain:5,size:.794,lit:.613,sashes:3})
   }
   break
  }
  case '841':
   upper(ctx,q,{top:12.891,start:4.674,n:4,levels:2,depth:-1.758,grain:5,body:tan,shade:sand,header:true,sashes:2})
   block(0,4.586,-.826,q.width,.475,2.396,sand)
   break
  case '827':
   upper(ctx,q,{n:5,top:15.929,levels:3,body:0xc5b79d,shade:tan,grain:5,header:true,division:.795,size:.74,sashes:2,lit:.743,keys:true})
   break
  case '811':
   upper(ctx,q,{n:3,top:20.821,levels:4,body:0x674639,shade:0xbfac92,size:.779,lit:.652,band:0x755747,sashes:2})
   break
  case '801':
   upper(ctx,q,{n:round(q.width/2.5),top:24.209,levels:5,body:0x964b39,shade:0xcba27e,division:.337,quoin:true,keys:true,lit:.687})
   break
 }
}
const edge=0x6e838b
export function prudentialDetail(ctx,q){
 if(q.u>0)return north(ctx,q)
 if(q.id===59623)return lenox(ctx,q)
 if(q.number==='888')return pruGlass(ctx,q)
 if(q.id===58089&&q.axis>=-431)return hotel(ctx,q)
}


// The 888 Boylston plaza uses a stepped granite edge and a band of planted
// islands. Each polished vane can swivel freely on its own pivot.
const angle=Math.atan2(-64.4,176.2)
const palette=[0x7ba353,0x9db456,0x93a641,0xb6a74d,0x88aa55]
function bowl(B,S,x,z,w,d,a){
 const y=S.Y(x,z)
 const pt=(i,r,h)=>[x+w*cos(i*PI/16)*r*cos(a)-d*sin(i*PI/16)*r*sin(a),y+h,z+w*cos(i*PI/16)*r*sin(a)+d*sin(i*PI/16)*r*cos(a)]
 const p=(i,r,h)=>{const [x,Y,z]=pt(i,r,h),[X,Z]=S.world(x,z);return [X,Y,Z]}
 const rim=[[1,-.26],[.99,.217],[.956,.491],[.886,.672],[.78,.691],[.74,.604],[.51,.944],[.21,1.04],[0,1.119]]
 const rnd=dice(round(-x*641))
 for(let i=0;i<32;i++){
  for(let j=1;j<rim.length;j++){
   const poly=[p(i,...rim[j-1]),p(i+1,...rim[j-1]),p(i+1,...rim[j]),p(i,...rim[j])]
   const garden=j>5
   B.poly(poly,garden?[0x556430,0x5c722e,0x627933][i%3]:j===4?0x918675:0x5d5850,4,null,garden?1:.66+j*.075)
  }
 }
 const f=S.F(x,z,1,0,y)
 for(let i=0;i<214;i++){
  const R=.001+rnd()**.46*.745,A=i*2.399963
  const [u,_,v]=pt(A*16/PI,R,0)
  const h=1.068-.682*R*R+.042*rnd()
  f.beam([u-x,h-.083,v-z],[u-x+.186*cos(A),h+rnd()*.183,v-z+.152],.105,palette[i%5],4)
 }
}
function pinwheels(group,points,atlas){
 const B=batch(T,atlas),f=B.frame(0,0)
 for(let a of [-1,1]){
  const v=(x,y,z)=>[a*x,a*y,a*z]
  B.poly([v(0,0,0),v(.387,.171,-.184),v(.491,.293,-.066),v(.148,.133,.03)],0xf2e9cf,16)
  B.poly([v(0,0,0),v(.148,.133,.03),v(.422,.373,.073),v(.236,.261,.176)],0xe1e5d5)
  f.beam(v(0,0,0),v(.438,.283,-.091),.017,0x877c6c,5)
 }
 const vanes=new T.InstancedMesh(B.mesh('Pivot').geometry,atlas,points.length)
 vanes.name='Boylston Plaza | Light vanes'
 vanes.frustumCulled=false
 const mat=new T.Matrix4()
 const orient=()=>{
  const t=air.bdTime.value,wind=air.bdWind.value
  const u=Math.atan2(-wind.y,wind.x),speed=wind.length()
  points.forEach(([x,y,z],i)=>{
   const a=u+.511*sin(t*.871+i*.82)+.411*sin(t*.328*(1+speed*.1)+i*4.751)
   mat.makeRotationY(a)
   mat.setPosition(x,y,z)
   vanes.setMatrixAt(i,mat)
  })
  vanes.instanceMatrix.needsUpdate=true
 }
 orient();group.add(vanes)
 return orient
}
function pruSkyline(scene,g,mat){
 const B=batch(T,mat),S=site(B,g,-192.8,434.4,angle),group=new T.Group(),art=panelAtlas(1024)
 const name=art.plate('view-boston',995,159,(c,w,h)=>{
  c.shadowColor='#e6edea';c.shadowBlur=7
  ink(c,'P R U D E N T I A L',w/2,81,138,w-15,'#fffef2','bold')
 })
 const p=S.F(-512.173,158.832)
 // At true survey elevation, independent of the slope at the entrance.
 for(const [u,v,d,w]of [[1,0,25.425,41.945],[-1,0,25.426,41.939],[0,1,21.11,50.533],[0,-1,21.115,50.537]]){
  const f=S.F(-512.173-v*d,158.832+u*d,u,v),{block}=f
  block(0,228.337,.441,w,5.603,1.241,0x424b55,6)
  for(let y of [228.211,233.65]){
   block(0,y,.941,w+.748,.324,.716,metal)
   block(0,y+.134,1.298,w+.776,.115,.117,0xe1f2fc,16)
  }
  name(f,0,228.522,1.081,w*.824,4.962)
  block(0,223.74,.043,w+.396,.293,1.218,metal)
  for(let j=0;j<round(w/2);j++){
   const x=w*(j/round(w/2)-.5)
   block(x,219.803,.176,.26,8.401,.994,0x8d969a)
  }
  for(let x of [-.493,.493])block(x*w,225.31,.471,.69,8.22,1.083,steel)
 }
 for(let j=0;j<5;j++){
  const x=j?(j-2.53)*6.9:-.281,h=j?248.883+(j%3)*5.936:281.639,z=j?(j%2?17:-15):0
  p.lathe(x,z,[[j?.41:1.517,232.971],[j?.207:.92,h-19.85],[.269,h-18.095],[.115,h-.59],[.312,h,0xff2822,16],[.033,h+.027]],0xacb3b0,8)
  if(!j)for(let i=0;i<3;i++){
   const a=i*PI*2/3
   p.beam([17*cos(a),233,17*sin(a)],[0,h-19.48,0],.058,steel)
  }
 }
 group.add(B.mesh('View Boston | Observation decks and masts'))
 art.finish(group,'Prudential Tower')
 areaDetail(scene,'Prudential Tower',...S.world(-512,159),1510,group)
}

export function boylstonPlaza(scene,g,mat){
 pruSkyline(scene,g,mat)
 const B=batch(T,mat),S=site(B,g,-192.8,434.4,angle),group=new T.Group(),art=panelAtlas(1024)
 const {F,ground,world,surface,path,tree,post,clear,light}=S
 clear((x,z)=>x>246&&x<264&&z> -20&&z< -5||x>231&&x<255&&z>6&&z<55||
  x>560&&x<585&&z> -35&&z< -25||x>462&&x<479&&z> -18&&z< -6||
  x>333&&x<342&&z< -9&&z> -32||x> -915&&x< -898&&z>8&&z<37||
  x> -738&&x< -700&&z< -3&&z> -16||x> -582&&x< -552&&z>4&&z<20||x> -534&&x< -458&&z>4&&z<30||
  x> -288&&x< -232&&z>3&&z<15||x> -444&&x< -426&&z< -4&&z> -20)
 for(const [x,z,w] of [[-282,7.996,.49],[-273.62,7.888,.57],[-246.79,7.8,.572],[-237.43,8,.433],
  [234.33,21.734,.597],[252.513,31.208,.733],[225.426,39.213,.661],[258.447,42.142,.644],
  [-444,-8.284,.669],[-425,-8.338,.691],[-527,8.633,.716],[-513.44,8.621,.589],[-489.998,8.732,.622],[-476.633,8.557,.657]]){
  tree(x,z,w,0x97b284)
  const f=ground(x,z)
  f.block(0,.044,0,1.18,.04,1.68,0x504b43,4)
  for(let i=-7;i<=7;i++)f.block(i*.074,.079,0,.037,.026,1.512,0x353633)
 }
 surface([[-533,7.882],[-474,7.882],[-474,30.74],[-533,32.24]],0xc7bcad,6,.048,2.112)
 for(let x=-531;x< -473;x+=4.48)path(x,8.14,x,31.595,.24,0x7b776a,4,.056)
 const planters=[[-520.575,15.151,6.396,2.135,-.235],[-501.678,14.654,6.713,2.446,.241],[-482.611,14.395,5.615,1.946,-.424]]
 const points=[]
 for(const [x,z,w,d,a]of planters){
  bowl(B,S,x,z,w,d,a)
  const f=F(x,z,cos(a),sin(a),S.Y(x,z)),rnd=dice(round(x*15))
  for(let j=0;j<11;j++){
   const X=w*(j-5)*.133,Z=(rnd()-.5)*d*1.048,h=5.564+rnd()*2.166
   f.lathe(X,Z,[[.149,.646],[.143,1.341],[.098,1.342],[.098,h-.147],[.117,h-.146],[.117,h],[.035,h],[.03,h+.131]],0xb49f7c,10)
   f.beam([X,1.055,Z-.084],[X,h-.018,Z-.084],.014,0xefe3c2,4)
   points.push(f.p(X,h+.148,Z))
  }
  for(let j=-2;j<=2;j++)post(x+.291*w*j*cos(a),z+.291*w*j*sin(a),1.491)
  light(scene,x,z,4.331,0xffe5a2,.821)
 }
 // Granite treads flank the planted strip and a level side path.
 for(const [x,w] of [[-510.911,7.801],[-492.312,7.62]]){
  const f=ground(x,14.662)
  for(let j=0;j<3;j++){
   f.block(0,-.06,.423*j-1.063,w,.194+.097*j,.464,steel,4)
   for(let n=-1;n<=1;n++)f.block(n*2.141,.076+.097*j,.423*j-1.304,.218,.046,.028,0xffedcc,16)
  }
  f.block(0,.035,.368,w,.271,1.607,0x726c65,4)
 }
 for(let j=0;j<7;j++){
  const x=-521+j*5.947,z=19.526+1.17*sin(j*1.825)
  const f=ground(x,z,cos(j*1.966),sin(j*1.966))
  bistro(f,0,0,0x186ab5,0x397cbe,.061,j)
  if(j<5)bench(ground(x,23.311),0,0,2.324,0x2e669e,0x245997)
 }
 const totem=ground(-513,16.779,-1,0)
 for(const d of [-1,1]){
  const p=(a,y)=>totem.p(d*a,y,d*(y-3.666)*.044)
  B.poly([p(.246,.291),p(-.288,3.571),p(.013,6.756),p(.516,4.161)],0xc1b29b,4)
  B.poly([p(.246,.291),p(.516,4.161),p(.459,5.893)],0x968a77,4)
 }
 totem.block(0,.063,0,1.42,.217,1.036,steel)
 totem.block(0,3.374,0,1.097,1.11,.516,smoke)
 art.plate('marker',139,154,(c,w,h)=>ink(c,'888',w/2,73,132,w-12,'#fff0db','300'))(totem,0,3.384,.263,1.021,1.014)
 const orient=pinwheels(group,points,mat)
 group.add(B.mesh('The Prudential Exchange | Wind grove, stone planters and plaza'))
 art.finish(group,'888 Boylston')
 const lod=areaDetail(scene,'Prudential Plaza',...world(-503,17),305,group)
 const update=lod.update
 lod.update=cam=>{update(cam);if(group.visible)orient()}
}
