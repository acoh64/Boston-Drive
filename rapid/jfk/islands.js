import {bench} from '../../publicWorks.js'
import {random} from '../../roads.js'
import {lamp} from '../../spans.js'
import {platformHeight,redPath} from '../red.js'
import {point,along,across,stopD} from './ground.js'

const {max,min,abs,ceil,PI,hypot}=Math
export const sides=[-1,1],jade=0x45756f,patina=0x749990,iron=0x364c4a,red=0xb82f38
export const steel=0x929fa2,light=0xeae7d7,black=0x202528,stone=0xb7afa2,brick=0xac6451
export const floor=redPath.level(stopD)+platformHeight,lobby=10.556
const vanilla=0xddcfb4,white=0xfff9e6,shade=0x756961
export const shore=-17.14
const edge=1.68
export const islandHalf=redPath.offset(stopD)-edge
const shoulder=5.29-edge

function slab(B,art,start,end,mid,width){
 const count=ceil((end-start)/1.748)
 for(let j=0;j<count;j++){
  const a=start+(end-start)*j/count,b=start+(end-start)*(j+1)/count
  const w=width(a),W=width(b)
  function strip(x,X,z,Z,h,H,color,lux=1,tag=0){
   const points=[point(a,mid+x,floor+h),point(a,mid+z,floor+H),point(b,mid+Z,floor+H),point(b,mid+X,floor+h)]
   B.poly(points,color,tag,[0,0,(z-x+H-h)/2.4,0,(Z-X+H-h)/2.4,(b-a)/2.4,0,(b-a)/2.4],lux)
  }
  strip(-w,-W,w,W,0,0,j%4?0xbcb2a5:0xb8ada0,.933,4)
  for(const s of sides){
   const x=s*w,X=s*W,v=x-s*.638,V=X-s*.638
   strip(x,X,x,X,-.216,0,0xd6c9b5,.848,4)
   strip(x,X,x-s*.171,X-s*.171,-.214,-.291,0x736a63,.699)
   strip(x-s*.172,X-s*.172,x-s*.172,X-s*.172,-1.483,-.28,0x6f685e,[.45,.891,.884,.45],4)
   strip(v,V,v-.036*s,V-.036*s,.009,.009,black)
   art.grip.face([point(a,mid+x,floor+.01),point(a,mid+v,floor+.01),point(b,mid+V,floor+.01),point(b,mid+X,floor+.01)])
   if((j+2)%6===0){
    const t=(a+b)*.5,f=along(B,t,mid+s*(width(t)-.842),floor,-s)
    art.gap.face([f.p(-.584,.016,.073),f.p(.584,.016,.073),f.p(.584,.016,-.073),f.p(-.584,.016,-.073)])
   }
  }
  const f=along(B,a,mid,floor)
  B.poly([f.p(0,.009,-w+.696),f.p(0,.009,w-.696),f.p(.021,.009,w-.696),f.p(.021,.009,-w+.696)],0x867d70)
 }
 for(const [d,s] of [[start,-1],[end,1]]){
  const w=width(d)-.143,f=across(B,d,mid,floor,s)
  f.block(0,-1.38,-.116,2*w,1.372,.183,shade,4)
  for(const x of [-w,0,w])f.block(x,0,-.112,.078,1.577,.093,iron)
  for(let i=0;i<32;i++)f.block((i-15.5)*w/16,.233,-.117,.029,1.294,.036,iron)
  for(const h of [.182,1.181,1.466])f.block(0,h,-.112,w*2,.066,.057,iron)
  f.block(0,.524,-.117,.912,.489,.116,light)
  art.danger(across(B,d,mid,floor,-s),0,.556,.189,.891,.421)
 }
}

// A flight is built from its lower landing, local +X uphill. The raised
// yellow nose, two continuous stringers and handrails follow every run.
export function flight(B,f,length,rise,width,steps=33){
 const u=length/steps,v=rise/steps,a=width*.5
 for(let i=0;i<steps;i++){
  const x=i*u,y=i*v,H=y+v
  const p=(z,t,h)=>f.p(x+t,h,z*a)
  B.poly([p(-1,0,y),p(1,0,y),p(1,0,H),p(-1,0,H)],0x756c62,4)
  B.poly([p(-1,0,H),p(1,0,H),p(1,u,H),p(-1,u,H)],0xbeb5a5,4)
  B.poly([p(-1,0,H+.006),p(1,0,H+.006),p(1,.045,H+.006),p(-1,.045,H+.006)],i%6?0xc8b477:0xffc745)
 }
 B.poly([f.p(0,-.26,-a),f.p(length,rise-.26,-a),f.p(length,rise-.26,a),f.p(0,-.26,a)],0x9c978d,4)
 for(const s of sides){
  const p=(x,h)=>f.p(x,h+x/length*rise,s*a)
  B.poly([p(0,-.277),p(length,-.277),p(length,.31),p(0,.31)],jade,6)
  for(let j=0;j<9;j++){
   const x=j*length/8,y=j*rise/8
   f.block(x,y+.174,s*a,.074,1.09,.087,patina)
   if(j<8)B.poly([p(x,.32),p(x+length/8,.32),p(x+length/8,1.036),p(x,1.036)],0x83a5a1,6)
  }
  for(const h of [.958,1.242])f.beam([0,h,s*(a-.035)],[length,rise+h,s*(a-.035)],.046,steel,6)
  f.beam([-.398,.961,s*(a-.035)],[0,.961,s*(a-.035)],.047,steel,6)
 }
}

