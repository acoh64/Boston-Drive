// Five Hanover Street addresses. Local x goes from left to right as seen
// from the road; depth is positive toward the sidewalk. See tools/shops/hanover.md.
import {batch,dice,nightGlass} from './architectural.js'
import {opal} from './lanterns.js'

const {cos,sin,hypot,PI,min,max}=Math
const brass=0xe2ae55,iron=0x232125,black=0x15151a,aluminum=0xc3c5c1,cream=0xefe2c6
const buff=0xe5c795,grey=0xb7aca1,redBrick=0xaa5139,white=0xffffff
const pine=0x12463c,claret=0x742232,turquoise=0x16b1af

// Recessed shop lights, cakes, window displays and lettering are painted
// once on a common page. The projecting signs have separate side faces.
function page(T,scene){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=2048
 const c=canvas.getContext('2d'),tiles={},random=dice(300257)
 function tile(key,x,y,w,h,draw){
  const l=(x+2)/2048,r=(x+w-2)/2048,t=1-(y+2)/2048,b=1-(y+h-2)/2048
  tiles[key]=[l,b,r,b,r,t,l,t]
  c.save();c.translate(x,y);c.beginPath();c.rect(1,1,w-2,h-2);c.clip()
  draw(w,h)
  c.restore()
 }
 const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const ellipse=(x,y,w,h,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()}
 function letters(text,x,y,w,h,font,color,shadow){
  c.save();c.textAlign='center';c.textBaseline='middle'
  c.font=font.replace('@','100px')
  c.translate(x,y);c.scale(w/max(1,c.measureText(text).width),h/74)
  if(shadow){c.fillStyle=shadow;c.fillText(text,2,7)}
  c.fillStyle=color;c.fillText(text,0,3);c.restore()
 }
 function light(x,y,r){
  const g=c.createRadialGradient(x,y,2,x,y,r)
  for(const [a,k] of [[0,'#ffdea4'],[.22,'#ffb04266'],[.8,'#f5851614'],[1,'#ff872300']])g.addColorStop(a,k)
  box(x-r,y-r,r*2,r*2,g)
 }
 // Four panoramic rooms. Each opening samples a different slice, so the
 // pastry cases and the counter behind them have independent parallax.
 function pendant(x,y,size){
  box(x-2,0,4,y,'#412515')
  light(x,y,size*3)
  ellipse(x,y,size*.79,size,'#ed9723')
  ellipse(x,y+size*.24,size*.57,size*.73,'#ffedaf')
  box(x-size*.36,y-size,size*.72,size*.21,'#815526')
 }
 function cake(x,y,w,h,flavor,berries){
  ellipse(x,y,w*.57,h*.2,'#ecd3ba')
  ellipse(x,y-6,w*.5,h*.16,flavor)
  box(x-w/2,y-h,w,h-6,flavor)
  box(x-w/2,y-h*.43,w,h*.095,'#ba7d48')
  ellipse(x,y-h,w*.5,h*.23,flavor)
  for(let j=0;j<9;j++){
   const u=x+w*.454*cos(j*PI/8),t=y-h+h*.14*sin(j*PI/8)
   ellipse(u,t,h*.115,h*.093,'#fff5cf')
  }
  if(berries)for(let j=0;j<6;j++){
   const u=x+(random()-.5)*w*.59,t=y-h*.99-random()*h*.18
   ellipse(u,t,h*.126,h*.152,'#c9212c')
   ellipse(u+2,t-3,2,2,'#ff996a')
  }
 }
 function mikeRoom(){
  box(0,0,1024,512,'#994628')
  box(0,0,1024,110,'#d9ac73')
  box(0,107,1024,17,'#582218')
  box(0,125,1024,9,'#ffc26e')
  for(let j=0;j<4;j++){
   const x=j*256
   box(x+37,49,180,31,'#ffecba')
   box(x+49,53,156,22,'#fffee7')
   light(x+124,68,123)
   box(x+10,137,231,256,'#4e2c1e')
   box(x+17,143,217,243,'#603723')
   if(j===1||j===3){
    for(let i=0;i<3;i++)for(let k=0;k<5-(i+j)%3;k++){
     const a=x+19+i*71,y=318-30*k
     box(a,y,68,28,'#e2d7b9')
     box(a,y,68,6,'#fff5de')
     box(a+10,y+12,48,8,'#1e3d74')
     box(a+36,y,2,28,'#645436')
    }
    box(x+19,176,211,7,'#ffab47')
   }else{
    box(x+24,151,202,114,'#182c41')
    letters(j?'BAKERY':'CANNOLI',x+125,179,161,25,'bold @ Georgia','#fff6d9')
    for(let k=0;k<4;k++)box(x+50,212+k*11,147-random()*43,4,'#c0bfaa')
    for(let k=0;k<4;k++){
     const a=x+50+k*49
     ellipse(a,299,19,24,k%2?'#ffbb60':'#9b562e')
     box(a-19,298,38,59,k%2?'#eeac51':'#974f27')
     box(a-16,312,32,25,'#fff0c4')
     box(a-18,273,36,8,'#e8d4ae')
    }
   }
  }
 }
 function modernRoom(){
  box(0,0,1024,512,'#59301d')
  box(0,0,1024,113,'#1a140f')
  for(let j=0;j<5;j++){
   const x=j*217+60
   ellipse(x,223,95,108,'#71422c')
   box(x-95,218,190,192,'#8e5534')
   box(x-84,230,166,126,'#2e1c14')
   box(x-84,286,166,6,'#dd9c56')
   for(let k=0;k<6;k++)ellipse(x-71+k*28,274,12,10,k%2?'#fbd380':'#f7af47')
   pendant(x-39,89+random()*48,31)
  }
  for(const x of [186,687]){
   for(let j=0;j<3;j++)cake(x,376-j*66,185-43*j,66,'#fff2c1',j===2)
  }
  for(const x of [393,912]){
   for(let j=0;j<5;j++)for(let k=0;k<5-j;k++){
    const a=x+(k-(4-j)*.5)*33
    ellipse(a,357-j*29,18,18,'#be5f24')
    ellipse(a+3,351-j*29,13,14,'#fdab47')
    ellipse(a+6,347-j*29,5,5,'#ffdf87')
   }
  }
 }
 function caffeRoom(){
  box(0,0,1024,512,'#482517')
  for(let j=0;j<4;j++){
   const x=j*256+127
   for(const [r,f] of [[122,'#bc7831'],[112,'#5d2819'],[98,'#dfaa52'],[90,'#3c4746']]){
    ellipse(x,178,r,r,f);box(x-r,178,2*r,166,f)
   }
   for(let i=0;i<7;i++)box(x-75+i*24,179,6,176,'#886341')
   for(let y=0;y<4;y++){
    const b=56+y*26
    for(let i=0;i<8-y;i++){
     const u=x+(i-(7-y)*.5)*16
     ellipse(u,b,7,16,'#efac45');ellipse(u,b,3,11,'#fff5ca')
    }
    light(x,b,90)
   }
   box(x-132,354,264,21,'#b37631')
   if(j%2===0){
    // Polished copper espresso boilers and white cups.
    ellipse(x,250,55,57,'#c67c35')
    box(x-55,250,110,104,'#c0783d')
    box(x-51,243,102,11,'#ffdb8e');box(x+8,207,19,146,'#f6cc7f')
    box(x-66,329,132,16,'#542918');ellipse(x,198,14,13,'#ffde77')
    ellipse(x,277,23,24,'#2d1609');ellipse(x,277,19,20,'#fff7d6')
    box(x-2,265,4,12,'#281c1a')
    for(const s of [-1,1])box(x+s*69-11,291,27,9,'#391d17')
   }
   ellipse(x,417,106,24,'#e6b36f')
   box(x-8,431,16,92,'#754c2b')
   for(const u of [x-41,x+41]){
    ellipse(u,416,34,5,'#e7c991');ellipse(u,398,18,19,'#fef5d4')
    ellipse(u,394,17,6,'#4a281b')
   }
  }
 }
 function giacomoRoom(){
  box(0,0,1024,512,'#251714')
  for(let j=0;j<5;j++){
   const x=j*211+16
   box(x,104,187,174,'#896341');box(x+8,112,171,158,'#291817')
   // Framed Tuscan landscapes separated by timber posts.
   box(x+19,124,149,133,'#c39a68')
   ellipse(x+118,160,19,20,'#ffe297')
   for(let i=0;i<149;i++){
    const h=57+12*sin(i*.044+j)
    box(x+19+i,257-h,1.4,h,'#5c603e')
    box(x+19+i,239+11*cos(i*.025),1.4,17-11*cos(i*.025),'#994524')
   }
   box(x+88,173,19,45,'#e4bb73')
   ellipse(x+70,188,7,39,'#232e22')
   box(x+196,0,9,420,'#6d4328')
   pendant(x+29,62,21)
  }
  box(0,306,1024,206,'#71302a')
  for(let i=0;i<21;i++)box(i*49,308,7,204,'#451c1a')
  for(const x of [100,380,661,944]){
   box(x-113,395,226,134,'#b2a58a');ellipse(x,391,113,23,'#fff5d5')
   for(const u of [x-73,x+68]){
    ellipse(u,389,33,7,'#b79660');ellipse(u,385,28,6,'#fff1cb')
    box(u,339,3,40,'#e7c78e');ellipse(u,331,14,21,'#d7bc91')
    ellipse(u,336,13,14,'#972328')
   }
   box(x-13,343,26,53,'#b19942')
   for(let i=0;i<9;i++){
    const u=x+random()*64-32,y=316+random()*37
    ellipse(u,y,12,11,i%3?'#dc2c42':'#f7dda9')
   }
  }
 }
 function room(n){
  ;[mikeRoom,modernRoom,caffeRoom,giacomoRoom][n]()
  // Vignette and warm glass grit.
  const vignette=c.createLinearGradient(0,0,0,512)
  for(const [y,a] of [[0,.68],[.36,.08],[.75,.23],[1,.64]])vignette.addColorStop(y,'rgba(29,24,22,'+a+')')
  box(0,0,1024,512,vignette)
  for(let k=0;k<3000;k++)box(random()*1024,random()*512,2,1,'#ffdc9520')
 }
 for(let i=0;i<4;i++)tile(i,(i%2)*1024,(i>>1)*512,1024,512,()=>room(i))
 // A hand-built slanted brush alphabet for both halves of Mike’s sign.
 tile('mike',0,1024,1024,240,()=>{
  if(typeof Path2D==="undefined")return
  c.translate(74,4);c.transform(.981,0,-.33,1,0,0)
  const strokes=[
   // Mike's
   'M-8 84 C-17 41 36 24 59 26 L50 124 Q49 152 27 156 Q1 162 3 137 M53 144 L129 23 L119 144 L191 30 L175 143 Q183 166 217 126',
   'M225 81 L213 140 Q218 165 263 125 M229 47 l-1 3 M275 39 L256 149 M308 84 Q292 113 263 119 Q289 111 300 140 Q308 163 341 125',
   'M333 123 Q370 128 377 92 C377 65 318 85 329 132 Q343 185 426 86 L445 75 C446 103 485 117 462 143 Q443 165 426 135 M388 34 Q399 48 389 62 M454 147 Q477 149 485 137',
   // Pastry
   'M539 84 C483 18 641 2 628 62 Q622 102 576 96 M573 54 L562 122 C562 158 526 163 519 131',
   'M703 95 C685 51 635 123 663 146 Q682 157 704 95 M706 84 L703 139 Q709 158 758 90 C762 112 793 142 757 150 L735 136 M757 150 Q783 153 806 114',
   'M812 49 L804 141 Q816 170 860 92 M785 86 L831 84 M853 82 L856 93 L881 95 Q857 163 891 146 L909 123 M905 87 Q889 176 946 132 L952 82 L948 172 C949 231 867 215 907 179 Q929 161 978 131'
  ]
  c.lineCap='round';c.lineJoin='round'
  for(const [x,y,width,color] of [[7,12,25,'#281e13'],[4,7,25,'#996328'],[0,2,23,'#ffd566'],[-2,-3,5,'#fff1aa']]){
   c.save();c.translate(x,y);c.lineWidth=width;c.strokeStyle=color
   for(const stroke of strokes)c.stroke(new Path2D(stroke))
   c.restore()
  }
 })
 tile('modern',1024,1024,640,240,()=>{
  c.translate(310,121);c.rotate(-.12)
  for(const [r,col] of [[1,'#213034'],[.96,'#fce5c8'],[.92,'#dc2924']]){
   c.save();c.scale(r,r)
   ellipse(-100,0,196,103,col);ellipse(107,6,177,85,col);box(-85,-88,217,163,col)
   c.restore()
  }
  letters('modern',0,14,473,127,'@ Arial','#fff8e1','#82221a')
 })
 tile('crest',1664,1024,384,240,()=>{
  for(let i=0;i<5;i++)ellipse(88+i*52,83+14*cos(i*PI),62,64,'#231e21')
  ellipse(192,145,135,85,'#231e21')
  letters('Caffé',192,82,144,57,'italic bold @ Georgia','#fff7dc')
  letters('Vittoria',192,151,215,57,'italic bold @ Georgia','#fff7dc')
 })
 const italic='italic bold @ Georgia',serif='bold @ Georgia',bold='bold @ Arial'
 function text(key,x,y,w,label,font=serif,color='#ffdc76',shade='#59351b'){
  tile(key,x,y,w,128,()=>letters(label,w/2,61,w*.96,86,font,color,shade))
 }
 text('pastry',0,1264,768,'PASTRY SHOP',bold,'#fffbea','#cb3936')
 text('giacomo',768,1264,512,'Giacomo’s',italic)
 text('ristorante',1280,1264,768,'Ristorante',italic)
 text('vittoria',0,1392,832,'Caffé Vittoria',italic)
 text('sigari',832,1392,512,'Stanza dei Sigari',italic)
 text('bar',1344,1392,288,'BAR',serif,'#fff3d9')
 text('grill',1632,1392,416,'GRILL',serif,'#fff3d9')
 text('mp',0,1520,768,'M O D E R N   P A S T R Y',bold,'#faf3e4',null)
 text('est',768,1520,512,'E S T A B L I S H E D    1 9 3 0',bold,'#faf3e4',null)
 text('number',1280,1520,192,'300')
 text('pas',1472,1520,576,'PASTRY',bold,'#fff1e7','#ba2328')
 tile('door',0,1648,256,400,()=>{
  ellipse(128,200,123,193,'#502918');ellipse(128,200,117,185,'#df9940')
  ellipse(128,200,108,177,'#221819');ellipse(136,182,95,150,'#37403d')
  box(71,125,102,86,'#232a2b');ellipse(164,106,12,43,'#c1ccd652')
 })
 for(let j=0;j<2;j++)tile('flag'+j,256+j*144,1648,144,400,()=>{
  const label=j?'VITTORIA':'SIGARI'
  for(let i=0;i<label.length;i++)letters(label[i],72,30+(333*i)/(label.length-1),label[i]==='I'?29:85,37,serif,'#fff6df')
 })
 // Deep two-tier cannoli cases at Mike's and large iced cakes at Modern.
 tile('tray0',544,1648,1504,200,()=>{
  box(0,0,1504,200,'#673213')
  for(const y of [6,101]){
   box(0,y,1504,8,'#ffed9d')
   for(let i=0;i<25;i++){
    const x=i*59+38
    const flavor=['#fff4de','#d9ec97','#79371b','#fc9f4d'][Math.floor(i/3+(y>50?1:0))%4]
    ellipse(x,y+48,26,31,'#bb5d27')
    ellipse(x,y+38,24,22,'#eb9c3d')
    ellipse(x-2,y+55,23,21,'#8e3e1d')
    ellipse(x-4,y+53,19,18,flavor)
    for(let j=0;j<4;j++)ellipse(x+random()*20-14,y+random()*16+46,3,4,'#672818')
   }
   box(0,y+76,1504,10,'#e2b56a')
   for(let i=0;i<6;i++)box(78+i*251,y+78,76,15,'#fff8d4')
  }
 })
 tile('tray1',544,1848,1504,200,()=>{
  box(0,0,1504,200,'#411a12')
  box(0,9,1504,14,'#ffdf94')
  for(let i=0;i<9;i++)cake(85+i*166,152,138,70+random()*28,
   ['#68351a','#fdf2c7','#ffbb77','#bd3636'][i%4],i%3!==2)
  box(0,176,1504,12,'#c89c70')
  for(let i=0;i<9;i++)box(51+i*166,176,69,20,'#fff5e1')
 })
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const B=batch(T,new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.49,side:T.DoubleSide}))
 function show(f,key,x,y,d,w,h,color=white,start=0,span=1){
  const L=x-w/2,R=x+w/2
  const [a,b,r,,,,,t]=tiles[key],u=a+(r-a)*start,v=min(r,u+(r-a)*span)
  B.poly([f.p(L,y,d),f.p(R,y,d),f.p(R,y+h,d),f.p(L,y+h,d)],color,0,[u,b,v,b,v,t,u,t])
 }
 function finish(){
  const m=B.mesh('Hanover Street • lettering and display cases')
  m.castShadow=m.receiveShadow=false;scene.add(m)
 }
 return {show,finish}
}

