// Harvard Square. Coordinates and wall indices in harvardSurvey.json use
// the 2023 Cambridge models. Survey notes are in tools/shops/harvard.md.
import {nightMix} from './nightState.js'
import survey from './harvardSurvey.json' with {type:'json'}
import {batch} from './architectural.js'
const {cos,sin,PI,hypot,min,max,round}=Math
const cream=0xf5ead3, limestone=0xd4c6ae, iron=0x222327, brass=0xb09255, crimson=0xad142f
const brick=0xa05042, mahogany=0x513630

// One atlas for all the sculpted signs, silk flags and inscriptions.
function letters(T,scene){
 const page=document.createElement('canvas')
 page.width=2048;page.height=1024
 const ctx=page.getContext('2d'),map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.38,vertexColors:true})
 mat.customProgramCacheKey=()=> 'Harvard signage v1'
 mat.onBeforeCompile=s=>{
  s.uniforms.uWindowNight=nightMix
  s.fragmentShader='uniform float uWindowNight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
   '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(.73,.683,.57)*uWindowNight;')
 }
 const S=batch(T,mat)
 let n=0
 function sign(f,x,y,d,w,h,text,color,font='bold 65px Georgia',draw){
  const i=n++,a=(i%2)*1024,b=Math.floor(i/2)*64
  ctx.save();ctx.translate(a+512,b+32)
  ctx.beginPath();ctx.rect(-509,-30,1018,60);ctx.clip()
  ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle'
  if(draw)draw(ctx)
  else {
   ctx.font=font
   ctx.scale(976/max(1,ctx.measureText(text).width),1)
   ctx.fillText(text,0,3)
  }
  ctx.restore()
  const L=(a+2)/2048,R=(a+1022)/2048,U=1-(b+1)/1024,V=1-(b+63)/1024
  const {p}=f
  S.poly([p(x-w/2,y,d),p(x+w/2,y,d),p(x+w/2,y+h,d),p(x-w/2,y+h,d)],0xffffff,0,[L,V,R,V,R,U,L,U])
 }
 return {sign,finish(){scene.add(S.mesh('Harvard Square • hand lettering'))}}
}
function line(B,x,z,X,Z){
 const w=hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w
 return {...B.frame(x,z,u,v),w,u,v}
}
function side(B,f,x,d,q){
 const [a,,b]=f.p(x,0,d)
 return B.frame(a,b,-f.v*q,f.u*q)
}
function stonework(B,i,V,F){
 const P=V.map(([x,z,y])=>[x,y,z])
 const steel=[460,1036,1218,1488,1494].includes(i),white=[1543,1217,2771,1216,1215,1214].includes(i)
 const tone=({2797:0x8c4236,1040:0xa24b40,1041:0x914339,1544:0x954939,9030:0x8e4b3e,1262:0xab5944,1218:0x574642,3042:0x9e4b39,3060:0xad5342,460:0xc2bbb0})[i]
  ??(steel?0xafa89b:white?0xd6ccbd:[brick,0x91483e,0xb26950,0xa85a48,0x905743][i%5])
 const tile=steel?6:white?5:2
 for(const [face,[a,b,c]]of F.entries()){
  // Replace the combined ramp and sealed Church Street breezeway with
  // the two entrances, open stair and patio in places/sinclairFront.
  if(i===1218&&(face>=2&&face<=10&&face!==5||face===58||face===59||face===64||face===65||
   face===68||face===69||face>=72&&face<=75||face>=111&&face<=124||face>=127&&face<=155))continue
  if(i===1259&&a===106&&(c===104||c===102))continue // Hong Kong, Mass Ave
  // The Garage. The walk-in Tasty Burger shares this façade with Tenoch.
  if(i===2797&&((a===54&&b===56&&c===55)||(a===56&&b===57&&c===55)||
    (a===56&&b===58&&c===57)||(a===58&&b===59&&c===57)||
    (a===299&&b===298&&c===297)||(a===298&&b===55&&c===297)))continue
  const A=P[a],D=P[b],C=P[c]
  const x=D[0]-A[0],y=D[1]-A[1],z=D[2]-A[2],X=C[0]-A[0],Y=C[1]-A[1],Z=C[2]-A[2]
  const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,r=hypot(nx,ny,nz)
  if(r<.001||max(A[1],D[1],C[1])<=0)continue
  const roof=Math.abs(ny/r)>.12,steep=Math.abs(ny/r)<.96
  const uv=[],sh=[],scale=tile===2?1.85:2.75
  for(const [x,y,z]of [A,D,C]){
   if(roof)uv.push(x/2.7,(z+y*.53)/2.44)
   else uv.push((x*nz-z*nx)/r/scale,y/scale)
   sh.push(y<0?.68:1)
  }
  B.poly([A,D,C],roof?(steep?i===9030?0x60736b:0x525459:0x817d77):tone,roof?(steep?3:4):tile,uv,sh)
 }
}
function sash(f,x,y,w,h,trim=cream,fine=true,d=.055){
 const {panel,block}=f
 panel(x,y-.055,d-.026,w+.13,h+.14,0x453a34)
 panel(x,y,d,w,h,trim)
 panel(x,y+.105,d+.024,w-.18,h-.2,0xfffafa,8)
 if(!fine)return
 for(const s of [-.15,.15])panel(x+s*w,y+.09,d+.048,.031,h-.18,trim)
 panel(x,y+h*.51,d+.056,w-.12,.064,trim)
 for(const s of [.277,.735])panel(x,y+h*s,d+.053,w-.12,.027,trim)
 block(x,y-.12,d+.008,w+.18,.124,.25,limestone)
}
function arch(B,f,x,y,d,r,depth,outer,inner){
 const {p}=f
 for(let i=0;i<18;i++){
  const a=i*PI/18,b=(i+1)*PI/18
  const pt=(t,l)=>p(x+l*cos(t),y+l*sin(t),d)
  B.poly([pt(a,r),pt(b,r),pt(b,r-depth),pt(a,r-depth)],outer)
  B.poly([pt(a,r-depth),pt(b,r-depth),p(x,y,d)],inner)
 }
}
function coop(B,f,sign){
 // Perry, Shaw and Hepburn, 1924. Five bays, a clock pediment, two
 // fluted columns and two square piers at the recessed colonnade.
 const {w,p,block,panel,lathe,beam}=f,x=w/2
 const c=0xe6d8c1
 panel(x,.04,.05,7.1,4.94,0x312625)
 block(x,.016,.52,7.2,.12,1.2,0xb5aba0,5)
 for(let j=-2;j<=2;j++){
  const u=x+j*2.54
  sash(f,u,6.87,1.21,2.28,c,true,.09)
  sash(f,u,10.56,1.19,1.42,c,true,.09)
  if(j)block(u,5.85,.065,1.25,.54,.16,limestone,4)
 }
 for(const y of [4.73,5.37,12.29,12.6])block(x,y,.085,w,.18,y>12?.45:.39,c,4)
 for(let i=0;i<63;i++)block((i+.5)*w/63,12.42,.22,.095,.15,.105,c)
 for(const q of [-1,1]){
  const u=x+q*3.18
  block(u,.12,.6,.53,4.66,.57,cream)
  const a=x+q*1.07
  lathe(a,.61,[[.33,.12],[.33,.26],[.29,.31],[.29,.38],[.253,.42],[.232,4.35],[.265,4.37],[.265,4.43],[.321,4.52],[.321,4.6]],cream,16)
  for(let j=-5;j<=5;j++){
   const t=j*.29
   beam([a+.249*sin(t),.415,.61+.249*cos(t)],[a+.226*sin(t),4.37,.61+.226*cos(t)],.016,0xcbbda5,4)
  }
  for(const b of [a,u]){
   block(b,4.58,.6,.72,.16,.71,c)
   block(b,.08,.61,.71,.13,.71,limestone)
  }
  block(x+q*4.94,.18,.06,1.19,2.52,.12,iron)
  panel(x+q*4.94,.27,.14,1.035,2.32,0xffffff,11)
  for(let k=0;k<9;k++)panel(x+q*4.94+.1*(k-4),.45,.16,.09,.34+(k%3)*.047,[crimson,brass,0x426660,cream][k%4])
  block(x+q*.81,6.76,.185,.31,2.44,.34,c)
  beam([x+q*3.86,6.23,.19],[x+q*3.86,7.8,2.11],.043,brass)
  const flag=side(B,f,x+q*3.86,1.54,q)
  flag.block(0,5.28,0,.98,1.98,.033,crimson)
  sign(flag,0,5.98,.03,.76,.73,'H','#fff9e9')
  for(const [k,h]of [[.06,.23],[.28,.19]]){
   const a=p(x+q*4.25,12.52+k,.38),b=p(x,14.5+k,.38)
   B.poly([a,b,p(x,14.5+k+h,.38),p(x+q*4.25,12.52+k+h,.38)],c)
  }
  beam([x+q*4.32,12.94,.29],[x,14.93,.29],.104,limestone)
 }
 for(let i=-1;i<=1;i++){
  const a=x+i*2.12
  block(a,.14,.11,1.965,2.91,.085,mahogany)
  for(const q of [-1,1]){
   panel(a+q*.45,.32,.165,.804,2.19,0xffebd3,11)
   panel(a+q*.11,.84,.192,.044,.37,brass)
  }
  panel(a,2.62,.168,1.72,.34,0xc7995c,7)
  if(!i)continue
  beam([a,4.73,.51],[a,3.78,.51],.019,iron)
  lathe(a,.51,[[.18,3.25],[.18,3.32],[.16,3.33],[.16,3.69,0xffdda6,16],[.18,3.7],[.18,3.73],[.03,3.84]],iron,7)
 }
 block(x,4.67,.47,7.1,.71,.94,cream)
 block(x,5.37,.52,7.3,.165,1.18,c)
 for(let i=-4;i<=4;i++)block(x+i*.78,5.26,.895,.29,.14,.34,c)
 sign(f,x,4.807,.949,6.64,.43,'HARVARD  COOPERATIVE  SOCIETY','#82725e','58px Georgia')
 const blade=side(B,f,x,.98,1)
 blade.block(0,3.48,0,1.48,1.105,.12,brass)
 for(const q of [-1,1]){
  const face=side(B,f,x,.98,q)
  face.panel(0,3.53,.07,1.37,1,0x372524)
  face.panel(0,3.69,.08,1.16,.721,crimson)
  sign(face,0,3.79,.092,1.03,.5,'COOP','#fff6e2','64px Georgia')
 }
 block(x,6.74,.512,2.49,.151,1.06,iron)
 for(let i=-9;i<=9;i++)panel(x+i*.13,6.89,1.036,.025,.741,iron)
 block(x,7.58,1.03,2.46,.056,.074,iron)
 block(x,9.16,.175,2.14,.17,.4,c)
 arch(B,f,x,8.69,.26,1.15,.15,c,0xc8b396)
 block(x,9.16,.241,2.25,.15,.31,c)
 B.poly([p(x-4.25,12.59,.24),p(x+4.25,12.59,.24),p(x,14.6,.24)],0xd9c7ac)
 panel(x,12.91,.42,1.43,1.43,0xfff8da,13)
}

