import * as T from 'three'
import {batch} from '../../architectural.js'
import {bays,pitch,side,half,leafWidth,doorCenters,signs,glassY,glassTop,doorTop,floorY,
 red,tin,black,light,seal,dark,steel,orange,trim,metal,chrome,paint,coach,machinery,
 glow,headlights,tail,indicator,opening,rod} from './layout.js'

const {sin,cos,PI}=Math
const jamb=leafWidth+.044
const inside=1.36,glassDepth=1.451,edge=10.224,roofY=3.355
const roofSection=[[1.51,roofY],[1.499,3.417],[1.459,3.484],[1.379,3.544],[1.226,3.601],
 [1.024,3.63],[.783,3.65],[0,3.674]]

function roof(B,f){
 for(const s of signs){
  for(let i=1;i<roofSection.length;i++){
   const [z,y]=roofSection[i-1],[Z,Y]=roofSection[i]
   const v=[-edge,y,s*z],w=[edge,y,s*z],V=[-edge,Y,s*Z],W=[edge,Y,s*Z]
   B.poly([v,w,W,V],i===1?0x7d8789:tin,metal)
   for(const a of signs){
    const x=a*edge,t=z*s,u=Z*s
    // Extend the rounded roof into the chamfered ends.
    const p=(d,h)=>[a*half,h,d*.921]
    B.poly([[x,y,t],[x,Y,u],p(u,Y),p(t,y)],tin,metal)
    B.poly([p(t,y),p(u,Y),p(0,roofY)],tin,metal)
   }
  }
  for(let j=0;j<6;j++){
   const z=.119+.18*j
   f.block(0,3.649-.041*z*z,s*z,19.812,.031,.036,0x939999,metal)
  }
  for(const x of [-6.335,6.335]){
   if(s>0)f.block(x,3.619,0,2.787,.115,1.596,0x858887,metal)
   f.block(x,3.736,s*.508,2.521,.013,.404,0x434c50,machinery)
   for(let i=-4;i<=4;i++)f.block(x+i*.271,3.747,s*.506,.024,.011,.423,0x888a87)
  }
 }
 f.block(0,3.392,0,20.594,.113,2.815,trim,coach)
}

function runningGear(B,f){
 f.block(0,.785,0,20.576,.309,2.837,seal,machinery)
 f.block(0,1.091,0,20.707,.06,2.994,0x64686a,metal)
 for(let i=0;i<5;i++){
  const x=(i-2)*2.058
  f.block(x,.281,0,1.937,.516,2.224,0x494a49,machinery)
  for(const s of signs){
   f.block(x,.348,1.126*s,1.801,.388,.094,i%2?0x60625f:0x353b40,machinery)
   for(let j=0;j<4;j++)f.block(x,.418+j*.066,1.18*s,1.456,.023,.019,black,machinery)
  }
 }
 for(const end of signs){
  const center=7.22*end
  f.block(center,.413,0,3.461,.417,2.125,black,machinery)
  f.block(end*9.62,.484,0,1.049,.581,2.161,0x313538,machinery)
  f.block(end*10.29,.621,0,.542,.285,.412,black)
  f.block(end*10.509,.59,0,.178,.34,.597,0x494942,machinery)
  for(const s of signs){
   f.block(center,.371,1.091*s,2.626,.274,.202,dark,machinery)
   f.block(center,.503,1.144*s,1.429,.22,.298,black,machinery)
   f.block(center,.173,1.101*s,1.478,.093,.183,0x524b40,machinery)
   for(const d of [-1.046,1.046]){
    const x=center+d
    f.beam([x,.36,.647*s],[x,.36,.786*s],.357,0x535152,12)
    f.beam([x,.36,.79*s],[x,.36,1.214*s],.201,0x282c32,9)
    f.block(x,.224,1.169*s,.363,.347,.22,0x373c40,machinery)
    f.block(x,.285,1.279*s,.227,.189,.052,0x666561,machinery)
   }
  }
 }
}

