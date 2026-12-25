import {frontage} from './frontage.js'
import {length,center,quincy} from './marketPlan.js'
import {windowUnit} from '../shops/elevations.js'
import {stonework} from '../stonework.js'
import {ink,rect} from '../panels.js'
import {sculpture} from '../forms.js'
import {dice} from '../architectural.js'

const {abs,min,max,round,floor,cos,sin,PI,sqrt}=Math
const stone=0xc9c1b3,shadow=0x918b80,pale=0xe0d8c9,ivory=0xf6ebd2,silver=0xb1b2b0
const copper=0x638d80,glass=0xbacad3,slate=0x495359,wood=0x30544c,dark=0x263033,grey=0x555452
const brass=0xbe9b5f,light=0xffe3ae,terra=0x9b523c,bd=11.359
// A gilt face on the deep stone frieze. Cast a separate little drop
// shadow from each letter rather than floating a sign over the gable.
function inscription(V,f){
 const cast=V.art.plate('Gilt pediment',1466,108,(c,w,h)=>{
  const color=c.createLinearGradient(0,0,0,h)
  for(const [k,tone]of [[0,'#b57620'],[.21,'#f9e79c'],[.47,'#ffda76'],[.65,'#ab6e1c'],[.86,'#ffe798'],[1,'#ac8124']])color.addColorStop(k,tone)
  const label='QUINCY MARKET'
  for(let i=0;i<label.length;i++){
   const a=64+i*(w-128)/(label.length-1)
   c.shadowBlur=6;c.shadowOffsetX=4;c.shadowOffsetY=6;c.shadowColor='#24170bbc'
   ink(c,label[i],a+2,57,108,108,'#513c21','bold 115px Georgia, serif')
   c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0
   ink(c,label[i],a,53,108,108,color,'bold 115px Georgia, serif')
  }
 })
 cast(f,0,6.866,.178,11.982,.843)
}
function festive(art,i){
 return art.plate('Quincy celebration '+i,372,472,(c,w,h)=>{
  const color=['#244959','#245344','#d1a443'][i],text=i===2?'#283749':'#ffefc1',cream='#ffebc0'
  rect(c,0,0,w,h,color)
  c.strokeStyle=text;c.lineWidth=2.8;c.strokeRect(12,12,w-24,h-24)
  const circle=(x,y,r,fill)=>{
   c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
  }
  const rule=y=>rect(c,46,y,w-92,3,text,1)
  if(!i){
   const x=w*.5
   for(let j=0;j<2;j++){
    c.strokeStyle=cream;c.lineWidth=j?6:3
    c.beginPath();c.moveTo(64,231+j*9);c.lineTo(x,184+j*9);c.lineTo(w-64,231+j*9);c.stroke()
   }
   for(let a=0;a<4;a++)rect(c,77+a*69,249,11,86,cream,1)
   for(let y of [245,333,342])rect(c,67,y,w-134,5,cream)
   circle(x,224,9,cream)
   ink(c,'QUINCY',x,83,67,w-50,cream,'bold 67px Georgia')
   ink(c,'M A R K E T',x,143,42,w-56,cream)
   ink(c,'1826     BOSTON     2026',x,404,24,w-57,cream,'bold')
  }else if(i===1){
   for(let n=0;n<39;n++){
    const a=PI*2*n/39
    c.save();c.translate(w/2,191);c.rotate(a)
    rect(c,-1,98,2,n%2===0?39:54,'#e8e3a568')
    c.restore()
   }
   ink(c,'200',w/2,193,123,w-40,cream,'bold 129px Georgia')
   ink(c,'Y E A R S',w/2,280,37,w-95,text)
   ink(c,'QUINCY MARKET',w/2,371,38,w-65,text,'bold 37px Georgia')
   rule(395)
   ink(c,'B O S T O N',w/2,423,21,w-76,text)
  }else{
   ink(c,'A TASTE',187,79,56,282,text,'bold 62px Georgia')
   ink(c,'OF BOSTON',187,135,52,289,text)
   const rand=dice(85474)
   c.save();c.translate(185,273);c.rotate(-.391)
   c.beginPath();c.roundRect(-138,-56,276,110,49);c.fillStyle='#82452e';c.fill()
   c.beginPath();c.roundRect(-134,-45,268,90,40);c.fillStyle='#fed589';c.fill()
   for(let k=0;k<104;k++)circle(rand()*222-111,rand()*45-28,10+rand()*11,['#f2dfb9','#ac2721','#e75730','#f7bb89'][k%4])
   c.restore()
   rule(361)
   ink(c,'FOOD COLONNADE',187,407,31,296,text)
  }
 })
}
function oculus(V,f,y,r){
 const {B}=V
 const point=(a,R,z)=>f.p(R*cos(a),y+R*sin(a),z)
 for(let i=0;i<40;i++){
  const a=i*PI/20,b=a+PI/20
  B.poly([point(a,r,-.258),point(b,r,-.258),f.p(0,y,-.258)],glass,8,[0,0,1,0,.5,1])
  for(const [p,d,q,e,col]of [[1,-.258,1,.034,shadow],[1,.034,1.092,.097,pale],[1.092,.097,1.199,.088,stone],
   [1.199,.088,1.246,.151,pale],[1.246,.151,1.276,-.153,stone]]){
   B.poly([point(a,r*p,d),point(b,r*p,d),point(b,r*q,e),point(a,r*q,e)],col)
  }
  if(i%5===1)f.beam([0,y,-.24],[r*cos(a),y+r*sin(a),-.24],.023,grey)
 }
}
function pediment(V,f){
 const {B}=V
 for(const [y,h,z,w,c]of [[6.389,.162,.047,16.317,pale],[6.551,.113,-.018,16.231,shadow],
  [6.664,1.167,.107,16.248,stone],[7.831,.088,.157,16.278,pale],[7.919,.09,.219,16.307,shadow],
  [8.009,.147,.333,16.636,pale],[8.156,.086,.429,16.742,stone],[8.242,.075,.458,16.877,ivory]]){
  f.block(0,y,z-.489,w,h,.978,c,4)
 }
 inscription(V,f)
 B.poly([f.p(-8.123,8.3,-.289),f.p(8.123,8.3,-.289),f.p(0,11.742,-.289)],stone,4,[0,0,6,0,3,1.455])
 oculus(V,f,9.291,.574)
 for(const s of [-1,1]){
  for(const [y,t,z,h,c]of [[8.197,.192,-.023,.373,shadow],[8.299,.123,.147,.265,pale],
   [8.415,.173,.204,.259,stone],[8.541,.038,.298,.181,shadow],[8.582,.083,.387,.247,pale],
   [8.664,.163,.436,.51,stone],[8.827,.095,.466,.619,pale]]){
   const p=(x,a,b)=>f.p(x*s,y+3.467*(1-x/8.533)+a,z+b)
   B.poly([p(0,0,0),p(8.533,0,0),p(8.533,t,0),p(0,t,0)],c)
   B.poly([p(0,t,-h),p(8.533,t,-h),p(8.533,t,0),p(0,t,0)],c)
   B.poly([p(0,0,-h),p(8.533,0,-h),p(8.533,0,0),p(0,0,0)],c,0,null,.733)
   B.poly([p(8.533,0,-h),p(8.533,t,-h),p(8.533,t,0),p(8.533,0,0)],c)
  }
  f.block(s*7.99,6.392,-9.454,.331,1.759,18.861,stone,4)
  f.block(s*8.067,7.934,-9.451,.653,.364,18.877,pale)
  B.poly([f.p(s*8.512,8.889,.311),f.p(0,12.365,.311),f.p(0,12.365,-19.024),f.p(s*8.512,8.889,-19.024)],slate)
  for(let j=0;j<18;j++){
   const t=-.739-j*1.039
   f.beam([s*8.51,8.904,t],[0,12.399,t],.041,0x666960)
  }
 }
 f.block(0,6.431,-4.073,15.956,1.921,6.727,stone,4)
 f.block(0,6.273,-2.496,14.907,.193,3.652,ivory)
}
function doric(f,x,z){
 // Twenty-one foot monolithic shafts, small necking bands, echinus and abacus.
 f.block(x,-1.228,z,1.648,1.259,1.618,stone,4)
 f.block(x,-.183,z,1.694,.222,1.68,pale,4)
 f.lathe(x,z,[[.558,0],[.558,.493],[.546,1.486],[.511,3.158],[.465,5.641],
  [.458,5.784],[.479,5.828],[.466,5.851],[.463,5.979],[.498,5.991],[.497,6.019],
  [.48,6.031],[.543,6.084],[.587,6.14],[.602,6.217]],pale,44,4)
 f.block(x,6.204,z,1.237,.196,1.236,stone,4)
 f.block(x,6.389,z,1.272,.047,1.271,pale)
}

