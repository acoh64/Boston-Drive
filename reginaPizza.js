// The original Regina, at Thacher and North Margin. All surfaces are local,
// including the tube lettering, counter, rendered menu and dining room.
import {batch,dice,nightGlass} from './architectural.js'
import {nightMix} from './nightState.js'
import {opal} from './lanterns.js'

const {sin,cos,PI,hypot}=Math
const tileRed=0xba2322,brick=0xad573e,pearl=0xf8efda,white=0xffffff
const brass=0xbe8843,iron=0x232124,coal=0x120f11,chrome=0xb3b3ab,stone=0xb59c83
function line(B,[x,z],[a,b]){
 const w=hypot(a-x,b-z)
 return {...B.frame(x,z,(a-x)/w,(b-z)/w),w}
}

const canopyWidth=5.687

// The blade, lettering, window signs and room share one page. Encode the
// lamp state separately so the printed enamel doesn't glow like a tube.
function artwork(T,scene){
 const page=document.createElement('canvas')
 const size=1024
 page.width=page.height=size
 const c=page.getContext('2d'),uv={},random=dice(1926)
 function tile(name,x,y,w,h,paint){
  const a=(x+2)/size,b=1-(y+h-2)/size,r=(x+w-2)/size,t=1-(y+2)/size
  uv[name]=[a,b,r,b,r,t,a,t]
  c.save();c.translate(x,y);c.beginPath();c.rect(1,1,w-2,h-2);c.clip()
  paint(w,h);c.restore()
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function bulb(x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=color;c.fill()
 }
 function pool(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'#ff460000')
  rect(x-r,y-r,r*2,r*2,g)
 }
 function text(s,x,y,w,h,color,font='bold 100px Arial'){
  c.save();c.textAlign='center';c.textBaseline='middle';c.font=font
  c.translate(x,y);c.scale(w/Math.max(1,c.measureText(s).width),h/72)
  c.fillStyle=color;c.fillText(s,0,3)
  c.restore()
 }
 function neon(color,draw){
  c.save();c.lineCap='round';c.lineJoin='round'
  for(const [width,paint,blur] of [[13,color,28],[6,color,9],[2.3,'#fff4c5',0]]){
   c.strokeStyle=paint;c.lineWidth=width;c.shadowBlur=blur;c.shadowColor=color
   c.beginPath();draw();c.stroke()
  }
  c.restore()
 }
 // Single-stroke script drawn in a 296 by 116 frame.
 function regina(x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w/296,h/116)
  neon(color,()=>{
   const M=(x,y)=>c.moveTo(x,y),L=(x,y)=>c.lineTo(x,y),C=(...p)=>c.bezierCurveTo(...p)
   M(10,81);L(29,18);M(12,29);C(18,2,97,5,63,36);C(53,44,30,47,21,46)
   C(80,42,36,99,83,70);C(135,38,93,21,83,56);C(71,91,104,80,123,59)
   C(147,26,159,46,148,57);C(121,95,100,64,145,40);M(159,39)
   L(138,97);C(124,123,88,100,139,83);C(185,67,181,48,188,43)
   M(188,43);C(153,101,205,74,219,40);M(195,19);L(194,20)
   M(220,40);L(205,75);C(228,34,251,24,237,57);C(225,84,249,80,260,56)
   C(280,25,292,41,276,58);C(248,93,238,53,278,40);M(287,39)
   C(275,60,258,93,290,66)
  })
  c.restore()
 }
 const cherry='#b1121c',pink='#ff3548',green='#15814d',paper='#fff2c9'
 const hand='italic bold 100px Georgia'
 tile('letters',0,0,216,796,(w,h)=>{
  rect(0,0,w,h,cherry)
  // Tube shapes use individual bends, preserving the narrow I.
  for(const [i,ch] of [...'PIZZA'].entries()){
   const y=18+155*i
   text(ch,113,y+69,ch==='I'?45:128,126,'#ffdfa9')
   c.save();c.translate(47,y)
   neon(pink,()=>{
    if(ch==='P'){
     c.moveTo(15,123);c.lineTo(15,5);c.lineTo(76,5)
     c.bezierCurveTo(121,5,121,69,76,69);c.lineTo(16,69)
    }else if(ch==='I'){c.moveTo(58,5);c.lineTo(58,123)}
    else if(ch==='Z'){
     c.moveTo(7,5);c.lineTo(111,5);c.lineTo(7,123);c.lineTo(111,123)
    }else{
     c.moveTo(5,123);c.lineTo(56,5);c.lineTo(111,123)
     c.moveTo(28,81);c.lineTo(89,81)
    }
   })
   c.restore()
  }
 })
 tile('beer',0,796,216,146,(w,h)=>{
  rect(0,0,w,h,cherry)
  c.shadowBlur=9;c.shadowColor='#48ff5d'
  text('BEER',108,36,156,48,'#6eff9f')
  text('& WINE',108,98,188,42,'#8dff99')
 })
 tile('blade',216,0,478,171,(w,h)=>{
  rect(0,0,w,h,cherry)
  regina(27,1,426,170,pink)
 })
 tile('neon',216,380,548,170,(w,h)=>{
  rect(0,0,w,h,'#211116')
  neon('#33dc76',()=>c.roundRect(12,11,w-24,h-22,17))
  regina(84,1,365,161,pink)
 })
 tile('bud',764,380,260,170,(w,h)=>{
  rect(0,0,w,h,'#1d1513')
  c.save();c.scale(.65,.65);c.translate(128,5)
  neon('#ff262f',()=>{
   c.moveTo(10,154);c.lineTo(63,14);c.moveTo(25,55)
   c.bezierCurveTo(70,-19,212,35,52,92)
   c.bezierCurveTo(169,37,129,170,10,154)
  })
  c.restore()
  text('KING OF BEERS',131,137,232,20,'#ffb491')
 })
 for(const [i,[a,b]] of [['Pizza','to Go'],['Pizzeria','Regina'],['Beer &','Wine']].entries()){
  tile('panel'+i,216+i*269,171,269,209,(w,h)=>{
   rect(0,0,w,h,'#b0191b')
   c.beginPath();c.moveTo(16,75)
   c.bezierCurveTo(6,47,66,18,132,18)
   c.bezierCurveTo(206,10,250,53,247,81)
   c.bezierCurveTo(270,99,255,176,202,174)
   c.bezierCurveTo(164,200,48,201,38,162)
   c.bezierCurveTo(9,162,4,104,16,75)
   c.fillStyle=paper;c.fill()
   c.save();c.translate(132,105);c.rotate(-.105)
   text(a,0,-32,i===0?146:205,52,'#bd1719',hand)
   text(b,0,33,i===0?174:194,50,green,hand)
   c.restore()
  })
 }
 tile('menu',694,0,191,171,(w,h)=>{
  rect(0,0,w,h,'#ffedce')
  text('Pizzeria Regina',94,15,165,13,'#bb1c24',hand)
  for(const x of [10,99]){
   rect(x,29,80,4,'#328756')
   for(let j=0;j<21;j++){
    const y=j*6+39
    rect(x,y,41+18*random(),2,'#673c29')
    rect(x+66,y,13,2,'#613721')
   }
  }
 })
 tile('no',885,0,139,171,(w,h)=>{
  rect(0,0,w,h,'#b62122')
  text('PLEASE',w/2,25,113,20,paper)
  for(const [j,s] of ['NO OUTSIDE','FOOD OR','DRINKS'].entries())text(s,w/2,62+j*31,114,17,paper)
 })
 for(const [i,num] of ['13','11½'].entries())tile('addr'+i,i*108,942,108,82,()=>{
  text(num,54,41,82,50,paper,'bold 100px Georgia')
 })
 // Painted back wall. Tables, shakers, lamps and pizza stands sit on
 // separate planes between the backdrop and the street glass.
 tile('room',216,550,808,339,(w,h)=>{
  rect(0,0,w,h,'#281916')
  for(let j=0;j<70;j++)rect(j*12,0,11,h,j%4?'#623017':'#4a2313')
  rect(0,0,w,74,'#af7856');rect(0,72,w,7,'#dd9950')
  for(let i=0;i<9;i++){
   const x=12+i*89
   for(let j=0;j<2;j++){
    const y=89+j*60
    rect(x,y,74,54,'#170f0d');rect(x+5,y+5,64,44,'#dbcaaa')
    rect(x+8,y+8,58,38,'#806558')
    for(let n=1;n<=3;n++){
     const b=x+3+n*15
     bulb(b,y+20+random()*3,6,8,n%2?'#ddc290':'#a6866e')
     rect(b-6,y+29,13,17,n%2?'#43312a':'#292322')
    }
   }
   rect(x,244,76,95,'#8e2323')
   rect(x,244,76,7,'#d87054')
  }
  for(const x of [104,402,684]){
   rect(x-3,0,5,98,'#30181a')
   pool(x,106,122,'#ffad34b1')
   bulb(x,100,32,21,'#ffac3c')
   bulb(x,111,32,8,'#fff9b5')
  }
 })
 tile('takeout',216,889,472,135,(w,h)=>{
  rect(0,0,w,h,'#321b12')
  for(let i=0;i<4;i++){
   for(let j=0;j<4+i%3;j++){
    const x=3+i*117+random()*9,y=h-19*(j+1)
    rect(x,y,104,18,'#dbc391');rect(x,y,104,4,'#ffefc3')
    text('REGINA',x+51,y+11,63,8,'#be2b26')
   }
  }
 })
 tile('wait',688,889,336,135,(w,h)=>{
  rect(0,0,w,h,'#130e11')
  text('PLEASE WAIT',168,38,292,35,'#fcf3da')
  text('TO BE SEATED',168,92,301,35,'#fcf3da')
 })
 const map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.41})
 mat.customProgramCacheKey=()=>'Regina enamel and tubing'
 mat.onBeforeCompile=s=>{
  s.uniforms.reginaNight=nightMix
  s.vertexShader='attribute float finishId; varying float artwork;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n artwork=finishId;')
  s.fragmentShader='uniform float reginaNight; varying float artwork;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float neon=max(diffuseColor.g,smoothstep(.46,.9,diffuseColor.r));
   float dim=artwork<.5?.45:artwork<1.5?.22+1.39*neon:1.11;
   diffuseColor.rgb*=mix(1.,dim,reginaNight);
  `)
 }
 const art=batch(T,mat)
 function show(f,key,x,y,d,w,h,lamp=0){
  const pt=(u,v)=>f.p(x+u*w/2,y+v*h,d)
  art.poly([pt(-1,0),pt(1,0),pt(1,1),pt(-1,1)],white,lamp,uv[key])
 }
 function finish(){
  const m=art.mesh('Regina • window art and two-sided neon')
  m.castShadow=m.receiveShadow=false
  scene.add(m)
 }
 return {show,finish}
}

// The city footprint samples a rounded corner with two chords. Sample the
// same turning arc more finely for the cornice, parapet and canopy fabric.
function bend(t,d=0){
 const a=t*PI*.5
 return [1490+(5.3+d)*sin(a),-1269+(4.8+d)*cos(a)]
}
function band(B,t0,t1,y,h,d,c){
 const q=(t,Y,D)=>{const [x,z]=bend(t,D);return [x,Y,z]}
 const n=Math.ceil(24*(t1-t0))
 for(let j=0;j<n;j++){
  const l=t0+(t1-t0)*j/n,r=t0+(t1-t0)*(j+1)/n
  B.poly([q(l,y,d),q(r,y,d),q(r,y+h,d),q(l,y+h,d)],c)
  for(const Y of [y,y+h])B.poly([q(l,Y,-.08),q(r,Y,-.08),q(r,Y,d),q(l,Y,d)],c)
 }
}
function masonry(B,f,y,h,offset=0){
 const w=f.w,u=offset/1.86,v=y/1.52,r=u+w/1.86,t=v+h/1.52
 B.poly([f.p(0,y,0),f.p(w,y,0),f.p(w,y+h,0),f.p(0,y+h,0)],brick,2,[u,v,r,v,r,t,u,t],[.82,.82,1,1])
}
function sash(f,x,y,depth=0){
 const {block,panel}=f
 const w=1.058,h=1.836
 panel(x,y-.025,.019+depth,w+.09,h+.05,coal)
 panel(x,y,.026+depth,w,h,iron)
 panel(x,y+.063,.039+depth,w-.126,h-.144,0xd6d3c9,8)
 for(const d of [-.498,.498])block(x+d,y,.043+depth,.072,h,.067,0x44342e)
 block(x,y+.85,.066+depth,w,.073,.052,0x45322c)
 block(x,y-.12,.072+depth,w+.211,.117,.228,stone,4)
 block(x,y+h,.014+depth,w+.234,.217,.183,0xab8772,4)
 block(x,y+h-.047,.072+depth,w+.101,.049,.084,0x312623)
}
function ironwork(f,top){
 const {block,beam}=f
 const L=6.29,R=11.24,m=(L+R)/2
 for(let j=0;j<3;j++){
  const y=4.075+j*3.04
  block(m,y-.09,.606,R-L,.109,1.208,iron)
  for(const a of [L,L+1.5,R-1.5,R]){
   beam([a,y-.743,.05],[a,y,1.11],.034,iron)
   beam([a,y,.05],[a,y,1.13],.034,iron)
  }
  for(const Y of [y+.13,y+.87,y+1.018]){
   block(m,Y,1.163,R-L,.038,.042,iron)
   for(const x of [L,R])block(x,Y,.605,.037,.038,1.143,iron)
  }
  for(let i=0;i<=29;i++)block(L+(R-L)*i/29,y,1.165,i%10?.018:.045,1.045,.036,iron)
  for(let i=0;i<=6;i++)for(const x of [L,R])block(x,y,.1+i*.153,.02,1.045,.024,iron)
  if(j<2){
   const a=j%2?R-.45:L+.45,step=j%2?-1:1
   for(const z of [.32,.96]){
    for(const v of [0,.58])beam([a,y+v,z],[a+step*3.16,y+v+3.04,z],v?.019:.041,iron)
   }
   for(let i=0;i<15;i++){
    const t=i/15
    block(a+step*3.16*t,y+3.04*t,.642,.247,.037,.671,iron)
    if(i%2===0)block(a+step*3.16*t,y+3.04*t,.96,.022,.583,.022,iron)
   }
  }
 }
 for(const x of [L+.42,L+1.014])block(x,10.16,.23,.041,top-9.61,.05,iron)
 for(let y=10.31;y<top+.49;y+=.32)block(L+.717,y,.227,.596,.033,.035,iron)
}

function shell(T,B,b){
 const p=b.p,top=b.h=13.866
 b.handBuilt=true
 const polygon=[...p.slice(0,3),...Array.from({length:25},(_,j)=>bend(j/24)),...p.slice(6)]
 const roof=polygon.map(q=>new T.Vector2(...q))
 for(const t of T.ShapeUtils.triangulateShape(roof,[]))
  B.poly(t.map(i=>[polygon[i][0],top,polygon[i][1]]),0x63594f)
 const walls=p.map((q,i)=>line(B,q,p[(i+1)%p.length]))
 const front=walls[2],side=walls[5]
 const cornice=[[3.51,.082,.09,0x503329],[3.602,.125,.141,0xbf9878],
  [top-.53,.154,.127,0x6f3828],[top-.388,.183,.196,0x874632],[top-.215,.117,.233,0x452f28],
  [top-.103,.145,.32,0x95513a],[top+.022,.076,.343,0x73605a]]
 for(const [j,f] of walls.entries()){
  if(j===3||j===4)continue
  const primary=j===2||j===5
  const base=primary?3.505:-.32
  masonry(B,f,base,top-base)
  for(const [y,h,d,c] of cornice)if(primary||y>top-.12)f.block(f.w/2,y,d/2-.027,f.w+.023,h,d+.054,c)
  if(primary){
   for(let a=.22;a<f.w;a+=.263)f.block(a,top-.633,.069,.131,.122,.152,0x8f4a36)
  }
 }
 let offset=front.w
 for(let j=0;j<24;j++){
  const f=line(B,bend(j/24),bend((j+1)/24))
  masonry(B,f,3.505,top-3.505,offset);offset+=f.w
  f.block(f.w/2,top-.633,.069,.131,.122,.152,0x8f4a36)
 }
 for(const spec of cornice)band(B,0,1,...spec)
 for(let j=0;j<3;j++){
  const y=4.235+j*3.04
  for(const x of [1.29,3.34,5.32,7.28,10.12,13.36])sash(front,x,y)
  for(const x of [1.554,4.026,6.569,9.059])sash(side,x,y)
  for(const t of [.166,.5,.834]){
   const f=line(B,bend(t-.07),bend(t+.07))
   sash(f,f.w/2,y,.042)
  }
 }
 ironwork(front,top)
 for(const [x,z,w,h] of [[1483,-1270,2.34,1.06],[1486,-1272,.88,1.43],[1491,-1274,.87,1.19]]){
  const f=B.frame(x,z)
  f.block(0,top,0,w,h,1.25,0x753f33,2)
  f.block(0,top+h,0,w+.142,.116,1.407,stone,4)
  f.lathe(0,0,[[.2,top+h],[.2,top+h+.56],[.31,top+h+.61],[.01,top+h+.68]],chrome,10)
 }
 return {front,side}
}

function glass(T,scene){
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.14,depthWrite:false})
 mat.customProgramCacheKey=()=>'Regina plate glass'
 mat.onBeforeCompile=s=>{
  const vary='varying vec3 platePosition,plateNormal;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n platePosition=position;plateNormal=normal;')
  s.fragmentShader=vary+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 eye=normalize(platePosition-cameraPosition),n=normalize(plateNormal);
   vec3 ray=reflect(eye,n);
   float above=smoothstep(.26,.29,ray.y+.05*sin(22.*floor(8.*ray.x+14.*ray.z)));
   vec2 panes=fract(vec2(ray.x-ray.z,ray.y)*vec2(12.,15.));
   float glass=step(.48,panes.x)*step(.36,panes.y);
   diffuseColor.rgb=mix(vec3(.14,.108,.085)+vec3(.11,.19,.28)*glass,vec3(.48,.56,.67),above);
   diffuseColor.a+=.43*pow(1.-clamp(abs(dot(eye,n)),0.,1.),2.);
  `)
 }
 nightGlass(mat)
 const glass=batch(T,mat)
 return {
  pane(f,x,y,d,w,h){glass.poly([f.p(x-w/2,y,d),f.p(x+w/2,y,d),f.p(x+w/2,y+h,d),f.p(x-w/2,y+h,d)],white)},
  finish(){
   const sheet=glass.mesh('Regina • street reflections')
   sheet.castShadow=sheet.receiveShadow=false
   scene.add(sheet)
  }
 }
}