function line(B,x,z,X,Z){
 const w=hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w
 return {...B.frame(x,z,u,v),u,v,w}
}
function turn(B,f,x,d,X,D){
 const p=f.p(x,0,d),q=f.p(X,0,D)
 return line(B,p[0],p[2],q[0],q[2])
}
function shell(T,B,buildings,id,i,top,brick,base){
 const b=buildings[id],p=b.p
 b.h=top;b.handBuilt=true
 const pts=p.map(([x,z])=>new T.Vector2(x,z))
 for(const triangle of T.ShapeUtils.triangulateShape(pts,[]))B.poly(triangle.map(j=>[p[j][0],top,p[j][1]]),0x635d54)
 for(let j=0;j<p.length;j++){
  const f=line(B,...p[j],...p[(j+1)%p.length])
  if(j===i)continue
  f.panel(f.w/2,-.33,0,f.w,top+.33,brick,2)
  f.block(f.w/2,top-.2,0,f.w,.24,.18,grey,4)
  // Brick party walls around the one-story bakery. Give exposed walls
  // their own sash rhythm above the lower neighbor's roof.
  if(top>9&&f.w>8)for(let u=1.6;u<f.w-.8;u+=3.1)for(let y=5.28;y+2<top;y+=3.2){
   f.panel(u,y,.02,.93,1.62,0xece2cc,8)
   f.block(u,y-.09,.07,1.06,.09,.18,grey)
  }
 }
 const f=line(B,...p[i],...p[(i+1)%p.length]),m=f.w/2
 f.panel(m,-.31,-.84,f.w,base+.36,0x211c18)
 for(const x of [0,f.w])turn(B,f,x,0,x,-.84).panel(.42,-.32,0,.84,base+.36,brick,2)
 f.block(m,base-.08,-.41,f.w,.13,.85,iron)
 f.panel(m,base,.007,f.w,top-base,brick,2)
 f.block(m,top-.16,.04,f.w+.015,.2,.21,0x776552,4)
 f.block(m,top-.27,.03,f.w,.09,.14,0x493a33)
 f.block(m,top-.05,.093,f.w+.03,.095,.27,0xb09a83)
 return f
}
function sash(f,x,y,w,h,trim,lintel=true){
 const {panel,block}=f
 panel(x,y-.04,.022,w+.12,h+.1,iron)
 panel(x,y,.035,w,h,trim)
 panel(x,y+.062,.041,w-.122,h-.117,white,8)
 block(x,y+h*.5,.056,w-.042,.052,.041,trim)
 block(x,y-.1,.06,w+.23,.116,.21,grey)
 if(lintel){
  block(x,y+h+.025,.033,w+.21,.167,.145,grey,4)
  block(x,y+h-.015,.069,.161,.22,.099,cream)
 }
}
function cornice(f,y,c){
 const m=f.w/2
 f.block(m,y,.1,f.w,.11,.25,c)
 f.block(m,y+.21,.12,f.w,.08,.34,c)
 f.block(m,y+.304,.12,f.w,.03,.39,iron)
 for(let j=.16;j<f.w-.1;j+=.21)f.block(j,y+.1,.145,.082,.11,.19,c)
}
function flowers(f,x,y,d,w){
 const rand=dice(Math.floor(x*514)+5356)
 f.block(x,y,d,w,.17,.29,iron)
 f.block(x,y+.14,d,w+.025,.043,.315,0x736055)
 for(let i=0;i<w*13;i++){
  const a=x+(rand()-.5)*w,b=d+(rand()-.5)*.22,l=.15+rand()*.19
  const r=a+(rand()-.5)*.17
  f.beam([a,y+.17,b],[r,y+.14+l,b+.045],.05,rand()<.5?0x345529:0x708337,3)
  if(i%2)f.lathe(r,b+.046,[[.02,y+l+.11],[.054,y+l+.15],[.021,y+l+.209]],i%3?0xcd2844:0xf1d46a,5)
 }
}
function roomGlass(T,scene){
 const glassMat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.161,depthWrite:false})
 const G=batch(T,glassMat)
 // A low-contrast, view-dependent reflected roofline over the warm display.
 glassMat.onBeforeCompile=s=>{
  const v='varying vec3 hanoverSite,paneNormal;\n'
  s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhanoverSite=position;paneNormal=normal;')
  s.fragmentShader=v+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 n=normalize(paneNormal);
    vec3 v=normalize(hanoverSite-cameraPosition),r=reflect(v,n);
    vec2 uv=vec2((r.x+r.z)*1.9+dot(hanoverSite.xz,vec2(.029,.051)),r.y);
    float roof=.155+.084*sin(floor(uv.x*2.1)*25.3);
    float sky=smoothstep(roof-.02,roof+.008,uv.y);
    vec2 panes=fract(uv*vec2(14.,11.));
    float bars=step(.58,panes.x)*step(.5,panes.y);
    diffuseColor.rgb=mix(vec3(.10,.135,.162)+bars*vec3(.075,.045,.033),vec3(.47,.59,.71),sky);
    diffuseColor.a+=.41*pow(1.-abs(dot(v,n)),2.);
  `)
 }
 nightGlass(glassMat)
 function pane(f,x,y,d,w,h){
  const a=x-w/2,b=x+w/2
  G.poly([f.p(a,y,d),f.p(b,y,d),f.p(b,y+h,d),f.p(a,y+h,d)],white)
 }
 function finish(){
  const mesh=G.mesh('Hanover Street • plate glass')
  mesh.castShadow=mesh.receiveShadow=false
  scene.add(mesh)
 }
 return {pane,finish}
}
function windowBay(A,f,x,w,y,h,trim,light,cake=false,n=1){
 const {block,panel}=f
 const span=light===0?.25:light===1?(w>3?.48:.245):light===2?.245:Math.min(.87,w*.2)
 let start=Math.max(0,min(1-span,x/f.w-span/2))
 if(light===0)start=Math.min(3,Math.floor(x/f.w*4))*.25
 if(light===2)start=[0,.25,.5,.5,.75,0,.25][Math.min(6,Math.floor(x/f.w*7))]
 A.show(f,light,x,y,-.72,w+.18,h+.01,white,start,span)
 f.block(x,y-.08,-.32,w,.09,.76,iron)
 for(const s of [-1,1])block(x+s*(w/2-.02),y,-.315,.08,h,.814,trim)
 if(cake){
  const rise=light===0?.74:.644
  block(x,y+.04,-.34,w-.12,rise,.29,0x683915)
  A.show(f,'tray'+light,x,y+.074,-.159,w-.134,rise,white,start,span)
  block(x,y+rise+.078,-.33,w-.088,.039,.345,brass)
 }
 const k=y+h*(n>1?.844:.658)
 A.pane(f,x,y,.044,w,h)
 for(let j=1;j<n;j++)block(x+w*(j/n-.5),y,.058,.052,h,.073,trim)
 for(const t of [y,k,y+h-.05])block(x,t,.054,w,.065,.104,trim)
 for(const s of [-1,1])panel(x+s*(w/2-.053),y,.097,.012,h,0xe3e5e0)
}
function handles(f,x,d,h=1.14){
 for(const s of [-1,1]){
  for(const y of [h-.24,h+.24])f.beam([x+s*.086,y,d],[x+s*.086,y,d+.086],.018,brass)
  f.beam([x+s*.086,h-.26,d+.086],[x+s*.086,h+.26,d+.086],.02,brass)
 }
}
function gooseneck(f,x,y,d){
 const path=[[y,d],[y+.29,d+.24],[y+.33,d+.4],[y+.19,d+.602]]
 for(let i=1;i<path.length;i++)f.beam([x,...path[i-1]],[x,...path[i]],.016,iron)
 f.lathe(x,d+.602,[[0,y+.06],[.12,y+.066,0xf4e7cc,16],[.118,y+.1],[.05,y+.172],[.023,y+.204]],iron,8)
}
function streetGlobe(f,x,d,scene){
 opal(scene,f.p(x,3.57,d))
 f.lathe(x,d,[[.19,-.095],[.187,.083],[.158,.118],[.157,.209],[.133,.227],
  [.106,.769],[.141,.826],[.143,.919],[.095,.963],[.072,1.123],[.054,3.016],
  [.105,3.117],[.094,3.195],[.145,3.259],[.167,3.337],[.173,3.414,cream,16],
  [.194,3.651,0xfce9bd,16],[.161,3.745,0xfff1d4,16],[.084,3.809,cream,16],
  [.079,3.851],[.021,3.891],[0,3.97]],0x212427,12)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  f.beam([x+.156*cos(a),.138,d+.156*sin(a)],[x+.113*cos(a),.755,d+.113*sin(a)],.012,0x4c4843)
 }
}
function mike(T,A,b){
 const {B,show,pane}=A
 const f=shell(T,B,b,17797,5,4.95,0xa87056,3.07),{block,panel,w}=f,m=w/2
 const marble=0xc99073,facing=0xe0b397,bronze=0x864731
 block(m,2.97,.051,w,1.81,.132,facing,4)
 block(m,2.94,.074,w,.095,.177,marble,4)

 streetGlobe(f,w-.084,2.601,A.scene)
 const half=1.785,door=.96
 for(let i=0;i<2;i++){
  const x=m+(i?1:-1)*door/2
  block(x,.04,-.586,.953,2.28,.106,0x87441f)
  block(x,.09,-.51,.95,.105,.05,brass)
  for(const s of [-1,1]){
   block(x+s*.209,.21,-.528,.373,.461,.058,0x60351f)
   panel(x+s*.209,.235,-.493,.316,.406,0xac6233)
  }
  show(f,'door',x,.713,-.527,.707,1.472)
 }
 handles(f,m,-.515)
 block(m,2.296,-.566,2,.225,.14,0x49271b)
 show(f,'number',m,2.318,-.49,.49,.156)
 for(const s of [-1,1]){
  block(m+s*(m+half)/2,-.23,.019,m-half,.82,.117,marble,4)
  const g=s<0?turn(B,f,m-half,.078,m-.967,-.589):turn(B,f,m+.967,-.589,m+half,.078)
  windowBay(A,g,g.w/2,g.w,.615,1.859,aluminum,0)
  g.block(g.w/2,-.02,0,g.w,.63,.12,marble,4)
  g.panel(g.w/2,.139,.075,g.w-.184,.36,bronze)
  for(const u of [2.87,4.694]){
   const x=m+s*u
   windowBay(A,f,x,1.306,.579,2.355,aluminum,0,true)
   block(x,.55,.064,1.399,.071,.159,aluminum)
   panel(x,.094,.087,1.042,.364,bronze)
  }
  for(const u of [1.984,3.779,5.398]){
   const x=m+s*u,step=u>5?.264:.495
   block(x,.53,.033,step,2.44,.121,marble,4)
   panel(x,.55,.101,step-.08,1.914,bronze)
   if(step>.35)block(x,.61,.101,.17,1.752,.046,facing,4)
   // Six round wall lamps, each with a pair of crossed brass guards.
   const y=2.748
   for(let i=0;i<16;i++){
    const p=a=>f.p(x+.117*cos(a),y+.117*sin(a),.184)
    B.poly([f.p(x,y,.221),p(i*PI/8),p((i+1)*PI/8)],0xffde91)
   }
   block(x,y-.011,.222,.28,.022,.021,iron)
   block(x,y-.14,.221,.022,.28,.025,iron)
  }
 }
 block(m,2.506,.021,3.581,.448,.194,marble,4)
 for(const side of [-1,1]){
  const g=side<0?turn(B,f,.449,.24,m,1.51):turn(B,f,m,1.51,w-.449,.24)
  g.block(g.w/2,3.34,0,g.w,1.061,.213,0x312c2a)
  show(g,'mike',g.w/2,3.373,.135,g.w-.09,1.039)
  for(let j=0;j<5;j++){
   const a=(j+.5)*g.w/5
   g.block(a,3.209,0,.169,.131,.18,0xa18b5b)
   g.block(a,3.199,0,.103,.03,.142,cream)
  }
  f.beam([m+side*1.41,3.041,.087],[m+side*.235,3.431,1.39],.037,black)
 }
}


function upperBay(B,f,x,w,y,h,trim,n,arched=false){
 const l=x-w/2,r=x+w/2,side=w*.253
 const pts=[[l,.036],[l+side,.438],[r-side,.438],[r,.037]]
 for(let i=0;i<3;i++){
  const g=turn(B,f,...pts[i],...pts[i+1]),m=g.w/2
  g.block(m,y,-.05,g.w,h*n,.112,trim)
  for(let j=0;j<n;j++){
   const q=y+h*j
   sash(g,m,q+.364,g.w-.21,h*.567,trim,false)
   g.block(m,q+.021,.058,g.w,.068,.134,0x564a41)
   g.block(m,q+.128,.053,g.w,.046,.129,trim)
   g.panel(m,q+.438+h*.57,.034,g.w-.295,h*.224,0x756950)
   g.panel(m,q+.488+h*.57,.045,g.w-.383,h*.189,trim)
   if(arched)g.panel(m,q+.62+h*.565,.062,g.w-.41,.067,grey)
  }
 }
 for(const z of [y,y+n*h])B.poly(pts.map(([a,d])=>f.p(a,z,d)),trim)
}
function vittoria(T,A,b){
 const {B,show}=A
 const f=shell(T,B,b,2710,3,18.16,buff,3.27),{block,panel,w}=f,m=w/2
 const trim=0x908a74,stone=0xcabead
 for(const s of [-1,1]){
  upperBay(B,f,m+s*5.298,3.73,4.45,3.266,trim,4)
  for(let j=0;j<4;j++)sash(f,m+s*1.011,4.871+j*3.266,1.253,1.97,0x3a3030,false)
  for(let j=0;j<3;j++){
   const a=m+s*(2.344+j*2.085)
   windowBay(A,f,a,2.001,.54,2.728,aluminum,2,false,j===1?1:3)
   block(a,-.153,.041,2.089,.721,.117,stone,4)
   block(a,.503,.083,2.104,.075,.187,grey)
   block(a+s*1.039,.551,.07,.107,2.692,.144,stone,4)
   const z=3.649
   if(j!==1){
    f.lathe(a,.174,[[.107,z-.104],[.131,z+.015],[.095,z+.138]],cream,10)
    block(a,z,.285,.098,.052,.054,iron)
   }
  }
  block(m+s*(m-.089),-.16,.023,.2,3.55,.117,stone,4)
  block(m+s*1.239,-.14,.009,.366,3.46,.211,stone,4)
  for(let j=0;j<6;j++)panel(m+s*1.216,.305+j*.366,.121,.343,.013,0x97887b)
  for(const t of [-.36,.36])block(m+s*1.25,1.075+t,.14,.121,.041,.148,brass)
  block(m+s*1.25,.574,.223,.068,1.029,.047,0x426259)
 }
 block(m,3.219,.024,w,.73,.139,stone,4)
 block(m,3.881,.043,w,.565,.162,trim)
 block(m,3.875,.078,w,.047,.203,0x605240)
 cornice(f,4.407,trim);cornice(f,17.627,trim)
 // The radial limestone joints frame the arched entrance to the lower level.
 windowBay(A,f,m,2.148,.059,2.043,aluminum,2,false,2)
 handles(f,m,.093)
 for(let j=0;j<18;j++){
  const point=(i,r,d)=>f.p(m+r*cos(i*PI/18),2.106+r*sin(i*PI/18),d)
  B.poly([f.p(m,2.106,.074),point(j,1.087,.074),point(j+1,1.087,.074)],0x1b1613)
  B.poly([point(j,1.078,.114),point(j,1.42,.114),point(j+1,1.42,.114),point(j+1,1.078,.114)],j%2?0xccbeac:0xc1b3a1,4)
  B.poly([point(j,1.42,.092),point(j,1.467,.092),point(j+1,1.467,.092),point(j+1,1.42,.092)],grey)
 }
 show(f,'sigari',m,2.416,.126,1.53,.299)
 show(f,'vittoria',m,3.826,.184,4.228,.581)
 for(const s of [-1,1]){
  const x=m+s*2.868
  f.lathe(x,.194,[[.099,4.012],[.206,4.131],[.212,4.309],[.023,4.321]],brass,12)
  f.lathe(x,.194,[[.149,3.984],[.306,4.027],[.081,4.048]],brass,12)
  // Paired blade signs and cloth banners, readable from either approach.
  const a=m+s*2.471
  for(const y of [4.875,10.84])f.beam([a,y,0],[a,y,1.477],.026,iron)
  for(const t of [-1,1]){
   const g=t>0?turn(B,f,a+.011,1.413,a+.011,.253):turn(B,f,a-.011,.253,a-.011,1.413)
   g.panel(.58,4.9,0,1.16,5.931,0x241b1b)
   show(g,s>0?'flag1':'flag0',.58,5.455,.021,.796,4.93)
  }
  for(const offset of [.41,2.138,3.342,6.2])gooseneck(f,m+s*offset,4.708,.051)
  const k=m+s*6.911
  block(k,3.507,1.101,.201,1.209,1.992,grey)
  for(const t of [-1,1]){
   const g=t>0?turn(B,f,k+.112,2.057,k+.112,.138):turn(B,f,k-.112,.138,k-.112,2.057)
   g.panel(g.w/2,3.541,0,g.w,1.112,cream)
   show(g,'crest',g.w/2,3.601,.012,1.467,.994)
  }
 }
 // Projecting cigar and suspended plaque beside the basement arch.
 const plaque=m+2.375
 f.beam([plaque,3.596,.106],[plaque,3.596,2.073],.186,0x663b24,12)
 f.beam([plaque,3.596,1.89],[plaque,3.596,2.04],.191,grey,12)
 f.beam([plaque,3.596,.532],[plaque,3.596,.801],.191,claret,12)
 for(const d of [.633,1.7])f.beam([plaque,3.47,d],[plaque,3.251,d],.014,brass)
 block(plaque,2.721,1.127,.089,.594,1.466,claret)
 for(const t of [-1,1]){
  const g=t>0?turn(B,f,plaque+.051,1.839,plaque+.051,.429):turn(B,f,plaque-.051,.429,plaque-.051,1.839)
  show(g,'sigari',.705,2.834,0,1.319,.338)
 }
 streetGlobe(f,m-3.504,1.761,A.scene)
 const k=m-2.468
 f.lathe(k,1.766,[[.196,0],[.188,.067],[.126,.109],[.121,.579],[.165,.626],[.148,.695],[.05,.813,0xe8ae39],[0,.84]],iron,12)
 f.beam([k-.23,.501,1.766],[k+.23,.501,1.766],.072,iron,10)
 for(const x of [m-5.974,m+5.731]){
  f.lathe(x,1.187,[[.262,.028],[.056,.128],[.039,.683],[.419,.712],[.419,.751],[0,.762]],iron,14)
  for(const s of [-1,1]){
   const a=x+s*.608
   for(const u of [-.148,.148])f.beam([a+u,.022,1.196],[a-u,.492,1.196],.019,iron)
   block(a,.465,1.188,.389,.049,.393,iron)
   for(let j=0;j<3;j++)block(a+s*.173,.588+j*.123,1.188,.032,.056,.41,iron)
   block(a+s*.168,.467,1.188,.027,.4,.047,iron)
  }
  for(let j=-6;j<=6;j++)block(x+j*.149,.052,1.716,.018,.878,.018,iron)
  for(const y of [.079,.885])block(x,y,1.716,1.826,.042,.042,iron)
  flowers(f,x-.696,.022,1.579,.521)
 }
}
function canopy(B,f,y,width,style=0){
 const cloth=style?iron:pine,m=width/2
 const n=style?1:Math.round(width*6)
 for(let j=0;j<n;j++){
  const l=j*width/n,r=(j+1)*width/n
  B.poly([f.p(l,y+1.02,.109),f.p(r,y+1.02,.109),f.p(r,y+.231,1.52),f.p(l,y+.231,1.52)],
   j%2?0xcfc9a7:cloth,4,null,[.62,.62,1,1])
 }
 f.block(m,y,1.518,width,.246,.033,cloth)
 if(!style){
  const n=Math.round(width/.247)
  for(let j=0;j<n;j++){
   const x=width*(j+.5)/n,r=width/(2*n)
   for(let k=0;k<6;k++){
    const p=a=>f.p(x+r*cos(a*PI/6),y-.088*sin(a*PI/6),1.524)
    B.poly([f.p(x,y+.022,1.524),p(k),p(k+1)],cloth)
    f.beam([x+r*cos(k*PI/6),y-.088*sin(k*PI/6),1.528],
     [x+r*cos((k+1)*PI/6),y-.088*sin((k+1)*PI/6),1.528],.006,cream,3)
   }
  }
 }
 for(const x of [.02,width-.02]){
  B.poly([f.p(x,y+1.015,.109),f.p(x,y+.235,1.52),f.p(x,y+.23,.109)],cloth)
  f.beam([x,y+.216,1.518],[x,y+.216,.095],.022,iron)
 }
}
function modern(T,A,b){
 const {B,show}=A
 const a=shell(T,B,b,13196,0,12.103,buff,3.45)
 const f=shell(T,B,b,5356,3,15.018,redBrick,3.45)
 for(const g of [a,f]){
  const w=g.w,m=w/2,bar=g===a
  const wood=0x332628
  g.block(m,3.27,.074,w,1.059,.144,pine)
  for(const y of [3.358,4.181])g.panel(m,y,.154,w,.048,turquoise)
  for(let j=0;j<3;j++)gooseneck(g,m+(j-1)*.774,4.418,.107)
  g.block(m,2.612,.037,w,.68,.128,wood)
  for(const x of [.11,w-.11])g.block(x,0,.047,.22,2.694,.175,bar?buff:grey,4)
  const door=bar?.971:1.023
  for(const s of [-1,1]){
   const x=m+s*(door*.51+(m-door)*.5)
   windowBay(A,g,x,m-door-.172,.455,2.298,wood,1,true,bar?4:2)
   g.block(x,-.154,.022,m-door-.163,.615,.141,grey,4)
   g.block(x,.37,.071,m-door-.12,.094,.211,0x987e60)
  }
  windowBay(A,g,m,door*2,.041,2.724,iron,1,false,2)
  handles(g,m,.109)
  canopy(B,g,2.529,w)
  show(g,'mp',m,2.566,1.546,bar?3.21:2.54,.187)
 }
 show(a,'bar',2.842,3.548,.184,1.604,.433)
 show(f,'grill',4.157,3.536,.185,2.362,.453)
 show(a,'est',8.122,2.583,1.541,1.667,.121)
 for(let i=0;i<3;i++){
  const x=(i+.5)*a.w/3
  sash(a,x,5.161,2.302,2.029,0x733f2a,false)
  for(const s of [-1,1])a.block(x+s*.591,5.151,.078,.089,2.103,.103,0x763d2b)
  upperBay(B,a,x,2.44,8.109,3.041,0x7c4836,1,true)
  for(let j=0;j<16;j++){
   const edge=(k,r)=>a.p(x+1.36*r*cos(k*PI/16),10.067+r*.656*sin(k*PI/16),.498)
   B.poly([edge(j,1),edge(j+1,1),edge(j+1,1.216),edge(j,1.216)],j%2?buff:cream,4)
  }
  const j=i*f.w/3
  for(let k=0;k<3;k++)sash(f,j+f.w/6,5.049+k*3.237,.94,1.789,cream)
 }
 for(const y of [4.472,7.479,7.63,11.001,11.161,11.609])a.block(a.w/2,y,.07,a.w,.128,.213,cream,4)
 cornice(a,11.172,cream);cornice(f,14.395,0x6e3526)
 // The original box sign sits proud of the connected storefronts.
 const x=a.w-1.347,y=3.443
 a.block(x,y,.867,5.775,.975,1.456,pine)
 for(const u of [y+.062,y+.882])a.panel(x,u,1.611,5.762,.058,turquoise)
 show(a,'modern',x-1.706,y+.048,1.664,2.78,1.561)
 show(a,'pastry',x+1.177,y+.214,1.649,3.143,.546)
 for(const s of [-1,1]){
  const X=x+s*2.893
  const side=s>0?turn(B,a,X,1.602,X,.126):turn(B,a,X,.126,X,1.602)
  show(side,'modern',.738,y+.43,.024,1.457,.743)
  show(side,'pas',.738,y+.089,.024,1.369,.38)
 }
}


function giacomo(T,A,b){
 const {B,show}=A
 const f=shell(T,B,b,5369,2,14.475,redBrick,7.025),{w,block,panel}=f,m=w/2
 for(const x of [.176,w-.193])block(x,-.147,.022,.337,7.33,.157,redBrick,2)
 const cut=w*.66
 windowBay(A,f,cut*.5+.079,cut-.396,.655,2.251,iron,3,false,2)
 windowBay(A,f,(cut+w)/2-.07,w-cut-.563,.084,2.819,iron,3)
 for(const x of [cut-.087,w-.419])block(x,0,.036,.274,3.127,.212,grey,4)
 block(cut/2,.01,-.01,cut,.685,.153,grey)
 const random=dice(355)
 for(let i=0;i<8;i++){
  let a=.018
  while(a<cut-.034){
   const l=min(.265+random()*.473,cut-a)
   block(a+l/2,i*.093-.033,.087,l-.013,.082,.084+random()*.081,[0x8d8071,0xcab89d,0x9a9284,0xb49779,0xb7a99b][Math.floor(5*random())],4)
   a+=l
  }
 }
 const ceiling=2.433
 canopy(B,f,ceiling,w,1)
 show(f,'giacomo',m,ceiling+.019,1.555,1.28,.21)
 block(m,2.914,.013,w,.551,.118,grey,4)
 block(m,3.317,.114,w-.19,.737,.282,0x193c30)
 for(const y of [3.32,4.029])block(m,y,.264,w-.19,.021,.031,brass)
 show(f,'giacomo',m*.5,3.441,.281,2.36,.492)
 show(f,'ristorante',1.509*m,3.441,.281,2.397,.494)
 // Folded scallop medallion. Alternate fan faces catch the sunlight.
 const token=(k,q,d)=>{
  const a=(k-13)*.087
  return f.p(m+.456*q*sin(a),3.335+q*.798*cos(a),d)
 }
 for(let k=0;k<26;k++){
  const rim=i=>token(i,i%2?1:.98,i%2?.348:.469)
  B.poly([f.p(m,3.336,.405),rim(k),rim(k+1)],k%2?0xe7b346:0xffdd83)
  B.poly([rim(k),token(k,.961,.288),token(k+1,.961,.288),rim(k+1)],brass)
 }
 block(m,3.28,.363,.354,.147,.175,brass)
 // Upstairs dining loggia, with paired ceiling fans and flower boxes.
 block(m,4.109,-.271,w-.496,.096,1.125,iron)
 block(m,4.166,.05,.167,2.935,.189,iron)
 for(const s of [-1,1]){
  const x=m+s*1.473
  show(f,3,x,4.213,-.773,2.801,2.719,0xbdb4af,s>0?.5:0,.5)
  flowers(f,x,4.241,.222,2.614)
  block(x,4.848,.121,2.83,.051,.061,iron)
  for(let j=0;j<17;j++)block(x+.163*(j-8),4.271,.116,.021,.598,.022,iron)
  f.lathe(x,-.32,[[.022,6.46],[.132,6.491],[.111,6.628],[.023,6.637],[.023,6.961]],iron,8)
  for(let k=0;k<5;k++){
   const point=(r,angle,y)=>f.p(x+r*cos(k*PI*.4+angle),y,-.321+r*sin(k*PI*.4+angle))
   B.poly([point(.117,-.22,6.563),point(.559,-.121,6.582),point(.59,.138,6.512),point(.117,.294,6.54)],0x71472c)
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<2;i++)sash(f,w*(j+.5)/3,7.721+i*3.411,.98,1.897,0x352728)
 cornice(f,14.022,0x774030)
}
export function hanover(T,scene,buildings,catalog,mat){
 // Align each entrance to its mapped parcel. When the source footprints
 // change, let the procedural buildings stand until the fits are reviewed.
 const keys=[[17797,1713.8,-1135.5,6],[5356,1657.7,-1030.7,4],
  [13196,1666.6,-1043.9,4],[2710,1677.2,-1137.7,8],[5369,1775.2,-1170.3,4]]
 for(const [id,x,z,n] of keys){
  const p=buildings[id]?.p
  if(p?.length!==n||p[0][0]!==x||p[0][1]!==z)return
 }
 const {rows}=catalog
 if(!rows.some(r=>r[3]===17797)){
  catalog.keys[17797]=[...buildings[17797].p[0],buildings[17797].p.length]
  rows.push(["Mike's Pastry",'bakery','300',17797,1707.299,-1126.832,1713.701,-1135.368,0,'Hanover Street'])
 }
 const addresses={17797:'300',5356:'257',5369:'355',2710:'290–296'}
 for(const row of rows){
  if(!addresses[row[3]])continue
  row[2] ||= addresses[row[3]]
  row[9]='Hanover Street'
  row[10]='custom'
 }
 const B=batch(T,mat),art=page(T,scene),glass=roomGlass(T,scene)
 const A={B,show:art.show,pane:glass.pane,scene}
 mike(T,A,buildings)
 vittoria(T,A,buildings)
 modern(T,A,buildings)
 giacomo(T,A,buildings)
 scene.add(B.mesh('Hanover Street • the North End'))
 art.finish();glass.finish()
}
