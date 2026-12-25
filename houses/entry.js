// Panelled wood, painted surrounds and glazed entries in the local
// frame of the surveyed wall. Distances are in metres from the threshold.
const {min,max,ceil,cos,sin,PI}=Math
const trim=[0xefe7d4,0xced0c5,0xe9e7dc,0xe0d4ba,0xd7dee1,0xd7cdbf]
const paint=[0x304037,0x691f18,0x203443,0x452a22,0x78362b,0x1d2d29,0x373431,
 0x50332a,0x91382f,0x94713b,0x345265,0x2f4443,0x68282a,0x253239,0x633c29,
 0x373838,0x485837,0x1d2d3a,0x333735,0xe6dcc6,0x743126,0x872524,0x554a40]
const granite=[0x938d83,0x8a8981,0x9b968e,0xac9c89,0x928273]
const cast=0x242729,ink=0x18181b,gilt=0xb28c53,white=0xe2e1d5
const iron=[0x302827,0x3c4640,0x423a34,0x24292a,0x3b4344,0x313636]
const sides=[-1,1]
export function porchRoof(s,j){
 const pitch=min(3.84,max(2.711,s.rise))
 const lift=min(.286,s.y)
 return max((j+1)*pitch+(j+1===s.stack?lift:s.y),j*pitch+s.y+s.h+.372)
}
function finish(s){
 const {seed:k,t,kind,width:w,y,h,depth}=s
 const wood=t===6||t===7,urban=kind>=4
 const leaf=s.id===79964||s.id===79966?0x573929:s.id===61371&&s.k===7?0x553427:paint[k%paint.length]
 const stone=granite[(k>>>6)%granite.length],metal=iron[(k>>>4)%iron.length]
 const casing=s.id===79964||s.id===79966||s.id===80236?0xf1ebdf:urban?metal:wood||k%5<3?trim[(k>>>2)%trim.length]:t===5||t===2?0x875139:k%3===2?stone:metal
 const lining=wood||casing!==metal&&k%4===2?trim[(k>>>3)%trim.length]:k%3===0?0x887767:casing
 const pair=s.id===79964||s.id===79966
 const paired=kind===3||kind>=4&&w>1.723
 const doors=paired?2:1,broad=urban?min(w-.151,doors*1.103):min(w-.147,pair?2.032:paired?1.629:1.086)
 const fan=kind===2&&h>2.526
 const H=kind===6?h:min(h-.066,fan?h-.557:urban?2.378:2.114)
 const d=-depth+.013
 return {y,w,h,kind,k,wood,pair,urban,doors,broad,stone,metal,leaf,casing,lining,H,fan,d}
}

