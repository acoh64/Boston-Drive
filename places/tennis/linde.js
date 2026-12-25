import * as T from 'three'
import {glazing} from '../../shops/showcases.js'
import {batch} from '../../architectural.js'
import {areaDetail,site,bench,shrub} from '../../publicWorks.js'
import {bounds} from '../../roads.js'
import {panelAtlas,ink} from '../../panels.js'
import {host} from '../entry.js'
import {tennis} from './plan.js'

// W18. Three separate brick enclosures around a single low lobby.
// Elevations and corner positions are in the campus survey frame.
const south=[[114.87,-16.43],[136.19,-32.78],[119.41,-54.6],[98.09,-38.24]]
const west=[[99.4,-61.96],[117.45,-61.59],[117.82,-80.45],[99.78,-80.82]]
const east=[[122.07,-58.98],[135.05,-49.79],[144.61,-63.26],[131.61,-72.46]]
const drum=[[100.2,-35.5],[113.81,-17.82],[110.58,-17.35],[108.1,-17.46],[105.73,-18.41],[104.08,-19.5],[102.7,-21.28],[101.92,-23.48],[101.54,-25.69],[99.96,-26.02],[98.65,-26.94],[97.43,-28.31],[96.97,-30.03],[97.12,-31.71],[97.77,-33.15],[98.72,-34.36]]
const cylinder=[[137,-52.54],[138.16,-52.17],[139.28,-52.14],[140.29,-52.29],[141.14,-52.74],[142.04,-53.63],[142.75,-54.79],[142.99,-55.7],[142.97,-56.65],[142.74,-57.51],[142.44,-58.32],[141.81,-59.32]]
const {cos,sin,PI,hypot,max,min,round,abs,sqrt}=Math
const brick=0xbb745d,base=0x99503e,iron=0x32383f,cap=0xd2d3cb,white=0xf8f4e8,steel=0x818691
const lobby=[[100.477,-61.95],[104.67,-43.221],[119.41,-54.6],[127.756,-43.751],[134.661,-49.083],[122.07,-58.98],[127.865,-67.17],[117.53,-67.17],[117.45,-61.59]]

export function lindeLot(blocks,g){
 for(const id of [72604,73710,74106]){
  const r=host(blocks,id)
  if(r)r.rebuilt=true
 }
 if(blocks.length){
  g.linde=true
  const p=lobby.map(([a,d])=>{const {x,z}=tennis.world(a,-d);return [x,z]})
  g.solids.add({...bounds(p),p},3.6)
 }
 const before=g.clearFixture
 g.clearFixture=(x,z)=>{
  if(x>-1752&&x<-1653&&z< -337&&z> -474){
   const {a,d}=tennis.local(x,z)
   if(a>95&&a<144.8&&d> -19.7&&d<92.3)return true
  }
  return before?.(x,z)
 }
}