// A projecting steel bracket carries a two-sided cabinet. The crowning
// horizontal tablet is wider than the shaft, with a pointed skirt below.
function blade({B,show,scene}){
 const f=line(B,bend(.36),bend(.36,2.02))
 const x=1.071
 for(const y of [3.886,6.38]){
  f.block(.013,y-.188,0,.092,.381,.52,iron)
  f.block(x*.57,y,0,x+.14,.098,.085,iron)
  f.beam([.021,y+.413,0],[.77,y+.062,0],.042,iron)
 }
 const pieces=[['blade',1.856,6.072,.653],['letters',.754,3.963,2.111],['beer',.754,3.481,.483]]
 for(const [key,w,y,h] of pieces){
  f.block(x,y-.022,0,w+.077,h+.04,.243,iron)
  for(const s of [-1,1]){
   const face=s===1?f:line(B,bend(.36,2*x),bend(.36,0))
   show(face,key,x,y,.126,w,h,1)
   for(const side of [-1,1])face.block(x+side*(w*.5+.01),y,.128,.021,h,.025,0x9b3d33)
  }
 }
 for(const s of [-.118,.118])B.poly([f.p(x-.387,3.485,s),f.p(x+.387,3.485,s),f.p(x,3.292,s)],0x71121b)
 f.block(x,3.479,0,.82,.042,.238,0x942724)
 opal(scene,f.p(x,6.385,.068),0xff2335,.27)
 opal(scene,f.p(x,4.837,.064),0xff3118,.17)
 opal(scene,f.p(x,3.659,.064),0x4bff8b,.13)
}

