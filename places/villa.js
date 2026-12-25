import * as T from 'three'
import {glassEntry} from '../shops/flagships.js'
import {type} from './redSign.js'
import {ink,rect} from '../panels.js'
import {dice} from '../architectural.js'
import {passenger} from '../passengers.js'
import {nightMix} from '../nightState.js'

const {PI,cos,sin,floor,max,min}=Math
const charcoal=0x202226,inkBlack=0x14171a,blue=0x358d92,teal=0x236f76,mint=0x439ca0
const chrome=0xb3bab9,steel=0x82878a,cream=0xeae4cf,red=0xbe3029,pine=0x1f3431,gold=0xc5913f,wine=0x51201d
const sides=[-1,1]

export function room(A,l,r,depth,wall,ceiling=3.182){
 const {f}=A,w=r-l,x=(l+r)/2
 f.block(x,-.239,-depth/2,w,.246,depth+.117,0x725b47,4)
 f.block(x,ceiling,-depth/2,w,.217,depth+.031,0xe5dece)
 for(const a of [l,r])f.block(a,.007,-depth/2,.147,ceiling,depth,wall,4)
 f.block(x,.005,-depth,w,ceiling,.249,wall,5)
 for(let i=0;i<w-1;i+=2.118){
  for(let z=1.376;z<depth;z+=2.039){
   f.block(l+i+1.076,ceiling-.052,-z,1.094,.054,.133,0xffe0b2,16)
  }
 }
}
export function windows(A,l,r,color,{n=3,split=2,sill=.768,base=color,transom=2.505,glaze=3.113,lower=0,bar=.041}={}){
 const {f,glass}=A,w=r-l,x=(l+r)/2
 f.block(x,-.222,-.072,w,sill+.237,.321,base)
 f.block(x,sill-.066,.079,w+.033,.085,.184,color)
 if(sill>.36){
  f.block(x,.036,.087,w,.064,.073,inkBlack)
  for(let i=0;i<n;i++){
   const a=l+w*(i+.5)/n
   f.block(a,.189,.102,w/n-.135,sill-.334,.034,base)
   f.panel(a,.22,.121,w/n-.21,sill-.415,base,4)
  }
 }
 glass.panel(x,sill,.012,w,glaze-sill,0xffffff)
 for(let j=0;j<=n;j++){
  const a=l+w*j/n
  f.block(a,sill,.011,j===0||j===n?.091:bar,glaze-sill+.049,.101,color)
  if(j>0)for(let k=1;k<split;k++){
   f.block(a-w*k/n/split,transom,.023,bar*.774,glaze-transom,.061,color)
  }
 }
 f.block(x,glaze-.036,.017,w,.131,.217,color)
 for(let j=1;j<=lower;j++)f.block(x,sill+(transom-sill)*j/(lower+1),.029,w,bar*.7,.073,color)
 f.block(x,transom,.017,w,.057,.129,color)
}