function edge(B,[x,z],[X,Z]){
 const w=hypot(X-x,Z-z)
 return {f:B.frame(x,z,(X-x)/w,(Z-z)/w),w}
}
function cover(B,p,y,tone,finish=4){
 const mesh=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
 for(const tri of mesh)B.poly(tri.map(i=>[p[i][0],y,p[i][1]]),tone,finish,tri.flatMap(i=>p[i].map(v=>v*.311)))
}
function face(B,f,l,r,y,h,tone){
 if(r<=l||h<=y)return
 const light=v=>.738+.262*min(1,max(0,v)*.243)
 B.poly([f.p(l,y,0),f.p(r,y,0),f.p(r,h,0),f.p(l,h,0)],tone,2,
  [l/1.625,y/1.443,r/1.625,y/1.443,r/1.625,h/1.443,l/1.625,h/1.443],[light(y),light(y),light(h),light(h)])
}
function blocks(B,plan,h,sign,k){
 const n=plan.length
 cover(B,plan,h-.163,0x716f47)
 for(let j=0;j<n;j++){
  const {f,w}=edge(B,plan[j],plan[(j+1)%n])
  const fen=k===1&&j>=2
  if(fen){
   const start=j===2?3.193:4.162,low=j===2?1.193:4.533
   let l=0
   for(let i=0;i<3;i++){
    const x=start+3.526*i
    face(B,f,l,x-.77,-.27,h,brick)
    let y=-.27
    if(i<2&&j===3){
     f.panel(x,.025,-.082,1.491,2.273,0x733d2d,6)
     f.block(x+.425,1.056,.015,.053,.301,.084,steel)
     y=2.293
    }
    for(let a=0;a<3;a++){
     const bottom=low+a*(j===2?3.581:3.715)
     face(B,f,x-.77,x+.77,y,bottom,brick)
     f.panel(x,bottom,-.188,1.544,1.789,0x9cb9d2,8)
     for(const s of [-1,1]){
      f.block(x+s*.733,bottom,-.098,.076,1.79,.198,iron,4)
      f.block(x,bottom+.875+s*.867,-.078,1.535,.071,.257,iron)
     }
     f.block(x,bottom-.052,.021,1.638,.065,.094,0x946452,4)
     y=bottom+1.789
    }
    face(B,f,x-.77,x+.77,y,h,brick)
    l=x+.77
   }
   face(B,f,l,w,-.27,h,brick)
  }else face(B,f,0,w,-.272,h,k===1?brick:0xc17a5e)
  f.block(w/2,h-.522,-.145,w,.548,.242,cap)
  f.block(w/2,h,-.091,w+.102,.071,.292,0xe5e3df,4)
  if(k===0&&j===0){
   // Low circular service wing is on the alley side of the hall.
   f.block(w*.337,0,.026,2.059,2.732,.121,base,6)
   sign(f,w*.674,1.923,.035,5.628)
  }
  if(k===1&&j===1)f.panel(w*.244,.018,.028,1.19,2.479,base,4)
  if(k===2&&j===0)f.panel(5,.04,.034,1.783,2.534,base,4)
  // Narrow galvanized perimeter and planted roof around the equipment.
  for(const b of [0,w*.52])f.block(b+w*.241,h-.164,-.666,w*.493,.061,1.16,0xa2a09a,6)
  const c=k===2?4:5
  if(!(j%2))for(let i=1;i<=c;i++)f.block(i*w/(c+1),h-.097,-1.971,1.039,.437,1.071,0xd0d2c9,6)
 }
 const {w,f}=edge(B,plan[0],plan[1])
 f.block(w*.464,h-.11,-w*.397,w*.59,.08,.871,steel,6)
 f.block(w*.585,h-.11,-w*.25,.78,.081,w*.476,cap)
 for(let i=0;i<2;i++){
  f.block(w*.441+i*1.11,h,-w*.347,1.085,.826,.986,0xced0ca,6)
  f.block(w*.441+i*1.11,h+.825,-w*.347,.802,.027,.802,0x6c7370,7)
 }
}
function roundRoom(B,p,y,k){
 cover(B,p,y-.057,0xa5a4a0)
 for(let j=0;j<p.length;j++){
  const {f,w}=edge(B,p[j],p[(j+1)%p.length])
  face(B,f,0,w,-.223,y,brick)
  f.block(w/2,y,-.05,w+.055,.097,.127,cap)
  if(k&&j===8)f.panel(.692,0,.017,.974,2.331,base)
 }
}

