// A visit to the old Beacon Hill Pub. Local +x is to the right as seen
// from Charles Street, -z toward the rear. See tools/shops/pubInside.md.
import {pubStage,stageArt} from './pubStage.js'
import {batch,dice} from './architectural.js'
const {sin,cos,PI}=Math,turn=PI*2
const iron=0x201a22,oak=0x783920,wood=0x442022,light=0xe2935a,brass=0xcb864e,chrome=0xb9acaa
const white=0xffffff,red=0xa32e2d

// One small, self-lit sheet for all of the printed details, tubes and screens.
function artwork(T){
 const page=document.createElement('canvas')
 page.width=2048;page.height=1408
 const c=page.getContext('2d'),tiles={},rand=dice(149)
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,turn);c.fill()}
 const text=(name,x,y,size,width,ink,font='bold Georgia')=>{
  const [style,face]=font.split(' ')
  c.fillStyle=ink;c.font=style+' '+size+'px '+face;c.fillText(name,x,y,width)
 }
 function tile(key,x,y,w,h,paint){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  c.textAlign='center';c.textBaseline='middle'
  paint(w,h);c.restore()
  const a=(x+2)/2048,b=(x+w-2)/2048,l=1-(y+h-2)/page.height,r=1-(y+2)/page.height
  tiles[key]=[a,l,b,l,b,r,a,r]
 }
 tile('mirror',0,0,1280,240,(w,h)=>{
  box(0,0,w,h,'#120f20')
  for(let k=0;k<22;k++)disc(w*rand(),rand()*h,rand()*69+12,['#973f521a','#1e446b42','#3241b730'][k%3])
  c.strokeStyle='#b68168';c.lineWidth=4;c.strokeRect(16,15,w-32,h-30)
  for(const x of [14,w-14])for(const y of [14,h-14])disc(x,y,14,'#170f1e')
  c.scale(1,1.32);text('BEACON HILL PUB',w/2,98,154,w-76,'#f7cda8','normal Georgia')
 })
 const neon=(key,i,label,hue)=>{
  tile(key,512*i,256,512,352,()=>{
   box(0,0,512,352,'#161129')
   const g=c.createRadialGradient(256,176,55,256,176,273)
   g.addColorStop(0,hue+'96');g.addColorStop(.6,hue+'56');g.addColorStop(1,hue+'00');box(0,0,512,352,g)
   c.shadowColor=hue;c.shadowBlur=23
   c.translate(256,176);c.rotate(i%2?.029:-.11)
   for(const [width,color] of [[22,hue],[12,hue],[5,'#ffe8b9']]){
    c.beginPath();c.ellipse(0,0,i?193:152,144,0,0,turn);c.lineWidth=width;c.strokeStyle=color;c.stroke()
   }
   box(-240,-48,480,96,'#11132b')
   for(const [a,color] of [[95,hue],[88,'#fff9df']])text(label,0,7,a,452,color,'bold Georgia')
   if(i===0)text('BELGIAN WHITE',0,81,18,255,'#8bc2ff')
   if(i===1)text('St. James’s Gate',0,77,25,238,'#ffba4b','italic Georgia')
   if(i===2)text('B O S T O N',0,71,23,220,'#faffff')
  })
 }
 neon('moon',0,'Blue Moon','#087cff');neon('stout',1,'GUINNESS','#fa5a12')
 neon('light',2,'BUD LIGHT','#0665ff');neon('ale',3,'HIGH LIFE','#fa244b')
 tile('till',1280,0,256,112,()=>{
  box(0,0,256,112,'#170f18')
  box(16,15,224,35,'#051814')
  text('TOTAL    0.00',128,33,23,198,'#7affbb','bold Courier')
  for(let i=0;i<20;i++)box(24+10.62*i,67,4,21,'#372833')
 })
 tile('cash',1536,0,256,112,()=>{
  box(0,0,256,112,'#f7e5a3')
  text('CASH ONLY',128,36,44,225,'#2a1911')
  text('ATM INSIDE',128,83,28,221,'#702421')
 })
 tile('tap',1536,112,256,128,()=>{
  box(0,0,256,128,'#eddfc1')
  text('Narragansett',128,45,42,238,'#84282e','italic Georgia')
  text('L A G E R',128,91,26,216,'#302639')
 })
 tile('dart',1792,0,256,256,()=>{
  box(0,0,256,256,'#25151a')
  disc(128,128,127,'#100e10')
  for(let i=0;i<20;i++){
   c.save();c.translate(128,128);c.rotate(i*PI/10)
   for(const [r,d] of [[104,1],[97,0],[65,1],[59,0]]){
    c.fillStyle=d?(i%2?'#157060':'#bb3431'):(i%2?'#ddd9b0':'#14131a')
    c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-PI*.55,-PI*.45);c.fill()
   }
   text(String([20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5][i]),0,-114,13,24,'#eee');c.restore()
  }
  disc(128,128,11,'#266c58');disc(128,128,6,'#f3482c')
 })
 for(let i=0;i<3;i++)tile(['tv','golf','music'][i],512*i,616,512,288,()=>{
  box(0,0,512,288,'#203044')
  if(i===0){
   for(let a=0;a<9;a++){
    box(a*57,5,57,266,a%2?'#41795d':'#386d4e')
    box(a*57,5,2,266,'#cce3be')
    text(String(10*Math.min(a,9-a)),a*57,214,22,28,'#dce2c8')
   }
   for(let a=0;a<22;a++){
    const x=235+rand()*112,y=55+rand()*128
    disc(x+3,y+6,10,'#12221781');disc(x,y,9,a%2?'#e9ebed':'#11223d');disc(x,y-5,6,a%2?'#d43f30':'#a5b9c7')
   }
   box(65,238,385,37,'#0a1834')
   text('NE    28      •      NY    17      4TH   2:14',256,257,20,393,'#fff','bold Arial')
  }else if(i===1){
   box(0,0,512,128,'#648ddb');box(0,128,512,160,'#567e22')
   for(let j=0;j<29;j++)disc(rand()*512,126,15+rand()*36,'#35452e')
   disc(258,304,170,'#acc94c');box(258,70,5,122,'#fcf2de');box(260,70,67,39,'#dc343c')
   text('GOLF',256,54,63,341,'#fffba1')
  }else{
   for(let k=0;k<15;k++)box(24+k*31,91,25,15+rand()*96,['#e7575b','#5c9cf7','#fbb554'][k%3])
   text('MUSIC',256,50,61,410,'#8ceaff');text('SELECT  A  SONG',256,239,28,389,'#fff')
  }
 })
 tile('arcade',1536,616,512,288,()=>{
  box(0,0,512,288,'#311925')
  disc(256,131,121,'#c7582e')
  text('BASKETBALL',256,88,65,472,'#ffe2aa')
  text('00   :   24',256,201,82,455,'#ffdf5b','bold Courier')
 })
 for(const [i,s] of ['CHALLENGE','ON DRAUGHT','GOLF','RESTROOMS'].entries())tile('stripe'+i,i*512,912,512,112,()=>{
  box(0,0,512,112,['#a63528','#5c3223','#19593c','#1d242a'][i])
  text(s,256,60,61,471,'#ffe1b1')
 })
 stageArt(c,tile,box,disc,text)
 const map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return {map,tiles}
}

