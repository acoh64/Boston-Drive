import {batch,dice,nightGlass} from './architectural.js'
import {opal} from './lanterns.js'
const {PI,sin,cos,hypot}=Math
const iron=0x1b2225,bronze=0x867052,stone=0xded2bd,cream=0xf4ecd8,white=0xffffff

// Keep intricate lettering on its own page so that it remains sharp when
// seen obliquely. All bays, glass, brackets, canopies and ironwork are meshes.
function lettering(T,scene,name){
 const page=document.createElement('canvas')
 page.width=2048;page.height=1024
 const ctx=page.getContext('2d'),map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const labels=batch(T,new T.MeshBasicMaterial({map,alphaTest:.35,side:T.DoubleSide}))
 function draw(col,row,cols,rows,paint){
  const X=col*256+3,Y=row*128+3,W=cols*256-6,H=rows*128-6
  ctx.save();ctx.translate(X,Y)
  ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
  ctx.textAlign='center';ctx.textBaseline='middle'
  paint(ctx,W,H);ctx.restore()
  return function(f,x,y,d,w,h,slope=0){
   const a=x-w/2,b=x+w/2,l=X/2048,r=(X+W)/2048,u=1-Y/1024,v=1-(Y+H)/1024
   labels.poly([f.p(a,y-slope,d),f.p(b,y+slope,d),f.p(b,y+h+slope,d),f.p(a,y+h-slope,d)],white,0,[l,v,r,v,r,u,l,u])
  }
 }
 function word(u,v,w,h,text,face,ink,bg){
  return draw(u,v,w,h,(c,W,H)=>{
   if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
   c.font=face;c.fillStyle=ink
   c.translate(W/2,H*.54);c.scale(.95*W/Math.max(1,c.measureText(text).width),H/122)
   c.fillText(text,0,0)
  })
 }
 return {draw,word,finish(){const m=labels.mesh(name+' • lettering');m.castShadow=false;scene.add(m)}}
}
function frame(B,[x,z],[X,Z]){
 const w=hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w
 return {...B.frame(x,z,u,v),u,v,w}
}
function along(B,f,x,d,q=1){
 const [xx,,zz]=f.p(x,0,d)
 return B.frame(xx,zz,-q*f.v,q*f.u)
}
function roof(T,B,b,y,clr){
 const pts=b.p.map(([x,z])=>new T.Vector2(x,z))
 for(const tri of T.ShapeUtils.triangulateShape(pts,[])){
  B.poly(tri.map(k=>[pts[k].x,y,pts[k].y]),clr)
 }
}
function rail(f,x,w,y,h,d,ornate=false){
 const {panel,block,beam}=f,n=Math.ceil(w/.142)
 for(const Y of [0,h*.21,h-.135,h])block(x,y+Y,d,w,.034,.043,iron)
 for(let i=0;i<=n;i++){
  const X=x-w/2+i*w/n
  panel(X,y,d,.021,h+.08,iron)
  if(i%6===0)block(X,y-.085,d,.046,h+.25,.054,iron)
  if(ornate){
   const k=i%2?.069:-.069
   for(const side of [-1,1])for(const edge of [1,-1]){
    const a=y+(side<0?.3:h-.24)
    beam([X,a+edge*.114,d],[X+k,a,d],.009,iron,3)
   }
   beam([X,y+h+.04,d],[X,y+h+.103,d],.021,iron,4)
  }
 }
}
function arch(B,f,x,y,d,r,thickness,col,segments=18,stonework=false){
 const p=(i,t)=>f.p(x+cos(i*PI/segments)*t,y+sin(i*PI/segments)*t,d)
 for(let i=0;i<segments;i++){
  const a=i+(stonework?.02:0),b=i+1-(stonework?.02:0)
  B.poly([p(a,r),p(a,r+thickness),p(b,r+thickness),p(b,r)],col,0,null,i%2&&stonework?.91:1)
 }
}
function sash(f,x,y,d,w,h,trim,cols,rows){
 const {block,panel}=f
 panel(x,y-.08,d,w+.2,h+.2,0x46352d)
 block(x,y-.119,d+.018,w+.29,.118,.23,stone,4)
 panel(x,y,d+.015,w,h,trim)
 panel(x,y+.05,d+.021,w-.092,h-.11,0xf1eff2,11)
 for(let i=1;i<cols;i++)panel(x+(i/cols-.5)*w,y+.027,d+.033,.023,h-.066,trim)
 for(let i=1;i<rows;i++)panel(x,y+h*i/rows,d+.039,w-.05,i===rows/2?.054:.024,trim)
 panel(x,y+h-.14,d+.041,w-.04,.11,0x363235)
}
// Ribbed quarter spheres sewn to a short straight valance.
function bonnet(B,f,x,y,z,r,w=1,height=r){
 const point=(a,b)=>f.p(x+r*cos(a)*cos(b),y+height*sin(a),z+w*r*cos(a)*sin(b))
 for(let i=0;i<14;i++){
  const u=i*PI/14,v=(i+1)*PI/14
  B.poly([point(0,u),point(0,v),f.p(x+r*cos(v),y-.16,z+w*r*sin(v)),f.p(x+r*cos(u),y-.16,z+w*r*sin(u))],0xe3d6bb)
  for(let k=0;k<8;k++){
   const a=k*PI/16,b=(k+1)*PI/16
   B.poly([point(a,u),point(a,v),point(b,v),point(b,u)],i%2?cream:0xf0e8d4,0,null,.89+.1*sin(a))
  }
 }
}
function colors(B,f,x,flag){
 f.beam([x,5.79,.52],[x,9.49,3.06],.031,flag?0xdcdad6:iron,8)
 const point=(u,v)=>f.p(x+u*.48+sin(u*9+v*1.9)*.11,9.38-v*1.85-u*.89,3-u*1.33+v*.15)
 for(let i=0;i<13;i++)for(let j=0;j<14;j++){
  const u=j/14,v=(j+1)/14,a=i/13,b=(i+1)/13
  const col=flag?(j<7&&i<7?0x30466a:i%2?0xf0ead9:0xb2293d):0xe2b947
  B.poly([point(u,a),point(v,a),point(v,b),point(u,b)],col,0,null,.83+.155*sin(u*9))
  if(flag&&j<7&&i<7&&(i+j)%2===0)B.poly([point(u+.02,a+.02),point(u+.041,a+.02),point(u+.03,a+.039)],white)
 }
}
function lamp(f,x,d){
 const {lathe,beam}=f
 lathe(x,d,[[.18,0],[.18,.14],[.135,.18],[.11,.83],[.14,.88],[.08,.96],[.058,3.21],[.156,3.31],[.119,3.37],[.207,3.87,0xffe8be,16],[.24,3.91],[.092,4.21],[.029,4.23],[.011,4.36]],iron,8)
 for(let j=0;j<4;j++){
  const u=cos(j*PI/2),v=sin(j*PI/2)
  beam([x+u*.125,3.36,d+v*.125],[x+u*.212,3.9,d+v*.212],.014,iron)
 }
}
function pub(T,scene,b,mat){
 const B=batch(T,mat),L=lettering(T,scene,'Beacon Street'),[a,c,e,h]=b.p
 const front=frame(B,a,c),end=frame(B,h,a)
 const brass=0xc3a575,charcoal=0x29262a
 b.h=18.58;b.handBuilt=true
 const mark=L.draw(0,0,4,4,(ctx,W,H)=>{
  ctx.fillStyle='#2c2020';ctx.fillRect(0,0,W,H)
  for(const i of [12,23,43]){
   ctx.strokeStyle=i===23?'#ac7f3f':'#e2c38a';ctx.lineWidth=i===23?11:4
   ctx.strokeRect(i,i,W-2*i,H-2*i)
  }
  const text=(t,x,y,face,max)=>{
   ctx.font=face;ctx.fillStyle='#27170b';ctx.fillText(t,x+4,y+9,max)
   const g=ctx.createLinearGradient(0,y-80,0,y+68)
   g.addColorStop(0,'#fff9b9');g.addColorStop(.52,'#e7be62');g.addColorStop(1,'#b78544')
   ctx.fillStyle=g;ctx.fillText(t,x,y,max)
  }
  ctx.save();ctx.translate(W/2,H*.482);ctx.rotate(-.104)
  text('Cheers',0,0,'bold italic 230px "Snell Roundhand", "Brush Script MT", Georgia',814)
  ctx.beginPath();ctx.moveTo(-371,98);ctx.bezierCurveTo(-205,164,190,11,371,105)
  ctx.bezierCurveTo(268,59,-142,190,-371,98);ctx.fill();ctx.restore()
  text('E S T .   1 8 9 5',W/2,H*.807,'bold 37px Georgia',540)
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
   ctx.fillStyle='#daa958';ctx.beginPath();ctx.arc(61+(W-122)*j,60+k*(H-120),9,0,2*PI);ctx.fill()
  }
 })
 const num=L.word(4,0,1,1,'84','bold 87px Georgia','#493328')
 const house=L.word(4,1,4,1,'HAMPSHIRE  HOUSE','82px Georgia','#493328')
 const menu=L.draw(4,2,1,3,(c,W,H)=>{
  c.fillStyle='#fbf0d5';c.fillRect(0,0,W,H);c.fillStyle='#662f1b'
  c.font='bold italic 57px Georgia';c.fillText('Cheers',W/2,50,W-24)
  for(let i=0;i<17;i++){c.fillStyle=i%6?'#705e52':'#be563f';c.fillRect(24,105+i*14,i%6?160+(i%3)*14:95,4)}
 })
 // A fully built street and side elevation. The corner masonry continues
 // around Brimmer Street, where the wall has clear, unshaded arched heads.
 for(const [j,f] of [front,frame(B,c,e),frame(B,e,h),end].entries()){
  const {w,panel,block,beam}=f,m=w/2,n=j%2?6:4,s=w/n
  panel(m,-1,0,w,6.7,0xa69986,5)
  for(let k=0;k<11;k++){
   const a=k%2?.5:0
   for(let t=-1;t<Math.ceil(w/1.21);t++){
    const l=Math.max(0,(t+a)*1.21),r=Math.min(w,(t+a+1)*1.21)
    if(r>l)panel((l+r)/2,k*.511,.016,r-l-.016,.494,k%3?0xe4d8c4:0xdaceb9,4)
   }
  }
  panel(m,5.61,0,w,12.96,0xb4674b,2)
  for(const [y,height,depth,col] of [[.02,.58,.08,0xc1b29b],[.64,.105,.14,stone],[5.56,.2,.32,stone],
   [13.8,.167,.18,0x88402f],[16.96,.28,.295,stone],[17.23,.237,.51,cream],[17.48,.164,.399,0xb7a588],
   [17.64,.62,.13,stone],[18.25,.28,.32,cream]])block(m,y,depth*.44,w+.07,height,depth,col)
  for(let k=0;k<w-.28;k+=.46)block(k+.19,16.79,.215,.17,.35,.324,stone)
  for(let i=0;i<=n;i++){
   const x=s*i
   if(i%2===0){
    const t=i===0?x+.17:i===n?x-.17:x
    block(t,5.71,.028,.358,11.22,.149,0xa7523a,2)
    block(t,13.72,.105,.43,.266,.154,0x903d28)
    if(i<n)block(t+.04,18.51,.045,.237,.34,.263,0xc6b59c)
   }
   if(i===n)break
   const at=x+s/2,door=!j&&i===3
   sash(f,at,6.25,.083,1.44,2.94,cream,3,6)
   sash(f,at,10.53,.083,1.438,2.39,cream,3,5)
   sash(f,at,14.49,.083,1.43,1.71,cream,3,4)
   for(const k of [-1,1])block(at+k*.69,10.11,.062,.111,.32,.1,0x903e31)
   block(at,10.32,.06,1.46,.104,.12,0x913a26)
   const r=door?1.23:1.022
   panel(at,.734,.115,r*2,2.928,charcoal)
   for(let k=0;k<24;k++){
    const t=k*PI/24,b=(k+1)*PI/24
    B.poly([f.p(at,3.64,.116),f.p(at+r*cos(t),3.64+r*sin(t),.116),f.p(at+r*cos(b),3.64+r*sin(b),.116)],charcoal)
   }
   arch(B,f,at,3.64,.135,r,.495,stone,13,true)
   arch(B,f,at,3.64,.167,r-.09,.087,cream)
   for(const side of [-1,1])block(at+side*(r+.095),.73,.086,.23,2.922,.226,stone,4)
   if(!door){
    sash(f,at,.81,.16,1.78,2.83,cream,3,4)
    for(let k=1;k<6;k++)beam([at,3.64,.203],[at+.939*cos(k*PI/6),3.64+.939*sin(k*PI/6),.203],.019,cream)
    arch(B,f,at,3.64,.23,.345,.038,cream)
    if(!j)bonnet(B,f,at,3.61,.169,1.235)
   }else{
    for(const side of [-1,1]){
     const t=at+side*.528
     block(t,.76,.145,1.02,2.61,.105,0x412b1e)
     panel(t,1.34,.213,.82,1.86,0xb39b84,11)
     block(at+side*.125,1.59,.255,.042,.474,.102,brass)
    }
   }
  }
 }
 roof(T,B,b,17.95,0x47464a)
 const {w,block,panel,p,beam}=front
 for(let k=0;k<28;k++)block(.3+k*.561,18.49,-4.85,.104,.178,9.41,0x655440)
 for(let k=0;k<4;k++)block(w/2,18.31,-1.2-k*2.53,w,.23,.196,0x42372f)
 block(w/2,5.617,.482,w,.159,1.12,iron)
 rail(front,w/2,w,5.8,.989,1.02,true)
 for(let i=0;i<=4;i++){
  const x=.17+i*(w-.34)/4
  beam([x,4.84,.15],[x,5.6,1.05],.059,iron)
  beam([x,5.077,.15],[x,5.609,.62],.042,iron)
 }
 colors(B,front,4.03,true);colors(B,front,11.93,false)
 // The below-grade pub entrance is seen through the fence. Model the
 // shadowed stairwell at pavement level without cutting the terrain mesh.
 block(w/2,-.092,3.135,w,.084,6.21,0xcebea6,4)
 const x=w*.875
 for(let j=0;j<5;j++)block(x,.156*j,.22+(4-j)*.34,3.03,.157,.46,0xc8bbaa,4)
 for(const side of [-1,1]){
  for(const off of [.22,1.46])beam([x+side*1.49,.989+(1.4-off)*.45,off],[x+side*1.49,.76-(off*.41),off],.029,iron)
  beam([x+side*1.49,1.622,.155],[x+side*1.49,.868,1.841],.034,iron)
 }
 for(let i=0;i<23;i++){
  const a=i*PI/23,b=(i+1)*PI/23
  const edge=(t,s)=>p(x+1.545*cos(t),3.68+1.09*sin(t)-s*.119,s)
  B.poly([edge(a,.014),edge(b,.014),edge(b,4.92),edge(a,4.92)],i%3?cream:0xeae0ca)
  B.poly([edge(a,4.92),edge(b,4.92),p(x,3.083,4.92)],cream)
 }
 bonnet(B,front,x,3.085,4.92,1.55,.684,1.09)
 num(front,x,2.957,5.995,.31,.129)
 for(const s of [-1,1]){
  const X=x+s*1.532
  beam([X,0,4.93],[X,3.15,4.93],.033,brass)
  beam([X,2.898,4.93],[X,3.442,.13],.034,brass)
  B.poly([p(X,3.36,.1),p(X,2.799,4.92),p(X,3.1,4.92),p(X,3.682,.1)],cream)
 }
 house(along(B,front,x,0),2.39,3.147,1.559,2.7,.204,-.167)
 block(5.79,.017,2.158,11.53,.466,.244,stone,4)
 rail(front,5.79,11.48,.456,1.202,2.162,true)
 rail(along(B,front,.08,0),1.093,2.11,.45,1.21,0,true)
 block(10.335,.045,1.26,2.43,.051,1.65,0x1c1a1b)
 for(let i=0;i<6;i++)block(9.4+i*.35,.069,1.26,.32,.04,1.68,0x343134,4,1-i*.118)
 block(10.13,.733,2.26,2.593,.849,.111,0x816441)
 mark(front,10.13,.772,2.323,1.52,.786)
 for(let j of [-1,1])menu(front,10.13+j*1.017,.778,2.327,.457,.772)
 const blade=along(B,front,11.41,0,-1)
 beam([11.41,3.5,.09],[11.41,3.5,2.65],.04,iron)
 beam([11.41,4.103,.09],[11.41,3.5,1.96],.024,iron)
 for(const d of [.677,2.322])beam([11.41,3.5,d],[11.41,3.237,d],.017,bronze)
 blade.block(-1.52,2.232,0,2.067,1.052,.181,0x664528)
 mark(blade,-1.52,2.25,.099,2.03,1.011)
 mark(along(B,front,11.41,0),1.52,2.25,.099,2.03,1.011)
 for(let i=0;i<5;i++){
  const d=1.27+i*2.11
  front.lathe(d,3.09,[[.199,0],[.184,.055],[.031,.088],[.034,.954],[.062,.977],[.065,1.038],[0,1.051]],iron,8)
  if(i)beam([d-2.11,.986,3.09],[d,.986,3.09],.024,iron)
 }
 lamp(front,3.44,5.9)
 opal(scene,front.p(3.44,3.62,5.9),0xffb161)
 scene.add(B.mesh('Hampshire House and Cheers • Beacon at Brimmer'));L.finish()
}