function awning({B},front){
 // Span the tangent and curve with one continuous scalloped hem. Each
 // seam follows the cloth up to the wall instead of fanning from a point.
 function edge(t,y,d){
  if(t<0)return front.p(front.w+t*canopyWidth,y,d)
  const [x,z]=bend(t,d)
  return [x,y,z]
 }
 const colors=[0xffe990,0xe03231,0x6dbd83,0xffc28b]
 for(let i=-18;i<25;i++){
  const lo=i/(i<0?18:25),delta=1/(i<0?18:25)
  const p=(f,y,d)=>edge(lo+delta*f,y,d)
  const fabric=i%2?0xc91f25:0xc21e23
  B.poly([p(0,2.863,1.21),p(1,2.863,1.21),p(1,3.409,.0),p(0,3.409,.0)],fabric)
  B.poly([p(0,2.835,1.219),p(1,2.835,1.219),p(1,2.868,1.219),p(0,2.868,1.219)],pearl)
  const scallop=f=>2.697-.119*sin(PI*f)
  for(let j=0;j<6;j++){
   const a=j/6,b=(j+1)/6,Y=scallop(a),Z=scallop(b)
   B.poly([p(a,Y,1.211),p(b,Z,1.211),p(b,2.86,1.211),p(a,2.86,1.211)],fabric)
   B.poly([p(a,Y,1.216),p(b,Z,1.216),p(b,Z+.019,1.216),p(a,Y+.019,1.216)],pearl)
  }
  const [x,,z]=p(.5,0,1.202)
  const f=B.frame(x,z)
  f.lathe(0,0,[[.004,2.445],[.032,2.471],[.024,2.518],[.014,2.535]],colors[(i+20)%4],6,16)
  f.block(0,2.518,0,.031,.075,.031,coal)
  if(i%3===0){
   const a=p(0,2.775,.017),b=p(0,2.826,1.202),c=p(0,3.38,.013)
   for(const q of [a,c])f.beam([q[0]-x,q[1],q[2]-z],[b[0]-x,b[1],b[2]-z],.016,iron)
  }
 }
 for(const t of [-1,1])B.poly([edge(t,2.676,1.21),edge(t,2.676,0),edge(t,3.409,0),edge(t,2.863,1.21)],tileRed)
}