// A small library of flower heads, with thin translucent light-catching
// tips. Each bunch has real stems and leaves in front of and behind them.
function petals(art,i){
 const colors=['#fff8ed','#f683ac','#eb4960','#e7d4fc','#f3ac56','#ffdf6c','#96b884']
 return art.plate('Flower '+i,110,110,(c,w,h)=>{
  const r=dice(743*i+7)
  c.translate(55,55)
  for(const [j,radius]of [46,31,18].entries()){
   const n=i===5?18:9-j
   for(let k=0;k<n;k++){
    c.rotate(2*PI/n)
    const v=radius*(.92+.16*r())
    const g=c.createLinearGradient(0,0,0,v)
    g.addColorStop(0,'#63273f')
    g.addColorStop(.72,colors[i]);g.addColorStop(1,i===2?'#ff7c89':'#fff6d4')
    c.fillStyle=g
    c.beginPath();c.ellipse(0,v*.523,v*(i===5?.133:.326),v*.526,.026,0,2*PI);c.fill()
   }
  }
  for(let j=0;j<42;j++){
   const v=r()*(i===5?19:8)
   c.beginPath();c.arc(v*cos(j),v*sin(j),2+r()*1.46,0,2*PI)
   c.fillStyle=i===5?(j%3?'#603c2c':'#793924'):j%2?'#ecbe4c':'#dc9329';c.fill()
  }
 })
}
function bunch(A,x,y,z,r,size,palette=[0,1,2,3,4,5,6],pot=true){
 const {art,B,f}=A
 if(pot){
  f.lathe(x,z,[[.091,y],[.105,y+.044],[.127,y+.197],[.134,y+.221],[.139,y+.246,chrome],[.119,y+.247,0x282f22],[0,y+.201,0x20321e]],r()<.6?0x4e605b:0xe5d4b8,9)
  y+=.204
 }
 for(let k=0;k<12;k++){
  const a=k*2.396+sin(y),b=size*(.24+r()*.76),u=x+b*sin(a),v=z+b*cos(a),Y=y+size*(1.78+.249*r())-b*.691
  const d=.078+.037*r()
  const leaf=0x4e753a
  f.beam([x,y-.016,z],[u,Y,v],.0047,0x577331,3)
  for(const s of sides){
   const dx=(.123+r()*.061)*s,e=cos(a)*.121
   B.poly([f.p(u,Y-.071,v),f.p(u+dx*.536,Y-.016,v+e+.049),f.p(u+dx,Y+.031,v+e),f.p(u+dx*.42,Y-.099,v+e-.022)],s===1?leaf:0x749245)
  }
  const flower=petals(art,palette[floor(r()*palette.length)])
  const q=.32+.731*r(),c=cos(q),t=sin(q),dir=r()*1.84-.92
  const p=(a,b)=>f.p(u+d*(a*cos(dir)+t*b*sin(dir)),Y+d*c*b,v+d*(a*sin(dir)-b*t*cos(dir)))
  flower.face([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],0xffffff,1.37)
  if(k%3===0)flower(f,u,Y-d*.69,v+.023,d*1.41,d*1.419,0xffffff,1.238)
 }
}
export function flowers(A,mass){
 const {f,w,art}=A
 const r=dice(mass?73484:326),t=mass?4.16:5.006
 room(A,0,w,t,0x8d8976)
 const door=mass?w*.529:w-.622,W=mass?1.235:1.081
 const a=door-W*.5,b=door+W*.5
 glassEntry(A,door,.024,-.247,1,W,2.221,inkBlack)
 A.glass.panel(door,2.273,-.225,W,.821,0xffffff)
 f.block(door,2.967,-.115,W,.166,.232,pine)
 for(const u of [a,b])f.block(u,0,-.129,.092,3.163,.439,inkBlack)
 const panes=mass?[[.164,a-.036],[b+.021,w-.074]]:[[.092,a-.021]]
 for(const [x,X]of panes){
  const count=mass?1:3,base=mass?.674:.872
  windows(A,x,X,charcoal,{n:count,sill:base,transom:mass?2.518:3.032,split:mass?3:1})
  const mid=(x+X)/2
  f.block(mid,.089,-.599,X-x,.612,.811,pine)
  f.block(mid,.701,-.585,X-x,.043,.862,cream,4)
  for(let u=x+.217;u<X-.137;u+=.492){
   bunch(A,u,.735,-.543-r()*.17,r,.195+r()*.076)
  }
  if(mass)for(let k=0;k<3;k++)type(art,['FRESH FLOWERS','LOCAL DELIVERY','EST. 1929'][k],'#fffbf1','bold',234,37)(f,mid,1.624-k*.153,.069,1.238,.121)
  else type(art,'Central Square Florist','#fff6dc','italic bold 55px Georgia',391,69)(f,mid,1.007,.093,2.348,.263)
 }
 type(art,mass?'653':'OPEN','#466455','bold',164,57,'#f3efdf')(f,door,1.258,-.178,.339,.159)
 for(const s of sides){
  const u=w/2+s*(w*.5-.425)
  for(const i of [0,1,2]){
   const j=i%2
   const x=u+s*(.091*i-.127)
   f.block(u,.694+i*.71,-2.862,.739,.093,2.968,0x584434)
   bunch(A,x,.783+i*.71,-1.812,r,.214,[j?0:3,4,6])
   bunch(A,u,.783+i*.71,-2.573,r,.193,[j?1:2,4])
  }
 }
 for(const k of [-1,0,1]){
  const x=w*.489+k*.76
  f.block(x,.186,-t+.281,.758,2.743,.342,charcoal)
  f.panel(x,.424,-t+.471,.704,2.281,0x91ad95,139)
  f.block(x,2.536,-t+.534,.627,.034,.111,0xffdfa8,16)
 }
}