function lift(B,art,d,l){
 const y=lobby-floor,f=along(B,d,l,floor),r=1.344
 f.block(0,0,0,2.964,y+3.359,2*r,brick,2)
 for(const s of sides){
  const side=along(B,d,l,floor,s)
  for(const x of [-1.35,-.92,.92,1.35])side.block(x,.06,r,.113,3.984,.14,0xc59e7d,2)
  for(const h of [0,y]){
   side.block(0,h,r+.03,1.792,2.479,.146,black)
   side.block(0,h+.023,r+.111,1.59,2.302,.039,steel,6)
   side.block(0,h+.021,r+.141,.023,2.303,.029,iron)
   side.block(1.126,h+.899,r+.092,.229,.506,.061,black)
   for(const v of [1.062,1.204])side.block(1.126,h+v,r+.137,.058,.061,.037,0xfcc052,16)
   art.lift(side,0,h+2.514,r+.059,1.433,.485)
  }
 }
 f.block(0,y+3.229,0,3.251,.181,2*r+.23,patina)
}

function canopies(scene,B,mid,isShore){
 const over=isShore?3.384:3.548
 // The two shallow roofs stop at the high glass fare lobby. The old
 // Ashmont canopy has its own ridge, crossarms and exposed end bays.
 for(const [start,end] of [[isShore?14269:14254,14303],[14341,isShore?14383:14378]]){
  const count=ceil((end-start)/5.9)
  for(let i=0;i<count;i++){
   const a=start+(end-start)*i/count,b=start+(end-start)*(i+1)/count
   const d=(a+b)*.5,w=b-a
   const f=along(B,d,mid,floor)
   const base=3.421,ridge=isShore?3.71:3.896
   const stairs=d<14266&&isShore||d>14373
   for(const s of sides){
    const at=(d,v,y)=>point(d,mid+v*s,floor+y)
    const pane=(v,V,y,Y,tone,t=0,gain=1)=>B.poly([at(a,v,y),at(a,V,Y),at(b,V,Y),at(b,v,y)],tone,t,[0,0,V-v,0,V-v,w*.25,0,w*.25],gain)
    pane(0,over,ridge+.155,base+.155,0x898a80,6)
    pane(0,over,ridge,base,vanilla,4,.89)
    pane(over,over,base-.114,base+.163,patina,6)
    pane(over+.013,over+.013,base-.127,base-.047,red)
    pane(over-.136,over,base-.128,base-.128,iron)
    f.block(0,base-.326,s*(over-.415),w+.014,.234,.156,iron)
    f.block(0,base-.222,s*1.717,w+.014,.193,.196,jade)
    f.block(0,base-.383,s*1.718,w*.785,.166,.272,0x6d756b,6)
    for(const offset of [-.057,.057])f.block(0,base-.408,s*1.718+offset,w*.746,.044,.066,white,16)
    if(i%2===1)lamp(scene,f.p(0,base-.46,s*1.72),.619,0xffecd1,floor)
    if(i===0||i===count-1){
     const t=i===0?a:b
     B.poly([at(t,0,ridge+.159),at(t,over,base+.159),at(t,over,base-.088),at(t,0,base-.088)],jade)
    }
    if(!stairs){
     f.block(0,0,s*.764,.366,.282,.406,stone,4)
     f.block(0,.248,s*.764,.192,2.86,.18,isShore?patina:jade,6)
     f.block(0,.218,s*.764,.26,.171,.254,iron)
     f.beam([0,2.52,s*.76],[0,3.162,s*2.763],.072,patina,4)
     f.block(0,3.023,s*.762,.367,.123,.389,iron)
    }
   }
   if(!stairs)f.block(0,3.141,0,.273,.294,over*1.894,jade,6)
  }
 }
}

