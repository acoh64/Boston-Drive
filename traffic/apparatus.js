import {enamel,plastic,seal,steel,pane,tinted,mix,print,beam,brake,bulb,signal,pilot,groove} from './press.js'
import {wheel} from './wheels.js'

const red=0xbc241f,white=0xeff3ef,letter=0xfbfbf1,rubber=[0x191b1d,-9],gold=[0xe2ba6d,-2]
const aluminum=[0xb6bcc3,-2],chrome=[0xe9eae8,-2],matte=0x37414a,shadow=0x0d1720
const aRed=[0xff271e,-8],bRed=[0xfe2819,-10],aBlue=[0x2d79ff,-8],bBlue=[0x306dff,-10]
const aWhite=[0xe0f4ff,-8],bWhite=[0xf5f8ef,-10],bGold=[0xf58d21,-10]
const {sin,cos,PI,max,min,abs}=Math
const sides=[-1,1]

export function tools(B,G,S,close){
 const {W,L,z0,z1,r}=S
 const {block,pipe,panel,sheet}=B
 function wall(s,x,z,Z,y,Y,m,build=B){
  const first=s>0?Z:z,last=s>0?z:Z
  build.panel([s*x,y,first],[s*x,y,last],[s*x,Y,last],[s*x,Y,first],m)
 }
 function face(e,z,x,X,y,Y,m){
  const first=e>0?x:X,last=e>0?X:x
  panel([first,y,z],[last,y,z],[last,Y,z],[first,Y,z],m)
 }
 function edge(s,x,y,z,Y,Z,h,m,n=6){
  pipe([s*x,y,z],[s*x,Y,Z],h,m,n,h,false)
 }
 function runner(x,y,z,X,Y,Z,col=chrome,r=.018,n=6){
  pipe([x,y,z],[X,Y,Z],r,col,n,r,false)
 }
 function handle(s,x,z,y,w=.132){
  block(x*s,y,z,.012,.078,w+.044,seal)
  block((x+.022)*s,y+.01,z,.037,.033,w,chrome)
 }
 function lens(s,x,y,z,l=.279,col=aRed,h=.137){
  if(close)block(x*s,y,z,.037,h+.045,l+.041,plastic)
  block((x+.021)*s,y,z,.029,h+.017,l+.017,aluminum)
  block((x+.043)*s,y,z,.028,h,l,col)
  if(close)block((x+.059)*s,y,z,.003,.011,l*.88,steel)
 }
 function light(z,x,y,w,h,col,e=z<0?-1:1){
  if(close)block(x,y,z,w+.046,h+.05,.034,plastic)
  block(x,y,z+e*.021,w+.021,h+.022,.031,chrome)
  block(x,y,z+e*.042,w,h,.029,col)
  if(close)block(x,y,z+e*.058,w*.93,.009,.004,steel)
 }
 function mirror(s,x,z,y,depth=.312){
  const m=x+.096
  for(const dy of [-.061,.122]){
   runner(s*(x-.216),y+dy,z+.14,s*m,y+dy,z,steel,.019)
   if(close)runner(s*(x-.213),y+dy,z-.066,s*m,y+dy,z,plastic,.014)
  }
  block(s*m,y,z,.173,depth,.138,plastic,0,-s*.205)
  block(s*(m-.017),y+.036,z+.058,.151,depth*.61,.022,tinted,0,-s*.205)
  if(close){
   block(s*(m-.016),y-.096,z+.056,.143,depth*.232,.024,steel,0,-s*.205)
   block(s*(m+.009),y+.087,z-.05,.17,.132,.062,chrome,0,-s*.205)
   block(s*(m+.084),y-.061,z,.017,.038,.116,signal)
  }
 }
 function flag(s,x,z,y,width=.45){
  const h=width*.529
  block(s*x,y,z,.006,h,width,letter)
  for(let i=-6;i<=6;i+=2)block(s*(x+.005),y+i*h/13,z,.005,h/13,width,0xb72025)
  block(s*(x+.011),y+h*.23,z+s*width*.311,.004,h*.54,width*.396,0x1a447b)
 }
 function chassis(){
  block(0,.521,0,W*1.322,.363,L*2-.831,seal)
  for(const s of sides){
   block(s*.503,.377,0,.162,.191,L*2-.636,plastic)
   for(const z of [z0,z1]){
    if(close){
     block(s*.742,.405,z,.078,.177,r*2.56,rubber)
     const x=s*.715
     if(z>0)pipe([x,.385,z-.59],[x,.385,z+.59],.064,aluminum)
    }
   }
  }
  for(const z of [z0,z1])pipe([-W+.17,r,z],[W-.17,r,z],.125,rubber,8)
  if(close){
   pipe([.863,.352,z1+.36],[.923,.314,L-.306],.068,aluminum,9)
   pipe([.923,.314,L-.318],[.924,.311,L-.269],.052,seal,9)
  }
 }
 // A real wheel opening under the coachwork, with rolled lips, a dark
 // inboard liner and the two straight drops at the ends of the arch.
 function arch(s,z,x,top,metal,lip,base=.38,paint=metal){
  const n=close?20:8,deck=r+.072
  const rim=(u,t,dx=0)=>{
   const a=u*PI,b=deck+t
   return [(x+dx)*s,r+.037+sin(a)*b,z-cos(a)*b]
  }
  const angle=t=>rim(t,0)
  wheel(B,s,z,r,x-.011,5,close)
  sheet(n,1,(u,v)=>rim(u,0,-.351*v),seal)
  const hInner=r*2+.141
  block(s*(x-.358),(hInner+.298)/2,z,.032,hInner-.298,deck*2+.022,seal)
  // Inner return around the aperture, behind the rolling tire.
  sheet(n,1,(u,v)=>rim(u,-v*.178,-.127),seal)
  sheet(n,1,(u,v)=>{
   const [X,Y,Z]=angle(u)
   return [X,mix(Y,top,v),Z]
  },paint)
  sheet(n,1,(u,v)=>rim(u,v*.046,.017+.019*sin(PI*v)),lip)
  sheet(n,1,(u,v)=>rim(u,v*.012,.026*v),lip)
  for(const e of sides){
   const a=z+e*deck
   const h=r+.038-base
   block(s*x,base+h/2,a+e*.024,.054,h,.051,lip)
   block(s*(x-.173),base+h/2,a+e*.012,.339,h,.027,seal)
   if(e===1)block(s*(x-.147),base-.037,a+.046,.301,.307,.018,rubber)
  }
  if(close){
   const i=12
   pipe([s*x,r,z],[s*(x+.022),r,z],r*.365,metal,i,r*.337)
   for(let j=0;j<8;j++){
    const a=j*PI*.25,U=r+r*.28*cos(a),V=z+r*.28*sin(a)
    pipe([s*(x+.02),U,V],[s*(x+.052),U,V],.015,chrome,5)
   }
  }
 }
 function cab(x0,y,z,w=.523){
  B.shelter(true)
  block(0,y-.178,z,1.814,.206,1.343,plastic)
  for(const side of sides){
   const x=x0*side
   block(x,y+.099,z,w,.222,.531,matte)
   block(x,y+.361,z+.211,w,.626,.172,plastic,-.101)
   block(x,y+.672,z+.268,w*.61,.283,.144,matte)
  }
  const zc=z-.373,yc=y+.392
  pipe([-x0,y+.242,z-.763],[-x0,yc,zc],.055,plastic)
  for(let j=0;j<14;j++){
   const f=k=>[-x0+.196*sin(PI*k/7),yc+.184*cos(PI*k/7),zc-.099*cos(PI*k/7)]
   pipe(f(j),f(j+1),.022,seal,6,.022,false)
  }
  block(-x0,yc,zc,.281,.104,.071,plastic)
  block(.153,y+.43,z-.514,.296,.237,.052,seal,-.2,-.23)
  block(.153,y+.43,z-.485,.26,.187,.007,[0x6c92ad,-11],-.2,-.23)
  for(let i=0;i<3;i++)block(-.19,y+.116+i*.061,z-.526,.163,.044,.118,matte)
  B.shelter(false)
 }
 return {wall,face,edge,runner,handle,lens,light,mirror,flag,chassis,arch,cab}
}