// Limit the medium-distance mesh to visible returns and the main
// silhouettes. Decorative mouldings and fittings stream at walking range.
export function entrance(B,s){
 const f=B.frame(s.x,s.z,s.u,s.v,s.datum)
 const {p,panel,block}=f
 const {y,w,h,k,wood,urban,doors,broad,stone,metal,leaf,casing,lining,H,fan,d,kind,pair}=finish(s)
 const L=w*.5,T=y+h
 panel(0,y-.039,d-.034,w+.025,h+.059,ink)
 const rim=wood?.13:.118
 for(const side of sides){
  const a=side*(L-.008)
  B.poly([p(a,y,d-.028),p(a,y,-.001),p(a,T,-.001),p(a,T,d-.028)],lining,0,null,[.27,.743,.827,.329])
  const span=(w-broad)*.5
  panel(side*(L-span*.5),y,d-.011,span,h,casing,0,.658)
  if(span>.279)panel(side*(L-span*.5),y+.156,d+.002,span-.117,h-.322,0x9da8a5,11)
  if(!urban&&(wood||fan||k%3))panel(side*(L+.045),y,.026,rim,h,casing)
 }
 B.poly([p(-L,T,d-.026),p(L,T,d-.026),p(L,T,.018),p(-L,T,.018)],lining,0,null,[.24,.24,.521,.521])
 block(0,T-.021,.045,w+.34,.164,.145,urban?metal:wood?casing:k%3?0xcebfaa:stone,urban?0:4)
 if(kind===6){
  panel(0,y,d,w,h,0x898887,7)
  block(0,y+.02,d+.044,w,.076,.095,metal)
  for(let i=0;i<5;i++)panel((i-2)*w*.168,y+h*.63,d+.018,w*.154,h*.153,0xb0b1b5,11)
  return
 }
 panel(0,y,d,broad,h,urban?metal:casing,0,.773)
 const pane=broad/doors
 for(let j=0;j<doors;j++){
  const X=pane*(j+.5)-broad*.5
  panel(X,y,d+.014,pane-.023,H,urban?metal:leaf)
  if(kind===1||urban||kind===3&&k%3&&!pair){
   const a=urban?.194:.941
   panel(X,y+a,d+.022,pane-.237,H-a-.128,0xb1ae99,11)
  }
 }
 if(!fan&&h-H>.15)panel(0,y+H+.054,d+.026,broad-.081,h-H-.098,0xa29d8c,11)
 const deck=s.porchW>0
 const treads=wood&&k%3!==1?0x918479:stone
 if(!s.steps&&!deck)block(0,y-.262,d*.5,w,.261,-d+.138,stone,4)
 else{
  const {stairW:r,stairX:X,outer,landing}=s
  const count=max(1,s.steps)
  const l=deck?s.porchW:max(w,r),a=deck?s.porchX:0
  const back=d-.05,front=max(landing,back+.085)
  block(a,-.431,(back+front)*.5,l,.423+y,front-back,deck&&wood?0x68594d:treads,deck&&wood?1:4,.87)
  for(let j=1;j<count;j++){
   const A=landing+(outer-landing)*(j-1)/(count-1),C=landing+(outer-landing)*j/(count-1)
   block(X,-.313,(A+C)*.5,r,.305+y-.162*j,C-A+.003,treads,4)
  }
 }
 if(deck&&s.stack){
  const {porchW:pw,porchX:cx,landing:C,stack}=s
  const post=wood?casing:s.style===1?white:metal
  const rise=min(3.84,max(2.711,s.rise))
  for(let j=0;j<stack;j++){
   const level=j*rise
   const roof=porchRoof(s,j)
   for(const side of sides)block(cx+side*(pw*.5-.131),y+level,C-.126,.159,roof-y-level,.159,post)
   block(cx,roof-.146,C*.5,pw+.158,.161,C+.216,wood?casing:stone)
   block(cx,roof+.012,C*.5,pw+.237,.093,C+.28,j===stack-1?0x424145:metal)
  }
 }
}


function halfMoon(B,f,b,D){
 const {H,y,h,w,casing}=b
 const a=min(w*.455,.698),c=h-H-.068,z=y+H+.014,d=D+.02
 const pt=(angle,d,r=1)=>f.p(cos(angle)*a*r,z+sin(angle)*c*r,d)
 const origin=f.p(0,z,d+.001)
 for(let i=0;i<21;i++){
  const x=i*PI/21,q=x+PI/21
  B.poly([origin,pt(x,d),pt(q,d)],0x383f41)
  B.poly([pt(x,d+.014),pt(q,d+.014),pt(q,d+.014,1.097),pt(x,d+.014,1.097)],casing)
  if(i&&i%3===0){
   B.poly([origin,pt(x-.019,d+.012),pt(x+.019,d+.012)],0xd5c7a9)
  }
  B.poly([pt(x,d+.015,.446),pt(q,d+.015,.446),pt(q,d+.015,.483),pt(x,d+.015,.483)],casing)
 }
 f.panel(0,z-.041,d+.011,a*2,.054,casing)
}