function hotel(T,scene,b,mat){
 const B=batch(T,mat),L=lettering(T,scene,'Main Street'),rand=dice(907)
 const dark=0x1d2d2a,pine=0x34483e,zinc=0x494e4c,red=0xa9654e
 const ice=L.word(0,0,4,1,'Toscanini’s','bold 108px Arial','#f9f0db')
 const eat=L.word(4,0,3,1,'A L T H E A','bold 99px Georgia','#ffe9b9')
 const number=L.word(7,0,1,1,'899','bold 83px Georgia','#edcf9d')
 const door=L.word(0,1,2,1,'Toscanini’s','bold 105px Arial','#fff9ef')
 const hotel=L.word(2,1,3,1,'9 0 7   M A I N','80px Georgia','#edcf9d')
 const letter=['9','0','7'].map((s,i)=>L.word(5+i,1,1,1,s,'italic 111px Georgia','#191621'))
 const flavor=L.draw(0,2,3,2,(c,w,h)=>{
  c.fillStyle='#242c29';c.fillRect(0,0,w,h)
  c.strokeStyle='#e1b677';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16)
  c.fillStyle='#fbe8bd';c.font='bold 32px Georgia'
  c.fillText('I C E    C R E A M',w/2,39)
  c.font='italic 24px Georgia'
  ;['Burnt Caramel','B3','Coffee','Pistachio','Chocolate','French Vanilla','Black Raspberry','Lemon','Ginger','Mango','Butter Pecan','Mint Chip'].forEach((s,i)=>c.fillText(s,(i%3+.5)*w/3,85+42*Math.floor(i/3)))
 })
 // A new, abstract field of painted color in the east mural's footprint.
 const mural=L.draw(4,2,4,6,(c,w,h)=>{
  c.translate(w/2,h/2)
  c.beginPath();c.ellipse(0,0,w*.493,h*.492,0,0,PI*2);c.clip()
  c.fillStyle='#efd7a0';c.fillRect(-w/2,-h/2,w,h)
  const hues=['#e8a72a','#69898b','#214966','#d36951','#a699b9','#b4c6c5','#683f5b','#ded1b5']
  for(let k=0;k<48;k++){
   c.beginPath();c.moveTo(rand()*w-w*.5,h*.5)
   c.bezierCurveTo(-.4*w+rand()*w,h*(.1-rand()),w*.45-rand()*w,-h*.4+rand()*h,w*(rand()-.5),-h*.51)
   c.lineWidth=rand()*68+6;c.strokeStyle=hues[k%8];c.stroke()
  }
  for(let k=0;k<2200;k++){c.fillStyle='#5a332d33';c.fillRect(rand()*w-w*.5,rand()*h-h*.5,rand()*7,rand()*4)}
 })
 const glass=batch(T,new T.MeshBasicMaterial({color:0x9dc8cf,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.19}))
 b.handBuilt=true;b.h=16.36
 const fs=b.p.map((a,i)=>frame(B,a,b.p[(i+1)%b.p.length]))
 const front=fs[6]
 for(const [i,f] of fs.entries()){
  const {panel,w,block}=f,m=w/2
  if(i!==6){
   panel(m,-.4,0,w,4.8,i<6?pine:red,2)
   if(i<=4&&w>2){
    const n=Math.max(1,Math.floor(w/2))
    for(let j=0;j<n;j++){
     const x=(j+.5)*w/n
     panel(x,.37,.021,w/n-.27,2.819,0xa99072,11)
     block(x,.37,.096,.05,2.84,.08,iron)
     block(x,2.5,.096,w/n-.27,.06,.08,iron)
    }
    if(i===2)eat(f,m,3.32,.07,w*.63,.529)
   }
  }
  panel(m,4.18,0,w,9.01,red,2)
  panel(m,13.15,0,w,3.185,zinc,3)
  for(const [y,t,d,c] of [[4.04,.275,.43,pine],[4.31,.107,.179,iron],[12.36,.169,.18,iron],[12.52,.23,.481,pine],[12.75,.115,.57,dark],[16.2,.15,.32,iron]])block(m,y,.35*d,w+.012,t,d,c)
  if(i===7){mural(f,m,.9,.063,12.24,13.72);continue}
  if(w<2.2||i===6)continue
  const count=Math.round(w/3.41)
  for(let k=0;k<count;k++){
   for(const y of [5.15,8.98,13.15])sash(f,(k+.5)*w/count,y,.035,1.15,2.29,iron,2,2)
  }
 }
 roof(T,B,b,16.282,0x474848)
 for(let i=0;i<6;i++)front.block(4.1+i*4.2,16.292,-7,2.16,.743,2.7,0x7e8381,6)
 const {p,block,panel,beam,w}=front
 function bay(x){
  for(const [l,d,r,e] of [[-1.65,0,-1.025,.813],[-1.025,.813,1.025,.813],[1.025,.813,1.65,0]]){
   const [X,,Z]=p(x+l,0,d),[U,,V]=p(x+r,0,e),f=frame(B,[X,Z],[U,V]),m=f.w/2
   f.panel(m,4.084,.046,f.w,12.26,pine)
   for(const y of [4.14,8.11,12.581]){
    f.block(m,y,.077,f.w+.17,.193,.247,dark)
    f.block(m,y+.214,.093,f.w+.149,.085,.161,zinc)
    const windows=f.w>1.3?2:1
    for(let i=0;i<windows;i++){
     const a=(i+.5)*f.w/windows
     f.panel(a,y+.427,.055,f.w/windows-.15,.296,dark)
     f.panel(a,y+.458,.065,f.w/windows-.23,.214,pine)
     const h=y>11?2.621:2.99
     f.panel(a,y+.871,.058,f.w/windows-.072,h,iron)
     f.panel(a,y+.951,.068,f.w/windows-.17,h-.154,0xc6cabf,11)
     f.panel(a,y+2.09,.075,f.w/windows-.117,.052,iron)
    }
   }
   f.block(m,16.32,.109,f.w+.177,.163,.27,dark)
  }
 }
 const bayCenters=[1.92,13.72,18.31,w-2.084]
 for(const x of bayCenters)bay(x)
 for(const x of [4.81,9.99,22.151,25.9,29.17]){
  for(const y of [5.09,9.02]){
   sash(front,x,y,.054,1.19,2.468,iron,2,2)
   block(x,y+2.57,.093,1.456,.19,.251,0xbf9174,4)
  }
  block(x,12.88,.209,1.527,3.21,.585,pine)
  sash(front,x,13.102,.536,1.255,2.692,iron,2,2)
  block(x,16.054,.319,1.834,.139,.929,dark)
 }
 for(let j=0;j<3;j++)letter[j](front,7.35,10.21-j*1.577,.112,.952,1.531)
 // The shop interior extends behind the wall. Mullions, counter, cups,
 // lights and counter menu stay separated in depth when viewed obliquely.
 block(w/2,3.18,.041,w,.937,.411,dark)
 block(w/2,-.374,-1.77,w,.437,4.015,0x977e63,4)
 block(w/2,3.233,-1.78,w,.167,4.1,0x463626)
 panel(w/2,.01,-3.76,w,3.451,0x945934,1)
 const panes=[[0,5.93],[5.93,8.94],[8.94,15.62],[15.62,18.18],[18.18,23.43],[23.43,29.68],[29.68,32.08],[32.08,w]]
 for(const [k,[l,r]] of panes.entries()){
  const isDoor=k===1||k===3||k===4||k===7,m=(l+r)*.5,width=r-l
  const n=isDoor?2:Math.ceil(width/1.48)
  const grid=width/n
  for(const t of [l+.089,r-.089])block(t,-.026,.04,.178,3.48,.439,pine)
  block(m,.048,.08,width,isDoor?.063:.34,.235,dark)
  block(m,2.591,.049,width,.078,.238,iron)
  if(!isDoor)block(m,.363,.132,width,.088,.28,zinc)
  for(let j=0;j<n;j++){
   const x=l+grid*(j+.5)
   if(j)block(x-grid*.5,.097,.067,.083,3.084,.209,iron)
   if(isDoor){
    const X=m+(j===0?-.122:.122)
    block(X,1,.23,.025,.635,.064,bronze)
    block(x,.169,.042,grid-.089,.179,.093,iron)
    block(x,.989,.119,grid-.102,.054,.064,pine)
   }
   block(x,.468,.128,.033,2.146,.063,iron)
   block(x,1.886,.121,grid,.033,.056,iron)
  }
  glass.poly([p(l,.239,.108),p(r,.239,.108),p(r,3.177,.108),p(l,3.177,.108)],white)
  if(k!==0){
   block(l,1.77,.232,.136,.552,.105,bronze)
   block(l,1.832,.281,.107,.435,.079,0xffdc92,16)
  }
 }
 // Furnishings at Althea and the ice cream bar.
 for(let j=0;j<12;j++){
  const x=1.184+j*2.816
  beam([x,3.29,-1.23],[x,2.32,-1.23],.014,iron)
  front.lathe(x,-1.23,[[.055,2.471],[.215,2.261],[.208,2.236],[.12,2.234,0xffe5a7,16],[0,2.16,0xffde8c,16]],bronze,12)
  if(j>=7)continue
  const y=-1.19
  front.lathe(x,y,[[.365,.083],[.047,.12],[.047,.813],[.598,.841],[.589,.909],[0,.909]],0x865535,12)
  for(const seat of [-1,1]){
   block(x+seat*.733,.137,y,.431,.391,.493,pine)
   block(x+seat*.97,.277,y,.065,.756,.501,pine)
  }
  for(let k=0;k<8;k++){
   const X=x-.657+k*.207
   block(X,1.48,-3.224,.102,.148+.24*rand(),.105,[0x984921,0x374f34,0xc99a50][k%3])
  }
  block(x,1.382,-3.24,2.88,.102,.422,0x77553d)
  block(x,1.342,-3.01,2.88,.046,.026,0xf4c479)
  for(let m=0;m<3;m++){
   const X=x-.88+m*.86
   block(X,2.045,-3.617,.761,.842,.083,0x74452a)
   block(X,2.082,-3.55,.678,.759,.067,0xf1c579)
   block(X,2.139,-3.51,.581,.645,.031,[0x2f5153,0x8b482b,0x8f6437][(j+m)%3])
  }
 }
 block(26.8,.05,-2.178,10.2,1.054,1.145,0xb57345,1)
 block(26.8,1.09,-2.118,10.34,.131,1.29,0xdac5a6,4)
 for(let j=0;j<37;j++)block(21.891+j*.273,.125,-1.59,.242,.941,.105,j%2?0xb36b34:0xb57647)
 for(const y of [.138,.993,1.157])block(26.8,y,-1.5,10.14,.054,.048,0xd9ae60)
 for(let j=0;j<18;j++){
  const x=22.32+j*.521
  const color=[0xfcd69c,0xd694a1,0x775448,0xc8bf9e,0x965538,0x829960][j%6]
  block(x,1.213,-1.941,.494,.082,.61,0xe6ccac)
  block(x,1.29,-1.941,.454,.052,.57,color)
  block(x,1.34,-2.051,.196,.091,.14,cream)
 }
 for(let k=0;k<2;k++)flavor(front,24.42+k*4.596,1.642,-3.715,4.35,1.427)
 block(26.89,1.512,-1.621,10.33,.066,.66,0xbcb5aa)
 for(const x of [21.74,24.23,26.84,29.43,32.01])block(x,1.19,-1.518,.045,.37,.043,iron)
 for(let i=0;i<6;i++){
  const x=21.06+i*.223
  front.lathe(x,-1.563,[[.055,1.221],[.084,1.58],[.084,1.619],[0,1.618]],i%2?0xe6cba4:cream,8)
 }
 eat(front,13.24,3.339,.272,3.016,.521)
 hotel(front,7.377,3.348,.274,2.662,.435)
 ice(front,27.523,3.279,.271,4.758,.673)
 number(front,33.351,3.417,.277,.507,.288)
 door(front,33.414,1.398,.167,1.106,.202)
 // Curbside bike stands, lamp, bins and the pedestrian bench.
 for(const x of [14.2,15.02,15.84,17.95,18.77,19.59]){
  for(const side of [-1,1]){
   beam([x,.038,3.6+side*.394],[x,.686,3.6+side*.394],.026,0xbd4134)
   beam([x,.686,3.6+side*.394],[x,.92,3.6+side*.143],.026,0xbd4134)
  }
  beam([x,.92,3.457],[x,.92,3.743],.026,0xbd4134)
 }
 for(let i=0;i<7;i++)block(26.27,.494,2.8+i*.068,2.57,.059,.056,iron)
 for(let i=0;i<27;i++)block(25.06+i*.093,.564,2.841,.059,.489,.049,iron)
 for(const a of [-1,1])block(26.27+a*1.135,.048,3.05,.069,.462,.402,iron)
 for(const a of [-1,1]){
  block(29.137+a*.404,.05,3.18,.768,1.092,.865,0x272f34)
  block(29.137+a*.404,1.133,3.18,.771,.156,.877,0x40474e)
  block(29.137+a*.404,.933,3.614,.44,.131,.021,0x131818)
 }
 scene.add(B.mesh('907 Main • Toscanini’s and Althea'));L.finish()
 const m=glass.mesh('907 Main • display glass');m.castShadow=m.receiveShadow=false
 m.material.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 facadePos,paneNormal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfacadePos=position;paneNormal=normal;')
  s.fragmentShader='varying vec3 facadePos,paneNormal;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   vec3 face=normalize(paneNormal);
   vec3 eye=normalize(cameraPosition-facadePos);
   vec3 ray=reflect(-eye,face);
   float reflected=smoothstep(-.04,.17,sin((ray.x+ray.z)*27.+facadePos.x*.86)*.067+ray.y);
   diffuseColor.rgb*=vec3(.26,.32,.39)+.68*reflected;
   diffuseColor.a=.16+.18*reflected+.38*pow(1.-abs(dot(eye,face)),2.);
  `)
 }
 nightGlass(m.material)
 scene.add(m)
}

export function landmarkDetails(T,scene,buildings,catalog,mat){
 for(const [id,draw] of [[5152,pub],[3077,hotel]]){
  const b=buildings[id],k=catalog.keys[id]
  if(!b||!k||b.p[0][0]!==k[0]||b.p[0][1]!==k[1]||b.p.length!==k[2])continue
  draw(T,scene,b,mat)
  for(const row of catalog.rows)if(row[3]===id){
   row[10]='custom'
   if(id===5152)row[11]=[314.65,-197.1]
   else if(row[2]==='899'){
    const [x,z]=b.p[6],[X,Z]=b.p[7],pos=d=>[x+(X-x)*d,z+(Z-z)*d]
    row.splice(4,4,...pos(.636),...pos(.997));row[11]=[-2006,-1044.5]
   }
  }
 }
}