export function patrolBody(B,S,Q,close){
 const {sheet,block,pipe}=B
 const {side,endPoint}=Q
 const {light}=tools(B,null,S,close)
 for(const s of sides){
  const at=(z,y,k=.017)=>side(s,z,y,k)
  sheet(19,7,(u,v)=>at(mix(-.974,.928,s>0?1-u:u),mix(.445,.945,v)),print(2))
  for(const z of [S.P,-.962,.944])sheet(1,5,(u,v)=>at(z+u*.009,mix(.445,.944,v),.022),groove)
  if(close){
   sheet(7,1,(u,v)=>at(mix(-2.031,-.974,u),.88+.061*v,.018),[0x18488e,-12])
   block(s*.488,1.731,-.113,.073,.123,.212,seal)
   block(s*.128,1.713,.879,.066,.044,.091,plastic)
   pipe([s*.128,1.721,.895],[s*.128,1.991,.934],.005,seal,5)
  }
  B.oval(.74*s,1.256,-.874,.092,.095,.078,plastic)
  pipe([s*.745,1.263,-.956],[s*.745,1.263,-.97],.067,s>0?bBlue:aBlue,12)
  block(s*.427,.602,-2.352,.05,.555,.109,plastic,-.013)
  for(const y of [.42,.711])block(s*.427,y,-2.306,.104,.024,.167,seal)
  light(-2.324,s*.245,.653,.173,.061,s<0?aBlue:bBlue)
  block(s*.488,1.286,2.094,.201,.043,.035,s>0?bBlue:aBlue)
 }
 block(0,1.814,-.128,1.303,.072,.279,seal)
 block(0,1.872,-.128,1.273,.082,.251,0x72879b)
 for(let j=0;j<12;j++){
  block((j-5.5)*.106,1.87,-.128,.097,.076,.256,[aBlue,bBlue,aBlue,aWhite,aBlue,aBlue,bBlue,bBlue,bWhite,bBlue,aBlue,bBlue][j])
 }
 for(const y of [.475,.72])block(0,y,-2.391,.883,.035,.041,seal)
 sheet(12,1,(u,v)=>endPoint(1,mix(-.467,.467,u),.804+v*.134,.01),print(32))
}