function plaza(B,sign){
 const u=.347,v=-.93787
 const K=B.frame(-3618,-2174.8,u,v)
 const green=0x334843,copper=0x769283,beige=0xe7d4b6
 // Brick walk between the headhouse and kiosk, clipped to the traffic island.
 const contour=[[-3628,-2172],[-3621,-2187.4],[-3614,-2186],[-3607,-2169],[-3598,-2155],[-3613,-2153],[-3626,-2158]]
 const ground=([x,z])=>[x,.095,z]
 for(let i=2;i<contour.length;i++){
  const pts=[contour[0],contour[i-1],contour[i]]
  B.poly(pts.map(ground),0xad7461,2,pts.flatMap(([x,z])=>[x/2,z/2]))
 }
 for(const q of [-1,1]){
  // The broad sides have a rounded lettered brow above the doors.
  const [a,,b]=K.p(0,0,q*3.05),f=B.frame(a,b,q*u,q*v)
  const {panel,block,p,lathe}=f
  panel(0,0,0,11.82,3.21,mahogany)
  block(0,0,.051,11.85,.29,.185,iron)
  for(let j=-5;j<=5;j++){
   const x=j*1.006
   panel(x,.34,.04,.95,2.46,0xe8dfca,11)
   block(x-.48,.32,.09,.052,2.61,.085,green)
   panel(x,2.31,.086,1.01,.063,brass)
   if(Math.abs(j)>=3)for(let r=0;r<5;r++){
    const y=.61+r*.273
    panel(x,y,.108,.94,.03,beige)
    for(let k=0;k<4;k++)panel(x+(k-1.5)*.21,y+.022,.112,.19,.208,[0x9e3f35,cream,brass,0x4f7288,0x466850][(r*j+60+k)%5])
   }
  }
  for(const k of [-5.59,-1.67,1.67,5.59]){
   block(k,.05,.014,.67,3.26,.392,0xa14834,2)
   for(let j=0;j<5;j++)block(k,.57+j*.49,.03,.688,.113,.401,beige,4)
  }
  for(const x of [-.105,.105])block(x,.84,.16,.047,.62,.138,brass)
  for(const x of [-4.98,-2.58,2.58,4.98]){
   lathe(x,.63,[[.19,2.792],[.19,2.82,0xffdea4,16],[.078,2.94],[.035,2.99],[.035,3.172]],green,10)
  }
  const [m,,n]=K.p(q*5.894,0,0),e=B.frame(m,n,-v*q,u*q)
  e.panel(0,0,0,6.15,3.2,green)
  for(let j=-2;j<=2;j++){
   e.panel(j*.99,.44,.03,.92,2.4,0xfff2d5,11)
   e.panel(j*.99,2.33,.08,.99,.048,brass)
  }
  for(const k of [-2.82,2.82]){
   e.block(k,.05,0,.564,3.2,.252,0xa14834,2)
   for(let j=0;j<5;j++)e.block(k,.57+j*.49,.03,.58,.113,.21,beige,4)
  }
  // Ribbed arched cap over either long elevation.
  const pt=(a,d,r=1)=>p(2.425*cos(a)*r,3.195+1.046*sin(a)*r,d)
  for(let i=0;i<28;i++){
   const a=i*PI/28,b=(i+1)*PI/28
   B.poly([pt(a,1.02),pt(b,1.02),p(0,3.19,1.02)],0x403931)
   B.poly([pt(a,1.02),pt(b,1.02),pt(b,-3.05),pt(a,-3.05)],copper)
   B.poly([pt(a,1.04),pt(b,1.04),pt(b,1.04,.932),pt(a,1.04,.932)],green)
  }
  for(const d of [-3,-1.55,.01,1.06])for(let i=0;i<14;i++){
   const point=a=>[2.436*cos(a),3.205+1.05*sin(a),d]
   f.beam(point(PI*i/14),point(PI*(i+1)/14),.038,green,4)
  }
  sign(f,0,3.21,1.064,4.15,.92,'','#fff7dc','',c=>{
   c.font='bold 21px Georgia';c.scale(4,1)
   for(let i=-3;i<=3;i++){
    c.save();c.translate(i*32,-15+i*i*2.94);c.rotate(i*.151)
    c.fillText('HARVARD'[i+3],0,0);c.restore()
   }
   c.fillText('S Q U A R E',0,14)
  })
 }
 // Round the four eave corners. Fascia, soffit and hip are swept together.
 const roof=[]
 for(let j=0;j<4;j++)for(let i=0;i<=6;i++){
  const a=(j+i/6)*PI/2
  roof.push([(j===0||j===3?5.91:-5.91)+.896*cos(a),(j<2?3.16:-3.16)+.896*sin(a)])
 }
 for(let j=0;j<roof.length;j++){
  const pt=(k,y,t=1)=>{const [x,d]=roof[k%roof.length];return K.p(x*t,y,d*t)}
  const A=pt(j,3.087),D=pt(j+1,3.087),C=pt(j+1,3.32),E=pt(j,3.32)
  B.poly([A,D,C,E],green)
  B.poly([A,D,K.p(0,3.087,0)],0x635747)
  B.poly([E,C,K.p(0,3.68,0)],0x495d56)
 }
 const steel=0x929699,red=0xbe1b2f
 for(const q of [-1,1]){
  const f=B.frame(-3617.7,-2151.9,-v*q,u*q),{p,panel,block}=f
  block(0,0,2.15,6.47,.162,4.18,iron)
  panel(0,.11,0,6.44,2.25,0x252126)
  for(const x of [-3.09,3.09]){
   block(x,.06,2.01,.33,2.52,4.62,0xab503e,2)
   block(x,.125,4.32,.36,2.29,.18,steel)
  }
  block(0,2.39,4.21,6.74,.65,.49,0xf9f4e8)
  panel(0,2.395,4.47,6.74,.205,red)
  sign(f,-1.37,2.604,4.49,3.2,.401,'HARVARD','#191c1e','900 66px Arial')
  sign(f,1.71,2.616,4.49,2.44,.312,'BUSES AND TRAINS','#191c1e','bold 62px Arial')
  for(let i=0;i<14;i++){
   const Y=x=>3.046+.61*(1-(x/3.325)**2)
   const x=(i-7)*.475,X=x+.475
   B.poly([p(x,Y(x),4.41),p(X,Y(X),4.41),p(X,Y(X),-.005),p(x,Y(x),-.005)],i%2?0x678987:0x769695)
   B.poly([p(x,3,4.403),p(X,3,4.403),p(X,Y(X),4.403),p(x,Y(x),4.403)],0x557073)
   block(x,Y(x)-.026,2.2,.05,.053,4.45,steel)
  }
  for(let j=0;j<5;j++)block(0,.14,4.31-.41*j,5.84,.12+.03*j,.34,0x706f6b)
  for(const x of [-2.58,-1.32,1.32,2.58]){
   block(x,.24,3.11,.109,.744,2.76,steel)
   f.beam([x,1.04,4.45],[x,.93,1.82],.081,iron)
  }
  for(const x of [-2.05,0,2.05])block(x,2.28,2.37,.35,.04,3.51,0xffedce,16)
 }
 const lamp=B.frame(-3623.3,-2155.0,-v,u)
 lamp.lathe(0,0,[[.17,0],[.17,.37],[.07,.5],[.07,3.68]],iron,8)
 sign(lamp,0,3.34,.04,1.25,1.25,'','#fff','',c=>{
  c.scale(16,1)
  for(const [r,color]of [[30,'#101113'],[27,'#fff']]){
   c.beginPath();c.arc(0,0,r,0,PI*2);c.fillStyle=color;c.fill()
  }
  c.fillStyle='#111';c.font='900 54px Arial';c.fillText('T',0,4)
 })
}