function hardware(B,f,b){
 const {panel,block,beam,p}=f
 const {d,H,h,y,broad,w,leaf,doors,kind,k,urban,casing,metal,fan}=b
 const pane=broad/doors,shiny=k%4?gilt:0xaaaa9f
 const face=d+.032
 if(kind===6){
  const n=ceil(h/.547)
  for(let i=0;i<n;i++)panel(0,y+h*i/n,face,w,.021,metal)
  for(const side of sides){
   panel(side*w*.486,y,face,.084,h,metal)
   block(side*w*.376,y+.787,face+.045,.294,.046,.077,cast)
  }
  return
 }
 if(fan)halfMoon(B,f,b,face)
 else if(h-H>.203){
  const n=kind>=4?doors:k%2?4:3
  for(let i=1;i<n;i++)panel(-broad*.5+broad*i/n,y+H+.043,face+.004,.031,h-H-.079,casing)
  panel(0,y+H-.011,face+.015,broad+.074,.066,casing)
 }
 for(let j=0;j<doors;j++){
  const X=pane*(j+.5)-broad*.5
  const left=doors===1?k%2===0:j===1,flank=left?-1:1
  const glass=kind===1||urban||kind===3&&k%3&&!b.pair
  if(!urban){
   const end=y+H
   // Raised-panel doors have chamfered arrises, a dark quirk and a
   // bevel which actually catches light from a passing car.
   function raised(x,Y,W,A){
    if(A<.11||W<.11)return
    const ring=(r,d)=>[p(x-W*.5+r,Y+r,d),p(x+W*.5-r,Y+r,d),
     p(x+W*.5-r,Y+A-r,d),p(x-W*.5+r,Y+A-r,d)]
    const outside=ring(0,face-.011),inside=ring(.031,face+.008)
    panel(x,Y-.008,face-.014,W+.016,A+.016,ink)
    for(let m=0;m<4;m++)B.poly([outside[m],outside[(m+1)%4],inside[(m+1)%4],inside[m]],leaf,0,null,[.65,.65,1,1])
    B.poly(inside,leaf)
   }
   const two=pane>.86||k%3===0,n=two?2:1
   for(let i=0;i<n;i++){
    const W=(pane-.15)/n,x=X+(i-(n-1)*.5)*W
    raised(x,y+.171,W-.086,.664)
    if(!glass){
     raised(x,y+1.005,W-.086,H-1.521)
     if(!b.pair)raised(x,end-.405,W-.086,.256)
    }
   }
   if(glass){
    const N=pane>.861?3:2
    for(let i=1;i<N;i++)panel(X+(pane-.24)*(i/N-.5),y+.938,face+.003,.021,H-1.069,leaf)
    for(const r of [.333,.667])panel(X,y+.938+(H-1.068)*r,face+.003,pane-.215,.022,leaf)
   }
   if(b.pair){
    const center=f.p(X,end-.313,face+.024)
    for(let i=0;i<14;i++){
     const a=i*PI/14,l=a+PI/14
     const point=t=>f.p(X+.271*cos(t),end-.313+.216*sin(t),face+.024)
     B.poly([center,point(a),point(l)],0x70817a)
     if(i&&i%2===0)B.poly([center,point(a-.035),point(a+.035)],leaf)
    }
   }
   if(k%3!==2){
    block(X,y+.874,face+.024,pane*.359,.069,.033,shiny)
    panel(X,y+.901,face+.043,pane*.302,.012,ink)
   }
   if(!glass&&k%4===2){
    const Y=y+1.449
    block(X,Y-.042,face+.029,.111,.144,.028,shiny)
    for(let n=0;n<10;n++){
     const pt=i=>[X+.063*cos(i*PI*.2),Y+.078*sin(i*PI*.2),face+.066]
     beam(pt(n),pt(n+1),.01,shiny,4)
    }
   }
  }
  const start=X+flank*(pane*.5-.079),Y=y+.947
  panel(X,y+.012,face+.004,pane-.043,urban?.142:.051,urban?0x9c9b91:shiny)
  panel(X+flank*(pane*.5-.008),y,face+.013,.023,H,ink)
  if(urban){
   for(const A of [-.294,.294])block(start,Y+A,face+.082,.051,.042,.139,0xaba9a1)
   beam([start,Y-.293,face+.141],[start,Y+.297,face+.141],.023,0xe0ded4,7)
  }else{
   panel(start,Y-.104,face+.016,.069,.207,shiny)
   block(start,Y-.022,face+.061,.038,.049,.093,shiny)
   for(let i=0;i<10;i++){
    const pt=(j,A,R)=>p(start+R*cos(j*PI*.2),Y+R*sin(j*PI*.2),face+A)
    B.poly([pt(i,.069,.046),pt(i+1,.069,.046),pt(i+1,.114,.031),pt(i,.114,.031)],shiny)
    B.poly([pt(i,.114,.031),pt(i+1,.114,.031),p(start,Y,face+.126)],0xe9c580)
   }
   panel(start,Y-.073,face+.02,.013,.027,ink)
  }
 }
}
function architrave(f,b){
 const {block,panel}=f,{w,h,k,d,y,wood,urban,casing,metal,stone,fan}=b
 const top=y+h,W=w*.5
 if(!urban&&(wood||fan||k%3)){
  for(const side of sides){
   block(side*(W+.048),y,.037,.121,h,.124,casing)
   block(side*(W+.048),y,.076,.166,.286,.159,casing)
   block(side*(W+.048),top-.146,.070,.213,.089,.197,casing)
   for(let i=-1;i<=1;i++)panel(side*(W+.048)+i*.026,y+.312,.101,.013,h-.468,casing,0,.573)
  }
  block(0,top+.117,.122,w+.412,.078,.289,casing)
  block(0,top+.189,.147,w+.462,.028,.341,stone)
  if(fan)block(0,top-.022,.131,.165,.248,.154,stone)
 }else if(!urban){
  block(0,top+.111,.058,w+.352,.046,.193,stone)
  for(const side of sides)block(side*(W+.035),y,.028,.094,h,.068,metal)
 }else if(k%4>0&&w>1.58){
  block(0,top+.071,.548,w+.542,.084,1.227,metal)
  block(0,top+.157,.55,w+.603,.032,1.294,0xa89c88)
  for(const a of [-1,1])f.beam([a*W,top+.157,1],[a*W,top+.791,.025],.015,0x6b7376,5)
  for(const a of [-.23,.23])panel(a*w,top+.078,1.165,.418,.032,0xffdb96,16)
 }
 for(const side of sides){
  block(side*(W-.032),y,d+.074,.06,h,.062,casing,0,.83)
  if(wood)panel(side*(W+.035),y,.146,.015,h,casing)
 }
 // Small wall-mounted intercom, call buttons and brass letter box. No
 // names or street numbers are copied from the source survey.
 if(!urban&&(k%4||wood)){
  const a=(k%2?1:-1)*(W+.273)
  block(a,y+1.091,.084,.204,.296,.101,k%2?cast:stone)
  for(let m=0;m<5;m++)panel(a,y+1.306+.009*m,.137,.127,.005,ink)
  for(let m=0;m<3;m++){
   panel(a-.022,y+1.142+.043*m,.138,.096,.022,0xd0c6ad)
   panel(a+.047,y+1.144+.043*m,.141,.022,.019,gilt)
  }
 }
}