function barber(A){
 const {w,f,B,art}=A
 room(A,.012,w,4.868,0xc2aa8b)
 windows(A,1.09,w-.124,chrome,{n:1,sill:.461,transom:2.483,split:3,base:wine})
 glassEntry(A,.607,.019,-.103,1,.952,2.284,chrome)
 f.block(.604,2.351,.021,1.031,.79,.246,steel)
 f.block(.617,2.49,.259,.832,.588,.609,0xd1cdc0)
 f.panel(.617,2.549,.565,.704,.443,charcoal,7)
 f.block(w/2,3.124,-.012,w,1.923,.223,charcoal,7)
 for(const s of sides){
  // Enamel spirals follow the cylinder in 3D. The porcelain bases and
  // top globes project from the two narrow corner piers.
  const x=w/2+s*(w*.5-.127)
  f.block(x,-.18,.018,.243,3.53,.233,0x302128,2)
  f.block(x,1.881,.234,.113,.916,.274,charcoal)
  f.lathe(x,.376,[[.018,1.774],[.122,1.826],[.114,1.912],[.131,1.952],[.084,2.018],
   [.088,2.698],[.127,2.712],[.135,2.764],[.071,2.86]],chrome,12)
  f.lathe(x,.376,[[.071,2.828],[.112,2.91],[.081,2.982],[.022,3.018],[0,3.018]],0xffefe1,12,16)
  const p=(a,y)=>f.p(x+.091*sin(a),y,.376+.091*cos(a))
  for(let j=0;j<23;j++){
   const col=[0xe9eadf,0xbf3228,0xf4f3e3,0x1c4c68][j%4]
   const at=(i,dy)=>p(i*PI/6,max(1.947,min(2.728,1.784+j*.048+.016*i+dy)))
   for(let i=0;i<12;i++)B.poly([at(i,0),at(i+1,0),at(i+1,.048),at(i,.048)],col)
  }
 }
 f.block(w/2,3.37,.719,.154,.662,1.203,inkBlack)
 f.beam([w/2,3.204,.156],[w/2,3.948,1.293],.013,chrome)
 const face=art.plate('Barber sign',433,236,(c,w,h)=>{
  rect(c,0,0,w,h,'#171d18');rect(c,9,11,w-18,h-21,'#ddcfab');rect(c,13,15,w-26,h-29,'#192522')
  ink(c,'NICK’S',w*.5,77,94,w*.804,'#fff1d8','bold 93px Georgia')
  ink(c,'BARBER SHOP',w*.5,156,37,w*.748,'#fff9f1','bold')
  ink(c,'SINCE 1910',w*.5,194,19,w*.49,'#c6a870')
 })
 for(const s of sides){
  const a=w/2+s*.079
  face.face([f.p(a,3.372,.717+s*.595),f.p(a,3.372,.717-s*.595),f.p(a,4.028,.717-s*.595),f.p(a,4.028,.717+s*.595)])
 }
 type(art,'16','#eee9d8','bold',91,48)(f,.594,1.839,-.018,.207,.13)
 type(art,'WALK INS','#bd2427','bold',199,53,'#e3eded')(f,1.53,.693,.065,.603,.165)
 for(let i=0;i<2;i++){
  const a=1.227+i*1.561,z=-2.651
  f.block(a,.017,-4.191,1.54,1.019,.746,0x6f3b26,2)
  f.panel(a,1.044,-4.479,1.173,1.638,0xe8d8ac)
  f.panel(a,1.071,-4.476,1.103,1.556,0xb4c4ca,11)
  for(let j=0;j<8;j++){
   const x=a+j*.129-.491
   f.block(x,2.674,-4.215,.053,.066,.153,0xffeece,16)
   f.block(x,1.046,-3.894,.047,.14+.082*sin(j),.04,[0x95402c,0x152924,0xceb799][j%3])
  }
  f.lathe(a,z,[[.362,.008],[.375,.053],[.23,.118],[.087,.126],[.085,.538]],chrome,13)
  f.block(a,.534,z,.633,.194,.681,0x76312c)
  f.block(a,.658,z-.269,.603,.632,.149,wine)
  f.block(a,1.277,z-.275,.341,.134,.143,charcoal)
  for(const s of sides){
   f.block(a+s*.329,.621,z,.05,.305,.197,chrome)
   f.block(a+s*.329,.833,z,.108,.087,.604,charcoal)
  }
 }
 passenger(B,f,1.219,.862,-2.568,3321,{pose:'phone',coat:0x283b4b,turn:2.961,size:.965})
}
function chromeBand(art){
 return art.plate('Engine turned stainless steel',256,256,(c,w)=>{
  rect(c,0,0,w,w,'#797d7c')
  for(let j=-1;j<=9;j++)for(let i=-1;i<=8;i++){
   const x=(i+(j%2)*.5)*32,y=j*32
   const a=c.createLinearGradient(x-21,y-23,x+22,y+20)
   for(const [u,v] of [[0,'#5f686f'],[.3,'#b7b7ae'],[.66,'#dfe1de'],[1,'#737875']])a.addColorStop(u,v)
   c.beginPath();c.arc(x,y,22,0,2*PI);c.fillStyle=a;c.fill()
   c.strokeStyle='#e2eae85a';c.lineWidth=1
   for(let j=5;j<21;j+=4){c.beginPath();c.arc(x,y,j,.16,2*PI);c.stroke()}
  }
 })
}


