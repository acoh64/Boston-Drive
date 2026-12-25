// Mass Ave at Plympton. Wall coordinates come from the Harvard survey.
// One small atlas carries the painted signs, shelving and jacket designs.
import {batch,dice,nightGlass} from './architectural.js'
import {opal} from './lanterns.js'
import survey from './harvardSurvey.json' with {type:'json'}

const {PI,sin,cos,hypot}=Math
const stone=0xbdb4a6,cream=0xe3d8c3,ash=0x8c877f,metal=0x232733,shadow=0x15151c
const gold=0xcbab71,oak=0x734323,red=0xab2025
const ivory='#fff8df',ink='#161823',scarlet='#c62636'
const colors=['#5f8c82','#f3b741','#dc6744','#f3e9cb','#d8e2df','#5a1c27','#835729','#d4d8bf','#22496e','#9a5951','#182129','#c79378','#2d727c']

function artwork(T,scene){
 const rand=dice(1256),pick=()=>colors[Math.floor(rand()*colors.length)]
 const page=document.createElement('canvas')
 page.width=page.height=2048
 const c=page.getContext('2d'),tiles={}
 function box(x,y,w,h,b){c.fillStyle=b;c.fillRect(x,y,w,h)}
 function frame(x,y,w,h,b,t=3){c.strokeStyle=b;c.lineWidth=t;c.strokeRect(x,y,w,h)}
 function oval(x,y,a,b,k){c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fill()}
 function label(s,x,y,w,h,b,font='Georgia',bold=''){
  c.save();c.translate(x,y);c.font=bold+' '+h+'px '+font;c.fillStyle=b
  c.scale(w/Math.max(c.measureText(s).width,1),1)
  c.textAlign='center';c.textBaseline='middle';c.fillText(s,0,h*.04);c.restore()
 }
 function paint(key,x,y,w,h,b,draw){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  if(b)box(0,0,w,h,b)
  draw(w,h)
  c.restore()
  tiles[key]=[x+2,y+2,w-4,h-4]
 }
 function hat(x,y,scale){
  c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(-.06)
  oval(0,51,96,29,'#fff');oval(0,51,90,25,ink)
  box(-62,-52,124,104,ink);box(-53,-48,103,104,'#fff')
  oval(0,-51,62,17,ink);oval(0,-51,55,14,'#f9f8ef')
  label('Mr.',0,13,101,65,scarlet,'Georgia','bold');c.restore()
 }
 // The shop's lettering has a high crossing B and a loop on the y.
 // Draw the script as continuous brush strokes so it is font-independent.
 function burger(x,y,w,h,line,border){
  c.save();c.translate(x,y);c.scale(w/690,h/180)
  c.lineCap='round';c.lineJoin='round'
  c.beginPath()
  const points=[[58,43],[29,126],[23,148,7,144,8,108],[10,45,88,-6,117,17],[138,34,96,77,57,83],[132,75,114,152,62,128],[40,117,55,86,69,104],[105,151,144,86,153,73],[183,38,200,64,177,94],[150,137,122,132,144,90],[155,72,176,56,188,77],[199,53],[173,115,195,139,228,76],[255,20,206,82,269,71],[238,117,257,146,286,92],[326,20],[296,96,276,145,350,80],[398,36,387,1,367,23],[314,83,340,175,404,89],[434,43,391,37,382,93],[371,147,438,122,472,54],[441,142,487,128,525,56],[489,169,448,197,437,141],[433,121,533,134,571,55],[580,43,581,45,582,53],[596,141,533,140,564,112],[585,91,625,91,649,112]]
  c.moveTo(...points[0])
  for(const a of points.slice(1)){if(a.length===2)c.lineTo(...a);else c.bezierCurveTo(...a)}
  c.moveTo(282,58);c.lineTo(351,58)
  c.moveTo(557,20);c.bezierCurveTo(572,18,539,49,546,36)
  if(border){c.strokeStyle=border;c.lineWidth=22;c.stroke()}
  c.strokeStyle=line;c.lineWidth=11;c.stroke()
  c.restore()
 }
 for(const [i,title]of ['H a r v a r d     B o o k     S t o r e','N e w     &     U s e d     B o o k s'].entries()){
  paint('hbs'+i,0,i*96,1200,96,'#20232a',(w,h)=>{
   frame(6,5,w-12,h-10,'#d6ba83',2)
   label(title,600,50,943,77,'#866435')
   label(title,599,48,943,77,'#f3cf8d')
  })
 }
 paint('burger',0,192,1200,236,scarlet,()=>{
  hat(118,108,1.08)
  burger(227,8,792,221,'white')
  label('SINCE  1960',554,204,191,33,'white','Arial','bold')
  box(990,0,210,236,'white')
  label('GOURMET',1094,34,177,42,scarlet,'Arial','italic bold')
  label('Burgers',1094,86,180,66,scarlet,'Georgia','bold')
  label('▪ Salads',1085,151,141,39,scarlet,'Arial','bold')
  label('▪ Dinners',1091,196,152,39,scarlet,'Arial','bold')
  frame(1,1,1196,234,ink,8)
  box(985,0,6,236,ink)
 })
 paint('decal',0,428,750,268,null,()=>{
  box(0,83,750,185,scarlet)
  for(let x=0;x<770;x+=44)oval(x,85+cos(x/38)*16,46,43,scarlet)
  label('Mr.',115,77,96,57,'white','Georgia','bold')
  burger(180,9,545,157,'white',ink)
  label('BURGER',380,152,192,46,ink,'Arial','bold');label('COTTAGE',380,197,213,46,ink,'Arial','bold')
  label('A   HARVARD   SQUARE   LANDMARK    SINCE  1960',400,245,510,23,'#ffd981','Arial','italic bold')
  for(const [y,k]of [[214,'#f8aa4e'],[203,'#492518'],[190,'#ffda4c'],[185,'#347135'],[171,'#ffc24b']])oval(86,y,68,18,k)
  hat(75,126,.71)
  for(const x of [629,699]){
   box(x-19,149,38,66,'#ecefe0');box(x-15,151,30,60,x===629?'#e9b39b':'#60331e')
   for(let i=0;i<6;i++)oval(x-16+6*i,146-i%3*4,10,7,'white')
  }
  box(618,115,4,41,'white')
 })
 paint('shamrock',750,428,405,268,'#e9efea',()=>{
  const green='#0d8d57'
  label('Mr. Bartley’s',202,43,369,54,green,'Georgia','bold')
  for(let i=0;i<3;i++){
   const a=PI*2*i/3-PI/2
   for(const b of [-.37,.37])oval(202+36*cos(a+b),133+36*sin(a+b),24,24,green)
   oval(202+18*cos(a),133+18*sin(a),21,20,green)
  }
  box(200,141,8,39,green)
  label('BURGER COTTAGE',202,226,349,45,green,'Arial','bold')
 })
 paint('box',1200,0,466,414,'#bb1225',()=>{
  frame(7,7,452,400,ivory,6)
  for(const y of [173,247])box(10,y,449,7,ivory)
  hat(57,65,.4);burger(108,9,350,111,'white')
  label('Gourmet Burgers',233,135,427,48,'white','Arial','bold')
  label('Dinners & Salads',233,212,381,36,'white','Arial','bold')
  label('A Harvard',233,289,282,53,'white','Arial','bold')
  label('Landmark',233,343,312,55,'white','Arial','bold')
  label('Since 1960',233,385,111,22,'white','Arial','bold')
 })
 paint('oval',1200,414,466,305,null,()=>{
  for(const [x,y,b]of [[231,150,'#11141c'],[224,143,'#bc9766'],[220,139,'#262931']])oval(233,152,x,y,b)
  label('H a r v a r d',233,86,294,66,'#efd396')
  label('B o o k    S t o r e',233,170,400,67,'#efd396')
  label('E s t .   1 9 3 2',233,246,176,39,'#efd396')
 })
 paint('poetry',1666,0,368,470,ink,()=>{
  box(37,36,294,398,'#faf7ec')
  for(const [r,k]of [[52,ink],[48,ivory],[44,'#68665a']])oval(184,103,r,r,k)
  c.save();c.translate(184,103);c.rotate(-.6);oval(0,0,16,32,ivory);box(-1,-29,4,67,ink);c.restore()
  label('Grolier',184,202,228,73,ink,'Georgia','bold')
  label('Poetry',184,275,228,73,ink,'Georgia','bold')
  label('Book Shop, Inc.',184,349,230,37,ink);label('est. 1927',184,392,157,35,ink)
 })
 for(const [i,s]of ['New in Paperback','New in Hardcover'].entries()){
  paint('new'+i,1666,470+i*150,377,150,null,()=>{
   oval(188,75,185,73,ivory);oval(188,75,180,68,'#7f2e27')
   label(s,188,86,310,39,ivory)
   oval(188,26,35,17,ivory);oval(188,26,32,14,ink)
   label('Books',188,26,46,18,ivory)
  })
 }
 // Layers behind the shop glazing. A receding aisle, cross-lit shelves
 // and warm fittings stay separate from the slanted tables by the glass.
 for(const [i,key]of ['shelves','restaurant'].entries()){
  paint(key,1024*i,778,1024,506,'#35241a',(w,h)=>{
   box(0,0,w,135,'#8c7760')
   for(let k=0;k<12;k++)box(k*92,0,4,132,'#5e4e3a')
   for(let k=0;k<4;k++){
    box(35+k*247,26,192,18,'#33251b');box(41+k*247,33,178,8,'#fff0b7')
    box(35+k*247,81,192,8,'#f6d595')
   }
   if(i===1){
    // The restaurant faces the glass with a menu and a short lunch counter.
    // Keep the menu above the painted window decal and below the marquee.
    box(0,91,w,229,'#782c21')
    for(let x=0;x<w;x+=32)box(x,92,3,228,'#502016')
    for(let k=0;k<3;k++){
     const x=25+331*k
     box(x,111,308,117,'#91623d')
     box(x+5,116,298,107,'#1b2423')
     label(['BURGERS','FRIES','SHAKES'][k],x+154,142,152,24,'#ffe4ad','Arial','bold')
     for(let j=0;j<4;j++)for(let a=0;a<2;a++){
      box(x+20+144*a,166+j*13,62+rand()*38,4,ivory)
      box(x+128+144*a,166+j*13,13,4,'#cfa375')
     }
    }
    for(let n=0;n<64;n++)for(let l=0;l<2;l++)box(n*16,234+l*16,16,16,(n+l)%2?ivory:ink)
    box(0,266,1024,52,'#aa9685')
    for(const x of [87,263,567,789]){
     for(const [a,k] of [[0,'#e43b27'],[25,'#fdc427']]){
      box(x+a,277,19,38,k);box(x+a+6,266,7,16,k)
      box(x+a+4,286,11,14,ivory)
     }
     box(x+52,274,44,41,'#594b44');box(x+55,275,38,33,'#ddd3bc')
    }
    box(0,315,1024,11,'#f1d09e')
   }else for(let k=0;k<8;k++){
    const x=128*k
    box(x,130,6,376,'#91613c')
    for(let l=0;l<7;l++){
     const y=181+54*l
     box(x,y,128,5,'#865935');box(x,y+5,128,2,'#271820')
     for(let b=7;b<121;){
      const H=28+rand()*19,W=3+rand()*8
      box(x+b,y-H,W,H,pick())
      box(x+b,y-H+6,W,rand()*2+3,pick())
      b+=W+1
     }
    }
   }
   const shade=c.createLinearGradient(0,0,0,h)
   for(const [d,b]of [[0,'#25140994'],[.19,'#28100744'],[.48,'#1b0d0855'],[1,'#150906c0']])shade.addColorStop(d,b)
   box(0,0,w,h,shade)
   for(const x of i?[83,350,676,937]:[114,501,857]){
    const y=i?174+rand()*55:74+rand()*72,glow=c.createRadialGradient(x,y,1,x,y,90)
    glow.addColorStop(0,'#ffdd8788');glow.addColorStop(1,'#ffaf6510')
    box(x-90,y-90,180,180,glow);box(x-1,0,3,y,'#251f1b')
    oval(x,y,i?32:21,i?19:12,i?'#cb281c':'#5e4331')
    oval(x,y+6,i?30:19,i?10:7,'#fff8d4')
   }
   if(i===1){
    box(0,320,1024,36,'#89553c');box(0,356,1024,170,'#442119')
    for(let x=32;x<980;x+=110){oval(x,382,45,10,'#ee5837');box(x-6,392,12,111,'#947871')}
   }
  })
 }
 // Original jacket designs, with varied typography, colored spines and
 // little stick-on labels. Reuse across the paperback and remainder bays.
 paint('rack',0,1284,1024,760,'#604026',()=>{
  const titles=['ATLAS','AND STILL','THE SOUND','TIDES','POEMS','LIVES','HARVEST','THE SKY','DREAMS','WEST','WINTER']
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){
   const w=71+rand()*8,h=94+rand()*23,b=pick(),x=6+i*85,y=j*126+119-h
   box(x+5,y+3,w,h,'#2c1e14');box(x-2,y,w,h,'#dbc79c');box(x,y,w,h,b)
   box(x,y,3,h,'#15121c77');box(x+4,y,2,h,'#fff6')
   const q=(j*17+i*13)%7
   if(q<3){
    oval(x+w/2,y+55,w*.36,32,pick())
    oval(x+w/2-7,y+52,w*.22,20,pick())
   }else{
    for(let k=0;k<4;k++)box(x+9+rand()*23,y+18+k*10,26+rand()*17,28,pick())
   }
   for(const [s,k]of [[2,ink],[0,ivory]]){
    label(titles[(i*7+j)%titles.length],x+w/2+1,y+(q<2?15:42)+s,w*.83,14,k,'Georgia','bold')
    label('CAMBRIDGE',x+w/2+1,y+h-11+s,w*.69,8,k,'Arial','bold')
   }
   if(i%4===0)box(x+4,y+h-23,17,9,'#fbdf62')
   box(i*85,119+j*126,85,4,'#b9915a')
  }
 })
 paint('flyer',1024,1284,360,640,null,()=>{
  box(0,0,360,106,'#784a5e');label('Grolier Poetry',180,43,285,42,ivory)
  label('Readings   •   Cambridge',180,82,250,18,ivory)
  for(let i=0;i<16;i++){
   const x=7+i%4*88,y=136+Math.floor(i/4)*120
   box(x,y,78,108,pick());box(x+6,y+8,65,92,ivory)
   label(['POETRY','EVENTS','VERSE','FALL'][i%4],x+38,y+22,52,13,ink)
   box(x+16,y+35,44,27,pick())
   for(let k=0;k<6;k++)box(x+16,y+65+k*5,18+rand()*26,2,ink)
  }
 })
 paint('chalk',1384,1284,344,540,'#1c4630',()=>{
  box(15,58,314,463,'#28302d');frame(30,76,284,425,'#d9b578',4)
  label('FIDDLEHEAD',171,29,266,34,ivory,'Georgia','bold')
  for(const [j,s]of ['BURGERS','✴','thick shakes','& fries','✴','Since 1960'].entries()){
   label(s,172,133+j*62,/[✴]/.test(s)?32:222,j?44:51,['#dfbc90',ivory,'#fbb1b4'][j%3],'Georgia','italic')
  }
 })
 paint('paper',1728,1284,320,520,ivory,()=>{
  box(7,5,305,63,'#9e1c20');label('HARVARD',160,36,277,41,ivory,'Georgia','bold')
  label('NEW RELEASES',160,107,280,40,ink,'Arial','bold')
  for(let i=0;i<8;i++){
   const y=139+i*45
   box(16,y,287,2,ink)
   box(22,y+6,29,35,pick())
   for(let j=0;j<3;j++)box(67,y+9+8*j,94+rand()*135,4,pick())
  }
 })
 paint('pennant',1024,1924,85,124,'#772528',()=>{
  box(7,4,71,116,'#f5d38c')
  frame(10,7,65,110,'#c98242',1)
  for(const a of [1,-1])for(const b of [1,-1])for(let k=0;k<4;k++)
   oval(42+a*(31-k*k),61+b*(49-k*2),3.1,2.1,'#5e703c')
  label('Welcome',42,24,42,13,'#60341d','Georgia','italic')
  label('to Historic',42,38,48,11,'#60341d','Georgia','italic')
  label('HARVARD',42,56,58,13,'#671023','Arial','bold')
  label('SQUARE',42,70,52,13,'#671023','Arial','bold')
  label('since',42,84,23,9,ink,'Georgia','italic')
  label('1630',42,98,32,14,ink,'Georgia','bold')
 })
 const metalCss='#242831'
 paint('iron',1384,1824,664,224,null,()=>{
  for(let i=0;i<16;i++){
   const x=21+41*i
   box(x-2,0,5,223,metalCss)
   for(const y of [38,177]){
    for(const q of [-1,1]){
     c.strokeStyle=metalCss;c.lineWidth=4
     c.beginPath();c.ellipse(x+q*10,y,9,28,q*.22,0,PI*2);c.stroke()
    }
    oval(x,y,5,5,'#51433a')
   }
  }
  for(const y of [4,67,152,211])box(1,y,662,5,metalCss)
 })
 const map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const print=batch(T,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.42,vertexColors:true}))
 function poster(f,id,x,y,z,w,h,top=z,q=0,l=1){
  const [a,b,r,s]=tiles[id],u=a/2048,v=1-b/2048,U=u+r/2048,V=v-s/2048
  const A=x-w/2,D=x+w/2,p=f.p
  print.poly([p(A,y,z),p(D,y,z),p(D,y+h,top),p(A,y+h,top)],0xffffff,0,
   q?[U,V,u,V,u,v,U,v]:[u,V,U,V,U,v,u,v],l)
 }
 return {poster,finish(){const m=print.mesh('Plympton • lettering and books');m.castShadow=false;scene.add(m)}}
}