function coachLamp(B,f,x,Y,d,c){
 const {p,block,beam}=f
 block(x,Y-.011,d-.096,.122,.164,.202,c)
 const pt=(i,r,h)=>p(x+r*cos(PI*.5*(i+.5)),Y+h,d+r*sin(PI*.5*(i+.5)))
 for(let i=0;i<4;i++){
  B.poly([pt(i,.113,0),pt(i+1,.113,0),pt(i+1,.148,.223),pt(i,.148,.223)],0xffd496,16)
  B.poly([pt(i,.188,.244),pt(i+1,.188,.244),pt(i+1,.053,.349),pt(i,.053,.349)],c)
  B.poly([pt(i,.084,-.082),pt(i+1,.084,-.082),pt(i+1,.14,0),pt(i,.14,0)],c)
  const t=PI*.5*(i+.5)
  beam([x+.113*cos(t),Y,d+.113*sin(t)],[x+.156*cos(t),Y+.236,d+.156*sin(t)],.012,c,4)
 }
 block(x,Y-.016,d,.173,.028,.173,c)
 block(x,Y+.211,d,.237,.034,.237,c)
 block(x,Y+.32,d,.049,.084,.049,c)
}

function railing(B,f,x,z,X,Z,y,paint,wood){
 const {block,panel}=f,n=max(1,ceil(Math.hypot(X-x,Z-z)/(wood?.138:.147)))
 const h=wood?.897:.851
 function beam(a,b,r,c){
  if(z===Z)block((x+X)*.5,y+a,z,Math.abs(X-x)+.02,b,r,c)
  else block(x,y+a,(z+Z)*.5,r,b,Math.abs(Z-z)+.02,c)
 }
 beam(h,0.048,wood?.102:.063,paint)
 beam(.073,wood?.065:.032,wood?.075:.052,paint)
 for(let i=0;i<=n;i++){
  const a=x+(X-x)*i/n,d=z+(Z-z)*i/n
  if(!i||i===n||i%17===0){
   const w=wood?.093:.049
   block(a,y,d,w,h+.122,w,paint)
   block(a,y+h+.098,d,w+.06,.042,w+.06,paint)
  }else{
   const h0=wood?.042:.018
   if(z===Z)panel(a,y+.075,d,h0,h-.052,paint)
   else B.poly([f.p(a,y+.075,d-h0*.5),f.p(a,y+.075,d+h0*.5),f.p(a,y+h,d+h0*.5),f.p(a,y+h,d-h0*.5)],paint)
  }
 }
}