export function ambulance(B,G,S,close){
 const {W,z0,z1,r}=S,{block,sheet,pipe}=B
 const {wall,face,edge,runner,handle,lens,light,mirror,flag,chassis,arch,cab}=tools(B,G,S,close)
 const cabW=.994,a=-.601,b=3.74,under=.355,top=3.012
 chassis()
 // Cutaway cab, set back from the grille, on a separate frame.
 block(0,.84,-1.432,1.957,.852,1.637,white)
 block(0,1.057,-3.02,1.726,.369,1.679,white)
 block(0,.761,-3.647,1.975,.738,.583,white)
 block(0,1.631,-.724,1.946,.785,.124,white,-.07)
 B.shelter(true)
 block(0,1.279,-1.978,1.813,.127,.71,matte)
 B.shelter(false)
 const hood=(u,v,k=0)=>{
  const y=1.186+.104*v+.046*(1-u*u)+.021*Math.exp(-360*(abs(u)-.69)**2)+k
  return [u*(.946+.031*v),y,mix(-3.855+.111*u*u,-2.167+.044*u*u,v)]
 }
 sheet(22,6,(u,v)=>hood(1-2*u,v),white)
 for(const s of sides){
  const x=cabW*s
  arch(s,z0,1.037,1.151,0x272d32,plastic,.399,0x262c36)
  arch(s,z1,W-.028,1.191,0x262b2e,aluminum,.359,white)
  // Slanted A pillars and seal mouldings around the curved windscreen.
  const rail=(z,y,Z,Y,t,h=0)=>[s*(cabW-.067*t+h),mix(y,Y,t),mix(z,Z,t)]
  const front=t=>rail(-2.195,1.228,-1.599,2.059,t)
  const back=t=>rail(-.657,1.231,-.677,2.083,t)
  const window=(u,v,k)=>[x-s*(v*.071-k),1.25+.764*v,mix(-2.104+v*.556,-.896,u)]
  sheet(1,1,(u,v)=>rail(-2.172+u*.12,1.241,-1.592+u*.11,2.07,v),white)
  G.sheet(3,4,(u,v)=>window(s>0?1-u:u,v,-.025),s>0?pane:tinted)
  for(const k of [0,1]){
   sheet(3,1,(u,v)=>window(u,k+(k?-1:1)*v*.063,.004),seal)
   sheet(1,6,(u,v)=>window(k+(k?-1:1)*u*.051,v,.004),seal)
  }
  sheet(1,2,(u,v)=>[s*(cabW-.064*v),1.25+.833*v,mix(-.9,-.661-.011*v,u)],white)
  for(const T of [front,back])pipe(T(0),T(1),.061,white,7)
  block(s*.94,2.007,-1.135,.066,.111,.953,white)
  block(s*.933,1.239,-1.444,.147,.071,1.594,white)
  // The sill drops below the rocker onto a grooved running board.
  block(x,.428,-1.465,.17,.073,1.543,aluminum)
  block(s*1.041,.478,-1.405,.05,.027,1.368,seal)
  block(s*.99,1.017,-1.461,.024,.278,1.504,enamel)
  if(close){
   flag(s,W+.023,-.073,2.386,.391)
   for(let j=0;j<8;j++){
    const z=-.862-j*.173
    block(s*.991,.598,z,.017,.174,.088,enamel,.436)
    block(s*(W+.005),.606,z+1.538,.025,.169,.088,enamel,.436)
    if(j<6)block(s*(W+.005),.606,2.42+.214*j,.025,.169,.092,enamel,.436)
   }
   for(const z of [-.777,-2.121]){
    block(s*1.002,.902,z,.013,.764,.014,plastic)
    block(s*1.002,.902,z-.016,.017,.764,.015,steel)
   }
   block(s*.998,.513,-1.483,.031,.024,1.425,aluminum)
   block(s*.99,1.164,-2.639,.042,.048,.306,steel)
   for(const t of [0,.019])runner(...hood(s*(.761+t),.109,.005),...hood(s*(.746+t),.885,.012),aluminum,.009)
   handle(s,1.011,-1.02,1.151)
   wall(s,1.016,-1.624,-1.33,.855,1.147,print(28))
  }
  mirror(s,1.051,-2.045,1.393,.369)
  block(s*.951,.583,-3.58,.1,.236,.392,0x2d353c)
  block(s*.778,1.065,-3.873,.382,.296,.055,steel)
  light(-3.885,s*.773,1.047,.297,.132,beam)
  light(-3.892,s*.773,.88,.306,.095,pilot)
  light(-3.86,s*.947,1.022,.051,.15,signal)
  lens(s,1.028,1.062,-3.537,.187,s<0?aRed:bRed,.103)
  pipe([s*.663,.402,-4.026],[s*.663,1.228,-4.016],.052,seal,7)
  block(s*.66,.78,-3.988,.074,.13,.11,seal)
  if(close){
   block(s*.51,.742,-3.948,.078,.076,.071,plastic)
   runner(s*.491,2.101,-.969,s*.51,2.647,-.824,matte,.006)
   runner(s*.234,1.289,-2.317,s*.757,1.369,-2.204,seal,.017)
  }
 }
 // Windshield bows outwards along both the header and the cowl.
 G.sheet(16,5,(u,v)=>{
  const x=1-2*u
  return [x*(.982-.072*v),1.275+.765*v,-2.192+.601*v-(1-x*x)*(.116-.027*v)]
 },pane)
 sheet(12,4,(u,v)=>{
  const x=1-2*u
  return [.962*x,2.029+.077*(1-x*x)+.028*sin(PI*v),mix(-1.653-.06*(1-x*x),-.584,v)]
 },white)
 block(0,2.021,-1.139,1.848,.076,.977,white)
 if(close)cab(.549,1.212,-1.432)
 block(0,.625,-3.886,2.063,.22,.167,aluminum)
 block(0,.777,-3.891,1.988,.092,.111,plastic)
 block(0,.465,-3.858,1.961,.134,.189,plastic)
 block(0,.961,-3.904,1.169,.571,.059,chrome)
 block(0,.964,-3.942,1.113,.498,.042,seal)
 for(const y of [.778,.87,.956,1.04,1.135])block(0,y,-3.978,1.129,.032,.053,steel)
 if(close){
  for(let j=-10;j<=10;j++)block(.049*j,.963,-3.971,.012,.466,.018,matte)
  for(const s of sides){
   light(-3.98,s*.316,.985,.167,.108,s<0?aRed:bWhite)
   block(s*.377,.612,-3.972,.196,.126,.025,shadow)
   pipe([s*.377,.61,-3.956],[s*.377,.61,-3.999],.049,steel,11)
  }
  B.oval(0,.998,-4.01,.118,.063,.022,aluminum)
  B.oval(0,.997,-4.029,.103,.041,.008,0x17334d)
 }
 block(0,.579,-4.018,1.38,.093,.066,seal)
 face(-1,-4.06,-.165,.165,.511,.653,print(0))
 // Patient box. The separate panels below the belt straddle the exposed
 // arches. Upper reflectors, lights, vents and lettering wrap all four walls.
 block(0,(1.017+top)/2,(a+b)/2,W*2,top-1.017,b-a,white)
 block(0,.813,1.612,W*1.511,.427,4.168,seal)
 block(0,.682,.283,W*2,.669,1.768,white)
 block(0,.682,2.956,W*2,.669,1.569,white)
 block(0,.826,1.66,W*1.36,.492,1.219,white)
 block(0,top+.027,1.57,W*2+.025,.049,b-a+.028,chrome)
 block(0,1.177,1.557,W*2+.012,.264,4.42,enamel)
 block(0,2.907,1.557,W*2+.013,.124,4.397,enamel)
 for(const s of sides){
  for(const [z,Z,Y] of [[-.39,.237,2.67],[.298,.947,1.895],[2.352,3.591,1.895]]){
   const low=.413,dept=Z-z
   if(close){
    const x=W+.014
    for(const l of [z,Z])edge(s,x,low,l,Y,l,.011,seal,4)
    for(const h of [low,Y])edge(s,x,h,z,h,Z,.014,h===Y?chrome:plastic,4)
    const k=s>0?z+.156:Z-.154
    handle(s,W+.014,k,1.401,.14)
    for(const h of [.775,Y-.276])block(s*(W+.018),h,s>0?Z:z,.038,.159,.031,aluminum)
   }
   block(s*W,.379,(z+Z)*.5,.054,.041,dept+.071,aluminum)
  }
  for(const z of [a+.011,b-.039])block(s*W,1.688,z,.044,2.624,.048,chrome)
  for(const z of [-.34,1.563,3.342])lens(s,W,2.783,z,.237,z<.9?aRed:bRed,.162)
  lens(s,W,2.778,.018,.193,bWhite,.16)
  lens(s,W,2.783,3.586,.157,aWhite,.159)
  wall(s,W+.012,.873,2.397,1.495,2.659,print(11))
  wall(s,W+.031,2.784,3.422,.748,1.01,print(33))
  block(s*(W+.019),1.429,1.646,.038,.091,.303,aluminum)
  block(s*(W+.045),1.43,1.644,.009,.043,.231,0x44494b)
  for(const z of [1.119,2.255]){
   block(s*(W+.021),1.107,z,.054,.241,.198,steel)
   block(s*(W+.045),1.139,z,.045,.146,.142,plastic)
   if(close)pipe([s*(W+.062),1.137,z],[s*(W+.076),1.137,z],.043,0x633634)
  }
  light(a,s*.947,2.578,.314,.198,s<0?aRed:bRed)
  light(a,s*.423,2.816,.359,.131,s>0?aWhite:bWhite)
  light(a,s*.921,2.819,.364,.13,s>0?aRed:bRed)
  block(s*1.043,.678,b+.029,.311,.781,.083,aluminum)
  for(const [i,col]of [brake,bulb,signal].entries())light(b+.041,s*1.034,.711+i*.202,.21,.134,col)
  light(b+.007,s*.982,2.718,.318,.198,s<0?aRed:bRed)
  light(b+.007,s*.562,2.718,.288,.19,s>0?aWhite:bGold)
  block(s*.338,1.568,b+.042,.661,1.941,.056,0x434849)
  block(s*.338,1.569,b+.067,.625,1.91,.037,white)
  block(s*.338,1.994,b+.097,.464,.789,.03,seal)
  block(s*.338,1.999,b+.114,.424,.744,.021,0x223241)
  block(s*.338,1.174,b+.093,.628,.268,.019,enamel)
  for(const y of [.79,1.383,2.336])block(s*.683,y,b+.082,.044,.128,.084,chrome)
  face(1,b+.098,s*.338-.217,s*.338+.217,.688,1.022,print(28))
  runner(s*.767,.747,b+.149,s*.767,1.777,b+.149,steel,.023)
  for(const y of [.751,1.769])runner(s*.767,y,b+.149,s*.767,y,b+.022,chrome,.026)
  if(close)for(let j=0;j<4;j++)block(s*.952,3.068,.053+j*.924,.179,.052,.178,white)
 }
 for(let i=-2;i<=2;i++){
  light(a-.007,i*.176,2.901,.126,.057,signal)
  light(b+.016,i*.176,2.887,.125,.052,bulb)
 }
 face(-1,a-.013,-.729,.729,2.206,2.636,print(14))
 face(1,b+.009,-.386,.386,2.585,2.827,print(14))
 block(.115,1.38,b+.118,.167,.079,.037,chrome)
 block(0,.446,b+.102,2.363,.143,.245,steel)
 block(0,.432,b+.183,1.519,.159,.193,plastic)
 if(close)for(let i=-8;i<=8;i++)block(i*.084,.51,b+.182,.026,.014,.176,aluminum)
 face(1,b+.234,.787,1.101,.357,.508,print(0))
}