function savings(B,f,sign){
 const {w,panel,block,beam}=f,x=w/2
 // Threaded steel framework above the parapet, with individual letters
 // knocked out to the sky and the amber time display above.
 for(let i=-4;i<=4;i++){
  const a=x+i*2.14
  block(a,17.62,-.13,.081,2.66,.085,0x858886)
  beam([a,20.15,-.13],[a,17.87,-2.43],.045,0x808385)
 }
 for(const y of [18.74,19.74])block(x,y,-.035,17.79,.094,.088,0xa8a39e)
 sign(f,x,18.41,.056,18.83,1.87,'CAMBRIDGE  SAVINGS  BANK','#ca1830','900 66px Arial')
 block(x,20.09,-.08,3.23,1.23,.268,iron)
 sign(f,x,20.14,.061,2.58,1.06,'9:48','#ffae3d','bold 65px monospace')
 for(const a of [.28,x-2.74,x-2.16,x+2.16,x+2.74,w-.28]){
  block(a,3.8,.085,.392,11.92,.279,limestone,4)
  block(a,15.45,.18,.55,.33,.346,cream)
  block(a,4,.18,.52,.34,.346,cream)
 }
 for(const q of [-1,1]){
  for(let i=0;i<15;i++)panel(x+q*(x-.427),4.72+i*.72,.206,.361,.38,limestone)
  block(x+q*5.77,15.78,.14,7.27,.502,.44,limestone,5)
  block(x+q*5.77,16.28,.19,7.27,.151,.556,cream)
  beam([x+q*3.31,16.26,.283],[x,17.71,.283],.13,cream)
 }
 for(const y of [4.82,8.93,12.96])for(const a of [1.958,4.56,x,w-4.56,w-1.958]){
  sash(f,a,y,1.918,2.134,cream,true,.11)
  block(a,y+2.161,.075,2.085,.177,.224,limestone)
  for(const t of [-.886,0,.886])panel(a+t,y+2.286,.105,.197,.241,limestone)
 }
 arch(B,f,x,15.12,.174,1.06,.127,limestone,0xd2bfa4)
 panel(x,16.127,.191,.417,.443,limestone)
 panel(x,.053,.017,w,3.71,limestone,5)
 for(const a of [1.942,w-2.129]){
  block(a,.494,.076,2.98,2.83,.221,0x605749)
  panel(a,.574,.198,2.781,2.632,0xfff8ef,11)
  panel(a,2.628,.212,2.792,.089,brass)
  for(const q of [-1,1])panel(a+q*.575,.593,.215,.049,2.58,brass)
 }
 block(x,3.78,.056,w,.673,.3,limestone,5)
 block(x,4.403,.109,w,.142,.469,cream)
}
function cvs(f,j,sign){
 // Several short tangents form the bend from Mass Ave onto JFK.
 const {panel,w,block}=f,x=w/2,gray=0x716f63,bronze=0xb58350
 panel(x,0,.01,w+.03,10.38,0x88857b,1)
 const n=max(1,round(w/2.097)),pitch=w/n
 for(let l=0;l<n;l++){
  const a=(l+.5)*pitch
  for(const [y,h,k]of [[3.979,2.145,.802],[7.02,2.234,.594]]){
   panel(a,y-.087,.059,pitch*k+.135,h+.208,0x57544b)
   panel(a,y,.079,pitch*k,h,bronze)
   panel(a,y+.078,.093,pitch*k-.114,h-.147,0xfffaf6,y<5?11:8)
   block(a-.49*pitch,y-.117,.074,.093,h+.268,.17,gray)
  }
  if(j===33&&a<16.3||j===1&&a<8.31)continue
  panel(a,.456,.064,pitch-.11,2.36,bronze)
  panel(a,.522,.078,pitch-.198,2.19,0xffedcc,11)
  block(a,.068,.053,pitch-.032,.43,.176,gray)
 }
 for(const [y,h,d]of [[2.79,.179,.26],[3.741,.113,.377],[6.307,.421,.378],[6.73,.131,.426],[9.6,.197,.333],[10.194,.138,.273]]){
  block(x,y,.072,w+.071,h,d,gray)
 }
 if(j!==33)block(x,2.964,.073,w+.1,.784,.213,0x242e31)
 if(j===28){
  // Letters extend across the two neighboring facets of the entrance.
  block(x,2.979,.061,3.879,.742,.321,0x232c30)
  sign(f,x,2.995,.236,3.819,.682,'CVS/pharmacy','#f5222f','900 60px Arial')
  block(x,.08,.103,1.65,2.761,.147,mahogany)
  for(const t of [-.379,.379]){
   panel(x+t,.382,.202,.669,2.19,0xffffff,11)
   panel(x+.267*t,.979,.234,.053,.552,brass)
  }
 }
}
function brattle(B,f,sign){
 const {p,w,block,panel,beam}=f,x=w/2
 // Gabled end of Brattle Hall. The entrance to the cinema is on the
 // left side. The street staircase goes up to the upstairs hall.
 for(const q of [-1,1]){
  const t=x+q*2.081
  sash(f,t,2.16,.73,1.64,cream)
  sash(f,t,6.61,.73,1.64,cream)
  sash(f,x+q*5.24,3.459,.773,1.29,cream)
  const shape=[[x,11.92],[x+q*3.42,9.65],[x+q*6.841,6.294]]
  for(let j=1;j<shape.length;j++)beam([...shape[j-1],.107],[...shape[j],.107],.129,cream)
  block(x+q*1.66,0,.44,.27,3.9,.354,0x863a31,2)
  block(x+q*1.66,0,1.18,.343,1.37,1.99,0x953d32,2)
  beam([x+q*1.53,2.346,.952],[x+q*1.53,1.084,3.26],.048,iron)
  for(let j=0;j<15;j++)block(x+q*1.53,.04,1.03+j*.145,.033,2.25-j*.082,.034,iron)
  for(let j=0;j<14;j++)block(x+q*(1.72+j*.322),.08,.873,.035,1.12,.035,iron)
  block(x+q*3.869,1.126,.873,4.275,.068,.068,iron)
 }
 sash(f,x,6.45,1.98,2.06,cream)
 arch(B,f,x,8.51,.124,1.038,.164,cream,0x384247)
 for(let j=1;j<6;j++)beam([x,8.51,.136],[x+.883*cos(j*PI/6),8.51+.883*sin(j*PI/6),.136],.03,cream)
 block(x,1.43,.078,2.111,2.65,.218,mahogany)
 for(const q of [-.5,.5])panel(x+q,1.931,.211,.799,1.763,0xffedd4,11)
 for(let j=0;j<8;j++)block(x,0,3.21-j*.315,3.12,.238+j*.176,.329,0xbcb6ac,4)
 block(x,.09,.406,3.09,1.41,.864,0x9e9586,5)
 block(x,4.012,.646,3.66,.929,1.35,cream,4)
 block(x,4.941,.714,3.849,.115,1.49,limestone)
 for(let j=0;j<=17;j++)block(x-1.78+j*.208,5.054,1.332,.089,.117,.13,cream)
 block(x+3.141,1.105,.877,2.721,.313,.073,0x39271c)
 sign(f,x+3.141,1.135,.921,2.551,.257,'THE LONGFELLOW BAR','#f9dba4','58px Georgia')
 sign(f,x,4.174,1.34,3.24,.583,'BRATTLE HALL','#291e16','61px Georgia')
 // The burgundy cinema canopy and street poster cabinet.
 const d=-1.11
 block(d,2.357,.156,2.168,.617,1.143,crimson)
 B.poly([p(d-1.085,2.966,.73),p(d+1.085,2.966,.73),p(d+1.085,3.611,-.385),p(d-1.085,3.611,-.385)],crimson)
 sign(f,d,2.412,.744,1.951,.482,'C I N E M A','#fff9de')
 block(d-.5,.074,.906,.99,2.205,.226,iron)
 panel(d-.5,.513,1.037,.84,1.553,cream)
 panel(d-.5,.678,1.046,.753,1.174,0x5b4d4c,7)
 sign(f,d-.5,1.847,1.058,.814,.189,'BRATTLE','#5b1816')
}