// Columns, headers and bookmatched panel doors run from the pavement
// all the way through the entry. The center is left open to the hall.
export function marketDoor(f,x,y,z,w,h,c=wood){
 f.block(x,y,z,w,h,.117,c)
 for(const s of [-1,1])for(let j=0;j<4;j++){
  const Y=y+.136+j*(h-.222)/4,H=(h-.285)/4-.103
  const a=x+s*w*.224
  f.block(a,Y,z+.061,w*.358,H,.03,0x23372f)
  f.block(a,Y+.036,z+.084,w*.283,H-.071,.027,c)
 }
 f.block(x+w*.38,y+1.043,z+.099,.069,.25,.066,brass)
}
export function fanWindow(B,f,x,y,z,r,col=glass,n=14,t=11){
 const p=a=>f.p(x+r*cos(a),y+r*sin(a),z)
 for(let i=0;i<n;i++){
  const a=i*PI/n,b=a+PI/n
  B.poly([f.p(x,y,z),p(a),p(b)],col,t,[.5,0,.5+.5*cos(a),sin(a),.5+.5*cos(b),sin(b)])
  if(i&&i%2===0)f.beam([x,y,z+.034],[x+r*cos(a),y+r*sin(a),z+.034],.021,dark,4)
 }
}
function gate(V,s){
 const {B,art}=V
 const {f}=V.frame(0,s===1?0:-length,s,0)
 f.block(0,-1.154,-2.237,16.361,1.151,4.959,stone,4)
 for(let i=0;i<4;i++){
  const y=(i-4)*.171
  f.block(0,y-.392,(4-i)*.396-.076,12.89,.531,.446,stone,4)
  f.block(0,y+.139,(4-i)*.396-.059,12.881,.029,.49,pale,4)
  for(let j=-4;j<5;j++)f.block(j*1.407,y+.139,(4-i)*.396-.055,.011,.032,.472,shadow)
 }
 for(let i=-1;i<=1;i++){
  const x=i*4.766
  const sign=festive(art,i+1)
  const fold=j=>-.661+.047*sin(j*1.39)+.019*sin(j*.66)
  for(let j=0;j<22;j++){
   const point=(u,h)=>f.p(x+3.048*(u/22-.5),3.123+h*3.151+.04*sin(u*.526)*(1-h),fold(u))
   sign.strip([point(j,0),point(j+1,0),point(j+1,1),point(j,1)],j/22,(j+1)/22,0xffffff,.9+.104*cos(j*1.37))
  }
  f.beam([x-1.598,6.279,-.65],[x+1.598,6.279,-.65],.048,dark)
  V.S.light(V.scene,x*s,s===1?-2.186:-length+2.186,4.041,0xffda9b,.729)
  f.lathe(x,-2.064,[[.011,5.783],[.238,5.821,light,16],[.263,5.927],[.088,6.033],[.022,6.311]],grey,12)
 }
 for(let i=0;i<4;i++)doric(f,(i-1.5)*4.771,-.792)
 pediment(V,f)
 const {curve}=stonework(B)
 f.block(0,3.641,-4.311,16.281,4.449,.642,stone,5)
 for(let j=-1;j<=1;j++){
  const x=j*4.738
  windowUnit(f,x,4.727,-3.864,2.57,1.311,stone,{frame:dark,sashes:2,muntins:true})
  if(j){
   f.block(x,0,-4.279,6.342,3.637,.423,stone,5)
   windowUnit(f,x,.287,-3.983,2.129,2.426,stone,{frame:wood,sashes:2,muntins:true})
   fanWindow(B,f,x,2.734,-3.937,1.089)
   curve(f,x,2.728,-3.701,1.103,.287,pale,{depth:.284,alt:stone})
   f.block(x,.112,-3.881,2.629,.197,.353,pale)
   const a=V.frame(j*s*1.634,s===1?-3.431:3.431-length,0,s*j).f
   marketDoor(a,0,.018,0,1.398,2.944)
  }
  for(const u of [-1,1]){
   f.block(x+u*2.212,0,-3.964,.397,6.339,.478,stone,4)
   f.block(x+u*2.222,3.969,-3.872,.461,.109,.546,pale)
  }
 }
 f.block(0,2.956,-4.231,3.341,.611,.437,dark)
 f.panel(0,3.032,-3.977,3.067,.43,glass,8)
 f.block(0,3.579,-4.02,3.736,.202,.778,pale)
 f.block(0,0,-5.521,3.167,.012,3.089,0x302d2c)
 for(const t of [-1,1]){
  f.block(t*1.625,.002,-4.983,.182,3.016,2.242,wood,4)
  f.block(t*2.074,0,-5.181,.272,3.994,1.887,stone,4)
  f.block(t*1.642,.08,-4.779,.118,.943,.484,0x9e8c74)
  f.block(t*1.511,0,-4.813,.066,3.278,.094,grey)
 }
 f.block(0,3.291,-5.217,4.133,.948,2.519,stone)
 f.lathe(0,-5.312,[[0,3.25],[.168,3.26,light,16],[.181,3.34]],grey,10)
}
function graniteSide(V,s){
 const {B}=V,{curve}=stonework(B)
 // A sequence of four monumental end bays, then 23 arched wing bays
 // on each side of the taller, wider pavilion.
 for(const end of [-1,1]){
  const value=d=>end<0?d:length-d
  const edge=(x,d)=>V.frame(x*s,-value(d),0,-s).f
  const shift=end*s
  const f=edge(8.107,11.438)
  f.block(0,-1.117,-.262,14.598,9.359,.476,stone,5)
  for(let j=0;j<4;j++){
   const x=3.554*(j-1.5)
   f.block(x-1.793,-.054,.069,.499,7.194,.254,stone,4)
   f.block(x-1.793,6.273,.109,.642,.168,.327,pale)
   f.block(x-1.793,-.789,.131,.602,.914,.39,pale)
   windowUnit(f,x,4.872,.029,1.81,1.428,stone,{frame:dark,sashes:2,muntins:true})
   windowUnit(f,x,.817,.034,1.603,2.144,stone,{frame:wood,sashes:2,muntins:true})
   fanWindow(B,f,x,2.969,.081,.818)
   curve(f,x,2.963,.169,.82,.242,pale,{depth:.17,alt:stone})
  }
  f.block(0,4.258,.065,14.602,.163,.25,pale)
  const l=18.542,b=center-bd,w=b-l,W=w/23
  const r=edge(7.606,(l+b)/2)
  r.block(0,4.391,-.193,w+.037,4.683,.433,stone,5)
  r.block(0,4.487,.102,w,.227,.358,pale,4)
  r.block(0,8.729,.063,w,.132,.437,pale)
  r.block(0,8.897,.139,w,.119,.513,shadow)
  r.block(0,9.017,.236,w,.202,.669,stone)
  r.block(0,9.156,.331,w,.159,.763,pale)
  r.block(0,-1.074,-.249,w,1.196,.476,shadow,4)
  const cross=d=>d>37.381&&d<40.363||d>121&&d<123.859
  for(let j=0;j<23;j++){
   const x=-shift*W*(j-11),D=value(l+(j+.5)*W)
   windowUnit(r,x,5.579,.043,1.357,2.569,stone,{frame:dark,sashes:2,muntins:true,apron:0xac9f89})
   r.block(x,.116,-.208,W+.018,4.387,.494,stone,5)
   for(const k of [-1,1])r.block(x+k*.947,.036,.08,.318,3.448,.336,pale,4)
   if(cross(D)){
    r.block(x,0,.137,1.654,3.028,.179,wood)
   }else{
    r.panel(x,.442,.071,1.643,2.733,0x223533)
    for(let n=0;n<10;n++)r.block(x,1.449+n*.143,.123,1.559,.087,.13,j%3?wood:0x6b5d50)
   }
   fanWindow(B,r,x,3.137,.134,.786,glass,8,8)
   curve(r,x,3.131,.226,.815,.263,pale,{steps:10,depth:.195,alt:stone})
  }
  const roof=(a,d)=>V.f.p(a*s,12.264-a*.374,-value(d))
  B.poly([roof(0,l-.19),roof(8.167,l-.19),roof(8.167,b+.096),roof(0,b+.096)],slate)
  for(let i=0;i<48;i++){
   const d=-value(l+i*w/48)
   V.f.beam([0,12.292,d],[s*8.19,9.24,d],.035,0x6a736e,4)
  }
 }
}