// The restrained pools of light live only on the interior geometry. Outside
// lighting and the cost of rendering the rest of the city are independent.
function tavernMaterial(T,map,glass,mid,showTime){
 const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true})
 m.onBeforeCompile=s=>{
  s.uniforms.roomMirror=glass
  s.uniforms.mirrorY=mid
  s.uniforms.showTime=showTime
  const share='varying vec3 pubPos, pubNormal, pubEye; varying float pubKind;\n'
  s.vertexShader=share+'attribute vec3 pubSpace; attribute float finishId;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   pubKind=finishId;
   pubPos=pubSpace;
   pubNormal=normal;pubEye=cameraPosition-position;
  `)
  s.fragmentShader=share+'uniform sampler2D roomMirror;uniform float mirrorY;uniform float showTime;\n'+s.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 P=pubPos;
   float x=P.x, d=-P.z, y=P.y;
   float bar=1.-step(6.1,x);
   float lane=mix(8.47,2.18,bar);
   float lampD=mod(d-1.63,2.34)-1.17;
   vec3 lamp=vec3(x-lane,y-2.59,lampD);
   float warm=.72/(.29+dot(lamp,lamp));
   vec3 coldDist=vec3(x-mix(10.5,1.57,bar),.54*(y-2.45),d-5.12);
   float blue=1.3/(.54+dot(coldDist,coldDist));
   vec3 ambDist=vec3(x-mix(6.65,1.46,bar),.65*(y-2.4),d-8.58);
   float amber=1.21/(.6+dot(ambDist,ambDist));
   float back=bar*smoothstep(3.64,5.65,x)*smoothstep(2.8,4.1,d)/(1.+1.85*pow(abs(y-1.81),2.));
   float endLight=1./(1.+pow(abs(d-11.4),2.)+pow(abs(y-2.15),2.));
   vec3 light=vec3(.19,.137,.16)+warm*vec3(1.2,.65,.32)
    +blue*vec3(.073,.22,1.52)+amber*vec3(1.3,.4,.2)
    +back*vec3(1.57,1.06,.62)+endLight*vec3(.29,.51,1.46);
   if(bar<.5&&d>8.2){
    float t=max(0.,showTime),a=x-8.575,spread=1.+.32*(2.7-y);
    float stage=smoothstep(8.2,9.8,d);
    float wash=.63+.28*sin(2.53*t+y*1.3);
    float pink=(a-.77*sin(1.67*t)+.9)/spread;
    float teal=(a+.66*cos(2.07*t)-.69)/spread;
    light+=stage*(vec3(.84,.12,.25)+vec3(3.6,.18,.48)*wash/(.38+pink*pink*5.)
     +vec3(.25,.97,4.7)*(1.12-wash)/( .28+teal*teal*3.7));
   }
   vec3 N=normalize(pubNormal);
   vec3 V=normalize(pubEye);
   float sheen=1.-abs(dot(N,V));
   float vertical=abs(N.y);

   float spec=pow(clamp(sheen,0.,1.),3.);
   if(pubKind>11.5){
    vec3 paint=texture2D(map,vMapUv).rgb;
    diffuseColor.rgb*=paint;
    if(pubKind>13.5){
     vec2 st=vec2((8.437-d)/5.822,.5+(cameraPosition.y-pubEye.y-mirrorY)/1.12);
     vec3 reflected=texture2D(roomMirror,st).rgb;
     diffuseColor.rgb=paint*vec3(.97,.94,.86)+(.59+.29*spec)*reflected*(1.-smoothstep(.1,.72,paint.r));
    }else if(pubKind>12.5)diffuseColor.rgb=paint*light+.008*light+spec*.078*light;
   }else if(pubKind<10.5){
    float bounce=1.;
    if(pubKind>7.5&&pubKind<8.5){
     bounce=.22;
     float wall=min(abs(x-lane+.75),abs(x-lane-3.6));
     diffuseColor.rgb*=.46+.54*smoothstep(.04,.64,wall);
     vec2 tile=P.xz*3.69;
     vec2 r=abs(fract(tile)-.5);
     float grout=smoothstep(.472,.495,max(r.x,r.y));
     float shade=fract(sin(dot(floor(tile),vec2(21.37,75.1)))*7321.03);
     diffuseColor.rgb*=.8+.25*shade-.53*grout;
     vec2 seat=vec2(x-3.38,mod(d-3.85+.344,.688)-.344);
     if(d>3.5&&d<11.9)diffuseColor.rgb*=.37+.63*smoothstep(.12,.38,length(seat));
     if(bar>.5){
      diffuseColor.rgb*=.64+.36*smoothstep(0.,.53,min(abs(3.95-x),abs(x-1.58)));
      if(d>2.65&&d<8.4)diffuseColor.rgb*=.45+.55*smoothstep(.09,.66,abs(2.02-x));
     }else{
      vec2 table=max(abs(vec2(x-9.444,d-3.258))-vec2(.34,.76),0.);
      float cab=min(length(vec2(x-7.09,d-8.41)),length(vec2(x-10.21,d-5.89)));
      diffuseColor.rgb*=.21+.79*smoothstep(0.,.52,min(length(table),cab-.36));
     }
    }
    if(pubKind>8.5&&pubKind<9.5){
     float streak=x*74.+y*122.+2.*sin(d*3.75)+.5*sin(d*16.+y*4.);
     diffuseColor.rgb*=1.+.14*sin(streak)+.09*sin(streak*2.7);
    }
    vec3 edge=vec3(.57,.27,.086);
    float facet=abs(dot(N,normalize(vec3(.73,.33,.49))));
    float shade=mix(.48,1.,facet)+.25*vertical;
    float corner=.43+.57*smoothstep(.09,.55,y+.64*vertical);
    diffuseColor.rgb*=light*(.73+.15*vertical)*shade*corner;
    if(pubKind>9.5){
     float glint=pow(abs(dot(N,normalize(V+vec3(-.58,.31,-.734)))),9.);
     diffuseColor.rgb+=glint*vec3(.38,.315,.275)*light+.031*light;
    }
    // Brass and lacquer catch the long strip of bulbs over the counter.
    if(bar>.5&&x>3.72&&x<4.39&&d>4.27&&abs(y-1.199)<.006){
     float reflected=mod(d+V.x*.41,1.087)-.544;
     diffuseColor.rgb+=edge*(.016/(.02+reflected*reflected*5.+pow(abs(x-4.05),2.)));
    }
    if(bar>.5&&x>3.68&&x<5.78){
     float strip=abs(mod(d-3.195,3.709)-1.8545);
     float glow=1.-smoothstep(.54,1.31,strip);
     if(y>1.18&&y<1.207){
      float trail=abs(x-4.09-.035*sin(16.*d));
      diffuseColor.rgb+=(vec3(.24,.102,.03)*glow+vec3(.022,.069,.245)*blue)*.017/(.022+trail*trail);
     }
     if(y>2.67&&y<2.83)diffuseColor.rgb*=.5+.26*glow;
    }
    diffuseColor.rgb+=light*(.0022+spec*.022)*bounce;
    vertical*=bounce;
    diffuseColor.rgb+=vertical*vec3(.023,.088,.31)*(blue*.25+endLight*.057);
    diffuseColor.rgb+=vertical*vec3(.44,.098,.024)*amber*.13;
    diffuseColor.rgb+=vertical*vec3(.26,.14,.063)*warm*.087;
   }
  `)
 }
 return m
}