// Hand-drawn channel letters. Extruded edges, recessed face paint,
// separate glass tubes and mounting rails cast distinct shadows.
function dinerSign(V,f,x,y){
 const shapes=[]
 function shape(dx,pts,hole){
  const p=a=>a.map(([u,v])=>new T.Vector2(dx+u,v))
  const s=new T.Shape(p(pts))
  if(hole)s.holes.push(new T.Path(p(hole)))
  shapes.push(s)
 }
 const arc=(x,y,r)=>Array.from({length:17},(_,i)=>[x+r*sin(PI*i/16),y+r*cos(PI*i/16)])
 const D=d=>[[d,d],[d,1-d],...arc(.354,.5,.5-d)]
 shape(0,D(.023),D(.207))
 shape(1,[[0,.022],[0,.978],[.204,.978],[.204,.022]])
 shape(1.371,[[0,.022],[0,.975],[.188,.975],[.638,.389],[.638,.975],[.829,.975],[.829,.026],[.644,.026],[.19,.618],[.19,.022]])
 shape(2.398,[[0,.022],[0,.975],[.702,.975],[.702,.802],[.193,.802],[.193,.6],[.649,.6],[.649,.408],[.193,.408],[.193,.204],[.716,.204],[.716,.022]])
 shape(3.297,[[0,.019],[0,.975],...arc(.429,.662,.313),[.823,.018],[.58,.018],[.334,.348],[.189,.348],[.189,.018]],
  [[.191,.538],[.191,.788],...arc(.418,.663,.125)])
 const side=new T.MeshStandardMaterial({color:0x75572b,metalness:.46,roughness:.413})
 const face=new T.MeshStandardMaterial({color:0xd09336,metalness:.23,roughness:.469})
 face.customProgramCacheKey=()=> 'yellow glass returns'
 face.onBeforeCompile=s=>{
  s.uniforms.dinner=nightMix
  s.fragmentShader='uniform float dinner;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=dinner*vec3(.51,.152,.019);')
 }
 const geo=new T.ExtrudeGeometry(shapes,{depth:.226,bevelEnabled:true,bevelThickness:.012,bevelSize:.016,bevelSegments:2})
 const letters=new T.Mesh(geo,[face,side]),L=x-2.063
 const start=f.p(L,y,.171),end=f.p(L+1,y,.171)
 letters.position.fromArray(start)
 letters.rotation.y=Math.atan2(start[2]-end[2],end[0]-start[0])
 letters.name='Donut Villa · steel letter channels'
 letters.castShadow=letters.receiveShadow=true
 V.group.add(letters)
 const tube=(dx,ps)=>{
  for(let j=1;j<ps.length;j++){
   const a=ps[j-1],b=ps[j]
   f.beam([L+dx+a[0],y+a[1],.432],[L+dx+b[0],y+b[1],.432],.025,0xffda83,7)
   if(j===1||j%4===0)f.beam([L+dx+b[0],y+b[1],.165],[L+dx+b[0],y+b[1],.406],.013,0x855429)
  }
 }
 tube(0,[...D(.112),[.112,.112]])
 tube(1,[[.102,.109],[.102,.886]])
 tube(1.371,[[.096,.105],[.096,.882],[.728,.112],[.728,.889]])
 tube(2.398,[[.654,.112],[.097,.112],[.097,.889],[.651,.889]])
 tube(2.398,[[.149,.502],[.603,.502]])
 tube(3.297,[[.092,.114],[.092,.878],...arc(.427,.661,.218),[.092,.444]])
 tube(3.297,[[.377,.426],[.683,.097]])
}
function diner(V,A){
 const {art,B,f,w}=A,x=w*.574
 const r=dice(22904)
 room(A,.04,w,7.336,0x905340,3.597)
 f.block(w*.5,2.801,-.115,w,1.39,.321,0x8d928f)
 for(let i=0;i<10;i++)chromeBand(art)(f,w*(i+.5)/10,2.889,.052,w/10+.004,1.266)
 for(let i=0;i<8;i++)f.block(i*w/8,2.873,.063,.019,1.29,.018,chrome)
 for(const h of [2.816,4.132])f.block(w/2,h,.061,w,.071,.093,chrome)
 for(const h of [3.317,3.544]){
  f.block(w/2,h,.137,w-.501,.041,.052,chrome)
  for(let i=0;i<7;i++)f.block(w*(i+.5)/7,h-.042,.069,.054,.116,.19,steel)
 }
 dinerSign(V,f,x,3.005)
 const entry=1.217
 const panes=[[.187,2.794],[4.019,x-entry],[x+entry,w-.184]]
 for(const [a,b] of panes){
  windows(A,a,b,inkBlack,{n:b-a>3?4:3,sill:.914,split:2,lower:2,transom:2.299,glaze:2.767,bar:.061})
  f.block((a+b)/2,.018,.132,b-a,.779,.079,0xb6b0a2,4)
  for(let j=0;j<5;j++)f.block((a+b)/2,.079+j*.161,.176,b-a,.031,.019,0xaaa69b)
  f.block((a+b)/2,-.169,.171,b-a,.257,.145,teal)
  for(let i=0;i<2;i++){
   const X=(a+b)/2+(b-a)*(i-.5)*.487
   f.block(X,.715,.281,(b-a)*.424,.213,.316,inkBlack)
   for(let j=0;j<5;j++)bunch(A,X+(j-2)*(b-a)*.077,.918,.307+r()*.064,r,.11+r()*.067,[0,0,0,1,3],false)
  }
 }
 for(const [a,b]of [[0,.165],[2.766,4.011],[x-entry,x-.754],[x+.754,x+entry],[w-.457,w]]){
  const u=(a+b)/2
  f.block(u,-.244,.021,b-a,3.084,.331,blue)
  if(b-a>.32){
   for(const Y of [.076,.832,1.536,2.242]){
    f.block(u,Y,.19,b-a-.047,.549,.027,mint)
    f.panel(u,Y+.021,.207,b-a-.099,.481,blue,4)
   }
  }
 }
 glassEntry(A,x,.01,-.666,2,1.619,2.211,0x184a4f)
 for(const s of sides)f.block(x+s*.774,.007,-.367,.093,2.436,.838,teal)
 f.block(x,2.196,-.266,1.606,.624,.841,blue)
 f.block(x,-.224,-.313,1.744,.236,1.038,0x80796e,4)
 const hours=art.plate('Brunch',215,265,(c,w,h)=>{
  rect(c,0,0,w,h,'#f8f5df');rect(c,9,11,w-18,104,'#216267')
  ink(c,'BRUNCH',107,53,43,178,'#ffeaaf','900')
  ink(c,'ALL DAY',108,94,25,127,'#fff')
  ink(c,'D O N U T',108,159,32,156,'#992f25','bold 36px Georgia')
  ink(c,'V I L L A',108,202,34,149,'#992f25','bold 36px Georgia')
  rect(c,21,227,176,12,'#e09f4f')
 })
 hours(f,x+.987,1.272,.213,.393,.498)
 type(art,'20','#eee9d1','bold',113,58)(f,x+.4,1.818,-.559,.198,.123)
 // Brushed brass ceiling fixtures over counter stools, booth seating,
 // lit shelf, counter equipment and a glimpse of the kitchen.
 for(let i=0;i<9;i++){
  const X=.712+i*1.284
  const z=i%2?-1.062:-2.091
  f.beam([X,2.474,z],[X,3.551,z],.014,inkBlack)
  f.lathe(X,z,[[.025,2.326],[.148,2.359,0xffcb7c,16],[.171,2.446,0xffdf96,16],[.154,2.524,0xffdca1,16],[.056,2.569],[.041,2.631]],gold,10)
  const q=X*.674
  f.lathe(q+.441,-3.126,[[.147,0],[.164,.059],[.043,.063],[.057,.619],[.204,.663],[.211,.685],[.184,.769,red]],chrome,10)
 }
 f.block(4.474,.041,-4.361,7.947,.994,1.182,teal,5)
 f.block(4.474,1.025,-4.361,8.124,.074,1.338,cream,4)
 for(let j=0;j<3;j++){
  f.block(1.85+2.549*j,1.096,-6.78,2.456,.142,.644,chrome)
  f.block(1.85+2.549*j,1.257,-6.739,2.389,1.302,.361,0xc29b77,32)
  const menu=art.plate('Donut counter '+j,299,164,(c,w,h)=>{
   rect(c,0,0,w,h,j===1?'#e7a247':'#d9dfcc')
   ink(c,['BREAKFAST','DONUT VILLA','LUNCH'][j],149,32,39,259,'#143534','900')
   for(let i=0;i<4;i++)for(const x of [22,161]){
    rect(c,x,68+i*22,51+57*r(),9,'#312a26');rect(c,x+103,68+i*22,13,9,'#704515')
   }
  })
  menu(f,1.85+2.549*j,1.339,-6.534,2.256,1.168)
 }
 for(let j=0;j<4;j++){
  const z=-1.311-j*1.457
  f.block(10.991,.06,z,2.08,.444,.554,0x8f302a)
  f.block(10.991,.499,z-.247,2.08,.757,.193,0x7c211a)
  f.block(10.97,.709,z-.821,1.931,.074,.662,cream)
  f.block(10.97,.016,z-.821,.117,.706,.094,chrome)
 }
 for(const X of [x-1.202,x+1.232]){
  f.lathe(X,.546,[ [.208,-.104],[.236,.11],[.303,.38],[.303,.412],[0,.395,0x241817] ],cream,12)
  for(let j=0;j<6;j++)bunch(A,X+.172*cos(j),.41,.546+.15*sin(j),r,.113,[0,2,4,6],false)
 }
}