// Copper dome centered behind the west pediment. The landmark sections
// distinguish the smooth exterior, the suspended ceiling and the lantern.
function lantern(V){
 const {B,f}=V
 const tarnish=0x4d766b,white=0xf3edce
 const z=-center
 const p=(a,r,y)=>f.p(cos(a)*7.71*r,y,z+sin(a)*10.748*r)
 for(let j=0;j<56;j++){
  const a=PI*j/28,b=a+PI/28
  const hue=[0x709888,0x678d84,0x6c897e,0x789a88,0x719585][j%5]
  const section=k=>[cos(k*.082),16.116+7.411*sin(k*.082)]
  for(let i=0;i<16;i++){
   const [r,y]=section(i),[q,Y]=section(i+1)
   B.poly([p(a,r,y),p(a,q,Y),p(b,q,Y),p(b,r,y)],hue,4,[0,0,0,.625,r,.625,r,0])
   if(j%2===0)B.poly([p(a-.0048,r+.004,y+.041),p(a-.0048,q+.004,Y+.041),
    p(a+.0048,q+.004,Y+.041),p(a+.0048,r+.004,y+.041)],tarnish)
  }
 }
 const outline=[[2.791,11.312],[7.86,4.489],[7.86,-4.489],[2.791,-11.312],[-2.791,-11.312],[-7.86,-4.489],[-7.86,4.489],[-2.791,11.312]]
 // Faceted drum and high sloping shoulders hide the roof intersection.
 for(let j=0;j<8;j++){
  const [x,u]=outline[j],[X,U]=outline[(j+1)%8]
  const a=V.along(x,z+u,X,z+U),w=a.w
  a.f.block(w*.5,14.642,0,w+.077,1.647,.236,stone,5)
  a.f.block(w*.5,16.201,0,w+.136,.116,.341,shadow)
  a.f.block(w*.5,16.315,0,w+.161,.193,.431,pale)
 }
 f.lathe(0,z,[[2.837,23.016],[2.929,23.148],[2.889,23.241],[2.683,23.289],[2.562,23.455],
  [2.548,23.662,pale],[2.44,23.672],[2.427,24.887,glass,11],[2.589,24.956,shadow],
  [2.694,25.121,pale],[2.698,25.2],[1.788,25.432],[1.011,25.517],[.813,25.878],
  [.641,26.169],[.309,26.316],[.195,26.441],[.127,26.677]],copper,16)
 for(let k=0;k<16;k++){
  const a=k*PI/8
  f.block(2.422*sin(a),23.594,z+2.422*cos(a),.173,1.447,.179,pale)
  if(!(k%2))f.lathe(2.433*sin(a),z+2.433*cos(a),[[.119,25.161],[.158,25.335],[.091,25.541],[.077,25.708],[0,25.825]],copper,8)
 }
 f.beam([0,26.297,z],[0,30.944,z],.043,dark,9)
 f.lathe(0,z,[[0,26.489],[.147,26.685],[.193,26.859],[.139,27.062],[0,27.144]],brass,10)
 for(let k=0;k<2;k++){
  const a=k*PI/2+.77
  f.beam([-1.326*cos(a),27.361,z-1.326*sin(a)],[1.326*cos(a),27.361,z+1.326*sin(a)],.029,grey)
 }
 const axis=V.frame(0,z,cos(.444),sin(.444)).f
 axis.beam([-1.628,28.65,0],[2.167,28.65,0],.031,dark)
 B.poly([axis.p(2.114,28.524,0),axis.p(2.517,28.651,0),axis.p(2.114,28.782,0)],brass)
 const {oval}=sculpture(B,axis)
 oval(-.186,29.437,0,.899,.401,.083,brass,12)
 oval(.691,29.73,0,.343,.255,.087,brass,10)
 oval(.864,29.617,0,.234,.154,.081,brass,8)
 for(const s of [-1,1]){
  for(const x of [-.819,.427])axis.beam([x,29.431,0],[x+s*.169,28.643,0],.066,brass)
  axis.beam([.761,29.813,.034*s],[.681,30.146,.187*s],.03,brass)
 }
 axis.beam([-1.004,29.51,0],[-1.217,29.041,0],.038,brass)
 axis.beam([-1.217,29.041,0],[-1.373,28.99,0],.057,brass)
}
function pavilion(V,s){
 const {G}=V
 const {f,glass:g,B}=V.frame(s*8.281,-center,0,-s)
 const {curve}=stonework(B)
 for(const [x,y,w,h,b,c]of [[0,-1.08,22.871,1.201,.77,shadow],[0,3.453,22.772,2.482,.593,stone],
  [0,4.257,23.002,.26,.898,pale],[0,5.732,22.806,.18,.825,stone],
  [0,11.914,22.949,2.37,.672,stone],[0,13.316,23.217,.161,1.071,pale],
  [0,13.479,22.994,.661,.837,stone],[0,14.118,23.389,.196,1.044,pale],
  [0,14.295,23.614,.201,1.214,shadow],[0,14.469,23.826,.218,1.413,pale],
  [0,14.684,22.966,1.568,.729,stone],[0,16.187,23.206,.193,.957,pale]]){
  f.block(x,y,0,w,h,b,c,4)
 }
 const bays=[-8.402,-4.313,0,4.313,8.402]
 let old=-bd
 for(let i=0;i<bays.length;i++){
  const x=bays[i],r=i===2?1.492:1.094,y=i===2?10.243:10.129
  const width=x-r-old
  f.block(old+width/2,.04,.002,width,12.243,.667,stone,4)
  f.block(old+width/2,5.821,.354,width-.341,6.701,.228,pale,4)
  for(let n=0;n<6;n++)f.block(old+width/2,.104+.574*n,.313,width-.024,.551,.183,pale,4)
  f.block(x,5.72,.007,2*r+.006,.612,.487,stone)
  f.block(x,6.269,.124,2*r+.201,.142,.673,pale)
  g.panel(x,6.393,-.02,r*2,3.863,0xc6d6de)
  for(let j=-2;j<=2;j++){
   f.block(x+r*j*.461,6.309,0,.059,4.036,.104,grey)
   f.block(x,8.322+j*.769,0,2*r+.036,.062,.156,grey)
  }
  for(let j=0;j<18;j++){
   const a=j*PI/18,b=a+PI/18
   const p=t=>[x+r*cos(t),y+r*sin(t)]
   const [l,h]=p(a),[L,H]=p(b)
   B.poly([f.p(l,h,.196),f.p(l,12.084,.196),f.p(L,12.084,.196),f.p(L,H,.196)],stone)
   G.poly([g.p(l,h,-.014),g.p(L,H,-.014),g.p(x,y,-.014)],glass)
   if(j%3===0)f.beam([x,y,0],[l,h,0],.032,grey,5)
  }
  curve(f,x,y,.449,r,.284,pale,{depth:.539,alt:stone})
  for(const k of [-1,1]){
   f.block(x+k*(r+.124),6.388,.218,.248,y-6.389,.378,stone)
   f.block(x+k*(r+.161),y-.117,.27,.481,.241,.512,pale)
  }
  f.block(x,3.051,.062,2*r+.087,.486,.688,stone)
  if(i%2===0){
   f.block(x,2.928,.054,2*r+.042,.125,.61,wood)
   for(const u of [-1,1])f.block(x+u*(r-.087),.023,-.038,.182,2.967,.587,wood)
   for(const side of [-1,1]){
    if(i!==2){marketDoor(f,x+side*r*.473,.082,.048,r*.947,2.771);continue}
    const door=V.frame(s*8.993,-center-s*(x+side*(r-.082)),-side*s,0).f
    marketDoor(door,0,.082,0,1.306,2.769)
   }
  }else{
   g.panel(x,.083,-.012,2*r,3.041,0xcae2ee)
   for(let n=-1;n<=1;n++)f.block(x+n*r*.55,.083,.047,.049,3.098,.128,grey)
   for(let n=0;n<3;n++)f.block(x,.753+.73*n,.043,r*2,.052,.14,grey)
  }
  old=x+r
 }
 f.block((old+bd)/2,.028,0,bd-old,12.123,.698,stone,4)
 f.block((old+bd)/2,5.81,.351,bd-old-.333,6.69,.22,pale)
 const W=V.frame(0,-center-s*bd,-s,0).f
 W.block(0,4.945,.043,16.778,11.378,.229,stone,4)
 for(const y of [13.391,14.143,14.521,16.175])W.block(0,y,-.172,17.291,.172,.743,pale)
}

export function exterior(scene,g,mat){
 const V=frontage(scene,g,mat,quincy,2048)
 for(const s of [1,-1]){
  gate(V,s)
  graniteSide(V,s)
  pavilion(V,s)
 }
 lantern(V)
 return V.finish('Quincy Market · granite colonnade and copper dome',432,0,-center)
}
