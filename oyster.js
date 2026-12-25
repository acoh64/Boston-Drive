// Blackstone Block. The walls follow the bent Union and Marshall Street edges.
// All inscriptions, glazing and small signs are painted once on a shared atlas.
import {nightMix} from './nightState.js'
import {batch,dice} from './architectural.js'

const {sin,cos,PI,hypot,round,max}=Math
const ink=0x231e21,brown=0x463232,cream=0xf5e5bc,clay=0xab5544,brass=0xc99e59
const iron=0x212328,canvas=0x74433c,sand=0xc0b4a0,pewter=0x5e5d58
const white=0xffffff
function line(B,[x,z],[X,Z]){
 const w=hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w
 return {...B.frame(x,z,u,v),w,u,v}
}
function art(T,scene){
 const page=document.createElement('canvas')
 page.width=2048;page.height=1024
 const c=page.getContext('2d'),map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.37})
 material.userData.nightProvided=true
 material.onBeforeCompile=s=>{
  s.uniforms.uWindowNight=nightMix
  const common='varying vec3 pointUnion,paneNormal; varying float isGlass;\n'
  s.vertexShader=common+'attribute float finishId;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   pointUnion=position;paneNormal=normal;
   isGlass=finishId;
  `)
  s.fragmentShader='uniform float uWindowNight;\n'+common+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   if(isGlass>.5){
    vec3 n=normalize(paneNormal);
    vec3 r=reflect(normalize(pointUnion-cameraPosition),n);
    float horizon=smoothstep(-.13,.17,r.y);
    float xx=pointUnion.x*.22+pointUnion.z*.08+r.x*4.+r.z*4.;
    float skyline=step(r.y,.11+.14*sin(floor(xx)*12.));
    float fresnel=pow(1.-abs(dot(r,n)),3.);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.21,1.01,.86),uWindowNight);
    diffuseColor.rgb+=vec3(.24,.32,.37)*(1.-.94*uWindowNight)*(.035+horizon*.25+.19*fresnel)*(1.-.79*skyline);
   }
  `)
 }
 const S=batch(T,material)
 function tile(X,Y,W,H,paint,glass=false){
  c.save();c.translate(X,Y);c.beginPath();c.rect(0,0,W,H);c.clip()
  paint(W,H);c.restore()
  const u=(X+1)/2048,v=(X+W-1)/2048,b=1-(Y+H-1)/1024,a=1-(Y+1)/1024
  return (f,x,y,d,w,h,tint=white)=>{
   const l=x-w/2,r=x+w/2
   S.poly([f.p(l,y,d),f.p(r,y,d),f.p(r,y+h,d),f.p(l,y+h,d)],tint,+glass,[u,b,v,b,v,a,u,a])
  }
 }
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const oval=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()}
 function letter(text,x,y,w,h,color,face='bold 90px Georgia'){
  c.save();c.translate(x,y)
  c.textAlign='center';c.textBaseline='middle';c.font=face
  c.scale(w/max(1,c.measureText(text).width),h/69)
  const raised=color==='gold'
  if(raised){
   const gold=c.createLinearGradient(0,-34,0,31)
   gold.addColorStop(0,'#fff0af');gold.addColorStop(.46,'#ecc178');gold.addColorStop(.51,'#ffeac1');gold.addColorStop(1,'#c19457')
   c.fillStyle='#100e0e';c.fillText(text,3,9)
   c.fillStyle='#96713c';c.fillText(text,1,6)
   color=gold
  }
  c.fillStyle=color;c.fillText(text,0,4);c.restore()
 }
 const oyster=tile(0,0,480,608,(w,h)=>{
  rect(0,0,w,h,'#231b1b');c.strokeStyle='#458476';c.lineWidth=3;c.strokeRect(12,13,w-24,h-26)
  for(const [s,y,l,k] of [['ye olde',71,268,49],['UNION',186,380,101],['OYSTER',304,413,101],['HOUSE',422,385,101],['est.1826',540,286,50]])letter(s,240,y,l,k,'gold')
 })
 const bell=tile(486,0,448,608,(w,h)=>{
  const rand=dice(3182)
  function outline(t){
   c.beginPath();c.moveTo(t,h-t);c.lineTo(t,224)
   c.arc(224,224,224-t,PI,2*PI)
   c.lineTo(w-t,h-t);c.closePath()
  }
  outline(0);c.clip()
  rect(0,0,w,h,'#3c2724')
  for(let i=0;i<800;i++)rect(rand()*448,rand()*608,rand()*4,rand()*68,'#f8d4970e')
  c.strokeStyle='#af7742';c.lineWidth=4;outline(12);c.stroke()
  for(const [i,s] of [...'BELL IN HAND'].entries()){
   if(s===' ')continue
   const a=(i-5.5)*.225
   c.save();c.translate(224+173*sin(a),224-173*cos(a));c.rotate(a)
   letter(s,0,0,s==='I'?14:33,i===5||i===6?29:48,'gold')
   c.restore()
  }
  oval(224,278,137,134,'#241716');oval(224,278,130,126,'#654133')
  c.save();c.translate(220,286);c.rotate(.65)
  rect(-11,-8,22,117,'#201716')
  oval(0,104,13,17,'#bc8c51')
  for(let i=0;i<91;i++){
   let r=34+i*i*.005
   rect(-r,-104+i,2*r,1.9,i%34<3?'#83532c':'#e6ae38')
   rect(-.51*r,-104+i,.29*r,1.65,'#ffed8f')
  }
  oval(0,-14,83,13,'#ffd772');oval(0,-12,73,8,'#915425')
  rect(-59,31,51,79,'#1c2937');rect(-59,26,51,27,'#d2d1c9')
  for(let i=0;i<4;i++){
   oval(-4,9+i*12,31,9,'#857669');oval(-4,8+i*12,30,7,'#ffefcb')
  }
  c.restore()
  letter('TAVERN',224,458,280,48,'gold')
  letter('A.D. 1795',224,546,272,38,'gold')
 })
 let band=0
 function title(s,col='gold',face){
  const i=band++
  return tile(i%2*1024,618+Math.floor(i/2)*50,1016,47,(w,h)=>letter(s,w/2,h/2,w-24,h-9,col,face))
 }
 const coffee=dice(89)
 const glass=Array.from({length:3},(_,k)=>tile(942+362*k,0,352,353,(w,h)=>{
  const glow=c.createLinearGradient(0,0,0,h)
  glow.addColorStop(0,'#231617');glow.addColorStop(.52,k===0?'#995832':'#4a3025');glow.addColorStop(1,'#2a2122')
  rect(0,0,w,h,glow)
  // The seafood dining rooms have three different back walls. Coordinate
  // broad features with the fine wooden grids on the real windows.
  if(k===0){
   rect(44,79,259,146,'#432219');rect(51,85,245,134,'#e6bb77')
   rect(58,92,231,120,'#668485');rect(58,177,231,35,'#1f4147')
   oval(240,122,16,16,'#fbd693')
   for(const x of [133,183]){
    rect(x,101,4,88,'#39251c')
    c.fillStyle='#fff1c7';c.beginPath();c.moveTo(x+7,106);c.lineTo(x+7,167)
    c.lineTo(x+56,167);c.closePath();c.fill()
   }
   oval(162,180,82,10,'#412423')
   for(let i=0;i<13;i++)rect(61+coffee()*187,189+coffee()*20,25,2,'#afc6b8')
  }else if(k===1){
   for(let i=0;i<4;i++){
    const x=7+i*87
    rect(x,75,74,153,'#573321');rect(x+4,80,66,143,'#927451')
    rect(x+10,86,54,131,'#eee0bf')
    rect(x+13,91,48,59,['#844321','#446460','#aa6743','#673327'][i])
    for(let j=0;j<6;j++)rect(x+16,160+j*8,38-j%2*8,2,'#8e675b')
   }
  }else{
   rect(0,76,w,151,'#183e43')
   for(let i=0;i<6;i++)rect(0,83+i*25,w,2,'#88afae')
   oval(184,137,133,64,'#fcf0d4');oval(184,137,124,58,'#24171b')
   letter('OYSTERS',184,138,214,40,'#ff9660')
  }
  for(let i=0;i<29;i++){
   const x=10+coffee()*331,h=7+coffee()*23
   rect(x,216-h,6,h,['#b67938','#d1b37c','#484829','#676b51'][i%4]);rect(x+2,211-h,2,6,'#ce9658')
  }
  rect(0,216,w,6,'#160f0a');rect(0,223,w,13,'#784229')
  for(let i=0;i<4;i++){
   const x=17+i*104
   rect(x,253,52,95,'#211719');rect(x+3,259,44,12,'#ad6937')
   oval(x+18,273,42,10,'#73452f');oval(x+18,269,42,8,'#dbba8c')
  }
  for(let j=0;j<(k===0?2:1);j++){
   const x=[42+j*246,166,289][k],y=[67,54,97][k]
   const halo=c.createRadialGradient(x,y,2,x,y,86)
   halo.addColorStop(0,'#fff6a6');halo.addColorStop(.21,'#ffab3bab');halo.addColorStop(1,'#ff872500')
   rect(x-90,y-90,180,180,halo);rect(x-1,0,2,y,'#292022')
   oval(x,y,16,10,'#fff1a8');rect(x-17,y-7,34,6,'#8e5125')
  }
  for(let i=0;i<5;i++)rect(i*87-11,0,24,344,'#2e454520')
  if(k===1)for(let i=0;i<12;i++)rect(0,i*6,352,3,'#f5cd8696')
  // Ivory scallops below the top windows.
  rect(0,0,w,28,'#d2bc93')
  for(let j=0;j<=11;j++)oval(j*34,28,17,13,'#ead4ac')
  for(let j=0;j<20;j++)rect(0,j*6,352,6,'rgba(18,12,8,'+(.53-j*.025)+')')
 },true))
 // Reuse the empty corner of the atlas for a darker wood-and-brass bar.
 // Different angles see the bottle shelves, a live music board, lanterns
 // behind the banquettes, or the back bar with its row of brass taps.
 const tavern=Array.from({length:4},(_,k)=>tile(1334+k*178,366,174,244,(w,h)=>{
  rect(0,0,w,h,'#111b20')
  for(let i=0;i<13;i++)rect(0,i*18,w,15,i%2?'#352626':'#432e24')
  rect(0,52,w,126,'#102729')
  if(k===0||k===3){
   for(let i=0;i<(k===0?3:2);i++){
    const y=64+i*34
    rect(0,y+26,w,6,'#ad7d43')
    for(let j=0;j<13;j++){
     const x=j*14-3,H=coffee()*9+10,C=['#739788','#995937','#c09856','#8b3034','#327965'][Math.floor(coffee()*5)]
     rect(x,y+26-H,11,H,C);rect(x+3,y+20-H,5,9,C)
     rect(x,y+14,11,8,'#cbbb87')
    }
   }
   if(k===3)for(let j=0;j<6;j++){
    const x=15+j*29
    rect(x,125,6,57,'#c58c40');rect(x,132,2,50,'#fbe3a4')
    oval(x+3,124,7,12,j%2?'#dd7447':'#f7dfa3')
   }
  }else if(k===1){
   rect(13,70,148,97,'#a87540');rect(18,75,138,87,'#12212b')
   letter('LIVE',87,94,68,18,'#f4e3ab')
   letter('MUSIC',87,122,96,20,'#e38958')
   letter('★  ★  ★',87,147,66,10,'#f1df9d')
  }else{
   for(let i=0;i<4;i++){
    const x=23+i*43
    rect(x-11,82,22,74,'#502d24')
    oval(x,105,11,12,'#cfb68e')
    rect(x-9,123,18,23,'#9d744e')
   }
   rect(0,141,w,48,'#713132')
   for(let i=0;i<10;i++)rect(i*19,146,3,34,'#44252a')
  }
  rect(0,176,w,8,'#b6814b');rect(0,185,w,59,'#211d1b')
  for(let i=0;i<3;i++){
   const x=6+i*66
   oval(x+17,202,22,5,'#754336')
   rect(x+1,205,4,40,'#49372b');rect(x+28,205,4,40,'#49372b')
  }
  for(let i=0;i<(k%2===0?2:1);i++){
   const x=k===1?87:32+i*112,y=k===2?95:46
   const halo=c.createRadialGradient(x,y,2,x,y,58)
   halo.addColorStop(0,'#fff7b7');halo.addColorStop(.26,'#e49037ad');halo.addColorStop(1,'#ca7c3200')
   rect(x-58,y-58,116,116,halo)
   rect(x-1,0,2,y,'#17181b')
   oval(x,y,10,8,'#ffd8a2');oval(x,y-7,18,5,'#237463')
   rect(x-15,y-8,30,3,'#bd945a')
  }
 },true))
 const card=tile(942,366,184,244,(w,h)=>{
  rect(0,0,w,h,'#efe5cb')
  letter('UNION',92,29,124,21,'#7f3b2e')
  letter('OYSTER HOUSE',92,51,152,13,'#64382b')
  for(let i=0;i<13;i++)for(const x of [14,96])rect(x,73+i*12,47+18*coffee(),i%4===0?6:3,'#5a4536')
 })
 const chalk=tile(1132,366,196,244,(w,h)=>{
  rect(0,0,w,h,'#203332')
  for(const [str,y,size,color] of [['The Bell',34,30,'#fff3d8'],['IN HAND',71,24,'#f1c179'],['TAVERN',111,26,'#fff3d8'],['★  ★  ★',155,18,'#bc9972'],['LIVE MUSIC',202,23,'#f0d492']])letter(str,98,y,153,size,color)
 })
 return {oyster,bell,glass,tavern,pane:0,card,chalk,title,finish(){
  const m=S.mesh('Blackstone Block • painted signs and tavern glass')
  m.castShadow=m.receiveShadow=false;scene.add(m)
 }}
}