function doric(B,f,j){
 const {w,block,panel,p}=f
 const n=j===12?4:6,step=(w-.98)/n
 panel(w/2,0,.011,w,4.65,0xb7afa2,5)
 for(const [y,h,depth]of [[4.239,.296,.43],[4.55,.18,.546],[13.592,.632,.495],[14.278,.312,.67],[14.65,.181,.872],[15.124,.235,.64]]){
  block(w/2,y,.122,w,h,depth,cream,4)
 }
 for(let k=0;k<=n;k++){
  const x=.49+k*step
  for(const [y,h,width,d]of [[4.729,.255,.79,.537],[4.983,.177,.683,.501],[5.16,8.082,.548,.427],[13.251,.134,.632,.472],[13.389,.192,.849,.535]]){
   block(x,y,.148,width,h,d,cream,4)
  }
  if(k===n)continue
  for(const y of [5.255,9.812])sash(f,x+step/2,y,1.81,2.956,cream)
  if(j===12||k>=3){
   const X=x+step/2,a=X-step*.431,b=X+step*.431
   if(j===11)panel(X,.465,.043,step*.879,2.48,0xffffff,11)
   const c=0x117643
   block(X,2.64,1.01,b-a,.208,.064,c)
   const A=p(a,2.843,1.047),D=p(b,2.843,1.047)
   B.poly([A,D,p(b,3.014,.427),p(a,3.014,.427)],c)
  }
 }
}
function modern(f,id,j,h,sign){
 const {w,panel,block}=f,smith=id===460,bank=id===1036
 const y=smith?8.24:4.15,n=round((h-y)/(smith?3.716:3.451))
 const rows=max(1,n),H=(h-y)/rows,N=max(1,round(w/(smith?2.666:2.29))),dx=w/N
 const edge=smith?0xb3aa9c:bank?0xc0c5c1:0x9c8981
 if(smith){
  for(let i=0;i<N;i++)panel(dx*(i+.5),.26,.03,dx-.074,7.23,0xdbe4ee,11)
  block(w/2,7.56,.117,w,.629,.668,edge,6)
 }
 for(let j=0;j<N;j++){
  const x=(j+.5)*dx
  for(let k=0;k<rows;k++){
   panel(x,y+k*H,.044,dx-.095,H-.58,0xf6efed,11)
   if(bank)panel(x,y+k*H+H*.5,.059,dx-.128,H*.284,0xd6dbda,7)
  }
  if(smith||bank)block(x-dx/2,y-.042,.16,.132,h-y,.364,edge)
 }
 for(let k=0;k<=rows;k++)panel(w/2,y+k*H-.515,.088,w,.414,edge,6)
 if(smith&&j===53){
  sign(f,w*.523,7.64,.462,22,.447,'R I C H A R D   A .   A N D   S U S A N   F .   S M I T H   C A M P U S   C E N T E R','#332f2b','bold 61px Arial')
  for(let i=0;i<4;i++){
   const x=18.5+i*4.944
   block(x,4.34,.577,1.658,7.584,.104,crimson)
   sign(f,x,9.125,.679,1.351,1.746,'H','#fff4de')
  }
 }
 if(bank&&j===9){
  block(w/2,3.872,.158,w,.412,.665,edge)
  block(w/2,17.14,.061,w,.362,.537,edge)
  for(let i=0;i<9;i++)panel((i+.5)*1.429,.371,.048,1.391,3.233,0xe2edfa,11)
 }
}