function dining(A,f,x,w){
 const {show,pane,scene}=A
 const {block,panel}=f
 block(x,-.21,-.17,w,1.144,.341,tileRed)
 block(x,.904,.012,w,.079,.246,stone,4)
 block(x,2.786,-.487,w,.731,1.089,brick,2)
 block(x,2.718,.031,w,.072,.147,iron)
 block(x,.692,-.568,w,.074,1.111,0x492915)
 for(const s of [-1,1])block(x+s*(w/2-.092),.695,-.515,.185,2.107,1.152,iron)
 const n=3,span=(w-.339)/n
 for(let i=0;i<n;i++){
  const a=x+(i-(n-1)*.5)*span
  pane(f,a,.962,.028,span,1.804)
  for(const s of [-1,1])block(a+s*(span/2-.013),.947,.04,.041,1.799,.1,coal)
  block(a,2.54,.035,span,.037,.102,iron)
  show(f,'panel'+i,a,.143,.032,span-.031,.748)
  for(const s of [-1,1])block(a+s*span*.5,.147,.047,.032,.747,.054,0x842023)
  f.lathe(a,-.58,[[.15,2.203],[.06,2.274],[.012,2.289],[.011,2.774]],0x61412e,9)
  f.lathe(a,-.58,[[.01,2.15],[.063,2.171],[.07,2.208]],0xffb961,9,16)
 }
 show(f,'takeout',x+span,1.028,-.85,1.182,.352,2)
 show(f,'neon',x,1.523,-.037,1.596,.53,1)
 show(f,'bud',x-span,1.591,-.029,.851,.537,1)
 show(f,'no',x+.307,1.082,.064,.214,.263)
 show(f,'wait',x-.351,1.135,.064,.517,.225)
 for(let j=0;j<24;j++){
  const edge=(k,inset)=>{
   const a=k*PI/24
   return f.p(x+(w/2-.23-inset)*cos(a),1.37+(1.086-inset)*sin(a),-.022)
  }
  A.B.poly([edge(j,0),edge(j+1,0),edge(j+1,.021),edge(j,.021)],0x62cafa,16)
 }
 opal(scene,f.p(x,1.741,-.033),0xfb371a,.072)
}