function canopy(B,f,tall){
 // The long shallow vault over the west portal meets the tall barrel
 // above the north entrance. Taper the second roof into the recital hall.
 const span=tall?18.021:21.558,D=tall?20.227:17.79,N=tall?48:42
 const sweep=tall?Math.acos(1-span/12.4):2.324
 function profile(t,k=0){
  const a=sweep*(t-(tall?0:.5))
  return tall?[12.4-(12.4+k)*cos(a),11.211*sin(a)+k*sin(a)]:
   [span*.5+(span*.5/sin(sweep/2)+k)*sin(a),5.196+(5.754+k)*cos(a)-5.754]
 }
 const start=d=>!tall?0:d<2.07?0:Math.acos(1-(min(10.88,3.63+.707*(d-2.07)))/12.4)/sweep
 for(let step=0;step<N;step++){
  const a=step/N,b=(step+1)/N
  const [x]=profile(a)
  // A pair of freestanding ribs continues to grade past the cantilever.
  if(tall&&step<10){
   for(const d of [.18,2.039]){
    const q=(t,r,k)=>f.p(...profile(t,r),-d+k)
    for(const h of [-.081,.081]){
     B.poly([q(a,.05,h),q(a,-.284,h),q(b,-.284,h),q(b,.05,h)],0xb9c0cb)
     const r=h<0?-.284:.05
     B.poly([q(a,r,.081),q(b,r,.081),q(b,r,-.081),q(a,r,-.081)],steel)
    }
   }
   continue
  }
  const end=tall&&x<3.5?2.095:D
  const A=(t,k,d)=>f.p(...profile(t,k),-d)
  const tone=step%2?0xe7e5dc:0xe5e6e3
  B.poly([A(a,0,0),A(b,0,0),A(b,.526,0),A(a,.526,0)],tone,0,null,[.85,.85,1,1])
  B.poly([A(a,.524,0),A(b,.524,0),A(b,.524,end),A(a,.524,end)],0xb9b8b1,6,[0,0,.42,0,.42,end,0,end])
  B.poly([A(a,0,0),A(b,0,0),A(b,0,end),A(a,0,end)],tone,0,null,[.951,.968,.622,.631])
  if(tall&&step===10)B.poly([A(a,0,0),A(a,.524,0),A(a,.524,end),A(a,0,end)],steel)
  if(step)f.beam([...profile(a,.524),0],[...profile(a,.524),-end],.019,cap,4)
  for(let j=0;j<3;j++){
   const p=profile(a+(b-a)*j/3,-.009)
   f.beam([...p,-.103],[...p,-end],.012,j?0xcecdc5:0xbabbb7,4)
  }
  for(let d=.129;d<end;d+=1.92){
   if(b<start(d))continue
   const Q=(t,k,z)=>A(t,k,d+z)
   B.poly([Q(a,0,-.066),Q(b,0,-.066),Q(b,-.236,-.066),Q(a,-.236,-.066)],0xa6a7a8)
   B.poly([Q(a,-.236,-.066),Q(b,-.236,-.066),Q(b,-.236,.066),Q(a,-.236,.066)],steel)
   if((step-2)%6===0&&step>=(tall?10:5)&&step<N-2){
    const c=tall?.5:.376
    B.poly([A(a+.19/N,-.043,d+c),A(b-.37/N,-.043,d+c),
     A(b-.37/N,-.043,d+c+.169),A(a+.19/N,-.043,d+c+.169)],white,16)
   }
  }
 }
 // Fascia edge on the east cheek of the taller vault.
 if(tall)f.block(.122,-.196,-1.113,.542,.232,2.479,cap,4)
}
function curtain(B,G,L,R,{high,doors=0,badge,rotary=false}){
 const {f,w}=edge(B,L,R),g=edge(G,L,R).f
 const width=rotary?2.85:2.065,h=high
 const c=rotary?doors+1.483:doors+.026
 const uprights=[]
 for(const [l,r]of [[0,c-width/2],[c+width/2,w]]){
  const pieces=max(1,round((r-l)/(rotary?2.181:1.577)))
  for(let j=0;j<=pieces;j++)uprights.push(l+(r-l)*j/pieces)
 }
 // Interlocks behind reveal strips hide narrow gaps at each brick return.
 for(let i=0;i<uprights.length;i++){
  const x=uprights[i],s=typeof h==='function'?h(x):h
  f.block(x,0,0,.054,s,.173,iron)
  f.block(x+.006,0,.102,.044,s,.027,steel)
  if(!i)continue
  const u=uprights[i-1],t=typeof h==='function'?h(u):h,l=u+.026,r=x-.026
  const doorway=l<c&&c<r
  G.poly([g.p(l,doorway?2.308:.049,0),g.p(r,doorway?2.308:.049,0),g.p(r,s-.03,0),g.p(l,t-.03,0)],0x8c9ba1)
  for(let y=2.323;y<min(s,t);y+=2.506)f.block((x+u)/2,y,0,x-u,.063,.125,iron)
  if(!doorway)f.block((u+x)/2,-.17,0,x-u,.248,.19,cap,6)
 }
 if(rotary){
  for(let j=0;j<20;j++){
   const a=j*PI*.1,b=a+PI*.1
   const pt=(k,y)=>f.p(c+1.336*cos(k),y,1.336*sin(k))
   if(abs(sin(a+.15))<.725)G.poly([pt(a,.006),pt(b,.006),pt(b,2.308),pt(a,2.308)],0x738688)
   B.poly([pt(a,2.232),pt(b,2.232),pt(b,2.455),pt(a,2.455)],steel)
   B.poly([pt(a,2.235),pt(b,2.235),f.p(c,2.235,0)],cap)
  }
  f.lathe(c,0,[[.088,.012],[.088,2.31]],steel,9)
  for(let i=0;i<3;i++){
   const x=c+1.298*cos(1.431+i*2*PI/3),d=1.298*sin(1.431+i*2*PI/3)
   G.poly([g.p(c,.148,0),g.p(x,.148,d),g.p(x,2.216,d),g.p(c,2.216,0)],0x799ea4)
   f.beam([x,0,d],[x,2.291,d],.033,steel)
   for(const y of [.118,.946])f.beam([x,y,d],[c,y,0],.037,steel)
  }
 }else for(const s of [-1,1]){
  const x=c+s*.51
  g.panel(x,.083,.013,.997,2.19,0x97c2c9)
  f.block(x,.042,.029,1.029,.096,.071,iron)
  f.block(c+s*.026,.086,.052,.044,2.239,.067,steel)
  f.block(x,2.242,.028,1.029,.071,.071,iron)
  f.block(c+s*.156,.631,.111,.032,.926,.053,cap)
  f.block(x,1.045,.051,.907,.055,.065,steel)
 }
 if(badge)badge(f,c,2.626,.113,min(w-.27,4.586))
 for(const s of [-1,1]){
  f.block(c+(width/2+.171)*s,1.027,.062,.111,.263,.137,iron)
  f.block(c+(width/2+.171)*s,1.063,.133,.053,.022,.018,0x9ae4b2,16)
 }
}
function staircase(B,G){
 const f=B.frame(120.416,-59.687),g=G.frame(120.416,-59.687)
 const n=32
 const P=(j,r,h)=>f.p(r*cos(.705+5.34*j/n),j*.164+h,r*sin(.705+5.34*j/n))
 for(let j=0;j<n;j++){
  const pt=(r,h)=>P(j,r,h),q=(r,h)=>P(j+1,r,h)
  B.poly([pt(.64,.164),pt(2.041,.164),q(2.041,0),q(.64,0)],0xb5b4ab)
  B.poly([pt(.64,0),pt(2.041,0),pt(2.041,.164),pt(.64,.164)],white)
  B.poly([pt(.64,-.267),pt(2.041,-.267),q(2.041,-.267),q(.64,-.267)],cap)
  for(const r of [.64,2.04]){
   B.poly([pt(r,-.31),pt(r,1.051),q(r,1.051),q(r,-.31)],white,6,[0,0,0,1,.21,1,.21,0])
   B.poly([pt(r-.036,1.054),pt(r+.036,1.054),q(r+.036,1.054),q(r-.036,1.054)],0xdba46a)
  }
 }
 f.block(.649,5.008,2.819,4.257,.245,2.21,white)
 f.block(2.502,0,3.314,.512,5.066,.395,cap)
 f.block(-1.062,0,3.614,.416,5.056,.416,white)
 // A bridge and translucent glazed elevator shaft on the second landing.
 f.block(4.527,0,.171,1.234,10.431,1.103,steel,6)
 for(const x of [3.515,5.407])for(const z of [-1.141,1.088])f.block(x,0,z,.121,10.01,.277,cap)
 g.panel(4.452,.027,-1.16,1.934,9.718,0xade4c2)
 f.block(2.907,5.022,1.673,2.809,.223,2.36,white)
 for(let i=0;i<4;i++){
  const x=4.56+i*.953
  f.block(x,0,-.023,.923,4.272,.293,0x8b6344,4)
 }
}