function stoop(B,f,s,b){
 const {steps:n,y,stairX:X,stairW:w,outer,landing,porchW:W,porchX:A,stack}=s
 const {wood,stone,k,casing,d}=b
 const {block,panel,beam}=f
 const rail=wood&&(k%3||s.id===79964||s.id===79966||s.id===80236)?casing:cast
 const treads=wood&&k%3!==1?0xb5a794:0xb3afa6
 const tread=n>1?(outer-landing)/(n-1):0
 const bottom=max(-.83,d-.038)
 const front=max(landing,bottom+.14)
 block(W?A:0,y-.053,(bottom+front)*.5,(W||w)+.059,.058,front-bottom+.048,treads,4)
 if(!n&&!W)return
 for(let i=1;i<n;i++){
  const z=outer-tread*(n-1-i),h=y-i*.162
  block(X,h-.043,z-tread*.5+.019,w+.035,.046,tread+.034,treads,4)
  panel(X,h-.059,z+.027,w,.015,stone,0,.539)
 }
 if(n>2&&outer>.425){
  for(const side of sides){
   const a=X+side*(w*.5-.071),r=wood?.034:.026
   const z=max(.075,landing-.041)
   if(outer<z+.078)continue
   for(const D of [z,outer-.024]){
    const H=D===z?y:.162
    block(a,H-.05,D,r*1.73,1,r*1.73,rail)
    block(a,H-.03,D,r*3.517,.096,r*3.517,rail)
    block(a,H+.878,D,r*2.215,.042,r*2.215,rail)
   }
   for(const h of [.112,.852])beam([a,y+h,z],[a,.162+h,outer],r,rail,5)
   for(let i=1;i<(n-1)*2;i++){
    const t=i/((n-1)*2),d=z+(outer-z)*t,h=y-(y-.162)*t
    beam([a,h+.094,d],[a,h+.846,d],wood?.021:.011,rail,4)
   }
   if(z>.186&&!W){
    beam([a,y+.852,.006],[a,y+.852,z],.032,rail,5)
    block(a,y,.048,.053,.884,.053,rail)
   }
  }
 }
 if(W){
  const R=W*.5-.134,rise=min(3.84,max(2.711,s.rise))
  for(let j=0;j<max(1,stack);j++){
   const Y=y+rise*j,edge=landing-.113
   if(stack&&j+1===stack){
    const top=porchRoof(s,j)
    block(A,top-.163,edge+.118,W+.16,.069,.156,casing)
    if(wood){
     const m=ceil(W/.346)
     for(let q=0;q<m;q++)block(A+W*((q+.5)/m-.5),top-.226,edge+.09,.068,.092,.126,casing)
    }
   }
   for(const side of sides){
    const a=A+side*R
    railing(B,f,a,.06,a,edge,Y,rail,wood)
    if(!j&&side*(a-X)>w*.5+.18)railing(B,f,a,edge,X+side*(w*.5-.073),edge,Y,rail,wood)
    if(stack){
     block(a,Y,edge,.214,.341,.215,casing)
     block(a,Y+.307,edge,.256,.06,.24,casing)
     const roof=porchRoof(s,j)
     block(a,roof-.26,edge,.246,.073,.253,casing)
     block(a,roof-.197,edge,.32,.068,.307,casing)
     if(wood){
      beam([a,roof-.738,edge],[a-side*.542,roof-.162,edge],.063,casing,4)
      beam([a,roof-.738,edge],[a,roof-.162,edge-.541],.063,casing,4)
     }
    }
   }
   if(j)railing(B,f,A-R,edge,A+R,edge,Y,rail,wood)
   if(!j&&wood){
    const m=min(60,ceil(W/.091))
    for(let i=0;i<m;i++)panel(A+W*((i+.5)/m-.5),-.167,landing+.012,W*.81/m,y+.105,casing,0,.83)
    block(A,-.093,landing+.024,W,.132,.119,casing)
   }
  }
 }
}

export function hardwareDetail(B,s){
 const f=B.frame(s.x,s.z,s.u,s.v,s.datum),b=finish(s)
 architrave(f,b)
 hardware(B,f,b)
 stoop(B,f,s,b)
 if(b.urban)return
 if(b.wood||s.kind===2||s.seed%3===0){
  const side=b.k%2?1:-1
  coachLamp(B,f,side*(b.w*.5+.272),s.y+1.799,.186,b.k%4?cast:0x6d5536)
  if(s.kind===2)coachLamp(B,f,-side*(b.w*.5+.272),s.y+1.799,.186,cast)
 }
}