export function pumper(B,G,S,close){
 const {W,z0,z1,r}=S,{block,pipe,sheet,oval}=B
 const {wall,face,edge,runner,handle,lens,light,mirror,chassis,arch,cab}=tools(B,G,S,close)
 const bumper=-4.505,front=-4.143,end=-.478,rear=4.267,xr=W-.054
 chassis()
 // Four-door cab. Lower belt and the radiused windshield share corners.
 const nose=(u,t)=>{
  const a=abs(u)
  return [u*xr,1.713+t*1.045,front+.044+.089*t+.199*a**6-.056*(1-a*a)]
 }
 B.shelter(true)
 block(0,1.431,-2.231,xr*2,.646,3.66,red)
 block(0,.862,-3.394,xr*2,.868,1.165,red)
 block(0,.826,-1.041,xr*2,.897,1.141,red)
 block(0,1.032,-3.932,1.909,1.396,.378,red)
 block(0,1.961,end-.072,xr*2,1.831,.126,enamel)
 B.shelter(false)
 block(0,2.854,-2.179,2.48,.182,3.488,enamel)
 block(0,2.848,-3.882,2.214,.17,.514,enamel)
 B.shelter(true)
 block(0,1.502,-3.794,2.289,.411,.511,matte)
 block(0,1.299,-2.813,.582,.713,1.615,plastic)
 B.shelter(false)
 for(const s of sides){
  arch(s,z0,W,1.269,red,chrome,.414,red)
  arch(s,z1,W,1.311,red,chrome,.431,red)
  // Passenger doors, recessed glass and lower cab access steps.
  block(s*xr,1.312,-2.158,.023,.21,3.361,white)
  block(s*xr,1.772,-2.21,.033,.088,3.396,enamel)
  block(s*xr,2.725,-2.21,.033,.226,3.396,enamel)
  for(const [lo,hi]of [[-3.823,-2.854],[-2.735,-1.829],[-1.633,-.636]]){
   const open=lo===-2.735
   const bottom=open?2.002:1.814
   if(open)block(s*xr,2.294,(lo+hi)/2,.054,1.017,hi-lo,enamel)
   else{
    G.sheet(3,2,(u,v)=>[(xr-.025)*s,mix(bottom,2.616,v),mix(lo,hi,s<0?u:1-u)],lo< -2?pane:tinted)
    for(const z of [lo,hi])block(s*xr,2.211,z,.043,.881,.034,seal)
    for(const y of [bottom,2.618])block(s*xr,y,(lo+hi)/2,.042,.049,hi-lo,seal)
   }
  }
  for(const [z,width]of [[-3.861,.084],[-2.778,.124],[-1.71,.181],[-.538,.154]]){
   block(s*(xr-.013),2.201,z,.093,1.099,width,enamel)
  }
  for(const z of [-3.335,-1.127]){
   const h=z< -2?.548:.562
   if(close){
    block(s*(xr-.008),h,z,.118,.264,.752,seal)
    for(const y of [.408,.586,.746])block(s*xr,y,z,.153,.055,.796,aluminum)
    for(const t of [-.454,.454])edge(s,xr+.012,.381,z+t,2.569,z+t,.009,groove)
    handle(s,xr+.028,z+.251,1.677,.116)
    const e=z< -2?1:-1
    const d=z+.388*e
    edge(s,xr+.083,.869,d,2.388,d,.022,chrome,8)
    for(const y of [.891,1.734,2.38])runner(s*xr,y,d,s*(xr+.083),y,d,chrome,.022)
    for(const y of [.856,1.763,2.278])block(s*(xr+.021),y,z-.435,.047,.102,.043,steel)
   }
   wall(s,xr+.023,z-.311,z+.224,1.446,1.704,print(5))
  }
  wall(s,xr+.044,-2.551,-1.926,1.532,1.674,print(8))
  if(close){
   pipe([s*(xr+.024),2.206,-2.275],[s*(xr+.038),2.206,-2.275],.182,gold,14)
   pipe([s*(xr+.038),2.206,-2.275],[s*(xr+.046),2.206,-2.275],.151,0x831919,14)
   for(const a of [0,PI/4,PI/2,PI*.75])block(s*(xr+.054),2.21,-2.274,.021,.252,.05,0xe5ab5d,a)
   wall(s,xr+.075,-2.373,-2.179,2.152,2.245,print(5))
  }
  // Rounded front shoulders, corner housings, warning clusters.
  sheet(9,1,(u,v)=>{
   const a=PI*.5*u
   return [s*(.962+.262*sin(a)),.611+v*1.214,-3.88-.265*cos(a)]
  },red)
  mirror(s,W,-4.011,2.193,.509)
  lens(s,W-.05,1.05,-3.79,.168,bRed,.091)
  const sealant=close?.052:.065
  pipe(nose(.96*s,0),nose(.96*s,1.025),sealant,enamel,7)
  for(const d of [.151,.52,.833]){
   const p=nose(d*s,0),q=nose(d*s,.017)
   pipe(p,q,.024,seal)
  }
  for(const [i,mat]of [[0,beam],[1,pilot],[2,s<0?aRed:bRed]]){
   light(front-.021,s*(i===2?.911:.95),i===2?1.451:i===0?1.214:1.017,i===2?.439:.387,.134,mat)
  }
  block(s*.81,1.347,front-.052,.59,.031,.043,chrome)
  light(front-.048,s*1.122,.858,.096,.078,signal)
 }
 G.sheet(22,5,(u,v)=>nose(1-2*u,v),pane)
 sheet(22,1,(u,v)=>nose(1-2*u,v*.035),seal)
 sheet(22,1,(u,v)=>nose(1-2*u,1-v*.033),seal)
 runner(...nose(0,0),...nose(0,1),seal,.022)
 face(-1,front-.028,-.708,.708,1.438,1.699,print(8))
 // Intake grille with a lattice of punched fins and a center divider.
 block(0,1.025,front-.055,1.308,.773,.086,chrome)
 block(0,1.022,front-.112,1.214,.707,.053,0x171c24)
 for(const y of [.691,1.035,1.348])block(0,y,front-.157,1.302,.027,.062,chrome)
 for(let j=-15;j<=15;j+=close?1:3)block(j*.0384,1.022,front-.148,.013,.681,.035,aluminum)
 if(close)for(let j=-9;j<=9;j++)block(0,1.017+j*.035,front-.136,1.192,.008,.023,matte)
 block(0,1.028,front-.159,.074,.636,.059,steel)
 oval(0,1.04,front-.196,.086,.038,.013,gold)
 block(0,.516,bumper+.128,2.544,.344,.524,red)
 block(0,.703,bumper+.128,2.553,.052,.532,aluminum)
 block(0,.366,bumper+.108,2.286,.064,.342,plastic)
 face(-1,bumper-.137,-.17,.17,.431,.592,print(0))
 for(const s of sides){
  const x=s*.744
  // Chrome siren, air horn trumpets, bumper-mounted scene lamps.
  pipe([x,.524,bumper-.101],[x,.524,bumper-.174],.144,chrome,18)
  pipe([x,.524,bumper-.176],[x,.524,bumper-.181],.114,seal,18)
  if(close){
   for(let i=-3;i<=3;i++)block(x,.524+i*.028,bumper-.187,.203-.007*i*i,.007,.006,aluminum)
   for(const t of [.38,.524]){
    pipe([s*t,.805,bumper+.146],[s*t,.815,bumper-.116],.035,chrome,10,.079)
    pipe([s*t,.816,bumper-.117],[s*t,.816,bumper-.122],.061,seal,10)
   }
   runner(s*.265,1.77,-4.186,s*.918,2.243,-4.168,seal,.018)
   runner(s*.332,1.77,-4.191,s*.934,2.216,-4.152,aluminum,.009)
  }
  light(bumper-.139,s*1.104,.517,.167,.088,s<0?aRed:bRed)
 }
 if(close){
  cab(.719,1.532,-3.293,.642)
  for(const x of [-.741,.741]){
   block(x,1.977,-.674,.471,1.189,.212,seal)
   block(x,1.597,-.942,.486,.197,.632,matte)
  }
 }
 // Roof lightbar, floodlights and the radio mast.
 block(0,2.961,-3.748,2.289,.084,.432,plastic)
 for(let j=-7;j<=7;j++)block(j*.145,3.069,-3.746,.141,.126,.376,j===0||abs(j)===5?bWhite:j>0?bRed:aRed)
 for(const s of sides){
  block(.991*s,2.981,-1.316,.27,.07,.41,seal)
  block(.991*s,3.047,-1.316,.244,.123,.374,s>0?aWhite:bWhite)
  runner(s*.524,2.933,-2.144,s*.517,3.363,-1.994,matte,.009)
 }
 // Pump panel between the cab and the hose bed.
 const Z=.145
 block(0,1.501,Z,2.449,1.757,1.217,aluminum)
 block(0,2.493,Z,2.162,.289,1.118,plastic)
 for(const s of sides){
  block(s*1.233,1.627,Z,.035,1.493,1.172,matte)
  for(const y of [.626,.843,2.35])block(s*1.206,y,Z,.262,.076,1.223,aluminum)
  if(close){
   for(const z of [-.449,.747]){
    edge(s,1.285,.769,z,2.451,z,.03,chrome)
    edge(s,1.238,.697,z,2.439,z,.055,aluminum)
   }
   for(let j=-3;j<=3;j++){
    const z=Z+j*.144
    for(let k=0;k<3;k++){
     const y=2.209-k*.143
     pipe([s*1.241,y,z],[s*1.273,y,z],.063,aluminum,10)
     pipe([s*1.272,y,z],[s*1.282,y,z],.046,k===2?0x1f2b33:white,10)
     if(k!==2)edge(s,1.288,y,z,y+.033*cos(j),z+.03*sin(j),.005,0x3c1923,4)
    }
    block(s*1.296,1.771,z,.142,.038,.044,steel)
    block(s*1.363,1.77,z,.026,.054,.071,[0xedad13,red,0x257689,0x4b9140][(j+3)%4])
   }
  }
  for(let j=-1;j<=1;j++){
   const z=Z+.348*j,y=1.212+(j?.241:0),r=j?.103:.189
   pipe([s*1.25,y,z],[s*1.346,y,z],r,steel,14)
   pipe([s*1.337,y,z],[s*1.428,y,z],r*.79,j?gold:red,12)
   for(let k=-1;k<2;k+=2)block(s*1.401,y+.37*r*k,z+.741*r*k,.086,.066,.077,aluminum,.315)
  }
  edge(s,1.265,.931,-.383,.931,.704,.023,chrome)
 }


 // Lockers, hard suction and ground ladders flank the folded supply lines.
 block(0,1.833,2.511,2.453,1.327,3.522,red)
 for(const s of sides){
  for(const [z,w]of [[1.219,.898],[3.552,1.32]]){
   block(s*1.042,1.08,z,.404,1.17,w,red)
   block(s*1.237,1.423,z,.034,.217,w,white)
   block(s*1.207,.523,z,.181,.086,w,steel)
   if(close){
    for(const t of [-1,1])edge(s,1.256,.649,z+t*(w*.5-.055),2.349,z+t*(w*.5-.055),.013,seal,4)
    for(const y of [.648,2.347])edge(s,1.251,y,z-.5*w+.043,y,z+.5*w-.043,.014,steel)
    handle(s,1.274,z,.78,.272)
    for(const y of [.803,1.973])block(s*1.261,y,z+w*.5-.065,.037,.138,.033,steel)
   }
  }
  block(s*1.229,1.417,z1,.036,.211,1.196,white)
  for(const y of [1.271,1.565])edge(s,1.263,y,.782,y,4.241,.011,gold,4)
  block(s*1.233,2.463,2.519,.098,.137,3.511,steel)
  block(s*1.127,2.715,2.516,.121,.478,3.472,red)
  wall(s,1.194,.889,4.072,2.536,2.891,print(25))
  wall(s,1.256,1.981,2.667,1.843,2.213,print(5))
  lens(s,1.243,1.768,4.06,.224,s>0?aRed:bRed)
  lens(s,1.249,.793,.983,.212,s>0?bRed:aRed)
  lens(s,1.204,2.704,4.142,.149,aWhite)
 }
 for(let i=0;i<2;i++){
  const x=-.872+i*.157
  runner(x,2.846,.713,x,2.846,4.227,plastic,.073,12)
  for(const z of [.775,1.616,3.754,4.142])pipe([x,2.846,z],[x,2.846,z+.097],.087,gold,10)
 }
 for(const x of [.716,.951]){
  runner(x,2.817,.156,x,2.817,4.323,aluminum,.033,8)
  runner(x,2.982,.156,x,2.982,4.323,aluminum,.032,8)
 }
 for(let j=0;j<17;j++){
  const z=.217+j*.247
  for(const y of close?[2.817,2.982]:[2.896])block(.838,y,z,.246,.029,.053,steel)
 }
 for(let j=0;j<6;j++){
  const x=-.574+j*.212,y=2.537+j%3*.057
  block(x,y,2.508,.211,.368,3.453,0x816143)
  if(close)for(let k=0;k<6;k++){
   const c=[0xe7c486,0xd1ad71,0xa77644,0xdeab52][(k+j)%4],h=y+.012+k*.06
   block(x,h,4.206,.198,.056,.081,c)
   block(x,h,1.064,.198,.056,.53,c)
  }
  block(x,y+.374,2.511,.193,.068,3.399,0xc19b64)
  for(const z of [1.262,3.581])block(x,y+.411,z,.216,.02,.074,seal)
 }
 // Monitor and its hand wheel, just behind the cab.
 pipe([0,2.489,.13],[0,3.044,.13],.106,red,14)
 runner(0,3.029,.13,.168,3.08,.267,red,.089,10)
 pipe([.168,3.08,.267],[.211,3.205,.811],.135,aluminum,14,.064)
 pipe([.209,3.197,.795],[.226,3.219,.887],.07,seal,10)
 if(close)for(let j=0;j<10;j++){
  const k=j=>[-.176,2.991+.145*sin(j*PI/5),.12+.145*cos(j*PI/5)]
  runner(...k(j),...k(j+1),red,.018)
 }
 block(0,1.483,4.25,2.428,1.988,.112,steel)
 block(0,1.471,4.312,1.667,1.767,.042,red)
 block(0,.491,4.352,W*2,.162,.431,aluminum)
 block(0,.541,4.427,1.044,.144,.318,matte)
 face(1,4.368,-.379,.379,1.713,2.045,print(5))
 face(1,4.374,-.449,.449,.773,1.155,print(31))
 face(1,4.374,-.169,.169,1.228,1.397,print(0))
 for(const s of sides){
  for(let j=0;j<4;j++)light(rear+.055,s*1.064,.743+j*.224,.202,.144,[brake,bulb,signal,s>0?aRed:bRed][j])
  for(const y of [.901,1.314,1.729,2.146])block(s*.718,y,4.396,.28,.053,.193,aluminum)
  block(s*1.047,2.747,rear,.276,.159,.296,plastic)
  pipe([s*1.047,2.794,rear],[s*1.047,3.071,rear],.131,s>0?bRed:aRed,14)
  pipe([s*1.047,3.072,rear],[s*1.047,3.101,rear],.132,steel,14)
  edge(s,.885,.739,4.479,2.683,4.479,.025,chrome)
  if(close)for(const y of [.746,1.478,2.437])edge(s,.886,y,4.28,y,4.479,.019,steel)
 }
}