function windowBank(B,G,f,x,w,cab){
 f.panel(x,1.012,side,w,.612,tin,metal)
 f.panel(x,1.624,side,w,.465,red,paint)
 f.panel(x,1.617,side+.009,w,.016,0x95141f)
 f.panel(x,glassTop,side,w,doorTop-glassTop,tin,metal)
 f.panel(x,floorY,inside,w,glassY-floorY,trim,coach)
 f.panel(x,glassTop,inside,w,doorTop-glassTop,trim,coach)
 for(let i=0;i<4;i++){
  f.panel(x,1.113+i*.127,side+.006,w,.019,0x868d8d,metal)
  f.panel(x,1.132+i*.127,side+.007,w,.012,0xedeee8,metal)
 }
 const D=glassTop-glassY,wide=cab?1.063:1.174
 const bar=.057
 const spacing=cab?0:wide+bar
 const shoulder=(w-spacing-wide)/2
 for(const s of signs){
  const p=x+s*(w-shoulder)/2
  f.panel(p,glassY,side,shoulder,D,tin,metal)
  f.panel(p,glassY,inside,shoulder,D,trim,coach)
 }
 if(!cab){
  f.block(x,glassY,1.432,bar,D,.158,tin,metal)
  for(const s of signs)opening(B,G,f,x+s*spacing/2,glassY,glassDepth,wide,D,.126,.044,side+.009,inside-.014)
 }else opening(B,G,f,x,glassY,glassDepth,wide,D,.123,.043,side+.009,inside-.014)
 f.block(x,2.054,inside-.002,wide+spacing+.057,.039,.056,0xb4b5ac,metal)
}
function sideWall(B,G,art,s){
 const f=B.frame(0,0,s)
 f.block(0,doorTop,1.431,edge*2,roofY-doorTop,.158,tin,metal)
 f.panel(0,3.311,side+.005,edge*2,.032,0x777f82,metal)
 for(const x of bays)windowBank(B,G,f,x,2*(pitch-jamb),false)
 const short=edge-7.726-jamb
 for(const a of signs){
  const x=a*(edge-short/2)
  windowBank(B,G,f,x,short,true)
  art.id(B,f,x,1.811,side+.009,.501,.149)
  art.flag(B,f,x+a*.715,2.917,side+.011,.233,.126)
 }
 for(const x of doorCenters){
  for(const j of signs){
   const u=x+j*(leafWidth+.022)
   f.block(u,floorY,1.431,.044,doorTop-floorY,.163,0x777c7d,metal)
   f.panel(u-j*.013,floorY+.021,side+.008,.023,1.97,black)
   f.panel(u-j*.012,floorY+.005,inside-.019,.025,1.985,seal,coach)
  }
  f.block(x,floorY-.033,1.422,2*jamb,.035,.207,0xb6b7b4,metal)
  f.panel(x,1.012,side,2*jamb,.137,tin,metal)
  f.panel(x,3.219,side+.008,.326,.08,seal)
  f.panel(x,3.236,side+.013,.262,.046,orange,indicator)
 }
 for(const a of signs){
  const x=a*2*pitch
  art.logo(B,f,x-a*1.219,1.662,side+.016,.389)
  art.access(B,f,x+a*1.545,1.769,side+.016,.147)
 }
 f.panel(0,3.098,side+.008,1.306,.207,black)
 art.route(B,f,0,3.121,side+.016,1.216,.156)
}

function lightCluster(B,f,x,y,z,r,active){
 // Recessed round optic and flared metal surround.
 for(let i=0;i<14;i++){
  const q=i*PI/7,t=(i+1)*PI/7
  const point=(a,k,d)=>f.p(x+r*k*cos(a),y+r*k*sin(a),z+d)
  B.poly([point(q,1.14,0),point(t,1.14,0),point(t,.864,.025),point(q,.864,.025)],steel,metal)
  B.poly([point(q,.864,.025),point(t,.864,.025),f.p(x,y,z+.034)],active===headlights?0xffebba:0xf0211d,active)
 }
}
function endPanel(B,G,art,e){
 const f=B.frame(e*half,0,0,-e),front=e>0
 const W=1.51*.921
 const sill=2.059,lintel=3.105
 for(const s of signs){
  const p=(x,y)=>[e*(x?edge:half),y,s*(x?side:W)]
  for(const [a,b,c,t] of [[.811,1.624,tin,metal],[1.624,glassY,red,paint],[glassY,roofY,tin,metal]]){
   B.poly([p(0,a),p(1,a),p(1,b),p(0,b)],c,t)
  }
 }
 f.block(0,.799,-.051,2*W,.819,.095,tin,metal)
 for(let j=0;j<3;j++)f.block(0,.897+j*.078,.014,2*W,.035,.046,0x73787a,metal)
 f.block(0,1.589,-.054,2*W,.472,.094,red,paint)
 f.block(0,lintel,-.043,2*W,roofY-lintel,.091,front?seal:tin,front?paint:metal)
 for(const s of signs){
  f.block(s*(W-.026),sill,-.056,.052,lintel-sill,.114,tin,metal)
  f.block(s*.381,sill,-.056,.068,lintel-sill,.114,seal)
  const w=W-.052-.415,u=s*(.415+w*.5)
  if(front){
   opening(B,G,f,u,sill,-.026,w,lintel-sill,.115,.051,.004,-.118,black)
   const arm=[[u+.157*s,3.095,.033],[u+.246*s,2.694,.04],[u+.361*s,2.451,.037]]
   rod(B,arm.map(q=>f.p(...q)),.009,black,paint,5)
   rod(B,[f.p(u+.312*s,2.129,.044),f.p(u+.389*s,2.817,.044)],.014,seal,paint,5)
   f.block(u+.157*s,3.054,.028,.093,.056,.062,black)
   f.block(s*1.036,1.381,.014,.514,.259,.037,seal)
   lightCluster(B,f,s*1.111,1.512,.042,.103,headlights)
   lightCluster(B,f,s*.883,1.512,.042,.075,tail)
   f.panel(1.211*s,3.192,.008,.134,.076,0xe32924,tail)
   f.block(1.287*s,.822,-.017,.022,.313,.096,dark)
  }else{
   f.block(u,sill,-.05,w,lintel-sill,.092,tin,metal)
   f.block(s*1.209,1.396,.022,.068,1.379,.083,dark)
  }
 }
 // End storm door. It is intentionally closed during passenger service.
 f.block(0,1.164,.007,.72,.896,.066,steel,metal)
 f.block(0,1.632,.043,.719,.427,.021,red)
 f.block(0,lintel,.007,.72,.067,.063,tin,metal)
 for(const s of signs)f.block(s*.332,sill,.004,.048,lintel-sill,.068,tin,metal)
 opening(B,G,f,0,sill,.005,.616,lintel-sill,.084,.043,.041,-.042)
 f.block(.243,1.822,.069,.157,.026,.057,tin,metal)
 for(const s of signs){
  f.block(.385*s,1.164,.032,.033,.944,.084,seal)
  rod(B,[f.p(.483*s,1.246,.01),f.p(.483*s,1.297,.108),f.p(.483*s,1.949,.108),f.p(.483*s,1.991,.009)],.016,tin,metal,6)
 }
 if(front){
  f.block(0,3.133,.033,1.117,.198,.061,black)
  art.route(B,f,0,3.145,.068,1.052,.168)
  art.logo(B,f,.877,1.69,.006,.336)
  art.id(B,f,-.929,1.806,.006,.503,.154)
 }
}