function garden(scene,g,mat){
 const B=batch(T,mat),S=site(B,g,tennis.x,tennis.z,-tennis.yaw)
 const lane=0xcac6bb
 S.surface([[96.04,-65.2],[101.14,-63.47],[105.47,-41.48],[96.18,-34.3]],0xbcb6ab,5,.063,3.593)
 S.surface([[116.1,-83.741],[124.811,-82.67],[139.6,-82.12],[136.437,-66.092],[122.319,-60.002],[117.593,-60.814]],0xd4ccbd,5,.064,3.99)
 S.surface([[103.3,-14.96],[103.4,17.96],[103.25,19.42],[135.72,20.33],[138.33,19.1],[140.71,16.44],[142.47,13.86],[143.64,10.78],[143.89,7.81],[143.73,5.4],[144.1,-2.04],[142.17,-3.82],[140.73,-4.55],[138.77,-4.93],[127.44,-5.22],[123.98,-8.49],[121.67,-14.31]],0x72963e,4,.044,3.29)
 const walks=[
  [2.473,[[115.94,18.27],[128.73,5.72],[135.79,-2.25],[139.47,-2.8],[143.36,-1.6]]],
  [2.301,[[115.94,18.27],[113.31,17.74],[111.43,16.88],[110.07,15.03],[109.4,10.86],[108.72,6.24],[108,1.53],[107.8,-.45],[108.16,-4.3],[108.82,-8.68],[109.69,-13.62],[114.04,-13.7],[124.07,-21.5]]],
  [2.911,[[130.393,-46.315],[148.51,-35.18]]],
  [3.724,[[88.54,-109.77],[90.24,-105.03],[93.49,-96.88],[94.67,-93.31],[95.13,-91.19],[95.48,-89.02],[95.79,-81.73],[95.97,-19.84],[100.012,-12.425],[100.91,18.827]]],
  [2.335,[[111.53,-109.73],[111.26,-100.57],[112.08,-96.77],[113.18,-93.71],[114.4,-90.65],[117.08,-86.95],[119.36,-84.76],[121.96,-83.29],[124.8,-82.19],[127.47,-81.38],[131.36,-81.28],[134.31,-81.66],[136.97,-82.57],[141.15,-84.33],[149.09,-90.57],[154.34,-95.39],[158.79,-101.18],[164.39,-110.59]]],
  [4.254,[[149.29,-110.14],[148.95,-77.5],[148.51,-35.18],[148.29,-14.24],[150.19,-7.1]]]
 ]
 for(const [i,[w,p]]of walks.entries()){
  for(let k=1;k<p.length;k++){
   const [x,z]=p[k-1],[X,Z]=p[k],l=hypot(X-x,Z-z)
   const a=(X-x)/l,b=(Z-z)/l,r=.229
   S.path(x-r*a,z-r*b,X+r*a,Z+r*b,w,lane,4,.084+.002*i+.001*(k%2))
   const n=round(l/2.64)
   for(let j=0;j<n;j++){
    const cx=x+j*(X-x)/n,cz=z+j*(Z-z)/n
    S.path(cx+.5*w*b,cz-.5*w*a,cx-.5*w*b,cz+.5*w*a,.029,0x837e77,0,.102)
   }
  }
 }
 for(const [x,z,h]of [[133,8.29,1.13],[138.78,3.99,.837],[107.41,15.15,.668],[125.87,15.4,1.04],[115.96,1.912,.681],[113.2,-8.2,.536],[104.963,-6.117,.521],[104.065,2.987,.448],[118.586,-10.835,.444],[125.52,-1.971,.619],[137.533,-21.54,.867],[142.525,-28.877,.602],[142,-9.613,.624],[146.226,-70.402,.561],[95.713,-96.418,.617]]){
  S.tree(x,z,h,x%1>.4?0x95b346:0x789842)
  S.post(x,z,.198*h)
 }
 for(let i=0;i<13;i++){
  const x=138.617+2.731*sin(i*.343),z=13.711-1.04*i
  shrub(B,S.ground(x,z),0,.03,0,1.624,.781,0x5d852e,i*.9,5)
 }
 for(const [x,z,u,v]of [[128.573,8.403,.71,-.704],[119.17,17.39,.71,-.704],[105.37,2.71,.017,-1],[106,-7.01,.117,-.993],[98.586,-80.72,.25,.968]])bench(S.ground(x,z,u,v))
 const group=new T.Group()
 group.add(B.mesh('Garden · plantings and paths'))
 areaDetail(scene,'West Campus paths',...S.world(120,-35),322,group)
}