// Project each existing catalog bay onto the facade, retaining its
// tangential position. The exception list covers shared entrances,
// wrong-facing survey points and the few new pedestrian arcade fronts.
function retail(catalog,active){
 const mass='Massachusetts Avenue',brattle='Brattle Street'
 const place=(id,j,name,kind,number,street,lo,hi,custom=false)=>{
  if(!active.has(id))return
  const [,a,b,c,d]=survey[id][3].find(w=>w[0]===j)
  const w=hypot(c-a,d-b)
  const row=[name,kind,number,id,a+lo*(c-a)/w,b+lo*(d-b)/w,a+hi*(c-a)/w,b+hi*(d-b)/w,0,street,custom?'custom':true]
  catalog.keys[id]=survey[id][0]
  if(!catalog.rows.some(r=>r[3]===id&&r[0]===name))catalog.rows.push(row)
 }
 for(const row of catalog.rows){
  let [name,,,id,x,z,X,Z]=row
  if(!active.has(id)||id===1218&&row[10]==='custom')continue
  const shift=(to,wall,l,r,number,street)=>{
   if(!active.has(to))return
   const [,a,b,c,d]=survey[to][3].find(w=>w[0]===wall)
   const L=hypot(c-a,d-b)
   row[3]=id=to
   catalog.keys[to]=survey[to][0]
   ;[x,z,X,Z]=[a+l*(c-a)/L,b+l*(d-b)/L,a+r*(c-a)/L,b+r*(d-b)/L]
   if(number)row[2]=number
   if(street)row[9]=street
  }
  if(id===2797&&name==='Tasty Burger')shift(2797,23,22.42,33.22,'40','John F. Kennedy Street')
  if(id===2797&&name==='Kyōyo Haus')shift(2797,23,11.02,18.01,'36','John F. Kennedy Street')
  if(id===9030&&name==='Longfellow Bar')shift(9030,49,4.38,10.57,'40',brattle)
  if(id===1040&&name==='Harvard Coop')shift(1040,24,2.71,10.24,'1400',mass)
  if(id===1218&&name==='Harvard Coop')shift(1218,5,.29,12.79,'11',brattle)
  if(id===1039&&name==='Mint Julep')shift(1212,8,6.44,12.52)
  if(id===1502&&name==='See Eyewear')shift(1497,4,.23,7.53)
  if(id===1544&&name==='Cambridge Savings Bank')shift(1544,30,3.93,14.457)
  if(id===1543&&name==='CVS Pharmacy')shift(1543,33,.08,16.518)
  if(id===2771&&name==='Union Square Donuts')shift(2771,44,.056,4.876)
  if(id===2771&&name==='Chase')shift(2771,44,5.04,20.687)
  if(id===1041&&name==="Joe's Pizza")shift(1041,12,28.13,40.28)
  if(id===1217&&name==='Gap')shift(1217,0,.086,8.68)
  if(id===1217&&name==="Lou's")shift(1217,1,.091,7.37)
  if(id===1262&&name==='Harvard Book Store')shift(1262,71,.073,11.005)
  const L=hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L
  let score=Infinity,best
  for(const [,a,b,c,d,h]of survey[id][3]){
   const w=hypot(c-a,d-b),U=(c-a)/w,V=(d-b)/w
   if(w<2.176||U*u+V*v<.963)continue
   const l=U*(x-a)+V*(z-b),r=U*(X-a)+V*(Z-b)
   if(r<1.095||l>w-1.095)continue
   const dist=(Math.abs(V*(x-a)-U*(z-b))+Math.abs(V*(X-a)-U*(Z-b)))/2
   const cost=dist+.415*(max(-l,0)+max(r-w,0))+max(0,3.1-h)
   if(cost>=score||dist>6)continue
   const left=max(.058,l),right=min(w-.058,r)
   if(right-left<2.04)continue
   best=[a+left*U,b+left*V,a+right*U,b+right*V]
   score=cost
  }
  // Two glazed vestibules project beyond the upper-story wall. Keep
  // their mapped street edges and wrap the jambs in projectingBays().
  const extended=id===460&&name==='Pavement Coffeehouse'||id===1041&&name==="Cardullo's Gourmet Shoppe"
  if(best&&!extended)row.splice(4,4,...best)
  row[10]=id===1040||id===9030||id===1259&&name==='Hong Kong'||id===2797&&name!=="Le's"?'custom':true
  if(id===1488&&name==='Harvest')row[11]=[-3862,-2172]
  if(id===1544&&name==='Cambridge Savings Bank')row[11]=[-3593,-2151]
  if(id===1262&&name==='Harvard Book Store')row[8]=-1
 }
 place(2797,24,'Tenoch Mexican','restaurant','83','Mount Auburn Street',21.01,31.39,true)
 place(1036,9,'Bank of America','bank','1414',mass,13.01,28.317)
 place(1543,1,'Blank Street Coffee','cafe','1380',mass,.168,8.769)
 const cafe=catalog.rows.find(r=>r[3]===1543&&r[0]==='Blank Street Coffee')
 if(cafe)cafe[11]=[-3638,-2166]
 place(1041,12,'Topdrawer','stationery','5',brattle,14.13,19.787)
 place(1039,1,'PopUp Bagels','bakery','1430',mass,7.771,14.759)
 place(9030,49,'Brattle Theatre','theatre','40',brattle,.12,3.131,true)
}