export function body(material,art){
 const B=batch(T,material.shell,true),G=batch(T,material.pane)
 const f=B.frame(0,0)
 runningGear(B,f);roof(B,f)
 for(const s of signs){
  sideWall(B,G,art,s)
  endPanel(B,G,art,s)
 }
 return [B.mesh('No. 3 · stainless body'),G.mesh('No. 3 · glazing')]
}

export function leaf(material,art){
 const B=batch(T,material.shell,true),G=batch(T,material.doorGlass)
 const f=B.frame(0,0),back=B.frame(0,0,-1)
 const y=floorY+.007,h=2.064-y,t=3.073
 f.block(0,y,0,leafWidth,h,.059,steel,metal)
 f.panel(0,1.624,.032,leafWidth,.44,red)
 f.block(0,t,0,leafWidth,doorTop-t,.059,tin,metal)
 const w=.492
 for(const s of signs){
  f.block(s*(w+leafWidth)*.25,2.064,0,(leafWidth-w)*.5,t-2.064,.059,steel,metal)
  f.block(s*(leafWidth/2-.009),y,0,.018,doorTop-y,.078,seal)
 }
 opening(B,G,f,0,2.064,0,w,t-2.064,.093,.041,.034,-.035)
 // Small enamel labels are attached to the leaves, not the door frame.
 art.warning(B,back,0,1.916,.036,.506)
 art.hold(B,f,0,1.862,.037,.475)
 f.panel(0,1.221,.033,.584,.038,0x868d8c,metal)
 return [B.mesh('No. 3 · pocket doors'),G.mesh('No. 3 · door glass')]
}

// Only distant cars need the lightweight stand-ins. Nothing is drawn
// across the eight doorways. One interior replaces this shell on boarding.
export function distant(material){
 const B=batch(T,material.shell,true),f=B.frame(0,0)
 f.block(0,1.151,0,20.544,.029,2.727,0x56565b,coach)
 for(const s of signs){
  f.block(0,3.362,s*.853,20.291,.05,.308,light,glow)
  for(const x of bays){
   f.block(x,1.342,s*1.076,3.518,.335,.469,0x514c58,coach)
   f.block(x,1.617,s*1.271,3.473,.481,.145,0x614858,coach)
   for(const a of [-1.79,-.75,.75,1.79])f.block(x+a,floorY,s*.822,.037,2.245,.036,steel,metal)
  }
 }
 f.block(8.994,floorY,.595,.071,2.237,1.512,trim,coach)
 f.block(9.844,1.186,.886,.917,1.01,1.045,dark,coach)
 return B.mesh('No. 3 · distant benches')
}
export function silhouettes(material){
 const B=batch(T,material.shell,true),f=B.frame(0,0)
 for(const s of signs){
  f.block(s*.096,1.647,.912,.122,.165,.385,dark,coach)
  f.block(s*.096,1.222,.739,.131,.454,.142,dark,coach)
  f.block(s*.096,1.214,.685,.142,.084,.244,black,coach)
 }
 f.lathe(0,1.083,[[.188,1.682],[.191,2.064],[.094,2.189],[.091,2.256,0x945e49],[.127,2.391,0xbd8a6c],[.124,2.458,0x272022],[.006,2.513,0x272022]],0x2b4254,6,coach)
 return B.mesh('No. 3 · distant riders')
}