function edge(B,f,x,d,dir=1){
 const [X,,Z]=f.p(x,0,d)
 return B.frame(X,Z,-f.v*dir,f.u*dir)
}
function shell(T,B,b,h,c,fronts){
 b.handBuilt=true
 const p=b.p
 const frames=p.map((pt,i)=>line(B,pt,p[(i+1)%p.length]))
 for(const [i,f] of frames.entries()){
  f.panel(f.w/2,-.17,0,f.w,h+.17,c,2)
  if(fronts.includes(i))continue
  if(f.w>3)for(let j=0,n=round(f.w/3.1);j<n;j++){
   for(let y=1.12;y<h-1.7;y+=3.06)sash(f,f.w*(j+.5)/n,y,1.13,1.73,0x644438,1,2)
  }
  f.block(f.w/2,h-.14,.05,f.w,.14,.18,pewter)
 }
 const roof=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
 for(const face of roof)B.poly(face.map(i=>[p[i][0],h,p[i][1]]),0x524a46)
 return frames
}
function sash(f,x,y,w,h,c,cols,rows,d=.01){
 f.panel(x,y-.06,d,w+.13,h+.14,0x38292a)
 f.panel(x,y,d+.01,w,h,white,11)
 for(const dx of [-1,1])f.block(x+dx*w/2,y-.03,d+.05,.067,h+.06,.085,c)
 for(let i=1;i<cols;i++)f.panel(x+w*(i/cols-.5),y,d+.061,.023,h,c)
 for(let i=1;i<rows;i++)f.panel(x,y+h*i/rows-.015,d+.065,w,i===rows/2?.052:.023,c)
 f.block(x,y-.08,d+.058,w+.175,.1,.156,c)
 f.block(x,y+h-.03,d+.054,w+.12,.08,.108,c)
}
function shade(B,f,x,top,w,drop,depth,n){
 const a=x-w/2,b=x+w/2,d=.095,z=d+depth,y=top-drop
 B.poly([f.p(a,top,d),f.p(b,top,d),f.p(b,y,z),f.p(a,y,z)],canvas,4,[0,0,w/1.2,0,w/1.2,1,0,1],[.8,.8,1.12,1.12])
 for(const X of [a,b])B.poly([f.p(X,top,d),f.p(X,y,d),f.p(X,y,z)],0x54322a)
 for(let j=0;j<n;j++){
  const m=a+w*j/n,k=w/n
  for(let l=0;l<5;l++){
   const hem=i=>f.p(m+k*i/5,y-.102-.065*sin(i*PI/5),z)
   B.poly([f.p(m+k*l/5,y,z),f.p(m+k*(l+1)/5,y,z),hem(l+1),hem(l)],canvas,0,null,[1,.92,.65,.7])
  }
 }
 for(const s of [a+.05,b-.05])f.beam([s,y,d],[s,y,z],.014,iron)
}
function lantern(f,x,y){
 let prev=[x,y,.07]
 for(let i=0;i<=8;i++){
  const next=[x,y+.23*sin(i*PI/8),.09+.61*i/8]
  f.beam(prev,next,.022,iron);prev=next
 }
 f.lathe(x,.7,[[0,y],[.055,y-.08],[.063,y-.165],[.189,y-.265],[.195,y-.29],[0,y-.29,0xffe39b,16]],iron,10)
}
function rail(f,a,b,y,d,h){
 const n=round((b-a)/.163)
 for(let i=0;i<=n;i++)f.beam([a+(b-a)*i/n,y,d],[a+(b-a)*i/n,y+h,d],.015,iron,4)
 for(const z of [y+.085,y+h])f.beam([a,z,d],[b,z,d],.024,iron)
}
function panes(A,f,x,w,y,h,n,m,d=.034,oak=brown,menus=false){
 A.glass[A.pane++%A.glass.length](f,x,y,d,w,h)
 for(let j=0;j<=n;j++){
  const X=x+w*(j/n-.5)
  f.block(X,y,d+.055,j===0||j===n?.079:.038,h,.097,oak)
  if(j<n&&menus)A.card(f,X+w/n*.48,y+.043,d+.01,w/n*.56,h/m*.81,j%2?0x977d62:0xebe2d5)
 }
 for(let j=0;j<=m;j++)f.block(x,y+h*j/m-.026,d+.064,w,.052,.107,oak)
}
function door(A,f,x,w){
 const h=2.38
 f.block(x,.025,.1,w+.22,.073,.57,sand,4)
 f.panel(x,.105,.027,w,h,brown)
 panes(A,f,x,w*.72,.62,1.59,2,1)
 for(const s of [-1,1]){
  f.block(x+s*w/2,.075,.139,.108,h,.278,ink)
  f.block(x+s*w*.19,.135,.073,w*.323,.413,.062,0x533833)
 }
 f.block(x,.136,.08,.054,h-.17,.082,brown)
 f.block(x,2.2,.061,w,.144,.091,brown)
 f.block(x,.105,.092,w,.134,.076,brass)
 f.beam([x+w*.29,.8,.167],[x+w*.29,1.155,.167],.026,brass,8)
}
function blade(B,A,f,x,bell){
 const y=bell?2.81:4.38,w=bell?1.11:2.015,h=bell?1.385:2.58,th=bell?.106:.265
 const mid=w/2+.312
 if(bell){
  const ry=h*224/608
  const cap=(j,side)=>f.p(x+side*th*.5,y+h-ry+ry*sin(j*PI/24),mid+w*.5*cos(j*PI/24))
  f.block(x,y,mid,th,h-ry,w,brown)
  for(let j=0;j<24;j++){
   B.poly([cap(j,1),cap(j,-1),cap(j+1,-1),cap(j+1,1)],brown)
   for(const s of [-1,1])B.poly([f.p(x+s*th*.5,y+h-ry,mid),cap(j,s),cap(j+1,s)],brown)
  }
 }else f.block(x,y,mid,th,h,w,ink)
 for(const s of [-1,1]){
  const face=edge(B,f,x-s*(th*.5+.007),mid,s)
  ;(bell?A.bell:A.oyster)(face,0,y,0,w,h)
 }
 if(bell){
  const Y=y+h+.35
  f.beam([x,Y,.03],[x,Y,w+.42],.028,iron)
  f.beam([x,Y-.31,.04],[x,Y,w+.18],.018,iron)
  for(const d of [.53,w+.09])f.beam([x,Y,d],[x,y+h-.16,d],.014,iron)
 }else{
  for(const s of [0,1]){
   f.block(x,y+(s?h:-.12),mid,.415,.12,w+.18,0xeee6d5)
   f.block(x,y+(s?h+.12:-.18),mid,.485,.06,w+.25,0xf7efe2)
   const Y=y+(s?h-.34:.32)
   f.block(x,Y-.21,.043,.214,.42,.13,iron)
   f.beam([x,Y,.08],[x,Y,.394],.075,ink)
  }
  const face=edge(B,f,x+.227,mid,-1)
  for(const [Y,k] of [[y+h+.179,1],[y-.179,-1]]){
   B.poly([face.p(-w/2,Y,0),face.p(w/2,Y,0),face.p(0,Y+.22*k,0)],0xe6dcc9)
  }
 }
}
function attic(B,f,x,y){
 const d=-.41
 f.block(x,y+.22,-1.48,1.58,1.77,2.115,0xede0c6,1)
 sash(f,x,y+.42,1.023,1.35,cream,3,4,d)
 for(let j=0;j<3;j++){
  const r=.78+.045*j,D=d+.027*j
  B.poly([f.p(x-r,y+2,D),f.p(x+r,y+2,D),f.p(x,y+2.39,D)],0xd6c7ae)
  f.beam([x-r,y+2,D],[x+r,y+2,D],.073,cream,4)
  for(const s of [-1,1]){
   f.beam([x,y+2.39,D],[x+s*r,y+1.99,D],.092,j?cream:pewter,4)
   if(j===2)B.poly([f.p(x,y+2.415,D),f.p(x+s*r,y+2.04,D),f.p(x+s*r,y+2.04,-2.8),f.p(x,y+2.415,-2.8)],0x494747)
  }
 }
}
function fireEscape(f,x){
 for(let j=0;j<2;j++){
  const y=3.41+2.65*j
  f.block(x,y,.515,1.62,.098,1.064,iron)
  rail(f,x-.81,x+.81,y+.079,1.03,.876)
  for(const s of [-1,1]){
   const X=x+s*.736
   f.beam([X,y-.78,.084],[X,y,.997],.035,iron)
   f.beam([X,y+.948,.065],[X,y+.948,1.03],.027,iron)
   for(let i=0;i<5;i++)f.beam([X,y,.16+i*.161],[X,y+.941,.16+i*.161],.013,iron,4)
  }
  if(j===0){
   for(const d of [.32,.793]){
    f.beam([x-.68,y,d],[x+1.25,y+2.72,d],.05,iron,4)
    f.beam([x-.68,y+.88,d],[x+1.25,y+3.6,d],.026,iron)
   }
   for(let i=0;i<13;i++)f.block(x-.68+.15*i,y+.206*i,.55,.171,.04,.485,iron)
  }
 }
}
function oldHouse(T,B,A,buildings){
 const h=8.86
 const walls=shell(T,B,buildings[16316],h,clay,[0,8,1,2,3,4,6,7])
 const left=walls[8],right=walls[0]
 // The two non-collinear storefronts carry one folded roof and three dormers.
 const apex=left.p(left.w,h+2.76,-3.4)
 for(const f of [left,right]){
  const l=f===left,w=f.w,x=w/2
  const ridgeL=l?f.p(-.27,h+2.76,-3.4):apex,ridgeR=l?apex:f.p(w+.12,h+2.76,-3.4)
  B.poly([f.p(0,h,0),f.p(w,h,0),ridgeR,ridgeL],0x57585a,3,[0,0,w/3,0,w/3,2,0,2])
  const side=l?0:w
  B.poly([f.p(side,h,0),l?ridgeL:ridgeR,f.p(side,h,-3.4)],clay,2,[0,0,1,1,1,0])
  for(const [d,Y] of [[.097,h-.25],[.164,h-.118],[.214,h-.034]])f.block(x,Y,d/2,w+.077,.089,d+.08,cream)
  f.block(x,h+.028,.183,w+.046,.062,.124,ink)
  for(let i=.114;i<w;i+=.34)f.block(i,h-.34,.082,.09,.124,.14,0xd8c8a4)
  for(const X of l?[w*.555]:[w*.239,w*.716])attic(B,f,X,h)
  for(let k=0;k<2;k++){
   const y=3.68+k*2.642
   for(const X of l?[w*.312,w*.724]:[w*.204,w*.5,w*.846]){
    sash(f,X,y,1.086,1.902,cream,4,6)
    for(let i=-4;i<=4;i++)f.block(X+.145*i,y+1.99,.014,.13,.16-.008*i*i,.034,0x864033)
    if(l||X<w*.65)shade(B,f,X,y+1.952,1.17,.868,.91,5)
   }
  }
  f.block(x,2.566,.082,w,.687,.128,brown)
  for(const y of [2.53,3.232])f.block(x,y,.143,w+.023,.076,.115,ink)
  const doorX=w*(l?.484:.664),r=.627
  for(const [a,b] of [[.079,doorX-r],[doorX+r,w-.082]]){
   const X=(a+b)*.5,W=b-a
   f.panel(X,-.064,.024,W,.7,0x984839,2)
   panes(A,f,X,W,.627,1.918,round(W/.503),3,.046,brown,l)
   f.block(X,.55,.131,W,.087,.142,brown)
   f.block(X,.469,.068,W,.074,.081,0x7c3728)
   for(let i=a;i<b-.095;i+=.109)f.panel(i+.05,.459,.117,.092,.094,0xb46043)
  }
  door(A,f,doorX,r*2)
  for(const X of [.03,w-.036])f.block(X,0,.126,.121,3.25,.163,brown)
  if(l){
   A.title('The ORIGINAL OYSTER HOUSE')(f,x,2.699,.149,w-.41,.39)
   // The left hood is deployed farther than the right one.
   shade(B,f,x,3.313,w,.414,.96,27)
   f.beam([.108,.15,.163],[.108,h,.163],.056,brown,8)
  }else{
   A.title('LADIES & GENTS')(f,1.88,2.69,.152,3.33,.37)
   A.title('1826')(f,3.951,2.732,.152,.651,.251)
   A.title('SEA GRILL')(f,5.694,2.69,.152,2.385,.37)
   f.block(x,3.105,.23,w,.418,.382,canvas)
   A.title('ye olde   UNION OYSTER HOUSE   est.1826','#fff2df')(f,x,3.16,.432,w-.51,.316)
   fireEscape(f,w*.84)
   for(const X of [.32,w-.18])lantern(f,X,2.59)
  }
 }
 blade(B,A,right,.06,false)
 left.block(.14,h-1,-2.228,.71,4.785,.83,0x874334,2)
 left.block(.14,h+3.731,-2.228,.795,.196,.94,0x753d32)
 // Face the narrow shop between the restaurant and Marsh Lane.
 const side=shell(T,B,buildings[13189],10.24,0xab5d45,[1,0,2])[1]
 side.panel(.946,2.86,.05,1.94,.62,brown)
 panes(A,side,.964,1.775,.427,2.404,3,3)
 A.title('UNION GOODS','#ffecd1')(side,.955,3,.079,1.8,.347)
 for(const y of [3.903,6.854])sash(side,.95,y,1.126,1.887,cream,3,4)
 side.block(.956,10.12,.124,2.03,.224,.37,brown)
 const annex=shell(T,B,buildings[5363],12.88,0x944535,[0,1,2,3,4,5,6,7,8,12])
 const a=line(B,buildings[5363].p[0],buildings[5363].p[4]),x=a.w/2
 // The left return is almost straight but follows three short survey breaks.
 a.panel(x,-.05,.062,a.w,12.94,0x9b5345,2)
 for(let j=0;j<3;j++)for(let i=0;i<8;i++)sash(a,(i+.5)*a.w/8,3.946+j*2.796,1.13,1.83,cream,3,5,.106)
 for(const Y of [3.44,12.61,12.81])a.block(x,Y,.128,a.w,.154,.276,sand)
 const labels=['UNION OYSTER HOUSE','LADIES & GENTS','UNION BAR']
 for(let i=0;i<3;i++){
  const X=(i+.5)*a.w/3,w=a.w/3
  a.block(X,2.64,.174,w,.646,.19,brown)
  A.title(labels[i],'#f5e1b9')(a,X,2.794,.275,w-.82,.344)
  for(let j=0;j<2;j++)panes(A,a,X+w*(j-.5)/2,w/2-.19,.602,1.993,5,3,.114,i===2?cream:brown,i===1)
  a.block(X,.53,.192,w,.098,.198,brown)
  for(let j=0;j<3;j++)lantern(a,X+w*(j-1)/3,3.46)
 }
}
function pleats(B,f,a,width,y){
 // Draped red, white and navy cotton. Each fold has its own normal.
 const bands=[0x9b2030,0xf0e9cd,0x162f52,0xf7f0df,0xad2930]
 const point=(i,j)=>{
  const t=i*PI/36,r=j/5
  return f.p(a+width*.5*(1-r*cos(t)),y-.68*r*sin(t),.278+r*(.066+.047*cos(i*PI*.5)))
 }
 for(let j=0;j<5;j++)for(let i=0;i<36;i++){
  const A=point(i,j),D=point(i+1,j),C=point(i+1,j+1),E=point(i,j+1)
  B.poly(j?[A,D,C,E]:[A,C,E],bands[j],0,null,i%4===1?.77:1)
 }
}
function patioBay(B,A,f,s,d,w,inset){
 const x=(s+d)/2,len=d-s
 f.block(x,.025,.086,len,.537,.262,0xb2583f,2)
 f.block(x,.044,.188,len,.089,.098,0x423d3a)
 f.block(x,.547,.137,len,.089,.293,0x352625)
 panes(A,f,x,len-.11,.661,2.908,w,1,.092,ink)
 f.block(x,2.78,.167,len,.069,.145,brown)
 f.block(x,3.58,.123,len,.449,.252,brown)
 if(inset)inset(f,x,3.671,.254,len-.214,.282)
 for(const X of [s+.029,d-.03])f.block(X,.555,.148,.123,3.523,.232,0x3f322d)
 for(const [i,b] of [.245,.319,.374].entries())f.block(x,4.008+i*.082,.124,len+.051,.1,b,i===2?0x302629:0x4e3831)
 rail(f,s,d,4.259,.234,1.072)
}
function striped(B,f,s,w){
 const a=s-w/2,d=s+w/2,n=round(w/.172)
 for(let i=0;i<n;i++){
  const x=a+i*w/n,X=x+w/n,col=i%2?0xdacfba:0x262527
  B.poly([f.p(x,3.547,.074),f.p(X,3.547,.074),f.p(X,2.967,1.09),f.p(x,2.967,1.09)],col,0,null,[.83,.83,1,1])
  f.panel((x+X)/2,2.768,1.091,w/n,.199,col)
 }
 for(const x of [a,d])B.poly([f.p(x,3.547,.074),f.p(x,2.966,.074),f.p(x,2.966,1.09)],ink)
}
function bellTavern(T,B,A,buildings){
 const f=shell(T,B,buildings[5362],14.153,0xb85e46,[0,1,2,3,4,5,6])
 const front=f[6],side=f[3],t=front.w
 for(const [i,g] of f.entries()){
  const N=[1,1,0,6,8,8,9][i],w=g.w
  const color=i===5?0x884535:0xb35a45
  for(let j=0;j<N;j++){
   const x=(j+.5)*w/N
   for(let k=0;k<3;k++){
    const y=4.62+k*3.136
    sash(g,x,y,i<2?.929:1.222,2.183,0x483532,1,2)
    g.block(x,y+2.16,.067,i<2?1.18:1.493,.201,.145,0x694438)
    g.block(x,y-.114,.109,i<2?1.1:1.347,.084,.195,0x644139)
   }
   if(i===4||i===5){
    // Keep The Point on Hanover Street available for the separate shop batch.
    if(i===4||x>12)panes(A,g,x,w/N-.28,.626,2.639,3,2,.038,ink)
   }
  }
  g.block(w*.5,13.612,.08,w,.202,.19,color)
  g.block(w*.5,13.87,.104,w+.084,.191,.265,0x704336)
  g.block(w*.5,14.086,.104,w+.11,.138,.319,0x514441)
  if(i!==2)for(let a=.246;a<w;a+=.344)g.block(a,13.642,.109,.133,.243,.21,0xa05a40)
 }
 const main=A.title('The Bell in Hand Tavern')
 const corner=[A.title('The Bell In'),A.title('Hand Tavern'),A.title('1795')]
 patioBay(B,A,front,t-4.613,t,8,A.title('Oldest Tavern in America'))
 for(let j=0;j<3;j++){
  const g=f[j]
  patioBay(B,A,g,0,g.w,j===2?1:2,corner[j])
  pleats(B,g,0,g.w,5.334)
 }
 patioBay(B,A,side,0,3.29,6,A.title('A.D. 1795'))
 pleats(B,front,t-2.37,2.37,5.334)
 pleats(B,side,0,2.66,5.334)
 blade(B,A,front,t-6.804,true)
 for(const [g,left,right,doorAt] of [[front,0,t-4.69,3],[side,3.392,side.w,2]]){
  const s=left,n=g===front?5:4,b=(right-left)/n
  g.block((s+right)/2,3.48,.067,right-s,.62,.16,sand,4)
  for(let i=0;i<n;i++){
   const x=s+(i+.5)*b
   g.block(x-b/2,0,.066,.282,3.499,.203,sand,4)
   if(i===doorAt){
    for(const dx of [-1,1])panes(A,g,x+dx*b*.313,b*.236,.647,2.257,2,1,.05,ink)
    door(A,g,x,1.358)
   }else panes(A,g,x,b-.332,.668,2.334,6,1,.054,ink)
   g.block(x,2.681,.131,b-.243,.061,.119,brown)
   if(i!==doorAt)g.block(x,.572,.116,b-.295,.098,.14,ink)
   if(g===front){
    striped(B,g,x,b-.17)
    lantern(g,x-.353,4.327)
   }else if(i%2===1)lantern(g,x,4.748)
  }
  g.block(right,.016,.081,.267,3.471,.211,sand,4)
  const x=(s+right)/2
  g.block(x,3.527,.182,right-s-1.186,.633,.17,ink)
  for(const y of [3.563,4.104])g.panel(x,y,.272,right-s-1.258,.018,brass)
  main(g,x,3.622,.277,(right-s)*.64,.39)
 }
 for(const x of [2.808,t-7.284])front.beam([x,.028,.123],[x,14.154,.123],.061,0x904f33,8)
 // A wall-mounted lantern above the Marshall Street corner.
 const g=f[2]
 g.beam([g.w/2,4.12,.134],[g.w/2,4.932,.134],.037,iron)
 g.beam([g.w/2,4.932,.134],[g.w/2,5.228,.894],.035,iron)
 g.lathe(g.w/2,.894,[[0,5.228],[.086,5.174],[.116,5],[.236,4.91],[.157,4.693,cream],[.054,4.606,cream],[0,4.57]],iron,10)
}
export function oyster(T,scene,buildings,catalog,mat){
 const house=catalog.rows.find(r=>r[3]===16316&&r[0]==='Union Oyster House')
 const bell=catalog.rows.find(r=>r[3]===5362&&r[0]==='The Bell in Hand')
 if(!house||!bell)return
 // Check the starts and vertex counts before attaching façades by edge index.
 const keys=[[16316,1482,-808.2,9],[5362,1474.5,-827.6,7],[5363,1487.8,-830.7,13],[13189,1493.1,-805.5,4]]
 for(const [id,x,z,n] of keys){
  const p=buildings[id]?.p
  if(p?.length!==n||p[0][0]!==x||p[0][1]!==z)return
 }
 house[2]='41';house[9]='Union Street';house[10]='custom';house[11]=[1475,-796]
 bell[10]='custom';bell[11]=[1466,-821]
 const B=batch(T,mat),A=art(T,scene)
 oldHouse(T,B,A,buildings)
 A.glass=A.tavern;A.pane=0
 bellTavern(T,B,A,buildings)
 tables(B,A,buildings)
 scene.add(B.mesh('Blackstone Block • Union and Marshall Streets'))
 A.finish()
}