export function musicHall(scene,g,mat){
 if(!g.linde)return
 const group=new T.Group(),art=panelAtlas(512,{lit:true}),B=batch(T,mat)
 const film=glazing()
 const G=batch(T,film),f=B.frame(0,0)
 const {x,y,z,yaw}=tennis,S=site(B,g,x,z,-yaw)
 group.position.set(x,y,z);group.rotation.y=yaw
 const sign=art.plate('W18',503,47,(c,w,h)=>ink(c,'Edward and Joyce Linde Music Building',w/2,h*.494,23.1,w-6,'#fffbeb'))
 for(const [i,p]of [south,west,east].entries())blocks(B,p,[17.274,21.475,12.175][i],sign,i)
 roundRoom(B,drum,3.769,0)
 roundRoom(B,cylinder,2.895,1)
 cover(B,lobby,.006,0xdad2c7)
 const [nw,sw,,se,ne,,eastPost,westPost]=lobby
 const axis=(x,z)=>B.frame(x,z,.195,.980803)
 canopy(B,axis(97.44,-61.92),false)
 canopy(B,B.frame(135.404,-74.53,-1,0),true)
 for(const w of [0,21.558]){
  const v=axis(97.44,-61.92)
  v.block(w,-.152,-.65,.363,2.019,1.309,cap,6)
  v.block(w-.01,0,-2.931,.435,1.82,.403,steel)
 }
 const northTop=x=>11.21*sqrt(1-((135.401-eastPost[0]+x-12.4)/12.4)**2)
 const westTop=x=>5.196+5.754*(sqrt(1-((x+.526-10.779)/11.731)**2)-1)
 curtain(B,G,nw,sw,{high:westTop,doors:8.83,badge:sign})
 curtain(B,G,eastPost,westPost,{high:northTop,doors:3.116,badge:sign,rotary:true})
 curtain(B,G,se,ne,{high:3.827,doors:4.419})
 const side=edge(B,se,ne)
 const lettering=art.plate("201",264,72,(c,w,h)=>{ink(c,"201 Amherst Street",2,19,26,253,"#fff","bold","left");ink(c,"Linde Music Building",2,52,20,237,"#f9ffff","normal","left")})
 lettering(edge(B,eastPost,westPost).f,8.206,1.31,.147,1.615)
 side.f.block(side.w/2,3.782,-3.095,side.w+.586,.504,8.236,cap,6)
 // Stepped roof and back wall close the valley between the three halls.
 f.block(117.273,4.694,-53.877,13.331,.559,12.274,cap,6)
 f.block(120.455,5.003,-56.672,11.386,5.972,.23,brick,2)
 f.block(126.559,4.169,-53.735,4.24,.332,10.283,cap,6)
 f.block(115.831,4.945,-59.12,.315,6.115,5.899,brick,2)
 const corner=edge(B,[117.596,-61.514],[116,-56.755])
 B.poly([corner.f.p(0,5.181,0),corner.f.p(corner.w,5.181,0),corner.f.p(corner.w,10.918,0),corner.f.p(0,10.24,0)],0xadb1b1,6)
 f.block(120.4,10.923,-56.467,8.1,.143,5.63,0xb6b9bb,6)
 // The field facade has a shallow metal return at the west intersection.
 B.poly([[117.54,4.725,-61.596],[118.708,4.841,-53.391],[118.708,7.83,-53.391],[117.54,9.955,-61.596]],0xafb0af,6)
 for(let j=0;j<5;j++)f.block(118.268+j*1.444,10.16,-56.824,1.167,.061,.078,0xffe9be,16)
 staircase(B,G)
 sculpture(B,S,art)
 for(let j=0;j<6;j++){
  const x=107.671+1.221*j
  f.block(x,0,-55.642,1.144,1.013,.732,0x9e5d39,6)
  f.block(x,1.011,-55.642,1.221,.094,.92,0xd8b88f)
  f.block(x,3.772,-56.08,.533,.062,.142,white,16)
 }
 for(const [a,d,h]of [[123,-69,6.72],[107.89,-51.262,3.18],[101.326,-54.02,3.211],[122.658,-61.627,5.024],[133.507,-45.823,2.923]])S.light(scene,a,d,h,0xffdeae,1.38)
 const glass=G.mesh('Lobby glazing')
 glass.castShadow=glass.receiveShadow=false
 group.add(B.mesh('Three halls · barrel vaults and lobby stair'),glass)
 art.finish(group,'MIT Music and Theater Arts')
 areaDetail(scene,'Edward and Joyce Linde Music Building',...S.world(116,-54),359,group)
 garden(scene,g,mat)
}