function projectingBays(B,catalog){
 for(const [name,,,id,x,z,X,Z]of catalog.rows){
  const smith=id===460&&name==='Pavement Coffeehouse'
  const cardullo=id===1041&&name==="Cardullo's Gourmet Shoppe"
  if(!smith&&!cardullo)continue
  const f=line(B,x,z,X,Z),w=f.w,d=smith?5.611:1.209,h=smith?6.875:4.133
  f.block(w/2,.045,-d/2-.008,w,.221,d,0x837d73,4)
  f.block(w/2,h-.259,-d/2,w+.137,.265,d+.182,0x494543)
  for(const q of [-1,1]){
   const a=q<0?w:0
   const frame=side(B,f,a,-d/2,q)
   frame.panel(0,.21,0,d,h-.432,iron)
   const n=smith?4:1
   for(let j=0;j<n;j++)frame.panel((j+.5)*d/n-d/2,.34,.022,d/n-.119,h-.741,0xf4dfd6,11)
   f.block(a,.217,-.079,.141,h-.333,.174,iron)
  }
  if(smith)for(let j=0;j<7;j++)f.panel(w*(j+.5)/7,3.759,-.015,w/7-.039,2.907,0xf9f3e6,11)
  if(cardullo){
   f.block(w/2,3.779,0,w,.232,.188,iron)
   for(let i=0;i<3;i++){
    const a=1.773+i*2.682
    f.beam([a,3.989,-.072],[a,4.23,.486],.038,iron)
    f.lathe(a,.483,[[.174,4.073],[.174,4.111,0xffdcad,16],[.044,4.224]],iron,8)
   }
  }
 }
}
function frontage(B,f,id,j,h,sign){
 const {w,block,panel}=f,x=w/2
 if(id===1259&&j===48)return
 if(id===1040&&j===24)return coop(B,f,sign)
 if(id===1544&&j===30)return savings(B,f,sign)
 if(id===1543&&(j===1||j>=26&&j<=33))return cvs(f,j,sign)
 if(id===9030&&j===49)return brattle(B,f,sign)
 if(id===1262&&[1,71,72,74].includes(j))return // Complete elevations in bookrow.js
 if(id===1502&&[11,12].includes(j))return doric(B,f,j)
 if(id===2771&&j>=80&&j<88){
  panel(x,.08,.025,w+.03,3.95,limestone,5)
  panel(x,.48,.047,w-.145,2.88,0xffedd2,11)
  for(const y of [4.044,8.132,12.213]){
   panel(x,y+.421,.051,w-.119,2.789,cream)
   panel(x,y+.529,.066,w-.208,2.57,0xfaf8ef,8)
   block(x,y,.065,w+.065,.135,.248,limestone)
  }
  block(x,15.707,.086,w+.13,.342,.422,cream)
  return
 }
 if(w<2.15||h<3.92)return
 if([460,1036,1218,1488,1494].includes(id))return modern(f,id,j,h,sign)
 const yard=id===3042||id===3060
 const key=id===1041&&j===12||id===1418&&j===69||id===2771&&[44,79,88].includes(j)||yard||id===1039&&(j===1||j===5)
 const trim=yard||id===1041||id===2771?cream:[0xece5d3,0x48413a,0x262c2b,0xcabcac][id%4]
 const start=yard?.07:3.88
 const n=max(0,round((h-.36-start)/(yard?3.54:3.77))),dy=(h-.583-start)/max(1,n)
 const m=max(1,round(w/(yard?2.85:id===1041?2.576:2.74+(id%7)*.105))),dx=w/m
 if(!yard){
  panel(x,.144,.014,w,3.679,0x48423a)
  for(let k=0;k<m;k++){
   const u=(k+.5)*dx
   panel(u,.353,.038,dx-.34,2.596,0xdacbb9,11)
   panel(u,2.513,.053,dx-.296,.081,trim)
   panel(u,.367,.062,.074,2.574,trim)
  }
  panel(x,3.574,.057,w,.108,limestone)
 }
 if(!n||dy<1.8)return
 for(let k=0;k<m;k++){
  const a=(k+.5)*dx
  for(let l=0;l<n;l++){
   const y=start+dy*(l+.196),span=min(1.695,dx*.593),height=dy*.657
   if(id===1418&&j===69){
    for(const q of [-1,1])sash(f,a+q*.596,y,1.125,height,trim,false)
    block(a,y-.158,.081,2.511,.17,.253,limestone)
   }else sash(f,a,y,span,height,trim,key)
   if(key)panel(a,y+height+.022,.061,span+.166,.137,limestone)
  }
 }
 if(key){
  for(const y of [start,h-.641,h-.197])block(x,y,.119,w,.169,.434,limestone)
  for(let i=0;i<w/.473-1;i++)panel(.321+i*.473,h-.471,.116,.192,.244,cream)
  for(const q of [-1,1])block(x+q*(x-.171),start+.28,.091,.259,h-start-.92,.238,limestone)
 }else panel(x,h-.297,.058,w,.227,limestone)
 if(id===1041&&j===13){
  block(x,2.914,.124,w,.78,.332,0xfff1dc)
  sign(f,x,2.974,.303,w-.13,.601,'Joe’s  PIZZA','#bb1d24','italic bold 62px Georgia')
  block(x,.12,.064,w,.251,.303,0xbc2431)
 }
 if(id===1041&&j===12){
  for(let i=0;i<7;i++)block(1.175+i*5.944,.134,.123,.259,3.604,.341,0xa34d3d,2)
 }
}
export function harvard(T,scene,buildings,catalog,material){
 const active=new Set()
 for(const [key,[[x,z,n]]]of Object.entries(survey)){
  const b=buildings[key]
  if(b?.p.length===n&&b.p[0][0]===x&&b.p[0][1]===z)active.add(+key)
 }
 if(!active.size)return
 retail(catalog,active)
 const {sign,finish}=letters(T,scene)
 const zones=[batch(T,material),batch(T,material),batch(T,material)]
 for(const id of active){
  const [[x],V,F,spans]=survey[id],b=buildings[id],B=zones[x< -3720?0:x< -3520?1:2]
  b.h=max(...V.map(v=>v[2]));b.handBuilt=true
  stonework(B,id,V,F)
  for(const [j,a,z,c,d,h]of spans){
   if(id===2797&&(j===23||j===24)||id===1218&&(j<3||j>6&&j<12||j>=15)||id===1212&&j===9)continue
   frontage(B,line(B,a,z,c,d),id,j,h,sign)
  }
 }
 const kiosk=buildings[17848]
 if(kiosk?.p[0][0]===-3611.6&&kiosk.p[0][1]===-2179.1){
  kiosk.handBuilt=true
  plaza(zones[1],sign)
  if(active.has(3042)&&active.has(3060))yardFence(zones[1],sign)
  projectingBays(zones[1],catalog)
 }
 zones.forEach((B,i)=>scene.add(B.mesh(['Brattle Street','Harvard Square','Massachusetts Avenue • Harvard'][i])))
 finish()
}

