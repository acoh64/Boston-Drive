// Davis Square. All distances in metres, including the shop spans measured
// along each mapped wall. Survey notes and sources in tools/shops/somerville.md.
import {batch} from './architectural.js'
import {opal} from './lanterns.js'

const {sin,cos,PI,hypot}=Math
const stone=0xe7d8bf,pale=0xf6eddb,black=0x24282a,bronze=0x29413d,gold=0xe4b05c
const X=-3945,Z=-4780
export function davis(T,scene,buildings,catalog,mat,g){
 // The numeric keys are tied to the footprints in this city build.
 if(!buildings[43052]?.p||Math.abs(buildings[43052].p[1][0]-X-20.3)>.2)return
 const B=batch(T,mat),world=B.frame(X,Z)
 function obstacle(f,a,d,r){
  if(!g)return
  const [x,,z]=f.p(a,0,d)
  if(!g.onRoad(x,z,r+.25))g.addPost(x,z,r)
 }
 // One original sign sheet. These labels also cover signs seen edge-on while
 // passing in a car (marquee ends, blades, banners and street clock).
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=2048
 const c=sheet.getContext('2d'),map=new T.CanvasTexture(sheet)
 map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 const letters=batch(T,new T.MeshBasicMaterial({map,alphaTest:.4,side:T.DoubleSide}))
 const slots=new Map()
 function sign(f,x,y,d,w,h,txt,bg,ink,font='bold 87px Arial'){
  const key=[txt,bg,ink,font].join('|')
  if(!slots.has(key)){
   const n=slots.size,u=n%2*1024,v=Math.floor(n/2)*128
   if(v>=2048)throw Error('Davis lettering atlas exhausted')
   c.save();c.translate(u,v)
   if(bg){c.fillStyle=bg;c.fillRect(0,0,1024,128)}
   c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
   if(typeof txt==='function')txt(c)
   else{
    c.font=font
    c.translate(512,69);c.scale(935/c.measureText(txt).width,1)
    c.fillText(txt,0,0)
   }
   c.restore()
   const l=(u+6)/2048,r=(u+1018)/2048,t=1-(v+5)/2048,b=1-(v+123)/2048
   slots.set(key,[l,b,r,b,r,t,l,t])
  }
  const a=x-w/2,b=x+w/2
  letters.poly([f.p(a,y,d),f.p(b,y,d),f.p(b,y+h,d),f.p(a,y+h,d)],0xffffff,0,slots.get(key))
 }
 function along([x,z],[a,b]){
  const w=hypot(a-x,b-z),u=(a-x)/w,v=(b-z)/w
  return {...B.frame(x,z,u,v),w,u,v}
 }
 function side(f,x,d,r=1){
  const [a,,b]=f.p(x,0,d)
  return B.frame(a,b,r*f.v,-r*f.u)
 }
 function wall(id,i){
  const p=buildings[id].p
  return along(p[i],p[(i+1)%p.length])
 }
 function surface(points,h,col,tag=0){
  const indices=T.ShapeUtils.triangulateShape(points.map(p=>new T.Vector2(...p)),[])
  for(const tri of indices)B.poly(tri.map(i=>[points[i][0],h,points[i][1]]),col,tag,tri.flatMap(i=>points[i].map(a=>a/2.4)))
 }
 function shell(id,h,col,t=2,opening){
  const b=buildings[id]
  b.h=h;b.handBuilt=true
  for(let i=0;i<b.p.length;i++){
   const f=wall(id,i)
   if(opening&&opening[0]===i){
    const [,l,r,cap]=opening
    f.panel(l/2,-.44,0,l,h+.44,col,t)
    f.panel((f.w+r)/2,-.44,0,f.w-r,h+.44,col,t)
    f.panel((l+r)/2,cap,0,r-l,h-cap,col,t)
   }else f.panel(f.w/2,-.44,0,f.w,h+.44,col,t)
  }
  surface(b.p,h,0x746e65,4)
 }
 function place(id,i,l,r,name,mode=true,kind='',number='',street=''){
  const p=buildings[id].p,f=wall(id,i)
  const end=a=>{const [x,,z]=f.p(a,0,0);return [x,z]}
  const span=[...end(l),...end(r)]
  const row=catalog.rows.find(a=>a[3]===id&&a[0]===name)
  if(row){
   row.splice(4,4,...span);row[10]=mode
   if(number){row[2]=number;row[9]=street}
  }else{
   catalog.keys[id]=[...p[0],p.length]
   catalog.rows.push([name,kind,number,id,...span,0,street,mode])
  }
 }
 for(const r of catalog.rows)if(hypot(r[4]-X,r[5]-Z)<305)r[10]=true
 function windows(f,a,y,w,h,n,trim=stone,glass=8){
  f.panel(a,y,.044,w,h,0x242a2b)
  f.block(a,y-.09,.077,w+.21,.105,.29,trim,4)
  for(let j=0;j<=n;j++){
   const x=a-w/2+w*j/n
   f.panel(x,y,.104,.075,h,trim)
   if(j<n)f.panel(x+w/n/2,y+.06,.066,w/n-.081,h-.12,0xffffff,glass)
  }
  f.panel(a,y+h-.048,.104,w+.1,.064,trim)
 }
 function shop(f,l,r,n,trim,y=2.99,base=.42){
  const w=(r-l)/n,a=(l+r)/2
  f.block(a,-.14,.07,r-l,y+.14,.11,trim)
  for(let j=0;j<n;j++)f.panel(l+(j+.5)*w,base,.14,w-.084,y-base-.06,0xdfdfd6,11)
  f.block(a,base-.09,.131,r-l,.085,.21,trim)
  f.block(a,2.21,.133,r-l,.063,.15,trim)
  for(let j=0;j<=n;j++)f.block(l+j*w,.04,.135,.081,y-.04,.17,trim)
 }
 function entry(f,x,n,frame,w=1.02){
  for(let j=0;j<n;j++){
   const a=x+(j-(n-1)*.5)*w
   f.block(a,.034,.233,w-.021,2.28,.15,frame)
   f.panel(a,1.168,.316,w-.17,1.05,0xe8d8bb,11)
   f.panel(a,.26,.316,w-.17,.71,0xaa9a89,11)
   f.block(a,1.074,.35,w*.62,.042,.064,gold)
   f.block(a,.07,.316,w-.052,.11,.018,0xa08b70)
  }
  f.block(x,-.054,.153,n*w+.13,.124,.54,0xc0b8ac)
 }
 function cloth(f,l,r,y,h,d,colors,n=1){
  const w=(r-l)/n
  for(let i=0;i<n;i++){
   const a=l+i*w,b=a+w,k=colors[i%colors.length]
   B.poly([f.p(a,y,d),f.p(b,y,d),f.p(b,y+h,.21),f.p(a,y+h,.21)],k)
   f.panel((a+b)/2,y-.21,d,w,.214,k)
  }
  for(const a of [l,r])B.poly([f.p(a,y,d),f.p(a,y,.21),f.p(a,y+h,.21)],colors[0])
 }
 function planter(f,x,y,d,col=0xe54756){
  f.lathe(x,d,[[.11,y-.21],[.255,y],[.25,y+.05]],0x634330,8)
  for(let j=0;j<6;j++){
   const a=j*1.047,u=x+cos(a)*.18,v=d+sin(a)*.17
   f.panel(u,y-.133+.074*sin(2*a),v,.53,.45,0x649345,15)
   f.panel(u,y-.09+.085*sin(2*a),v+.06,.23,.215,j%2?col:0xffbeb9,15)
  }
 }
 function cinema(){
  shell(43052,13.64,0xbd987a)
  const f=wall(43052,1),{w,p,block,panel}=f
  place(43052,1,.3,9.31,'Mr. Crêpe','custom')
  place(43052,1,9.84,12.66,'Crystal Ballroom','custom')
  place(43052,1,20.04,27.84,'Somerville Theater','custom')
  const wing=wall(43052,2)
  for(const face of [f,wing]){
   const a=face.w/2
   for(const [y,h,t,col] of [[3.35,.55,.159,stone],[3.91,.128,.28,pale],[4.12,.12,.33,stone],[8.05,.16,.18,stone],[12.1,.24,.18,stone],[12.39,.14,.31,0x89796b],[12.68,.28,.51,pale],[13.62,.085,.126,stone]]){
    face.block(a,y,t*.39,face.w+.13,h,t+.081,col,4)
   }
   for(let x=.22;x<face.w;x+=.465)face.block(x,12.366,.283,.216,.32,.18,stone)
   face.panel(a,0,.012,face.w,3.36,0xd6c6b0,5)
  }
  for(const row of [4.53,8.56]){
   windows(wing,1.87,row,1.33,1.95,1,pale)
   const end=wall(43052,0)
   for(let x=end.w-2.3;x>17;x-=4.3)windows(end,x,row,2.68,2.03,2)
  }
  panel(9.96,7.58,.022,19.92,.62,0xe3d2ba,5)
  for(let i=0;i<7;i++){
   const a=1.56+i*2.819
   for(const row of [4.48,8.41])windows(f,a,row,1.45,2.1,1,pale)
   for(const x of [a-1.1,a+1.1])for(const row of [6.84,10.79])panel(x,row,.032,.168,.16,pale)
   if(i%2===0)panel(a,7.55,.037,1.02,.68,0xb59377,2)
  }
  block(10.02,8.27,.132,20.04,.14,.364,stone)
  // Limestone arch and alternating masonry at the proscenium.
  const a=23.71,r=2.305,archY=9.53
  block(a,4.193,.123,7.483,8.12,.29,0xd8c8b5,5)
  for(const j of [-1,1]){
   for(let y=4.42;y<12;y+=.635)panel(a+j*3.84,y,.125,.23,.31,stone)
   for(const [offset,t,c] of [[3.39,.32,pale],[2.78,.27,0x96887c],[2.59,.246,pale],[2.36,.104,0x817564]])
    block(a+j*offset,4.261,.292,t,offset>3?7.96:5.28,.189,c)
  }
  for(let i=0;i<24;i++){
   const point=(j,R)=>[a+R*cos(PI*j/24),archY+R*sin(PI*j/24),.322]
   const v=point(i,r),q=point(i+1,r)
   B.poly([p(a,archY,.322),p(...q),p(...v)],0x536673)
   for(const [R,c] of [[r+.28,0x837569],[r+.14,pale],[r,0x918476]])
    B.poly([p(...point(i,R)),p(...point(i+1,R)),p(...point(i+1,R+.14)),p(...point(i,R+.14))],c)
  }
  block(a,11.782,.319,.377,.534,.204,pale)
  for(const x of [-.76,.76])block(a+x,9.53,.39,.134,2.17,.13,pale)
  for(const y of [5.21,9.47])block(a,y,.319,4.51,.098,.19,pale)
  for(let i=-1;i<=1;i++){
   block(a+i*1.419,5.34,.344,1.42,1.746,.13,pale)
   panel(a+i*1.419,5.394,.421,1.283,1.62,0xffffff,11)
  }
  block(a,7.22,.37,4.18,2.11,.223,0x9a8876)
  block(a,7.329,.478,3.941,1.89,.115,0xe6dac5,4)
  const engraved='bold 81px Georgia'
  sign(f,a,8.247,.547,3.44,.65,'SOMERVILLE',null,'#665849',engraved)
  sign(f,a,7.568,.547,2.655,.65,'THEATRE',null,'#665849',engraved)
  for(const x of [2.866,7.336]){
   shop(f,x-2.202,x+2.203,4,0x433530)
   cloth(f,x-2.185,x+2.185,2.66,.67,1.35,[0xb72840])
   sign(f,x,2.46,1.369,2.73,.213,'Mr. Crêpe',null,'#ffefd7','italic bold 104px Georgia')
  }
  entry(f,5.28,2,0x41291c,.918)
  shop(f,9.766,12.79,4,0x463526,3.29)
  entry(f,11.275,2,0x955438)
  sign(f,11.275,3.404,.265,2.958,.407,'CRYSTAL BALLROOM',null,'#463527',engraved)
  shop(f,13.22,20.18,5,bronze)
  shop(f,20.39,27.317,7,0x211f1a,3.21,.24)
  shop(f,27.68,w-.17,2,bronze)
  shop(wing,.16,4.98,4,bronze)
  entry(f,a,4,0x955438,1.065)
  for(const x of [19.14,28.243]){
   block(x,.056,.198,.62,3.41,.439,stone,5)
   block(x,2.939,.271,.785,.22,.617,pale)
  }
  // Painted poster frames, shaded canopy, brass uplights.
  const colors=['#93282c','#23333f','#d59635','#2d6658','#773442']
  for(const [i,x] of [13.885,15.241,16.597,17.953,20.508,26.878].entries()){
   block(x,.774,.235,1.095,1.676,.258,0x916e45)
   block(x,.85,.351,.987,1.517,.09,pale)
   sign(f,x,.961,.41,.862,1.301,ctx=>{
    ctx.fillStyle='#fff4ca';ctx.fillRect(63,6,883,2)
    ctx.save();ctx.scale(7.25,1);ctx.font='bold 56px Georgia'
    ctx.fillText(['★','♪','◆','✦','♬','●'][i],71,48);ctx.restore()
    ctx.font='bold 18px Arial';ctx.save();ctx.scale(6.7,1)
    ctx.fillText(['LIVE','JAZZ','FILM','GALA','LIVE','70MM'][i],76,91);ctx.restore()
    ctx.fillRect(78,111,865,4)
   },colors[i%5],'#fff9da')
   block(x,2.463,.372,1.199,.118,.061,gold)
  }
  block(16.012,2.796,.61,6.536,.126,1.048,bronze)
  for(let x=12.88;x<19.06;x+=1.22)f.beam([x,3.381,.25],[x,2.924,1.128],.024,bronze)
  // Projecting metal reader board with separately drawn return faces.
  const marquee=ctx=>{
   ctx.font='900 24px Arial'
   const lines=['ON STAGE   •   LIVE MUSIC','35MM CLASSICS      70MM FILM SERIES','INDEPENDENT FILMS   •   MATINEES','CRYSTAL BALLROOM      UPSTAIRS']
   for(let j=0;j<4;j++){
    ctx.fillStyle='#c5b189';ctx.fillRect(0,5+29*j,1024,1)
    ctx.save();ctx.fillStyle='#271e19';ctx.scale(1.895,1);ctx.fillText(lines[j],270,22+29*j,492);ctx.restore()
   }
  }
  block(a,3.158,1.265,7.782,1.505,2.449,bronze)
  for(const y of [3.174,4.483,4.693]){
   block(a,y,1.295,7.981,.079,2.539,y===4.483?0xceba88:0x456255)
   block(a,y-.035,2.515,7.98,.041,.051,gold)
  }
  sign(f,a,3.332,2.503,7.592,1.094,marquee,'#fff4bc','#2d261e')
  for(const j of [-1,1]){
   const s=side(f,a+j*3.909,1.338,j)
   sign(s,0,3.347,0,2.186,1.066,'70MM','#fff4bc','#35221b')
  }
  block(a,4.749,2.274,6.961,.091,.192,black)
  for(const [d,y,c] of [[2.278,4.759,'#371c16'],[2.328,4.805,'#f03a20']])
   sign(f,a,y,d,6.716,.671,'SOMERVILLE  THEATRE',null,c,'900 98px Arial')
  for(let x=a-3.78;x<a+3.84;x+=.247){
   panel(x,3.196,2.572,.076,.066,0xfff198,16)
   panel(x,4.571,2.504,.076,.066,0xfff198,16)
  }
 }
 cinema()
 function lamp(f,x,d,flowers=false){
  opal(scene,f.p(x,3.47,d))
  f.lathe(x,d,[[.191,0],[.19,.156],[.102,.28],[.056,1],[.054,3.03],[.175,3.25],[.225,3.52,pale,16],[.166,3.69,pale,16],[.055,3.742],[.01,3.85]],black,9)
  if(flowers)for(const j of [-1,1]){
   f.beam([x,2.968,d],[x+j*.6,2.84,d],.021,black)
   f.beam([x+j*.6,2.84,d],[x+j*.6,2.41,d],.013,black)
   planter(f,x+j*.6,2.337,d,j>0?0xfcce48:0xfa5b9b)
  }
 }
 function bollard(f,x,d){
  f.lathe(x,d,[[.177,-.12],[.176,.674],[.142,.695],[0,.704]],0xc7c1b4,9)
 }
 function bench(f,x,d){
  for(const j of [-1,1])f.block(x+j*.76,.01,d,.124,.406,.42,black)
  for(let i=0;i<6;i++)f.block(x,.4,d+(i-2.5)*.088,2.182,.088,.073,black)
 }
 function locust(f,x,d,size=1){
  obstacle(f,x,d,.24)
  f.block(x,.015,d,1.846,.113,1.846,0xb7aea6,4)
  f.block(x,.115,d,1.59,.031,1.59,0x674e3e)
  f.lathe(x,d,[[.252,.09],[.157,.74],[.144,3.5],[.084,5.1]],0x69554a,7)
  for(let j=0;j<8;j++){
   const a=j*2.4119,b=(j%3+1)*.833*size,v=x+cos(a)*b,z=d+sin(a)*b
   const y=(8-j%3+.42*sin(j))*size
   f.beam([x,2.74+j%4*.47,d],[v,y-.36,z],.073,0x625044)
   // Crossed foliage cards; each leaf cluster has a sunlit crown.
   const [X,,Z]=f.p(v,0,z)
   for(let k=0;k<3;k++){
    const b=a+k*PI/3,G=B.frame(X,Z,cos(b),sin(b))
    G.panel(0,y-2.12*size,0,4.622*size,4.292*size,j%3?0x719b4c:0x56763e,15)
    G.panel(.19,y-.929*size,.063,3.262*size,3.276*size,0x98b44c,15)
   }
  }
 }
 function station(){
  shell(50472,4.372,0x94513d)
  const west=wall(50472,7),east=along([X+82,Z+20],[X+75,Z+36.5])
  // The east entrance is not in the footprint layer. Place the building
  // behind the College Avenue entrance, extending towards the busway.
  for(let i=.631;i<18;i+=1.28){
   for(const d of [-.61,-17.38])obstacle(east,i,d,.681)
   for(const x of [.61,east.w-.61])obstacle(east,x,-i,.681)
  }
  east.block(east.w/2,-.24,-9,east.w,4.61,18,0xac6042,2)
  for(let i=0;i<7;i++){
   const f=wall(50472,i)
   f.block(f.w/2,3.289,0,f.w+.49,1.102,.613,0xb9b2a7,6)
  }
  const transitMap=ctx=>{
   ctx.fillStyle='#a8cde5';ctx.fillRect(0,0,1024,128)
   ctx.fillStyle='#eee9d7'
   for(let i=0;i<63;i++)ctx.fillRect(i*179%1024,i*31%128,44,13)
   ctx.lineWidth=2
   for(const [i,col] of ['#ad2a25','#197534','#213990','#c3732a'].entries()){
    ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(i*223,121);ctx.lineTo(487,67);ctx.lineTo(435+i*165,8);ctx.stroke()
   }
  }
  const Tmark=ctx=>{
   ctx.save();ctx.scale(8,1)
   for(const [r,col] of [[60,'#111'],[54,'#fafaf7']]){
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(64,64,r,0,2*PI);ctx.fill()
   }
   ctx.fillStyle='#161b1b';ctx.fillRect(24,35,80,16);ctx.fillRect(55,50,18,52);ctx.restore()
  }
  for(const f of [west,east]){
   const w=f.w,a=f===west?14.87:9.683
   f.block(w/2,3.279,-.232,w+.22,1.12,4.142,0xb7b3a8,6)
   f.block(w/2,4.351,.17,w+.336,.085,3.421,0x746c62)
   f.block(w/2,3.188,.954,w-.09,.091,1.356,0x706967)
   for(const x of [.29,a-4.166,a+4.166,w-.316])f.block(x,-.261,.511,.551,3.544,1.062,0xa69e94,6)
   shop(f,a-3.887,a+3.887,8,black,3.118,.128)
   entry(f,a,6,black)
   f.block(a,2.483,.378,7.823,.61,.442,black)
   f.block(a,2.872,.6,7.828,.156,.037,0xcd2626)
   sign(f,a,2.5,.612,1.08,.383,'Davis',null,'white')
   f.block(3.041,.896,.133,3.71,1.65,.234,black)
   sign(f,3.041,.98,.261,3.344,1.297,transitMap,'white','#234')
   sign(f,3.041,2.317,.261,3.344,.174,'RED LINE      •      DAVIS      •      RED LINE','#ad2525','white')
   const sx=f===west?2.795:13.542
   f.lathe(sx,3.223,[[.11,-.07],[.101,.44],[.054,.77],[.047,3.078]],black,8)
   for(const j of [-1,1])sign(side(f,sx+.029*j,3.223,j),0,2.937,0,1.163,1.163,Tmark,null,'black')
   for(let k=0;k<4;k++)bollard(f,.65+k*4.275,2.915)
   bench(f,3,.872)
  }
  const s=wall(43052,1)
  // Glazed shelter just past the theatre.
  s.block(33.158,2.236,.59,4.771,.171,1.596,0x496578)
  for(const x of [31.061,35.213])for(const d of [-.203,1.28])s.block(x,0,d,.096,2.263,.103,black)
  for(let i=0;i<3;i++)s.panel(31.776+1.384*i,.22,-.181,1.307,1.964,0xebf3ff,11)
  bench(s,33.1,.233)
 }
 station()
 function plaza(){
  surface([[11.83,2.012],[33,7.028],[61.41,16.26],[55.507,29.274],[47.63,44.65],[35.673,37.78],[23.52,26.313]].map(([x,z])=>[X+x,Z+z]),.067,0xcc8769,2)
  const f=wall(43051,2)
  for(const [x,d] of [[-14,7.1],[-6.9,11.22],[2.176,6.722],[9.723,11.19],[10.811,20.31],[19.17,7.18]]){
   locust(f,x,d)
   for(const i of [-1,1])bench(f,x,d+i*1.66)
  }
  for(const [x,d] of [[-11.28,5.95],[-3.634,13.86],[4.812,8.67],[14.18,10.979],[17.946,19.258]]){
   lamp(f,x,d)
   f.block(x+.69,.06,d,.671,1.097,.561,bronze)
   f.block(x+.69,.896,d+.169,.417,.135,.264,black)
  }
  // Pair of life-size terracotta sculptures near the edge of the plaza.
  for(const j of [-1,1]){
   const x=13.3+.289*j,d=23.2-j*.067,c=j>0?0x997058:0x957964,y=j>0?1.075:1.188
   for(const k of [-1,1]){
    const u=x+k*.133
    f.beam([u,.094,d+.02],[x+k*.093,.886,d],.113,c,8)
    f.block(u,.07,d+.06,.155,.1,.234,0x735749)
    f.beam([x+k*.201,y+.255,d],[x+k*.316,y+.066,d],.074,c,7)
    f.beam([x+k*.313,y+.07,d],[x+k*.179,y-.096,d+.096],.071,c,7)
   }
   f.lathe(x,d,[[.206,.823],[.229,y-.085],[.227,y+.228],[.122,y+.322],[.061,y+.363]],c,9)
   f.lathe(x-.056*j,d+.042,[[.064,y+.311],[.116,y+.391],[.139,y+.507],[.097,y+.595],[0,y+.626]],c,9)
  }
  // Small central traffic island, between the three drivable centerlines.
  const island=B.frame(X+41.821,Z+62.962,.99,.141)
  for(const x of [-1.34,0,1.34])obstacle(island,x,0,.126)
  island.block(0,-.093,0,3.325,.232,1.554,0xb8ada0,4)
  island.block(0,.122,0,3.063,.029,1.285,0xce866f,2)
  for(const x of [-1.377,1.377])island.block(x,.127,0,.191,1.349,.221,0x622329)
  island.block(0,.814,0,2.633,.631,.16,0x70272b)
  for(const k of [-1,1]){
   const m=B.frame(X+41.821,Z+62.962,k*.99,k*.141)
   sign(m,0,.888,.094,2.274,.437,'DAVIS SQUARE',null,'#ffd691','bold 84px Georgia')
  }
  for(const [x,z] of [[8.7,33.61],[-3,15.7],[60.28,53.62],[57.53,88.17]])lamp(world,x,z,true)
  locust(world,57.51,95.65,.887)
  locust(world,30.9,85.67,.87)
 }
 plaza()
 // Short runs of the same brick or cast stone terminate at a party wall.
 // The upper floors on Elm, Highland and Holland are not generic extrusions.
 function row(id,h,brick,edges,style=0,trim=stone){
  shell(id,h,brick,style===3?5:2)
  for(const i of edges){
   const f=wall(id,i),w=f.w
   f.block(w*.5,3.869,.098,w,.159,.293,trim,4)
   f.block(w*.5,h-.38,.083,w,.095,.195,trim)
   f.block(w*.5,h-.107,.109,w+.106,.164,.318,trim)
   f.panel(w*.5,.069,.011,w,3.777,0x9c7259,2)
   const n=Math.max(1,Math.round(w/4.14))
   for(let j=0;j<n;j++){
    const a=w*(j+.5)/n
    if(h>7){
     windows(f,a,4.63,w*.637/n,2.2,style===2?3:2,style===1?black:trim)
     if(h>11)windows(f,a,8.31,w*.637/n,2.201,2,trim)
     if(style===1){
      f.panel(a,6.832,.07,w*.681/n,.285,brick,5)
      f.panel(a,6.802,.107,.265,.384,trim,4)
     }
    }
    if(style===2)f.block(a-w*.43/n,3.893,.097,.237,h-4.045,.239,trim,4)
    if(style===0&&h<7)f.panel(a,h-.867,.018,1.74,.364,trim,4)
   }
  }
 }
 function patio(f,x,d,color,r){
  f.lathe(x,d,[[.038,.027],[.039,.711],[.41,.714],[.41,.768],[.031,.781],[.032,1.981],[r,1.988,color],[r,2.107,color],[.31,2.399,color],[.048,2.444,color],[.014,2.491]],black,9)
  for(const j of [-1,1]){
   const a=x+j*.656
   f.block(a,.386,d,.378,.062,.446,black)
   f.block(a+j*.162,.438,d,.053,.429,.446,black)
   for(const v of [-.158,.158])f.block(a,.037,d+v,.081,.37,.031,black)
  }
 }
 function corner(){
  row(19273,8.882,0xc59666,[1,2,3,4,5,6],1,stone)
  place(19273,4,.13,8.772,"Mike's Food & Spirits",'custom')
  const stripes=[black,black,black,black,0x0c8262,pale,0xc32c34,black,black,black,black,black]
  for(const i of [2,3,4,5]){
   const f=wall(19273,i),a=f.w/2
   f.block(.148,-.143,.126,.416,8.784,.422,stone,5)
   f.block(.139,3.843,.189,.605,.471,.479,pale)
   f.block(a,4.182,.145,f.w,.159,.315,stone)
   f.block(a,8.228,.146,f.w,.189,.233,stone)
   const n=Math.round(f.w/1.227)
   shop(f,.341,f.w-.222,n,black,2.638,.554)
   f.block(a,.057,.194,f.w-.445,.473,.101,0x8e4b3a,2)
   f.block(a,2.645,.155,f.w,1.211,.255,0x533a36)
   f.block(a,3.121,.282,f.w,.142,.068,0xbd322f)
   const w=Math.min(6.229,f.w*.82)
   f.block(a,2.629,.313,w+.11,1.238,.176,black)
   sign(f,a,2.677,.411,w,1.161,ctx=>{
    ctx.fillStyle='#202323';ctx.fillRect(0,90,1024,39)
    ctx.font='italic bold 100px Georgia';ctx.fillStyle='#af1b2b';ctx.fillText('Mike’s',503,53)
    ctx.font='bold 31px Arial';ctx.fillStyle='#fff4c4';ctx.fillText('F O O D    &    S P I R I T S',512,110)
   },'#fff0ad','black')
   if(i===4||i===2)entry(f,a,2,black)
   cloth(f,.272,f.w-.226,2.292,.388,1.177,stripes,Math.round(f.w*4))
   for(const k of [-1,1]){
    const x=a+k*2.386
    f.beam([x,2.276,1.06],[x,1.829,1.06],.012,black)
    planter(f,x,1.916,1.035)
   }
   if(i===3||i===4||i===5)for(const x of [1.908,f.w-2.225])patio(f,x,2.268,0x283d77,1.053)
  }
  // Glass curtain wall above the silver-gray shopfront of One Davis.
  shell(43053,12.216,0xab5942)
  place(43053,8,.52,16.799,'CVS Pharmacy','custom','pharmacy','1','Davis Square')
  for(const i of [2,6,8]){
   const f=wall(43053,i),n=i===8?4:7,w=f.w/n
   for(let j=0;j<n;j++){
    const a=(j+.5)*w
    windows(f,a,4.131,w-.41,6.873,2,0xd7d9d6,11)
    for(const y of [4.961,7.626,9.935,10.564])f.panel(a,y,.131,w-.419,.079,0xd5d5d5)
    if(i===8||i===2&&j<3||i===6&&j>3){
     shop(f,a-w*.5+.176,a+w*.5-.176,3,0xdbdcda,3.765,.619)
     f.block(a,.018,.173,w-.177,.596,.315,0xc1bfb7,4)
     f.block(a,3.748,.137,w,.361,.373,0xc2c3bf)
     f.block(j*w,.016,.202,.349,3.706,.364,0xdad6ce,4)
    }
   }
   f.block(f.w/2,11.178,.192,f.w,1.03,.478,0xd6d4c8,6)
   f.block(f.w/2,12.173,.36,f.w+.496,.192,1.196,0x9b9d92)
  }
  const f=wall(43053,8)
  entry(f,1.904,2,0xd0d2cc)
  sign(f,8.7,11.29,.45,8.293,.659,'ONE DAVIS SQUARE',null,'#ffffff','bold 77px Georgia')
  for(const [y,d,c] of [[2.832,.484,'#76201f'],[2.882,.518,'#ed1523']])
   sign(f,5.726,y,d,6.18,.837,'♥ CVS pharmacy',null,c,'900 93px Arial')
  for(const x of [5.683,10.77,15.263])bollard(f,x,.659)
  lamp(f,10.275,.869,true)
  // Middlesex Federal has a continuous dark window ribbon and amber ticker.
  shell(46410,8.925,0xb35f42)
  place(46410,4,.14,15.838,'Middlesex Federal Savings Bank','custom')
  for(const [i,w] of [[3,wall(46410,3).w],[4,18.088]]){
   const f=wall(46410,i)
   f.panel(w/2,3.011,.011,w,5.846,0xdbcebd,6)
   windows(f,w/2,5.683,w-.221,1.724,Math.round(w/1.132),black,11)
   f.block(w/2,4.69,.11,w,.698,.228,black)
   sign(f,w/2,4.757,.241,Math.min(w-.216,14.018),.526,'•    DAVIS SQUARE    •    SOMERVILLE   MASSACHUSETTS    •',null,'#ffbc5c')
  }
  const bank=wall(46410,4)
  shop(bank,.346,4.43,4,black,3.691,.189)
  entry(bank,2.402,2,black)
  cloth(bank,.271,4.501,3.621,.439,1.084,[0x51382f])
  sign(bank,9.93,3.545,.173,9.68,.657,'MIDDLESEX FEDERAL SAVINGS','#3f3734','white')
  for(let x=5.3;x<18;x+=3.1)windows(bank,x,1.21,1.071,1.625,1,0xe3d7c2,11)
 }
 corner()
 function burren(){
  const f=wall(21495,2),{block,panel}=f
  shell(21495,5.321,0xc99165,2,[2,4.55,17.9,3.302])
  // The two-storey brick wing occupies only part of the long parcel.
  block(9.047,5.32,-9.501,18.094,3.643,19.007,0xad5442,2)
  panel(9.047,3.87,.015,18.094,5.115,0xaa5240,2)
  for(const [y,h] of [[3.89,.159],[7.153,.104],[7.298,.205],[8.667,.131],[8.881,.131]])
   block(9.045,y,.13,18.109,h,.292,stone,4)
  for(let j=0;j<4;j++){
   const x=2.294+4.463*j
   windows(f,x,4.246,3.142,2.455,2,black,11)
   block(x,4.364,.091,3.049,.318,.08,black)
   block(x,6.722,.062,3.333,.316,.084,0xb25c44,2)
   for(const off of [-1.581,0,1.581])panel(x+off,6.747,.135,.228,.312,stone)
  }
  for(let j=0;j<=4;j++){
   const x=.151+4.445*j
   block(x,3.948,.121,.341,3.169,.235,stone,4)
   block(x,6.954,.181,.514,.182,.301,pale)
   for(const v of [-.087,0,.087])panel(x+v,4.106,.249,.031,2.834,0xb6a486)
  }
  for(let j=0;j<5;j++){
   const x=1.863+j*3.612
   block(x,7.749,.117,2.32,.684,.134,stone,4)
   panel(x,7.847,.188,2.061,.487,0xb7a792,5)
   panel(x,7.879,.198,1.923,.418,pale,4)
  }
  place(21495,2,.116,4.328,'Mahina Massage Studio')
  place(21495,2,4.551,17.901,'The Burren','custom')
  place(21495,2,18.206,29.673,'Martsa on Elm')
  place(21495,2,69.019,f.w-.118,'Dragon Pizza',true,'restaurant','233','Elm Street')
  place(21495,2,59.667,68.896,"Dragon's Lair")
  const a=11.208
  // The ground floor is hollow. Narrow recessed side doors, an open
  // central lobby and two sets of red sashes frame the music session.
  const red=0x962226,edge=0xbf9058,paint=0x232022
  block(a,2.704,.237,13.336,1.209,.421,paint)
  block(a,2.696,.496,13.343,.078,.196,0x141414)
  block(a,2.841,.48,8.325,.921,.091,edge)
  block(a,2.898,.539,8.172,.806,.071,black)
  sign(f,a,2.933,.584,7.478,.726,c=>{
   c.fillStyle='#c98d54'
   c.font='italic bold 36px Georgia'
   c.fillText('Irish',61,63,104);c.fillText('Music',961,63,117)
   for(const [i,s] of [...'THE BURREN'].entries()){
    c.font='700 '+(i===0||i===4?93:81)+'px Georgia'
    c.fillStyle='#9d582e';c.fillText(s,174+75*i,72,71)
    c.fillStyle='#f3bd72';c.fillText(s,171+75*i,69,69)
   }
  },null,'#ffca62')
  for(const j of [-1,1]){
   const x=a+3.086*j
   block(x,-.081,.125,3.803,.912,.414,paint)
   block(x,.736,.333,3.524,.097,.21,black)
   block(x,.038,.343,3.462,.047,.113,black)
   block(x,.186,.372,3.247,.422,.076,0x191818)
   for(let k=0;k<8;k++)block(x+(k-3.5)*.462,.793,.114,k===0||k===7?.086:.042,1.825,.104,red)
   for(let k=0;k<6;k++)block(x,.811+.355*k,.114,3.286,k===0||k===5?.067:.041,.099,red)
   for(const [k,w]of [[1.219,.487],[4.812,.316],[6.433,.488]]){
    const l=a+k*j
    block(l,-.066,.108,w,2.77,.506,paint)
    block(l,.019,.366,w*.776,2.428,.031,edge)
    block(l,.056,.392,w*.668,2.352,.027,black)
    block(l,.022,.416,w+.057,.206,.08,black)
    block(l,2.359,.423,w+.099,.126,.102,black)
    if(k<2){
     block(l,1.307,.424,.552,.72,.103,0x7d2b20)
     panel(l,1.363,.479,.412,.598,0xe9debd,5)
    }
   }
   const d=a+5.569*j
   block(d,-.052,-.703,1.361,.17,1.873,0x86817a,4)
   block(d,.061,-1.221,1.376,2.674,.127,black)
   block(d,.084,-1.131,1.176,2.409,.093,red)
   for(let b=0;b<=2;b++)for(const s of [-1,1]){
    block(d+s*.251,.241+.725*b,-1.072,.434,.642,.057,0x771418)
    block(d+s*.251,.275+.725*b,-1.036,.392,.561,.03,red)
   }
   block(d+.449,.914,-.976,.101,.43,.053,0xcdc4ab)
   for(const k of [-1,1])block(d+k*.674,.071,-.623,.093,2.646,1.375,black)
   block(d,2.502,-.593,1.349,.242,1.738,black)
   block(a+j*.906,.042,-.107,.128,2.621,.609,black)
   for(let k=0;k<3;k++)planter(f,x+(k-1)*1.234,.841,.536,0xeeeeeb)
   for(let i=0;i<3;i++){
    const t=x+(i-1)*1.269
    f.beam([t,2.702,.561],[t,2.473,.557],.009,black)
    planter(f,t,2.345,.529,0xcb3c36)
   }
  }
  // A shallow folded gate to either side leaves a clear path at the curb.
  for(const [i,l,r] of [[0,-4.869,-1.162],[1,1.228,6.497]]){
   const w=r-l,n=Math.ceil(w/.139)
   for(const y of [.228,.969])block(a+(l+r)*.5,y,3.071,w,.071,.114,red)
   for(let k=1;k<n;k++)block(a+l+w*k/n,.236,3.071,.024,.763,.026,black)
   for(const k of [l,(l+r)*.5,r]){
    block(a+k,.031,3.071,.085,1.107,.085,paint)
    f.lathe(a+k,3.071,[[.167,.016],[.169,.107],[.063,.243]],black,8)
    f.lathe(a+k,3.071,[[.038,1.103],[.077,1.158],[0,1.232]],black,9)
    obstacle(f,a+k,3.071,.106)
   }
   for(const k of [0,1]){
    const x=a+l+w*(.262+k*.47)
    planter(f,x,1.053,3.087,k?0x934ab8:0xe73a36)
    for(let j=0;j<4;j++)panel(x+.073*j-.116,.416+.072*sin(j),3.229+j*.009,.111,.642,0x8eb16d,15)
    f.lathe(x,1.877,[[.187,.036],[.082,.131],[.032,.157],[.031,.701],[.364,.722],[.382,.783],[.031,.799],[.031,1.562]],paint,11)
    for(const j of [-1,1]){
     const b=x+j*.614
     block(b,.438,1.877,.401,.056,.416,paint)
     for(const k of [-1,1]){
      f.beam([b+j*.188,.045,1.877+k*.175],[b-j*.134,.453,1.877+k*.175],.014,black)
      f.beam([b-j*.194,.045,1.877+k*.174],[b+j*.202,.947,1.877+k*.174],.016,black)
     }
     block(b+.207*j,.74,1.877,.028,.214,.409,black)
    }
    if(!k||i){
     f.lathe(x,1.877,[[.198,1.426],[.244,1.471],[.11,1.849],[.14,1.917],[.073,2.44],[.016,2.671],[.024,2.75]],0x232126,11)
     f.lathe(x,1.877,[[.122,1.854],[.12,1.929]],0x0b0c0f,11)
    }
    obstacle(f,x,1.877,.374)
   }
  }
  for(let x=4.721;x<17.796;x+=.182){
   const y=2.346+.043*cos(x*5),r=.013
   f.beam([x,2.693,.63],[x,y,.633],.005,0x735243,3)
   for(let i=0;i<=2;i++)block(x,y+.095*i,.632,r*2,.042,.029,i===2?0xffb45d:0xffdb93,16)
  }
  for(const x of [a-4.681,a+4.681]){
   f.beam([x,3.481,.435],[x,3.678,.814],.024,black)
   f.lathe(x,.809,[[0,3.33,pale,16],[.074,3.341,pale,16],[.093,3.503],[.141,3.516],[.021,3.692]],black,9)
  }
  lamp(f,a+6.221,3.539,true)
  for(const x of [-1.344,3.427,8.303])bollard(f,a+x,3.942)
  for(const x of [30.743,52.428,68.696])lamp(f,x,2.497,true)
  block(23.999,3.865,.07,11.806,1.498,.144,0x936142,1)
  block(24.026,5.244,.066,11.905,.222,.264,black)
  block(54.231,5.157,.069,48.984,.198,.299,0x42746a)
 }
 burren()
 function elm(){
  row(18668,11.388,0xae5643,[])
  const f=wall(18668,1),w=f.w
  place(18668,1,.131,4.734,'Sakura')
  place(18668,1,4.898,9.548,'Pokéworks')
  place(18668,1,9.725,14.959,'When Pigs Fly')
  place(18668,1,15.082,w-.132,'Diesel Cafe','custom')
  for(const [x,y,l] of [[4.997,4.779,8.799],[4.997,8.125,8.799],[16.618,4.779,10.34]])
   windows(f,x,y,l,2.193,Math.round(l/1.04),0x645d51,8)
  for(const x of [5.645,8.218])f.block(x,4.786,.343,.796,.48,.643,0x999790,6)
  f.block(w/2,3.861,.129,w,.394,.314,stone)
  f.block(w/2,11.311,.086,w,.193,.229,stone)
  for(let x=.179;x<w;x+=.377)f.panel(x,3.866,.298,.103,.162,0x98866d)
  const a=(15.082+w)/2
  shop(f,15.112,w-.157,5,0x686867,3.81,.145)
  entry(f,15.85,1,black)
  for(let j=0;j<4;j++)f.block(a+.569,.608+j*.506,.251,5.823,.081,.109,0xb4b8b6)
  f.block(a,2.781,.21,7.147,.873,.114,0x1f211f)
  sign(f,a,2.853,.289,3.066,.724,'diesel  cafe','#f6f3e9','#9a1f19','bold 82px Georgia')
  // Double-sided street clock by the old storefront line.
  f.lathe(7.771,2.341,[[.188,0],[.123,.84],[.063,1.062],[.051,2.624],[.214,2.736],[.034,2.937]],black,9)
  f.block(7.771,3.116,2.341,.292,1.147,.358,black)
  for(const k of [-1,1])side(f,7.771+k*.156,2.341,k).panel(0,2.588,0,1.08,1.08,0xffffff,13)
  lamp(f,13.716,2.632,true)
  row(43061,8.16,0xe8dcbf,[6],3,bronze)
  const g=wall(43061,6)
  for(const x of [.289,5.233,16.904,21.377,g.w-.261])g.block(x,3.857,.191,.484,4.265,.29,bronze,5)
  g.block(g.w/2,7.426,.224,g.w,.315,.112,bronze)
  place(43061,6,.392,13.178,'Foundry on Elm',true,'restaurant','255','Elm Street')
  // Rockwell and Saloon share the street-level entrance at 255.
  place(43061,6,13.427,18.835,'The Rockwell','custom','theatre','255','Elm Street')
  place(43061,6,19.034,g.w-.268,'Saloon','custom','bar','255','Elm Street')
  shop(g,13.307,g.w-.271,10,black,3.86,.392)
  entry(g,18.872,2,0x433631)
  g.block(16.101,2.669,.282,4.644,1.234,.293,black)
  sign(g,16.101,2.785,.436,4.39,.97,ctx=>{
   ctx.font='bold 54px Georgia';ctx.fillText('THE ROCKWELL',512,39)
   ctx.font='32px Arial';ctx.fillText('D A V I S    S Q U A R E    T H E A T R E',512,91)
  },'#fceec8','#212523')
  for(let j=0;j<24;j++)for(const y of [2.71,3.799])g.panel(13.978+.184*j,y,.441,.075,.071,0xffe398,16)
  sign(g,22.317,2.833,.219,4.68,.661,'S A L O O N',null,'#f3d39c','bold 78px Georgia')
  row(19274,8.989,0xb16748,[3,0],1)
  row(18669,6.275,0xcb9b77,[0],0)
  row(18899,5.671,0xb7684e,[3],2)
  row(50477,5.002,0xb28668,[4],2)
  row(22278,6.069,0xbf8d63,[2],0)
  row(50492,5.006,0x8f463a,[3],2)
 }
 elm()
 row(43051,5.11,0xe1d1b3,[2,3],3)
 place(43051,2,.462,11.782,'J.P. Licks','custom','ice_cream','36','Davis Square')
 const ice=wall(43051,2)
 shop(ice,.379,11.841,8,0x282320,3.857)
 entry(ice,9.817,1,0x402b21)
 ice.block(6.074,2.855,.232,11.589,.992,.218,black)
 sign(ice,6.074,2.945,.351,10.876,.813,'J.P. LICKS    •    HOMEMADE ICE CREAM',null,'#fff4db','bold 77px Georgia')
 for(let j=0;j<6;j++){
  ice.panel(1.101+j*1.428,.617,.154,1.025,.76,j%2?0xe6b45d:0xb5374d)
  ice.panel(1.101+j*1.428,.773,.163,.556,.442,0xfbedd9,15)
 }
 bench(ice,4.336,1.071)
 for(let j=0;j<3;j++){
  const x=14.05+5.282*j
  shop(ice,x-2,x+2,3,bronze,3.74)
  cloth(ice,x-2,x+2,2.663,.532,1.042,[bronze])
 }
 row(32280,5.339,0xaf6d52,[3],0)
 row(43049,5.682,0xe2c599,[0],2)
 row(43050,5.043,0xad614d,[11],1)
 row(32241,8.632,0x9f4b3a,[3],1)
 row(22275,5.403,0xc5825e,[5],2)
 row(38147,8.371,0xc38a68,[0],1)
 row(19275,8.376,0xc28f6c,[0],2)
 row(46411,5.477,0xc99e74,[2],0)
 row(46412,5.179,0xb17e6c,[4],2)
 for(const name of [B.mesh('Davis Square • Elm, Highland and Holland'),letters.mesh('Davis Square • signs')])scene.add(name)
}