// A folded, patchwork landmark on the approach. Quilt motifs are
// hand-drawn at runtime. The two faces of each bent panel meet in a
// raised seam that catches the sunlight even from across the track.
function sculpture(B,S,art){
 const f=B.frame(137.726,-86.946,-.839,.544,S.Y(137.726,-86.946)-tennis.y)
 S.post(137.726,-86.946,1.27)
 const rings=[0x141828,0x1e387f,0x5477be,0xf9eedb,0xd22a46,0x375c57,0xffffff,0x2170b4]
 const motif=[0,1,2,3].map(i=>art.plate('patches'+i,148,148,(c,w,h)=>{
  c.fillStyle='#141829';c.fillRect(0,0,w,h)
  if(i%2===0){
   c.fillStyle=i?'#edddc0':'#a9a599'
   for(let j=-2;j<4;j++)for(let k=-2;k<4;k++){
    const x=w*.5*j,y=h*.5*k
    for(let s of [-1,1]){
     c.beginPath();c.moveTo(x,y)
     c.quadraticCurveTo(x+38,y,x+37,y+s*37)
     c.quadraticCurveTo(x,y+s*37,x,y);c.fill()
     c.beginPath();c.moveTo(x+74,y)
     c.quadraticCurveTo(x+38,y,x+37,y+s*37)
     c.quadraticCurveTo(x+74,y+s*37,x+74,y);c.fill()
    }
   }
  }else{
   for(let j=0;j<13;j++){
    const x=j*11
    c.fillStyle='#'+rings[(i*2+j)%8].toString(16).padStart(6,'0')
    c.fillRect(x,x,w-x,h-x)
   }
  }
 }))
 f.lathe(0,0,[[1.986,-.133],[1.945,.081],[1.86,.103],[.014,.103]],0x8d8f91,29,4)
 const p=(x,k,z)=>f.p(x,.126+k*.916,z)
 const side=[[-1.16,-.022,.989,-.386],[-.633,.619,.752,-.596],[-.563,.697,.795,-.616],
   [-.798,1.726,.767,-.727],[-.739,.665,.742,-.58],[-1.758,.616,.588,-.621],[-.626,-.447,.157,-.344]]
 const layer=side.map(([l,r,F,z],j)=>[p(l,j,0),p(j===6?l+.072:0,j,F),p(r,j,0),p(j===6?l+.096:0,j,z)])
 const rod=(a,b)=>{
  const P=([x,y,z])=>[(x-137.726)*-.839+(z+86.946)*.544,y-S.Y(137.726,-86.946)+tennis.y,-(x-137.726)*.544+(z+86.946)*-.839]
  f.beam(P(a),P(b),.029,0xa1a5ab,6)
 }
 for(let j=0;j<6;j++)for(let d=0;d<4;d++){
  const A=layer[j][d],C=layer[j+1][d],D=layer[j+1][(d+1)%4],E=layer[j][(d+1)%4]
  if((j+d)%2){
   motif[d].face([A,E,D]);motif[(d+3)%4].face([D,C,A]);rod(A,D)
  }else{
   motif[(d+1)%4].face([C,A,E]);motif[(d+2)%4].face([E,D,C]);rod(E,C)
  }
  rod(A,C);rod(A,E)
 }
}