function entry({B,show,pane,scene}){
 const a=.225,b=.534
 const f=line(B,bend(a),bend(b)),{block}=f,x=f.w/2
 const edge=line(B,bend(0),bend(a))
 masonry(B,edge,-.173,3.69)
 const menu=edge.w*.55
 edge.block(menu,1.059,.069,.975,.878,.172,iron)
 show(edge,'menu',menu,1.113,.163,.883,.774,2)
 edge.block(menu,1.895,.118,.97,.051,.22,0xffebad,16)
 for(const s of [-1,1]){
  const X=x+s*(x-.133)
  block(X,-.17,-.532,.272,3.57,1.281,brick,2)
  block(X,.02,.111,.324,.31,.21,stone,4)
  block(x+s*.624,.508,-.85,.094,2.202,.179,0x473025)
 }
 block(x,2.769,-.505,f.w,.811,1.293,brick,2)
 block(x,.382,-1.034,f.w,2.458,.123,0x381e16)
 for(let j=0;j<3;j++)block(x,-.031+.141*j,.195-.334*j,f.w-.426,.199,.343,0xc9b8a2,4)
 block(x,.185,-.79,f.w-.426,.274,.452,stone,4)
 block(x,.46,-.889,1.152,2.278,.126,0x631c13)
 f.panel(x,.887,-.813,.911,1.674,0x222121)
 show(f,'room',x,.91,-.796,.881,1.633,2)
 pane(f,x,.87,-.768,.915,1.701)
 show(f,'wait',x,1.637,-.729,.61,.248)
 block(x,2.317,-.727,.48,.205,.019,iron)
 show(f,'addr1',x,2.326,-.715,.373,.184,2)
 for(const y of [1.199,1.752])block(x-.401,y,-.756,.056,.031,.108,brass)
 f.beam([x-.401,1.216,-.71],[x-.401,1.752,-.71],.019,brass)
 block(x,2.736,-.25,.333,.042,.237,0xffdf91,16)
 opal(scene,f.p(x,2.685,-.25),0xffc161,.44)
 for(const s of [-1,1]){
  const X=x+s*(x-.327)
  f.beam([X,.064,.338],[X,1.061,.338],.021,iron)
  f.beam([X,1.061,.338],[X,1.483,-.69],.023,iron)
 }
 for(let i=0;i<12;i++)masonry(B,line(B,bend(b+(1-b)*i/12),bend(b+(1-b)*(i+1)/12)),-.21,3.734,i*.287)
}