function suspended(B,art,clocks,d,mid,clock=false){
 const branch=mid===shore?'BRAINTREE':'ASHMONT'
 for(const side of sides){
  const l=mid+side*2.228
  const w=clock?2.472:2.302,h=clock?.49:.557,y=clock?2.436:2.388
  const f=across(B,d,l,floor+y)
  for(const x of [-w*.388,w*.388])f.block(x,h,0,.044,.827,.048,iron)
  f.block(0,-.024,0,w+.071,h+.051,.164,black)
  for(const dir of sides){
   const t=across(B,d,l,floor+y,dir)
   if(clock)clocks.add(t,side)
   else art.destination(side>0?branch:'ALEWIFE',-side*dir)(t,0,0,.092,w,h)
  }
 }
}
function kiosk(B,art,d,mid,i){
 const f=along(B,d,mid,floor)
 f.block(0,1.778,0,3.014,.599,.142,black)
 for(const s of sides){
  f.block(s*1.289,.014,0,.087,3.243,.153,iron)
  art.name(along(B,d,mid,floor,s),0,1.822,.089,2.918,.511)
 }
 if(i%2){
  f.block(0,.39,0,1.752,1.322,.16,steel)
  for(const s of sides){
   const q=along(B,d,mid,floor,s)
   q.panel(0,.456,.09,1.604,1.208,black)
   art.map(q,-.432,.49,.103,.729,1.121)
   art.past(q,.392,.633,.104,.754,.874)
  }
 }else{
  for(const s of sides)bench(along(B,d,mid,floor,s),0,.468,2.135,0xa6774b,iron)
 }
}

function equipment(B,d,l){
 const f=along(B,d,l,floor)
 f.lathe(0,0,[[.243,.01],[.309,.086],[.302,.86],[.313,.88],[.32,1.031],[.261,1.122],[.113,1.13],[.128,1.047]],iron,12,6)
 f.lathe(0,0,[[.298,.79],[.317,.893,0xbcbab1],[.303,.934,0xa4a29b]],steel,12)
 f.block(0,.979,0,.124,.053,.162,black)
}
function lobbyLink(B,art,mid){
 for(const [d,up,sign] of [[14303.21,14315.55,1],[14340.617,14329.365,-1]]){
  flight(B,along(B,d,mid,floor,sign),abs(up-d),lobby-floor,2.73)
  const f=across(B,d,mid,floor,-sign)
  f.block(0,3.045,0,3.073,.57,.113,black)
  art.exit(f,0,3.067,.073,2.98,.528)
 }
 lift(B,art,14322.1,mid)
 for(const d of [14302.672,14316.12,14328.852,14335.13]){
  const f=along(B,d,mid,floor)
  for(const s of sides){
   f.block(0,0,s*1.528,.574,lobby-floor-.343,.437,brick,2)
   f.block(0,0,s*1.528,.653,.249,.482,shade,4)
   f.block(0,3.818,s*1.528,.782,.487,.592,patina)
  }
 }
 // Narrow exposed conduits and fixed lighting below the fare concourse.
 for(const s of sides){
  const f=along(B,14318.2,mid,floor,s)
  for(const z of [1.86,1.972,2.101])f.block(0,4.715,z,32.29,.071,.074,iron)
  for(let i=-2;i<=2;i++){
   const x=i*6.273
   f.block(x,4.405,2.584,3.703,.294,.41,steel,6)
   f.block(x,4.332,2.584,3.641,.104,.33,white,16)
  }
 }
}

function customers(g,mid,half){
 if(!g.rapid)return
 const pool=g.rapid.jfkPeople??=[],rand=random(mid===0?71122:71124)
 for(const side of sides){
  for(const t of [-57.3,-48.53,-32,-25.78,-15.73,-5.341,6.02,15.38,25.43,31.4,47.836,53.218]){
   if(mid!==0&&rand()>.6||rand()<.199)continue
   const d=stopD+t+(rand()-.5)*.83,p=redPath.sample(d,mid+side*(half-.871-rand()*.393))
   pool.push({x:p.x,y:floor,z:p.z,yaw:p.yaw+side*PI*.5+(rand()-.5)*1.1,seed:Math.floor(rand()*2147483647)})
  }
 }
}
export function islands(scene,g,B,art,clocks){
 for(const mid of [0,shore]){
  const branch=mid===shore
  const width=d=>branch?shoulder:min(islandHalf,redPath.offset(d)-edge)
  slab(B,art,branch?14263.42:14244.39,branch?14401.42:14405.68,mid,width)
  canopies(scene,B,mid,branch)
  lobbyLink(B,art,mid)
  const spots=branch?[14278.31,14297.1,14348.73,14367.733]:[14271.52,14291.314,14354.741,14372.44]
  for(const [i,d] of spots.entries())kiosk(B,art,d,mid,i)
  for(const d of [14283.773,14344.662,14364.472])equipment(B,d,mid+1.224)
  for(const d of [14267.253,14294.438,14357.44,14375.148])suspended(B,art,clocks,d,mid)
  if(!branch)for(const d of [14279.831,14349.831])suspended(B,art,clocks,d,mid,true)
  customers(g,mid,branch?shoulder:islandHalf)
 }
}