// Harvard Yard perimeter between Straus and Lehman Halls. The gap in
// the rail follows the pedestrian opening, with the leaves folded back.
function yardFence(B,sign){
 const walls=[[-3590.47,-2265.46,-3600.51,-2212.12],[-3600.51,-2212.12,-3600.5,-2203.81],
  [-3600.5,-2198.18,-3598.63,-2189.94],[-3598.63,-2189.94,-3577.53,-2156.22]]
 for(const [x,z,X,Z]of walls){
  const {w,block,panel}=line(B,x,z,X,Z)
  const count=round(w/4.861),step=w/count
  block(w/2,0,0,w,.371,.352,brick,2)
  block(w/2,.372,0,w,.093,.415,limestone)
  for(const y of [.611,1.928,2.149])block(w/2,y,0,w,.054,.068,iron)
  for(let j=0;j<count;j++){
   const x=j*step
   block(x,.023,0,.444,2.286,.529,brick,2)
   block(x,2.305,0,.581,.177,.6,limestone)
   for(let i=1;i<25;i++){
    const a=x+i*step/25
    panel(a,.42,.01,.037,1.935,iron)
    panel(a,2.232,.024,.068,.092,iron)
   }
  }
 }
 const f=B.frame(-3600.5,-2201,0,1),{block,beam,lathe}=f
 for(const q of [-1,1]){
  const x=q*2.61
  block(x,.046,0,1.116,4.418,1.157,0x9a4838,2)
  for(const [w,y,h]of [[1.33,.044,.492],[1.194,.535,.134],[1.212,3.591,.153],[1.269,4.252,.135],[1.383,4.391,.182],[1.021,4.573,.121]]){
   block(x,y,0,w,h,w,limestone,4)
  }
  lathe(x,0,[[.244,4.694],[.179,4.764],[.159,4.817],[.212,4.879],[.234,4.986],[.184,5.124],[.019,5.197]],limestone,10)
  for(let j=0;j<13;j++)block(q*2.043,.098,-j*.153,.041,3.052,.039,iron)
  for(const y of [.324,2.798,3.039])block(q*2.043,y,-.92,.081,.061,1.915,iron)
  for(let k=0;k<5;k++){
   const a=q*(.599+k*.306),y=4.195-.14*a*a
   for(let i=0;i<9;i++){
    const ring=t=>[a+.147*cos(t),y+.148*sin(t),0]
    beam(ring(i*2*PI/9),ring((i+1)*2*PI/9),.023,iron,4)
   }
  }
 }
 for(const d of [-.188,.183])for(let k=-12;k<12;k++){
  const arc=j=>[j*.177,4.197+d-.141*(j*.177)**2,0]
  beam(arc(k),arc(k+1),.045,iron)
 }
 block(0,3.889,0,1.228,.611,.164,iron)
 sign(f,0,3.957,.091,1.101,.434,'1 8 7 5','#e2c37f')
}