// Reflect a separate hand-painted street in the glazing. Sample by
// reflected direction rather than UV alone to leave parallax as cars pass.
function glazing(T,scene){
 const page=document.createElement('canvas')
 page.width=1024;page.height=512
 const c=page.getContext('2d'),rand=dice(1932)
 const box=(x,y,w,h,b)=>{c.fillStyle=b;c.fillRect(x,y,w,h)}
 const sky=c.createLinearGradient(0,0,0,512)
 sky.addColorStop(0,'#bfe4fb');sky.addColorStop(.7,'#fff0d3');sky.addColorStop(1,'#738393')
 box(0,0,1024,512,sky)
 for(let i=0;i<4;i++){
  const x=i*256,y=81+rand()*105
  box(x,y,256,405-y,['#773b2a','#9f5d42','#692e23','#a94e2d'][i])
  box(x,y-8,256,9,'#efe5c8')
  for(let u=0;u<5;u++)for(let l=0;l<3;l++){
   const X=x+13+52*u,Y=y+15+68*l
   box(X,Y,22,43,'#fcead8')
   for(let q=0;q<2;q++)for(let d=0;d<2;d++)box(X+2+10*q,Y+3+20*d,8,18,'#192937')
  }
  box(x,390,256,17,'#514030')
 }
 for(let k=0;k<4;k++){
  const x=87+237*k
  box(x-4,175,9,233,'#372c25')
  for(let i=0;i<430;i++){
   const a=rand()*PI*2,r=rand()**.56*140
   c.beginPath();c.arc(x+cos(a)*r,216+sin(a)*r*.91,rand()*11+2,0,PI*2)
   c.fillStyle=['#394631','#7d8c45','#c79542','#526640','#51643d'][i%5];c.fill()
  }
 }
 const map=new T.CanvasTexture(page)
 map.wrapS=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 const glass=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false})
 glass.onBeforeCompile=s=>{
  const defs='varying vec3 streetPoint,paneNormal;\n'
  s.vertexShader=defs+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreetPoint=position;paneNormal=normal;')
  s.fragmentShader=defs+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 outward=normalize(paneNormal);
   vec3 dir=normalize(streetPoint-cameraPosition),ray=reflect(dir,outward);
   float angle=atan(ray.x,ray.z)*.63662;
   vec2 uv=vec2(angle-(streetPoint.x+.5*streetPoint.z)*.017,.295+ray.y*.9+(streetPoint.y-10.)*.03);
   vec3 sky=texture2D(map,uv).rgb;
   float fresnel=1.-abs(dot(dir,outward));
   diffuseColor=vec4(sky+vec3(.012,.017,.021),.26+.48*fresnel*fresnel);
  `)
 }
 nightGlass(glass)
 const G=batch(T,glass)
 return {pane(f,x,y,d,w,h){
  const l=x-w*.5,r=x+w*.5,p=f.p
  G.poly([p(l,y,d),p(r,y,d),p(r,y+h,d),p(l,y+h,d)],0xffffff)
 },finish(){const m=G.mesh('Mass Ave • shop window reflections');m.castShadow=false;scene.add(m)}}
}

function upper(f,j,poster){
 const {block,panel,w}=f,corner=j===71||j===72
 const brick=0xaa5643,N=corner?2:j===1?7:5
 // Travertine bands on the principal corner give way to red brick along
 // each wing. The alternating paired and single sashes follow the wing.
 if(corner){
  panel(w/2,4.168,.02,w,3.56,ash,4)
  for(let i=0;i<9;i++){
   const y=4.195+i*.39
   block(w/2,y,.089,w+.04,.358,.161,stone,4)
   panel(w/2,y+.317,.174,w,.029,cream)
  }
 }else{
  panel(w/2,4.18,.018,w,3.61,brick,2)
  for(let i=0;i<9;i++)block(w/2,4.2+i*.39,.069,w,.318,.116,0xb75841,2)
 }
 for(const [y,h,d,c]of [[4.06,.14,.32,cream],[4.2,.19,.21,stone],
  [7.72,.15,.23,cream],[7.864,.18,.35,stone],[22.31,.28,.27,cream],[22.59,.24,.47,stone],[22.815,.066,.62,cream]]){
  block(w/2,y,.122,w+.06,h,d,c,4)
 }
 if(corner){
  for(const end of [.26,w-.26])for(let i=0;i<30;i++){
   block(end,8.03+.479*i,.076,.473+(i%2)*.272,.455,.143,stone,4)
  }
 }
 const span=(w-1)/N
 for(let b=0;b<N;b++){
  const x=.5+span*(b+.5),paired=corner||b%2===1
  for(let l=0;l<5;l++){
   const y=4.805+l*3.578,width=paired?2.37:1.23,h=2.284
   panel(x,y-.102,.181,width+.206,h+.209,shadow)
   for(const q of paired?[-.59,.59]:[0]){
    const X=x+q
    panel(X,y,.193,1.063,h,(l+b)%4?0xf6eddd:0xc7afb1,8)
    for(const d of [-.553,.553])block(X+d,y-.058,.216,.062,h+.116,.109,0x463b32)
    for(const z of [0,h*.51,h])block(X,y+z-.046,.204,1.09,.07,.058,0x443a32)
   }
   block(x,y-.186,.155,width+.172,.135,.268,stone,4)
   block(x,y+h+.062,.151,width+.271,.211,.237,corner&&!l?cream:stone,4)
   if(l)for(const q of [0,-1,1]){
    block(x+q*(width*.5-.07),y+h+.047,.194,.206,.315,.21,cream,4)
   }
   if(!l&&corner)block(x,y+h+.27,.19,width+.498,.11,.367,cream,4)
  }
  if(!corner)continue
  for(const d of [-1.41,1.41]){
   block(x+d,7.24,.141,.292,.445,.482,stone,4)
   block(x+d,7.508,.238,.343,.16,.558,cream,4)
   block(x+d,7.66,.378,.402,.155,.726,stone,4)
  }
  block(x,7.803,.436,3.38,.204,.946,stone,4)
  block(x,7.981,.485,3.437,.072,.899,ash)
  poster(f,'iron',x,8.04,.941,3.367,1.129)
  for(const z of [8.045,9.104]){
   block(x,z,.936,3.464,.062,.073,metal)
   for(const q of [-1,1])block(x+q*1.674,z,.47,.056,.062,.918,metal)
  }
  for(const q of [1,-1])for(let k=0;k<5;k++)block(x+q*1.675,8,.151+k*.195,.033,1.164,.033,metal)
 }
}

function column(f,x,w,rustic=false){
 const {block,panel}=f
 block(x,-.045,.13,w,4.121,.37,rustic?ash:stone,4)
 block(x,.025,.173,w+.064,.391,.415,ash,4)
 if(rustic)for(let i=0;i<9;i++){
  block(x,.43+i*.373,.239,w,.353,.195,stone,4)
  panel(x,.43+i*.373+.321,.339,w,.018,cream)
 }
 for(const [y,h,r,b]of [[.421,.079,.102,.471],[.501,.073,.053,.426],[3.605,.063,.049,.45],
  [3.661,.165,.086,.501],[3.826,.091,.128,.528],[3.919,.122,.177,.553]]){
  block(x,y,.139,w+r,h,b,stone,4)
 }
 if(!rustic)for(const q of [-1,0,1])block(x+q*w*.287,3.7,.396,.073,.081,.04,ash)
}
function bracket(f,x){
 const {block,beam,lathe}=f
 block(x,3.984,.338,.126,.26,.141,metal)
 for(let j=0;j<8;j++){
  const pt=k=>[x,4.096+.198*sin(k*PI/8)-k*.022,.337+k*.091]
  beam(pt(j),pt(j+1),.016,metal)
 }
 lathe(x,1.066,[[.021,3.916],[.108,3.775],[.108,3.751,0xffe1b1,16],[.005,3.741,0xffecca,16]],ash,9)
}
function blade(B,f,x,width,height,d,y,poster,key){
 const {p,u,v,beam,block}=f
 const [X,,Z]=p(x,0,d),face=B.frame(X,Z,-v,u)
 beam([x,y+height+.133,.162],[x,y+height+.133,d+width*.469],.028,metal)
 beam([x,y+height+.41,.162],[x,y+height+.133,d],.019,metal)
 block(x,y+height-.151,.24,.055,.635,.114,metal)
 for(const k of [-1,1]){
  face.block(k*width*.27,y+height-.132,0,.022,.284,.026,metal)
  if(key!=='oval')face.block(k*width*.506,y,0,.027,height,.128,metal)
  poster(face,key,0,y,k*.066,width,height,k*.066,k<0)
 }
 if(key!=='oval')face.block(0,y,0,width,height,.117,metal)
}
function shop(f){
 const {block,panel,w}=f
 block(w/2,.01,.005,w,4.08,.029,shadow)
 block(w/2,.032,.12,w,.174,.498,ash,4)
 block(w/2,3.494,.179,w,.567,.294,metal)
 for(const y of [3.415,3.482,4.018])block(w/2,y,.214,w,.065,.385,y>4?shadow:metal)
}
function door(f,x,w=1.23,base=.076){
 const {block,panel}=f,c=0x402925
 block(x,base,.092,w,2.8-base,.047,c)
 panel(x,base+.27,.131,w-.194,2.389-base,0xffe6b1,11)
 block(x,base+.868,.159,w-.07,.078,.061,c)
 block(x-w*.332,base+.81,.21,.034,.375,.045,gold)
 block(x,base-.052,.222,w+.038,.065,.487,ash,4)
}
function shelf(f,x,w,poster,pane,mode='shelves'){
 const {block}=f
 poster(f,mode,x,.415,.045,w,3.011)
 for(const d of [-1,1])block(x+d*(w*.5-.041),.336,.197,.088,3.148,.151,metal)
 for(const y of [.395,2.611,3.361])block(x,y,.191,w,.096,.191,metal)
 pane(f,x,.408,.256,w-.033,2.99)
}
function bookrack(f,x,y,w,h,d,poster){
 f.block(x,y-.039,d-.059,w+.046,h+.078,.086,oak)
 poster(f,'rack',x,y,d+.087,w,h,d)
 for(let i=0;i<6;i++)f.block(x,y+i*h/6-.009,d+.085-.087*i/6,w+.039,.025,.048,0xba9361)
}
function ovalSign(f,x,y,i,poster){
 poster(f,'new'+i,x,y,.297,1.377,.55)
 for(const q of [-1,1])f.block(x+q*.421,y+.44,.273,.01,2.66-y-.44,.011,metal)
}
function mailAndBins(B,f,x,d){
 const {block,panel,p}=f,blue=0x1e4672
 for(const q of [-1,1])block(x+q*.303,.02,d,.077,.37,.478,blue)
 block(x,.304,d,.693,.807,.563,blue)
 for(let k=0;k<10;k++){
  const pt=(n,q)=>p(x+q*.3465,1.105+.247*sin(n*PI/10),d+.281*cos(n*PI/10))
  B.poly([pt(k,-1),pt(k,1),pt(k+1,1),pt(k+1,-1)],blue)
  for(const q of [-1,1])B.poly([p(x+.346*q,1.105,d),pt(k,q),pt(k+1,q)],blue)
 }
 panel(x,.981,d+.284,.481,.054,shadow)
 panel(x,.576,d+.285,.298,.204,0xdeebfa)
 panel(x,.582,d+.289,.282,.19,blue)
 B.poly([p(x-.12,.61,d+.294),p(x-.021,.751,d+.294),p(x+.13,.751,d+.294),p(x-.011,.69,d+.294)],cream)
 x-=1.17
 f.lathe(x,d,[[.257,.031],[.242,.162],[.278,.845],[.298,.878],[.298,.945],[.241,.945],[.241,.673]],metal,14)
 for(let i=0;i<17;i++){
  const a=2*PI*i/17
  f.beam([x+.25*cos(a),.152,d+.25*sin(a)],[x+.28*cos(a),.896,d+.28*sin(a)],.013,ash)
 }
}
function books(B,f,poster,pane,side){
 const {block,w,panel}=f
 shop(f)
 const clear=w-2.265,c=w*.5
 const iw=side?clear/3:(clear-2.463)/2
 for(const q of [-1,1]){
  column(f,c+q*(c-.559),1.153,true)
  const x=c+q*(clear-iw)*.5
  shelf(f,x,iw,poster,pane)
  if(!side){
   bookrack(f,x,.242,iw-.169,1.263,.131,poster)
   ovalSign(f,x,1.773,q<0?0:1,poster)
   block(c+q*1.218,.181,.231,.309,2.468,.134,metal)
   for(let k=0;k<4;k++)poster(f,'paper',c+q*1.218,.391+.518*k,.305,.25,.456)
   block(x,2.627,.217,.101,.796,.132,metal)
  }else bookrack(f,x,.256,iw-.114,.513,.141,poster)
  const edge=c+q*(clear*.5-.16)
  for(let k=0;k<6;k++)block(edge-.026*q*k,3.162+k*.042,.286,.311+.051*k,.051,.26,metal)
 }
 if(side){
  shelf(f,c,iw,poster,pane)
  bookrack(f,c,.255,iw-.088,.515,.141,poster)
  block(c,.762,.262,clear,.11,.169,metal)
 }else{
  shelf(f,c,2.214,poster,pane)
  door(f,c,1.58,.11)
  block(c,.061,.232,2.238,.074,.477,stone)
  block(c-.174,.095,.613,1.722,.024,.71,0x4b4946)
  mailAndBins(B,f,1.961,3.269)
  for(const x of [c-2.32,c,c+2.32])block(x,4.303,.307,2.223,.054,.082,metal)
 }
 poster(f,'hbs0',c,3.544,.364,clear,.457)
 const bladeX=side?.682:w-.709
 blade(B,f,bladeX,1.255,.972,1.068,2.792,poster,'oval')
 for(const q of [-1,1])bracket(f,bladeX+q*.345)
}
function cafe(f,x,d){
 const {lathe,beam,block}=f,green=0x214033
 lathe(x,d,[[.25,.038],[.25,.065],[.052,.113],[.042,.719],[.367,.728,0x56181b],[.372,.79,red],[0,.79,0xb0352d]],metal,10)
 for(const q of [-1,1]){
  const a=x+.571*q
  block(a,.419,d,.416,.059,.407,green)
  for(const j of [-1,1])for(const k of [-1,1]){
   beam([a+.23*j,.023,d+.21*k],[a+.165*j,.426,d+.163*k],.022,green)
  }
  for(const k of [-1,-.5,0,.5,1])beam([a+.187*q,.46,d+.174*k],[a+.261*q,.874,d+.202*k],.019,green)
  block(a+.26*q,.817,d,.048,.083,.446,green)
 }
}
function bartley(B,f,poster,pane){
 const {w,block,beam,panel}=f
 shop(f)
 const l=.277,x=l+3.364
 // Two bays of unequal widths, with a narrow door on the bookstore side.
 for(const [a,width]of [[l+1.422,2.05],[l+4.648,3.42],[l+7.46,1.26]]){
  shelf(f,a,width,poster,pane,'restaurant')
  if(width>2){
   panel(a,.172,.214,width,.384,metal,7)
   block(a,.49,.218,width,.073,.182,metal)
  }
 }
 door(f,l+7.452,1.146,.111)
 for(const a of [l,l+2.687,l+6.578,l+8.42])column(f,a,.626)
 block(x,2.637,.447,6.475,1.273,.253,metal)
 poster(f,'burger',x,2.674,.579,6.41,1.214)
 poster(f,'shamrock',l+1.429,.567,.275,1.905,1.395)
 poster(f,'decal',l+4.647,.567,.275,3.246,1.097)
 blade(B,f,l+6.64,1.393,1.243,1.179,2.602,poster,'box')
 beam([l+6.64,2.587,.174],[l+6.64,2.587,1.883],.029,ash)
 for(const q of [-1,1])beam([x+2.419*q,3.879,.422],[x+2.419*q,4.049,.262],.017,metal)
 for(const q of [-1,1]){
  for(const d of [-1,1])beam([l+6.546+.293*q,.038,1.099+.281*d],[l+6.546+.293*q,.992,1.099],.022,0x245039)
 }
 poster(f,'chalk',l+6.546,.075,1.392,.602,.932,1.111)
 block(l+6.546,.965,1.097,.641,.044,.055,0x1b4433)
 const left=l+8.41,right=w-.34,n=4,span=(right-left)/n
 for(let k=0;k<n;k++){
  if(k)column(f,left+span*k,.498)
  const a=left+span*(k+.5)
  shelf(f,a,span-.432,poster,pane)
  bookrack(f,a,.406,span-.561,1.055,.141,poster)
  ovalSign(f,a,1.864,k%2,poster)
 }
 column(f,right,.592)
 // Span all four bays with a continuous signboard set proud of the
 // pilaster caps (outermost face at 0.416 m), including the brass rule.
 const center=(right+left)/2,width=right-left-.854
 block(center,3.507,.406,width+.088,.518,.139,metal)
 poster(f,'hbs1',center,3.527,.483,width,.47)
 // Patio furnishings sit close to the curb, with a clear strip along
 // the shop side of the sidewalk for walkers and the entrance queue.
 for(let j=0;j<3;j++)cafe(f,l+7.656+2.11*j,4.171)
 for(const x of [l+6.482,l+8.608,l+10.76,l+12.99]){
  f.lathe(x,4.782,[[.143,.019],[.11,.071],[.024,.096],[.024,.827],[.046,.886],[.028,.921]],metal,7)
  if(x>l+12.9)continue
  const pos=i=>[x+2.153*i/8,.832-.211*sin(i*PI/8),4.782]
  for(let k=0;k<8;k++)beam(pos(k),pos(k+1),.011,metal,4)
 }
}
function grolier(B,f,poster,pane){
 const {w,block,panel,beam}=f
 shop(f)
 for(const x of [.384,3.576,5.721,9.084,11.329,w-.451])column(f,x,.647,x>11)
 for(const [x,width]of [[1.974,2.617],[7.401,2.826]]){
  shelf(f,x,width,poster,pane)
  bookrack(f,x,.532,width-.125,.537,.132,poster)
  poster(f,'flyer',x,1.12,.278,width-.223,1.81)
  panel(x,.188,.202,width,.272,metal,7)
 }
 for(const [x,width]of [[4.679,1.417],[10.171,1.395],[12.987,2.324]]){
  shelf(f,x,width,poster,pane)
  door(f,x,width-.056,.634)
  for(let j=0;j<4;j++)block(x,.001,.285+(3-j)*.219,width+.143,.154*(j+1),.262,stone,4)
  for(const q of [-1,1]){
   const a=x+q*width*.487
   beam([a,.218,.911],[a,1.062,.911],.021,metal)
   beam([a,1.062,.911],[a,1.52,.326],.024,metal)
  }
 }
 // Hanging notices and an old wrought-iron bracket on Plympton Street.
 blade(B,f,8.941,.804,1.091,.834,2.19,poster,'poetry')
 for(let n=0;n<3;n++){
  const point=t=>[8.954,3.512+sin(t)*.089,.557+n*.241+.096*cos(t)]
  for(let j=0;j<9;j++)beam(point(j*PI*2/9),point((j+1)*PI*2/9),.011,metal,4)
 }
 bracket(f,8.701)
 for(const q of [-1,1]){
  const x=12.979+q*1.381
  beam([x,2.008,.234],[x,2.006,.665],.041,metal)
  f.lathe(x,.633,[[.037,1.86],[.06,2.036],[.137,2.074],[.153,2.411,0xf8daa2,16],[.181,2.428],[.022,2.626]],metal,6)
 }
}
// Use the original light survey and the generic lamp collision posts.
// Each fluted pedestal carries a cast yoke, acorn finials and opal globes.
function lamps(B,wall,poster,scene){
 const dark=0x1c252b,steel=0x343a3d
 for(const [j,x,z]of [[1,-3380,-2056.1],[71,-3395.6,-2066.5]]){
  const {u,v}=wall[j],f=B.frame(x,z,u,v)
  const {lathe,block,beam}=f
  lathe(0,0,[[.231,.01],[.231,.128],[.19,.187],[.159,.799],[.167,.876],[.117,.948],[.075,1.212],[.067,4.312],
   [.123,4.359],[.12,4.429],[.18,4.591],[.18,4.729],[.09,4.741],[.09,4.84],[.004,4.926]],dark,10)
  block(0,4.54,0,1.21,.171,.134,dark)
  block(0,4.642,0,1.262,.078,.183,steel)
  for(const q of [-1,1]){
   const a=q*.503
   opal(scene,f.p(a,5.19,0),0xffdfa8,.64)
   beam([0,4.289,0],[a,4.659,0],.056,dark,7)
   lathe(a,0,[[.012,4.194],[.063,4.273],[.049,4.328],[.112,4.354],[.082,4.416],
    [.09,4.697],[.132,4.74],[.116,4.809],[.151,4.869],[.149,4.936],
    [.22,5.062,0xf1ecdd,16],[.233,5.213,0xfffbed,16],[.198,5.342,0xfffced,16],[.108,5.442,0xe8e6df,16],
    [.108,5.469,steel],[.061,5.492],[.016,5.609]],dark,10)
  }
  for(const y of [2.794,4.038])beam([-.968,y,.059],[.085,y,.059],.017,steel)
  for(const q of [-1,1])poster(f,'pennant',-.518,2.791,.059+.008*q,.808,1.244,.059+.008*q,q<0)
 }
}

export function bookrow(T,scene,buildings,catalog,mat){
 const id=1262,b=buildings[id],[[x,z,n],,,spans]=survey[id]
 if(!b?.handBuilt||b.p.length!==n||b.p[0][0]!==x||b.p[0][1]!==z)return
 const B=batch(T,mat),art=artwork(T,scene),glass=glazing(T,scene)
 const {poster}=art,{pane}=glass,wall={}
 for(const [j,X,Z,r,s]of spans){
  if(![1,71,72,74].includes(j))continue
  const w=hypot(r-X,s-Z),u=(r-X)/w,v=(s-Z)/w
  const f=wall[j]={...B.frame(X,Z,u,v),w,u,v}
  // Overlap the mapped sidewalk by a few centimetres. On the diagonal
  // frontages the survey otherwise leaves a strip of lawn at the doors.
  const panels=Math.ceil(w/1.24)
  for(let k=0;k<panels;k++){
   const l=k*w/panels,r=(k+1)*w/panels
   B.poly([f.p(l,.027,-.05),f.p(r,.027,-.05),f.p(r,.027,1.31),f.p(l,.027,1.31)],
    j===74?0xb26b50:0xc8bdb0,j===74?2:4,[0,0,.62,0,.62,.65,0,.65],[.48,.48,1,1])
  }
  upper(f,j,poster)
  if(j===1)bartley(B,f,poster,pane)
  else if(j===74)grolier(B,f,poster,pane)
  else books(B,f,poster,pane,j===72)
 }
 // Wrap the two short returns on either side of the corner block.
 for(const [i,j]of [[1,71],[72,74]]){
  const [X,,Z]=wall[i].p(wall[i].w,0,0),[a,,b]=wall[j].p(0,0,0)
  const w=hypot(a-X,b-Z),f=B.frame(X,Z,(a-X)/w,(b-Z)/w)
  column(f,w/2,w+.042,true)
  f.panel(w/2,4,.035,w,4,ash,4)
  for(let k=0;k<10;k++)f.block(w/2,4.02+k*.39,.088,w,.358,.135,stone,4)
  for(const y of [4.039,7.803,22.62])f.block(w/2,y,.166,w+.073,.202,.42,stone,4)
 }
 // The annex and main bookshop share a single destination. Put Bartley's
 // pin on the left end of its wing instead of the long book display.
 for(const row of catalog.rows){
  if(row[3]!==id)continue
  const [name]=row
  const entry=name==='Harvard Book Store'?[71,.07,10.99]:
   name.startsWith('Mr. Bartley')?[1,.03,8.477]:
   name==='Grolier Poetry Bookshop'?[74,5.741,11.298]:null
  if(!entry)continue
  const [j,l,r]=entry,{p}=wall[j],[a,,b]=p(l,0,0),[c,,d]=p(r,0,0)
  row.splice(4,4,a,b,c,d);row[10]='custom'
 }
 lamps(B,wall,poster,scene)
 scene.add(B.mesh('Mass Ave and Plympton Street • shopfronts and balconies'))
 art.finish();glass.finish()
}