export function sideShops(V){
 const low=V.along(-20.094,-3.167,-7.51,-3.341),nick=V.along(-7.51,-3.341,-3.7,-3.39)
 const fl=V.along(-3.7,-3.39,3.415,-3.453)
 const {f,w,art}=fl
 for(const [A,y] of [[low,5.026],[nick,4.941],[fl,4.938]]){
  const {f,w}=A
  f.block(w/2,4.101,-.079,w+.012,y-4.101,.326,0x212936)
  f.block(w/2,y-.166,.015,w+.028,.167,.329,inkBlack)
  f.block(w/2,y-.019,.015,w+.037,.044,.388,steel)
  for(let x=.042;x<w;x+=.091)f.block(x,4.117,.083,.018,y-4.277,.033,charcoal)
 }
 diner(V,low)
 barber(nick)
 flowers(fl,false)
 f.block(w/2,3.12,-.031,w,1.055,.322,0xe6dac4,4)
 f.block(w/2,4.162,.034,w,.052,.24,inkBlack)
 f.block(w/2,3.062,.024,w,.061,.218,inkBlack)
 type(art,'CENTRAL SQUARE FLORIST','#171715','900',847,94)(f,w/2,3.364,.158,w*.838,.593)
 for(let i=0;i<4;i++){
  const x=(i+.448)*w/4
  f.beam([x,4.112,.082],[x,4.069,.494],.018,charcoal)
  f.block(x,3.957,.499,.243,.143,.119,charcoal)
  f.block(x,3.948,.489,.176,.013,.064,0xffefd8,16)
 }
}