export function pubInside(T,scene,B,f){
 const glass={value:null},mid={value:0},showTime={value:0}
 const rand=dice(1949),{map,tiles}=artwork(T),mat=tavernMaterial(T,map,glass,mid,showTime)
 const M=batch(T,mat),{p}=f
 const [x0,,z0]=p(0,0,0),[x1,,z1]=p(1,0,0),u=x1-x0,v=z1-z0
 const A=M.frame(x0,z0,u,v)
 const {block,beam,lathe}=A
 // Right-facing and left-facing wall frames. Along the left wall positive
 // coordinates go toward the back. Along the right they go toward the front.
 function side(x,q){
  const [a,,b]=p(x,0,0)
  return M.frame(a,b,v*q,-u*q)
 }
 const L=side(1.43,1),R=side(5.78,-1),G=side(6.38,1),H=side(10.77,-1)
 const quad=(f,x,y,d,w,h,c,t=0,key=null,top=d)=>{
  const l=x-w/2,r=x+w/2
  M.poly([f.p(l,y,d),f.p(r,y,d),f.p(r,y+h,top),f.p(l,y+h,top)],c,t,key?tiles[key]:null)
 }
 function sign(f,key,x,y,d,w,h,lit=true,top=d){
  quad(f,x,y,d,w,h,white,lit?12:13,key,top)
 }
 const deck=(x,d,y,w,l,col,t=9)=>{
  const a=x-w/2,b=x+w/2,k=d-l/2,m=d+l/2
  M.poly([p(a,y,m),p(b,y,m),p(b,y,k),p(a,y,k)],col,t)
 }
 const stone=0x4a2830
 const joint=0x170e18
 for(const [l,r] of [[1.43,5.78],[6.38,10.77]]){
  // Small ceiling and tile spans follow the same terrain slope as the house.
  for(let i=0;i<12;i++){
   const d=-.83-(i+.5)*.929
   deck((l+r)/2,d,.115,r-l+.02,.929,0xa35a3e,8)
   deck((l+r)/2,d,3.04,r-l+.02,.929,0xd4ab83,0)
  }
 }
 for(const [wall,q,d0] of [[L,1,.83],[R,-1,2.43],[G,1,2.43],[H,-1,.83]]){
  const w=11.96-d0,x=q*(w/2+d0)
  quad(wall,x,.103,0,w,2.944,0x573338,9)
  for(const [y,h] of [[.115,.145],[1.1,.066],[2.89,.151]])wall.block(x,y,.027,w,h,.083,wood)
  for(let i=d0+.12;i<11.9;i+=.35)wall.block(q*i,.17,.016,.029,2.765,.031,joint)
 }
 block(6.08,.095,-7.19,.6,2.97,9.52,wood)
 for(let i=0;i<4;i++){
  const d=-2.8-i*2.34
  for(const [x,w] of [[3.6,4.36],[8.57,4.36]])block(x,2.875,d+.675,w,.164,.16,wood)
 }
 // Rear passage reads through to a second, more distant bar.
 for(const [x,w] of [[3.61,4.4]]){
  block(x,.078,-11.947,w,2.967,.042,0x231421)
  block(x,2.421,-11.74,w,.612,.32,wood)
  for(let i=0;i<8;i++)block(x-1.7+.48*i,1.02,-11.876,.398,.762,.084,i%2?0x4e5b6b:0x995137)
  block(x,.89,-11.781,w,.123,.154,0xbc845c)
  for(const j of [-1,1])block(x+1.038*j,.112,-11.657,.189,2.41,.28,wood)
  sign(A,'stripe3',x-.78,2.564,-11.527,.698,.157)
 }
 block(2.12,.097,-10.307,1.38,2.949,3.254,stone)
 for(const x of [2.056]){
  block(x,.115,-8.548,.94,2.31,.134,iron)
  block(x,.147,-8.46,.827,2.187,.06,wood)
  block(x+.324,1.081,-8.394,.065,.142,.079,brass)
 }
 sign(A,'light',2.091,1.744,-8.38,1.037,.778)
 pubStage(M,A,sign,deck)
 // The dark mirror and sign span the row of five narrow wall tables.
 L.block(5.526,1.12,.048,5.896,1.05,.098,iron)
 quad(L,5.526,1.447,.114,5.822,.698,white,14,'mirror')
 for(let j=0;j<13;j++)quad(L,2.804+j*.455,1.164,.101,.44,.273,j%3?0x806952:0x375b76)
 sign(L,'moon',4.909,2.075,.134,1.278,.866)
 sign(L,'stout',7.34,2.181,.132,1.048,.707)
 sign(L,'ale',3.254,2.268,.139,.855,.547)
 sign(L,'tap',6.285,2.303,.132,.736,.431,false)
 for(const [x,t] of [[9.871,'ale'],[4.9,'light'],[2.039,'moon']])sign(H,t,-x,2.036,.121,1.052,.788)

 function swivel(x,d,dark=false){
  lathe(x,d,[[.178,.115],[.178,.158],[.056,.206],[.047,.786],[.188,.819],[.207,.912,dark?iron:oak],[.18,.936,wood],[0,.936]],iron,10)
  lathe(x,d,[[.169,.369],[.186,.38,brass],[.187,.397,chrome],[.165,.416,iron]],iron,10)
  if(!dark){
   for(const side of [-1,1])beam([x-.143,.824,d+.151*side],[x-.229,1.304,d+.164*side],.022,oak,6)
   block(x-.223,1.047,d,.081,.272,.398,oak)
   block(x-.267,1.076,d,.014,.217,.339,wood)
  }
 }
 for(let i=0;i<5;i++){
  const d=-3.15-i*1.128
  block(2.023,1.034,d,.973,.081,.412,oak);deck(2.023,d,1.117,.966,.413,0xaf6845)
  lathe(2.19,d+.044,[[.062,1.119],[.062,1.125],[.049,1.125,brass],[0,1.125]],i%2?red:iron,12)
  block(1.773,.143,d,.158,.889,.321,wood)
  for(const s of [-1,1])swivel(2.205,d+.39*s,true)
 }
 L.block(5.513,1.023,.11,5.91,.103,.279,oak)
 for(let i=0;i<12;i++)swivel(3.38+.088*rand(),-3.85-.688*i)

 // The rounded laminate counter and offset overhead light valance.
 block(4.074,.11,-7.967,.49,1.032,7.491,wood)
 for(let i=0;i<13;i++)block(3.802,.17,-4.349-.592*i,.063,.897,.051,oak)
 beam([3.578,.368,-4.14],[3.578,.368,-11.67],.032,brass,8)
 function lip(y,h,top,side,t){
  block(4.061,y,-7.938,.632,h,7.318,side)
  block(5.384,y,-3.365,.82,h,.636,side)
  deck(4.061,-7.938,top,.636,7.318,t)
  deck(5.384,-3.365,top,.822,.636,t)
  for(let k=0;k<16;k++){
   const arc=(i,r,y1)=>p(4.976-r*cos(i*PI/32),y1,-4.279+r*sin(i*PI/32))
   M.poly([arc(k,1.23,top),arc(k+1,1.23,top),arc(k+1,.598,top),arc(k,.598,top)],t,9)
   M.poly([arc(k,1.23,top),arc(k+1,1.23,top),arc(k+1,1.23,y),arc(k,1.23,y)],side)
   M.poly([arc(k,.598,top),arc(k+1,.598,top),arc(k+1,.598,y),arc(k,.598,y)],side)
   M.poly([arc(k,1.23,y),arc(k+1,1.23,y),arc(k+1,.598,y),arc(k,.598,y)],t)
  }
 }
 lip(.118,.96,1.084,wood,oak)
 lip(1.084,.113,1.199,0x76371f,0xb76e41)
 lip(2.782,.257,3.045,wood,oak)
 block(4.846,2.807,-8.036,1.879,.224,7.65,0xe0ad73,9)
 block(4.348,1.114,-7.94,.065,.055,7.33,chrome)
 block(3.75,1.168,-7.941,.018,.022,7.315,light)
 for(let k=0;k<7;k++){
  const z=-4.552-k*1.087
  lathe(4.018,z,[[.075,2.785],[.068,2.768,iron]],iron,8)
  deck(4.018,z,2.768,.099,.099,0xffebc5,11)
 }


 function chandelier(x,d){
  beam([x,2.262,d],[x,3.03,d],.02,iron)
  lathe(x,d,[[.016,2.142],[.058,2.22],[.073,2.289],[.031,2.37],[.024,2.478]],brass,8)
  for(let i=0;i<5;i++){
   const a=turn*i/5,tip=(r,y)=>[x+r*cos(a),y,d+r*sin(a)]
   const points=[tip(.05,2.269),tip(.204,2.201),tip(.289,2.255),tip(.299,2.347)]
   for(let j=1;j<4;j++)beam(points[j-1],points[j],.013,brass,4)
   const [X,,Z]=points[3]
   lathe(X,Z,[[.052,2.347],[.026,2.368],[.021,2.457]],brass,6)
   for(let j=0;j<6;j++){
    const pt=(q,r,y)=>p(X+r*cos(q*PI/3),y,Z+r*sin(q*PI/3))
    M.poly([pt(j,.018,2.456),pt(j+1,.018,2.456),pt(j+1,.039,2.512),pt(j,.039,2.512)],0xffb54d,11)
    M.poly([pt(j,.039,2.512),pt(j+1,.039,2.512),pt(j,0,2.595)],0xffedb0,11)
   }
  }
 }
 for(const d of [-4.26,-8.27]){
  block(3.775,2.494,d,.294,.415,.304,iron)
  for(let j=0;j<9;j++)quad(A,3.775,2.549+.028*j,d+.154,.226,.009,0x4f4144)
  quad(A,3.775,2.522,d+.155,.044,.012,brass)
 }
 for(let i=0;i<4;i++)chandelier(2.187,-2.8-2.34*i)
 for(let i=0;i<3;i++)chandelier(8.471,-2.8-2.34*i)
 for(const x of [2.74,7.512])beam([x,2.841,-.86],[x,2.841,-11.89],.034,iron,8)

 // The shelves of backlit bottles, taps, point-of-sale monitor and brass rail.
 function bottle(x,z,y,h=.287){
  const tone=[0x7c4820,0x2c533f,0xc68127,0x583820,0x913318,0x345242,0xb4b7ba][Math.floor(rand()*7)]
  const label=[0xeacfac,0xcd7030,0x151b2c,0xe1cfba,0xb79256,0xdf5946][Math.floor(rand()*6)]
  const a=h*.16
  lathe(x,z,[[a,y],[a,y+.15*h],[a,y+.193*h,brass],[a,y+.47*h,label],[a,y+.54*h,wood],[a,y+.59*h,label],
    [a,y+.67*h],[a*.34,y+.772*h],[a*.34,y+.9*h],[a*.39,y+.947*h,brass],[a*.417,y+h,rand()<.5?brass:iron]],tone,6,10)
 }
 for(const y of [.971,1.349]){
  block(5.548,y,-7.36,.427,.094,6.808,oak)
  for(let i=0;i<42;i++)if(i<15||i>20){
   const z=-4.151-.157*i
   bottle(y>1.14?5.596:5.41,z+rand()*.044,y+.094,.211+rand()*.142)
  }
 }
 for(let j=0;j<2;j++){
  const z=-5.05-3.709*j
  quad(R,z,1.05,.041,2.111,1.461,0xc69962)
  // Amber diffusers and separators behind the upper shelf.
  for(let k=0;k<8;k++){
   const a=z+(k-3.5)*.256
   quad(R,a,1.448,.053,.247,.399,k%3?0xffc46f:0xffdd96,11)
   quad(R,a,1.35,.342,.247,.017,0xffda91,11)
  }
  R.block(z,1.838,.098,2.12,.054,.207,wood)
  for(const q of [-1,1])R.block(z+q*1.067,1.047,.147,.078,1.49,.287,oak)
  R.block(z,2.519,.138,2.222,.08,.281,brass)
  quad(R,z,2.48,.244,2.148,.042,0xffde8d,11)
  R.block(z,.115,.21,2.56,.849,.421,0x534c54)
  for(const s of [-1,1]){
   R.block(z+.593*s,.176,.43,1.127,.705,.052,iron)
   R.block(z+.593*s,.761,.468,.439,.036,.072,chrome)
  }
  for(let i=0;i<6;i++){
   const d=z+(i-2.5)*.132
   beam([4.292,1.229,d],[4.148,1.355,d],.028,chrome,6)
   beam([4.148,1.355,d],[4.148,1.439+.1*rand(),d],.039,[red,iron,brass,white,0x1e6f46][(i+j)%5],6)
  }
  block(4.285,1.185,z,.139,.219,.873,chrome)
  deck(4.026,z,1.202,.247,.97,iron,0)
  for(let k=0;k<28;k++)deck(4.026,z-.45+k/30,1.204,.221,.011,0x5a5351,0)
  block(5.341,2.013,z-.03,.129,.718,1.249,iron)
  sign(R,'tv',z-.03,2.049,.514,1.191,.651)
  for(let i=0;i<5;i++){
   const d=z-.887+.103*i
   lathe(4.174,d,[[.043,1.194],[.035,1.311],[.042,1.351,white],[.03,1.485]],0xd0b7ab,7)
  }
 }
 sign(R,'stripe1',-6.863,1.909,.139,1.153,.261)
 sign(R,'cash',-6.813,1.514,.127,.633,.281)
 sign(R,'tap',-3.033,1.796,.118,.677,.454)
 block(4.192,1.187,-3.811,.246,.188,.467,iron)
 block(4.157,1.327,-3.848,.157,.331,.513,iron)
 sign(R,'till',-3.841,1.343,1.715,.488,.266)
 block(4.61,1.198,-3.348,.397,.098,.247,wood)
 sign(A,'cash',4.627,1.222,-3.201,.31,.121)
 for(let i=0;i<5;i++){
  bottle(1.669,-3.25-i*1.15,1.129,.24+.052*(i%2))
  bottle(3.954,-5.095-i*1.433,1.209,.239+.041*(i%3))
 }
 for(const d of [-6.22,-9.806]){
  deck(3.913,d,1.203,.24,.458,0x24161d,0)
  lathe(3.913,d,[[.041,1.204],[.049,1.318],[.049,1.336,0xf5d8be],[0,1.336,white]],0xbd6f34,8)
 }

 // The right room. A football table, trackball cabinet, paired dartboards,
 // a jukebox, an enclosed basketball ramp and a standing punching bag.
 const fx=9.444,fz=-3.258
 block(fx,.713,fz,.859,.207,1.566,oak)
 deck(fx,fz,.933,.756,1.425,0x276744,0)
 for(const q of [-1,1]){
  block(fx+q*.401,.728,fz,.078,.317,1.585,wood)
  block(fx,.789,fz+q*.749,.847,.247,.086,wood)
  for(const s of [-1,1])block(fx+q*.322,.115,fz+s*.622,.081,.611,.088,iron)
 }
 for(let j=0;j<8;j++){
  const d=fz+(j-3.5)*.174,sgn=j%2===0?1:-1
  beam([fx-.49,1.03,d],[fx+.49,1.03,d],.011,chrome)
  beam([fx+sgn*.49,1.03,d],[fx+sgn*.652,1.03,d],.024,iron)
  const count=[1,2,3,5,5,3,2,1][j]
  for(let k=0;k<count;k++){
   const a=fx+(k-(count-1)*.5)*.613/count
   block(a,.948,d,.039,.139,.034,j%2?0xfaf0b1:red)
  }
 }
 sign(A,'stripe0',fx,.779,fz+.796,.762,.145)
 function arcade(x,d,music){
  block(x,.114,d,.883,.892,.829,iron)
  block(x,1.004,d-.241,.866,.789,.326,iron)
  block(x,1.749,d,.91,.271,.806,iron)
  for(const q of [-1,1]){
   block(x+q*.433,.84,d,.055,1.178,.746,wood)
   block(x+q*.415,.898,d+.384,.022,.963,.031,music?0xb75a75:0x418461)
  }
  sign(A,music?'music':'golf',x,1.14,d+.274,.796,.554,true,d+.116)
  block(x,.93,d+.341,.938,.144,.393,iron)
  sign(A,music?'stripe0':'stripe2',x,1.767,d+.417,.849,.197)
  for(let j=0;j<4;j++)lathe(x-.254+j*.101,d+.392,[[.021,1.074],[.024,1.099],[0,1.099]],j%2?red:0xd6af42,6)
  lathe(x+.167,d+.338,[[.078,1.071],[.059,1.122],[0,1.144]],white,10)
  block(x,.542,d+.427,.278,.194,.051,0x494045)
  for(const q of [-1,1])block(x+q*.064,.611,d+.463,.041,.067,.029,red)
 }
 arcade(10.213,-5.89,false);arcade(10.148,-8.568,true)
 for(const d of [4.319,5.464]){
  G.block(d,1.251,.098,.938,1.179,.14,wood)
  sign(G,'dart',d,1.439,.184,.778,.778)
  sign(G,'stripe0',d,2.265,.181,.631,.122)
 }
 const X=7.21,Z=-9.04
 block(X,.149,Z+1.119,1.388,.74,2.689,0x412335)
 block(X,.215,Z,1.44,2.44,.157,iron)
 sign(A,'arcade',X,1.645,Z+.109,1.336,.868)
 sign(A,'stripe0',X,.347,Z+2.514,1.224,.29)
 M.poly([p(X-.65,.911,Z+2.469),p(X+.65,.911,Z+2.469),p(X+.65,1.19,Z+.16),p(X-.65,1.19,Z+.16)],0xc57c47)
 for(let i=0;i<18;i++){
  const edge=(j,y=1.701)=>[X+.237*sin(j*turn/18),y,Z+.396+.237*cos(j*turn/18)]
  beam(edge(i),edge(i+1),.019,red)
  if(i%2===0)beam(edge(i),[X+.149*sin(i*turn/18),1.44,Z+.396+.149*cos(i*turn/18)],.006,white,3)
 }
 for(const q of [-1,1]){
  const a=X+q*.664
  for(const d of [.116,1.687,2.406])beam([a,.83,Z+d],[a,2.571,Z+d],.024,red)
  for(const y of [1.149,2.55])beam([a,y,Z+.116],[a,y,Z+2.41],.024,red)
  for(let j=0;j<16;j++)beam([a,1.145,Z+.181+j*.137],[a,2.55,Z+.181+j*.137],.006,chrome,3)
 }
 for(const s of [-1,1]){
  const x=X+s*.22
  lathe(x,Z+2.219,[[.032,.935],[.081,.981],[.095,1.018],[.079,1.075],[0,1.105]],0xdf6225,10)
  lathe(x,Z+2.219,[[.096,1.009],[.096,1.021]],iron,10)
 }
 lathe(10.122,-7.173,[[.357,.115],[.346,.188],[.125,.21],[.071,.705],[.15,.943],[.201,1.342],[.111,1.811],[0,1.837]],red,12)
 lathe(10.122,-7.173,[[.205,1.322],[.193,1.398]],iron,12)

 const mesh=M.mesh('Beacon Hill Pub • bar, mirror and games room')
 const pos=mesh.geometry.attributes.position.array,local=new Float32Array(pos.length)
 for(let k=0;k<pos.length;k+=3){
  const a=pos[k]-x0,b=pos[k+2]-z0
  // The bottle finish uses local normals, without the lathe’s repeating UVs.
  if(mesh.geometry.attributes.finishId.getX(k/3)===10)mesh.geometry.attributes.uv.setXY(k/3,0,0)
  local[k]=a*u+b*v;local[k+1]=pos[k+1];local[k+2]=b*u-a*v
 }
 mesh.geometry.setAttribute('pubSpace',new T.BufferAttribute(local,3))
 mesh.castShadow=mesh.receiveShadow=false
 scene.add(mesh)
 // A fixed eye can pan through the room without redrawing the reflection.
 // Reflect only the interior, once on entry to either bar viewpoint. The
 // near plane clips the wall and the mirror itself out of that render.
 let last,buffer,virtual,room,lastSample=-1
 const lastEye=new T.Vector3()
 return (renderer,eye,which,now=0)=>{
  showTime.value=which==='singing'?now*.001:0
  mesh.visible=Math.abs(eye.x-x0)<86&&Math.abs(eye.z-z0)<86
  const walking=which==='walking'
  if(which===last&&(!walking||now-lastSample<100||eye.distanceToSquared(lastEye)<.002))return
  if(walking){lastSample=now;lastEye.copy(eye)}
  last=which
  glass.value=null
  if(!walking&&which!=='bar'&&which!=='mirror')return
  if(!buffer){
   buffer=new T.WebGLRenderTarget(1024,192)
   virtual=new T.PerspectiveCamera()
   room=new T.Scene()
   room.add(new T.Mesh(mesh.geometry,mat))
   const [a,,b]=p(1.544,0,-5.526)
   mid.value=scene.userData.height(a,b)+1.796
  }
  const dx=eye.x-x0,dz=eye.z-z0
  const distance=dx*u+dz*v-1.544,depth=dx*v-dz*u
  if(distance<.16)return
  virtual.position.copy(eye)
  virtual.position.x-=2*distance*u;virtual.position.z-=2*distance*v
  virtual.rotation.y=Math.atan2(-u,-v)
  const k=(distance+.012)/distance,cy=mid.value-eye.y
  // Looking back into the room, camera-right points toward Charles Street.
  virtual.projectionMatrix.makePerspective((depth-8.437)*k,(depth-2.615)*k,
   (cy+.56)*k,(cy-.56)*k,distance+.012,18)
  const before=renderer.getRenderTarget()
  renderer.setRenderTarget(buffer);renderer.render(room,virtual);renderer.setRenderTarget(before)
  glass.value=buffer.texture
 }
}