// North Margin has individually framed and partly frosted windows.
function lowerWindow(f,x,d=0){
 const {block,panel}=f
 block(x,.525,d+.044,1.393,2.37,.104,0x42291d)
 panel(x,.604,d+.101,1.181,2.168,0xebe2bd,11)
 panel(x,.603,d+.109,1.181,.837,0xc1baab,4)
 for(const y of [1.44,2.208])block(x,y,d+.119,1.232,.067,.055,0x412319)
 for(const s of [-1,1])block(x+s*.616,.563,d+.108,.062,2.247,.084,0x59301c)
 block(x,.507,d+.121,1.509,.124,.245,stone,4)
 block(x,2.873,d+.116,1.46,.163,.21,0x9b745d,4)
}

function neighbors(B,front,side){
 const edge=front.w-canopyWidth
 const f={...front,w:edge}
 masonry(B,f,-.192,3.711)
 for(const a of [1.286,3.616,6.125])lowerWindow(f,a)
 const a=edge-1.244
 f.block(a,.058,.033,1.691,2.737,.163,0x562c24)
 f.block(a,.112,.132,1.309,2.33,.052,0x174237)
 f.panel(a,1.131,.164,1.047,1.167,0xa79a8b,11)
 for(let j=0;j<18;j++){
  const p=(i,r)=>f.p(a+r*cos(i*PI/18),2.406+r*sin(i*PI/18),.156)
  B.poly([p(j,.93),p(j+1,.93),p(j+1,.71),p(j,.71)],j%2?0x844034:0x9b4932)
  B.poly([p(j,.71),p(j+1,.71),p(j+1,0)],0x1b201f)
 }
 for(const s of [-1,1])f.block(a+s*.271,.222,.17,.42,.783,.035,0x10342a)
 f.block(a+.516,1.063,.204,.071,.166,.116,brass)
 f.block(a,.019,.142,1.68,.108,.465,stone,4)
 for(const i of [2.39,7.302]){
  f.beam([i,.015,.073],[i,3.587,.073],.051,iron)
  for(const y of [.55,2.176])f.block(i,y,.072,.205,.047,.123,chrome)
 }
 masonry(B,side,-.32,3.85)
 for(const x of [1.52,3.988,6.546])lowerWindow(side,x)
 side.block(9.099,.053,.013,1.374,2.751,.139,0x2a201b)
 side.panel(9.099,.132,.088,1.217,2.495,0x653526,10)
 side.block(8.592,1.123,.104,.094,.18,.116,brass)
 side.block(9.099,.018,.134,1.541,.114,.385,stone,4)
 for(const t of [.653,.875]){
  const q=line(B,bend(t-.072),bend(t+.072))
  lowerWindow(q,q.w/2,.033)
 }
 return {f,a}
}

export function reginaPizza(T,scene,buildings,catalog,mat){
 const id=11317,b=buildings[id],points=b?.p
 if(points?.length!==10||points[0][0]!==1480.3||points[0][1]!==-1274.7||
    points[3][0]!==1490||points[5][1]!==-1269)return
 const row=catalog.rows.find(r=>r[3]===id)
 if(row){
  row[2]='11½'
  // The old generic shop faced only North Margin. Use the actual
  // Thacher frontage for street lights, search and the navigation pin.
  row.splice(4,8,1484.34,-1264.02,1490,-1264.2,-1,'Thacher Street','custom',[1491.45,-1255.98])
 }
 const B=batch(T,mat),art=artwork(T,scene),windows=glass(T,scene)
 const A={scene,B,show:art.show,pane:windows.pane}
 const {front,side}=shell(T,B,b)
 const {f,a}=neighbors(B,front,side)
 art.show(f,'addr0',a,2.454,.181,.399,.223)
 dining(A,front,front.w-canopyWidth/2,canopyWidth)
 entry(A)
 awning(A,front)
 blade(A)
 scene.add(B.mesh('Pizzeria Regina • Thacher and North Margin'))
 art.finish();windows.finish()
}