// Street furniture is batched with the building to keep the drive-by at
// two draw calls. Provide a continuous clear walk along the middle.
function sidewalk(B,f,a,b,depth){
 const n=Math.ceil((b-a)/1.86)
 for(let i=0;i<n;i++){
  const l=a+i*(b-a)/n,r=a+(i+1)*(b-a)/n
  const d=depth(l),D=depth(r)
  B.poly([f.p(l,.019,-.032),f.p(r,.019,-.032),f.p(r,.019,D),f.p(l,.019,d)],0xbf755c,2,[l/1.9,0,r/1.9,0,r/1.9,D/2,l/1.9,d/2])
  B.poly([f.p(l,.021,d),f.p(r,.021,D),f.p(r,.021,D+.28),f.p(l,.021,d+.28)],0xbab0a1,4,[0,0,1,0,1,.33,0,.33])
  B.poly([f.p(l,.021,d+.28),f.p(r,.021,D+.28),f.p(r,-.08,D+.28),f.p(l,-.08,d+.28)],0x786858)
  const t=(l+r)/2
  for(let j=0;j<2;j++)B.poly([f.p(t+j*.4,.023,(d+D)*.5),f.p(t+j*.4+.011,.023,(d+D)*.5),f.p(t+j*.4+.011,.023,(d+D)*.5+.278),f.p(t+j*.4,.023,(d+D)*.5+.278)],pewter)
 }
}
function flowers(B,f,x,d,y,w,seed,hanging=false){
 const rnd=dice(seed)
 if(hanging){
  f.lathe(x,d,[[.122,y-.248],[.258,y-.025],[.261,y],[0,y]],0x744636,10)
  f.beam([x,y+.7,.097],[x,y+.7,d+.14],.02,iron)
  for(let j=0;j<3;j++){
   const a=j*PI*2/3
   f.beam([x,y+.7,d],[x+.26*sin(a),y,d+.26*cos(a)],.01,iron,3)
  }
 }else{
  f.block(x,y-.393,d,w,.39,.467,0x302822)
  for(let i=0;i<4;i++)f.block(x,y-.371+i*.094,d,w+.012,.081,.492,0x895538)
  for(const s of [-1,1])f.block(x+s*(w*.5-.063),y-.391,d,.069,.406,.527,0x4c3026)
  f.block(x,y-.026,d,w+.078,.068,.535,brown)
 }
 const pos=(x,y,z)=>f.p(x,y,z)
 for(let i=0;i<w*48;i++){
  const t=rnd(),X=x+w*(t-.5),D=d+(rnd()-.5)*.444
  const Y=y+.168*rnd()+.05-.116*(2*t-1)**2
  const radius=.069+rnd()*.108
  const leaf=[0x385522,0x314326,0x516c29,0x5e772e][i%4]
  B.poly([pos(X-radius,Y-.09,D),pos(X,Y+.052,D-.076),pos(X+radius,Y-.1,D),pos(X,Y-.066,D+.127)],leaf)
  if(i%3===1)continue
  const c=[0xecc19b,0xcb2338,0x9e172c,0xfaede2,0xf44460][i%5],r=.024+rnd()*.033
  const top=Y+.043+rnd()*.044
  B.poly([pos(X-r,top,D),pos(X,top+r,D+.016),pos(X+r,top,D),pos(X,top-r,D+.026)],c)
  B.poly([pos(X-r,top-r*.2,D),pos(X,top+r,D+.057),pos(X+r,top-r*.2,D),pos(X,top,D-.055)],c)
 }
}
function marketUmbrella(f,x,d){
 f.lathe(x,d,[[0,.021],[.258,.031],[.211,.107],[.029,.107],[.029,2.93],[0,2.98]],iron,9)
 for(let j=0;j<8;j++){
  const a=j*PI/4
  f.lathe(x+.092*cos(a),d+.092*sin(a),[[.073,1.014+.11*sin(j*2)],[.122,1.46],[.078,1.802],[.102,2.017],[.069,2.416],[.008,2.798]],j%2?0xc03129:0xa12322,4)
 }
 f.lathe(x,d,[[.2,1.741],[.2,1.826],[0,1.826]],0x80241d,9)
 f.lathe(x,d,[[.163,2.501],[.069,2.794],[0,2.873]],0xcc3024,9)
}
function bistro(f,x,d,dark=false){
 const wood=dark?0x673c22:0x9a6643,c=dark?0x272127:0xe7e2d2
 f.lathe(x,d,[[0,.031],[.21,.036],[.119,.094],[.038,.104],[.038,.727]],iron,6)
 for(let i=-2;i<=2;i++)f.block(x+.135*i,.718,d,.128,.054,.687,wood)
 f.lathe(x-.158,d+.094,[[.036,.772],[.053,.917],[0,.933]],0xb1c7bf,6)
 f.block(x+.106,.77,d-.08,.09,.153,.058,cream)
 for(const s of [-1,1]){
  const X=x+s*.663
  for(const m of [-1,1]){
   f.beam([X-.209*s,.029,d+.202*m],[X+.225*s,.864,d+.202*m],.019,c)
   f.beam([X+.221*s,.029,d+.202*m],[X-.193*s,.474,d+.202*m],.02,c)
  }
  for(const i of [0,1,2])f.block(X+s*(.109+.05*i),.642+.092*i,d,.04,.073,.447,c)
  f.block(X,.443,d,.393,.058,.436,c)
 }
}
function sandwich(A,f,x,d,card){
 for(const q of [-1,1])for(const s of [-1,1])f.beam([x+.263*s,.021,d+.247*q],[x+.263*s,1.028,d],.025,0x865536)
 f.block(x,.166,d,.52,.866,.089,brown)
 ;(card?A.card:A.chalk)(f,x,.207,d+.054,.454,.787)
}
function garland(f,a,b,d){
 const n=Math.ceil((b-a)/.644)
 const spot=t=>[a+t*(b-a),2.916-.362*sin(t*PI),d]
 for(const x of [a,b])f.beam([x,.025,d],[x,2.986,d],.032,iron)
 for(let i=1;i<=n;i++){
  const p=spot(i/n),q=spot((i-1)/n)
  f.beam(p,q,.011,ink,4)
  const [X,Y]=spot((i-.5)/n)
  f.lathe(X,d,[[.017,Y],[.033,Y-.089],[.046,Y-.124,0xffeba7,16],[.028,Y-.166,0xffdf80,16],[0,Y-.174,0xffc676,16]],ink,5)
 }
}
function tables(B,A,buildings){
 const edgeOf=(idx,i)=>line(B,buildings[idx].p[i],buildings[idx].p[(i+1)%buildings[idx].p.length])
 const pub=edgeOf(5362,6),front=edgeOf(16316,0),left=edgeOf(16316,8)
 sidewalk(B,pub,.16,pub.w,x=>4.18-x*.012)
 sidewalk(B,front,0,front.w+1.824,x=>3.887+.015*x)
 sidewalk(B,left,.048,left.w,x=>2.52+x*.204)
 for(const x of [1.322,3.49,5.717])bistro(front,x,2.96,true)
 for(const x of [.188,6.848])marketUmbrella(front,x,3.115)
 for(const x of [1.274,3.56,5.817])flowers(B,front,x,3.657,.443,2.225,342+round(x))
 for(const x of [1.328,5.696])flowers(B,front,x,.488,.439,1.509,278+round(x))
 sandwich(A,front,3.411,.636,true)
 for(const x of [1.328,4.442])flowers(B,left,x,.458,.425,1.902,round(x)*97)
 marketUmbrella(left,4.895,2.619)
 bistro(left,3.559,2.422,true)
 for(let i=0;i<7;i++)bistro(pub,4.669+i*2.294,2.844)
 for(const x of [3.618,8.258,12.911,17.471])garland(pub,x,x+4.60,3.517)
 for(let i=0;i<9;i++)flowers(B,pub,4.627+i*2.059,3.667,.44,1.997,i+37)
 for(let j=1;j<6;j++)flowers(B,pub,j*(pub.w-4.69)/5,.819,2.184,.683,32+j,true)
 sandwich(A,pub,20.409,.668,false)
}
