// Chelsea and Porter. One page of original artwork, shared by the roof,
// mailbox, takeout sign, chef cutout, dining room and address plates.
import {batch,dice,nightGlass} from './architectural.js'
import {nightMix} from './nightState.js'
import {opal} from './lanterns.js'

const {PI,cos,sin,hypot}=Math
const cream=0xe4d6bb,trim=0x57352b,brick=0xc3986f,board=0x44271f,oak=0x643c28
const dark=0x241e20,iron=0x403a38,gravel=0xb0a99e,white=0xfff5db,metal=0x8c8985
const name="Santarpio's Pizza"

function artwork(T,scene){
 const rand=dice(111),page=document.createElement('canvas')
 page.width=page.height=1024
 const c=page.getContext('2d'),map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.47})
 mat.userData.nightProvided=true
 mat.onBeforeCompile=s=>{
  s.uniforms.santarpiosNight=nightMix
  s.vertexShader='attribute float finishId; varying float lamp;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n lamp=finishId;')
  s.fragmentShader='uniform float santarpiosNight; varying float lamp;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    // Warm, floodlit letters above, cooler ambient on street-level details.
    float light=smoothstep(.12,.72,diffuseColor.r);
    vec3 spill=mix(vec3(.13,.17,.26),vec3(.59,.39,.26)+light*vec3(.92,.92,.89),lamp);
    diffuseColor.rgb*=mix(vec3(1.),spill,santarpiosNight);`)
 }
 const B=batch(T,mat)
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 function disc(x,y,w,h,f){
  c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=f;c.fill()
 }
 function polygon(f,...pts){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  c.closePath();c.fillStyle=f;c.fill()
 }
 function text(t,x,y,w,h,color,font='900 100px Arial, sans-serif'){
  c.save();c.translate(x,y);c.font=font;c.textAlign='center';c.textBaseline='middle'
  c.scale(w/Math.max(1,c.measureText(t).width),h/73)
  c.fillStyle=color;c.fillText(t,0,4);c.restore()
 }
 const tiles=[]
 function tile(X,Y,W,H,paint,glow=1){
  if(X<0||Y<0||X+W>1024||Y+H>1024||
   tiles.some(([a,b,w,h])=>X<a+w&&X+W>a&&Y<b+h&&Y+H>b))
   throw Error('Overlapping Santarpio’s sign artwork')
  tiles.push([X,Y,W,H])
  c.save();c.translate(X,Y);c.beginPath();c.rect(1,1,W-2,H-2);c.clip()
  paint(W,H);c.restore()
  const l=(X+2)/1024,r=(X+W-2)/1024,t=1-(Y+2)/1024,b=1-(Y+H-2)/1024
  return (f,x,y,d,w,h,col=0xffffff)=>{
   B.poly([f.p(x-w/2,y,d),f.p(x+w/2,y,d),f.p(x+w/2,y+h,d),f.p(x-w/2,y+h,d)],col,glow,[l,b,r,b,r,t,l,t])
  }
 }
 function plank(w,h){
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#4a2319');g.addColorStop(.38,'#653821');g.addColorStop(1,'#351911')
  rect(0,0,w,h,g)
  for(let j=0;j<450;j++)rect(rand()*w,rand()*h,rand()*174,.5+rand()*2,rand()<.5?'#220a0742':'#e39d7418')
  for(const n of [5,11]){
   c.lineWidth=n===5?5:1.8;c.strokeStyle=n===5?'#d79755':'#f7b067'
   c.strokeRect(n,n,w-n*2,h-n*2)
  }
  for(const x of [20,w-20])for(const y of [20,h-20]){
   disc(x,y+1,5,5,'#271010');disc(x,y,3,3,'#ddd4bd')
  }
 }
 const script='bold italic 100px "Times New Roman", Georgia, serif'
 function lettering(x,y,w,h){
  for(const [a,b,f] of [[4,7,'#1c0c09'],[2,4,'#bb7b45'],[0,0,'#fff5dc']])
   text("Santarpio’s",x+a,y+b,w,h,f,script)
 }
 function pizza(x,y,w,h){
  for(const [a,b,f] of [[3,5,'#34130a'],[0,0,'#ff922f']])
   text('PIZZA',x+a,y+b,w,h,f)
 }
 const sign=tile(0,0,1024,248,(w,h)=>{
  plank(w,h);lettering(413,114,438,102);pizza(760,117,224,97)
  c.save();c.translate(945,124);c.rotate(-.12)
  rect(-59,-54,118,108,'#f6eac5');rect(-55,-50,110,100,'#482012')
  text('BAR',0,-21,88,33,'#fff8d8');text('B-Q',0,19,89,32,'#fff8d8');c.restore()
 })
 const takeout=tile(0,250,770,204,(w,h)=>{
  plank(w,h);lettering(503,63,463,79);pizza(506,151,361,63)
  for(const [t,y] of [['TAKE-OUT',43],['ENTRANCE',94]])text(t,133,y,205,35,'#fff6de')
  polygon('#fceccd',[118,124],[147,124],[147,147],[177,147],[133,185],[88,147],[118,147])
 })
 // A little apron and toque silhouette on a separate cutout in relief.
 const chef=tile(774,250,250,328,()=>{
  const flour='#fff3d9',line='#48291e',skin='#f0b382'
  for(const [y,r] of [[299,14],[316,17]]){
   disc(106,y,r+17,8,line);disc(185,y,r+14,8,line)
  }
  polygon(line,[98,249],[186,248],[199,313],[165,313],[148,271],[128,296],[100,296])
  polygon(flour,[107,251],[176,251],[189,303],[172,303],[151,260],[118,288],[111,288])
  polygon(line,[114,146],[183,149],[224,202],[203,231],[216,262],[80,262],[108,182],[46,173],[39,135],[68,135],[77,147])
  polygon(flour,[117,155],[179,156],[216,202],[197,228],[207,254],[91,254],[117,174],[51,167],[46,140],[61,140],[74,154])
  for(const [x,y,w,h,f] of [[144,108,52,56,line],[148,111,46,47,skin],[100,119,16,11,skin],[124,123,19,9,line],
   [101,127,13,6,line],[118,99,5,7,line],[194,216,13,12,skin]])disc(x,y,w,h,f)
  polygon('#c42c1e',[110,151],[164,165],[137,175],[111,194],[118,173],[92,173])
  for(const y of [188,207,226])for(const x of [139,157])disc(x,y,4,4,line)
  for(const [x,y,w,h] of [[107,44,29,28],[144,38,33,33],[182,44,37,32],[212,65,28,26]]){
   disc(x,y,w,h,line);disc(x,y,w-4,h-4,flour)
  }
  polygon(flour,[99,46],[219,57],[184,96],[98,77])
  polygon('#e6bf94',[98,70],[190,87],[185,94],[98,77])
  disc(56,134,54,7,line);disc(56,128,53,8,'#fa9e35');disc(56,126,46,5,'#ef6741')
  for(let i=0;i<6;i++)disc(22+i*13,125+i%2*3,5,3,'#a53627')
 })
 const valance=tile(0,457,768,65,(w,h)=>{
  rect(0,0,w,h,'#261411');text('TAKE-OUT   ENTRANCE',384,32,720,42,'#ffeece')
 })
 const lightbox=tile(0,527,770,158,(w,h)=>{
  rect(0,0,w,h,'#160f0b')
  for(const [k,f] of [[1.03,'#e84512'],[1,'#ffce52']])text('SANTARPIO’S',385,79,k*698,k*94,f)
  rect(22,13,w-43,5,'#e3a02e');rect(22,h-18,w-43,5,'#e3a02e')
 })
 const mail=tile(777,582,132,102,()=>{
  c.scale(132/236,102/113)
  const w=236,h=113
  rect(0,0,w,h,'#e6edf3');rect(5,5,w-10,42,'#13386d')
  text('US MAIL',w/2,27,w-32,31,'#f3f8ff')
  for(let k=0;k<4;k++)rect(16,56+11*k,w-38-6*k,4,'#315670')
 },0)
 const plaque=tile(912,582,110,102,(w,h)=>{
  rect(0,0,w,h,'#241b13');text('111',55,51,90,63,'#ffedb9','bold 100px Georgia')
 },0)
 const billboard=tile(0,690,1024,334,(w,h)=>{
  rect(0,0,w,h,'#19523e');rect(0,0,w*.33,h,'#9a1d13');rect(0,24,w,h-48,'#ffefd5')
  text('SANTARPIO’S  PIZZA',w*.5,97,929,111,'#b7241e','900 100px Georgia')
  text('East Boston   •   Since 1903',w*.5,199,707,56,'#144436',script)
  rect(20,246,w-40,55,'#231e1c')
  text('santarpiospizza.com     •     617-567-9871',w*.5,272,788,31,'#fff4d3')
 })
 return {sign,takeout,chef,valance,mail,lightbox,plaque,billboard,
  finish:()=>scene.add(B.mesh('Santarpio’s • hand lettering and cutouts'))}
}

// Define the fronts from the road, left to right. Each side of the two
// upstairs projecting bays gets its own working plane and real sill depth.
function edge(B,[x,z],[X,Z]){
 const w=hypot(X-x,Z-z)
 return {...B.frame(x,z,(X-x)/w,(Z-z)/w),w}
}
function between(B,f,a,d,b,e){
 const [x,,z]=f.p(a,0,d),[X,,Z]=f.p(b,0,e)
 return edge(B,[x,z],[X,Z])
}
function sash(f,x,y,w=.97,h=1.65){
 const {block,panel}=f
 panel(x,y-.04,.012,w+.2,h+.2,dark)
 panel(x,y,.029,w,h,0xf8eee2,8)
 for(const s of [-1,1]){
  block(x+s*(w+.063)/2,y-.061,.064,.093,h+.126,.094,trim)
  block(x+s*(w-.033)/2,y+.022,.069,.026,h-.044,.038,0xa18a75)
 }
 block(x,y-.124,.082,w+.276,.118,.198,0x705141)
 block(x,y,.072,w+.03,.034,.069,iron)
 block(x,y+h*.5,.083,w,.058,.061,trim)
 block(x,y+h,.064,w+.175,.105,.093,trim)
 block(x,y+h+.085,.071,w+.279,.043,.151,0x805c4b)
}
function clapboard(f,h=10.76,base=3.68){
 const {block,panel,w}=f,m=w*.5
 panel(m,base,.002,w,h-base,cream,1)
 // Sill cap, fascia and metal drip edge
 block(m,base-.127,0,w+.031,.133,.176,trim)
 block(m,base-.022,.058,w+.052,.041,.183,0x946555)
 block(m,h-.32,.049,w+.02,.174,.169,0x9b8469)
 block(m,h-.18,.076,w+.081,.164,.253,white)
 block(m,h-.06,.094,w+.111,.128,.323,trim)
 block(m,h+.068,.115,w+.148,.053,.377,0x796c62)
 for(const x of [.035,w-.035])block(x,base+.016,.024,.077,h-base-.338,.054,0xf2e9d7)
 for(let x=.15;x<w-.1;x+=.37)block(x,h-.366,.07,.082,.143,.111,0xe2d4ba)
}
function bay(B,f,points,panes){
 const skin=points.map(([x,d])=>f.p(x,3.47,d))
 for(let i=1;i<skin.length-1;i++)B.poly([skin[0],skin[i],skin[i+1]],0x75604c)
 for(let i=1;i<points.length;i++){
  const u=between(B,f,...points[i-1],...points[i]),m=u.w/2
  clapboard(u)
  u.block(m,3.467,-.035,u.w+.043,.16,.201,0x9f896d)
  u.block(m,3.483,.055,u.w+.077,.05,.155,0x584032)
  for(const y of [4.57,7.91]){
   if(panes[i-1]===1)sash(u,m,y,Math.min(.91,u.w-.346))
   if(panes[i-1]===2)for(const s of [-1,1])sash(u,m+s*.51,y,.84)
  }
 }
}
function pipe(f,x,d=.235,foot=x-.17){
 const stem=[[x,10.61,d],[x,9.95,d],[x+.24,9.64,d],[x+.24,4.28,d],[x+.04,3.82,d],
  [x+.04,3.41,d],[foot,3.16,.16],[foot,.39,.16],[foot,.27,.289]]
 for(let i=1;i<stem.length;i++)f.beam(stem[i-1],stem[i],.055,trim,8)
 for(const [q,h,k] of stem.slice(1,-1))f.lathe(q,k,[[.065,h-.055],[.065,h+.056]],iron,8)
}
function canopy(B,f,x,w,y,reach){
 const {block,p}=f
 block(x,y-.13,reach*.5,w,.148,reach,board)
 const slope=(s,h)=>p(s,y+.68*(1-h),h*reach)
 B.poly([slope(x-w/2,1),slope(x+w/2,1),slope(x+w/2,0),slope(x-w/2,0)],0x695447,3,[0,0,w/1.8,0,w/1.8,.51,0,.51])
 for(const a of [x-w/2,x+w/2]){
  B.poly([p(a,y,0),slope(a,0),slope(a,1)],oak)
  f.beam([a,y+.69,0],[a,y,reach],.04,trim,6)
  f.beam([a,y-.74,.036],[a,y-.13,reach-.14],.05,trim,6)
 }
 block(x,y-.23,reach,w+.072,.243,.115,0x351d15)
 block(x,y-.017,reach+.029,w+.124,.058,.131,0x88796c)
}
function flood(scene,f,x,y,d,light=0xffe3a9){
 f.beam([x,y,d],[x,y+.123,d+.26],.023,iron)
 f.beam([x,y+.123,d+.26],[x,y+.123,d+.68],.022,iron)
 f.block(x,y+.049,d+.655,.28,.093,.189,dark)
 f.block(x,y+.034,d+.638,.253,.022,.154,white,16)
 opal(scene,f.p(x,y+.011,d+.655),light,.32)
}
function rooftop(f,A){
 // Riveted, braced rooftop board facing the highway, with a floodlight
 // catwalk and an open lattice visible when the player approaches from town.
 const {block,beam}=f,x=f.w*.62,w=11.34,b=11.61,d=-1.92
 for(let i=-3;i<=3;i++){
  const a=x+i*1.78
  block(a,10.75,d-.114,.11,4.59,.123,dark)
  block(a,10.75,d-2.1,.108,.139,4.51,iron)
  beam([a,10.799,d-4.23],[a,15.246,d-.146],.055,iron)
  beam([a,10.799,d-.165],[a,13.271,d-1.956],.042,iron)
  if(i<3)beam([a,11.64,d-.281],[a+1.78,15.05,d-.281],.038,iron)
 }
 for(let i=0;i<5;i++)block(x,b+i*.899,d-.078,w+.04,.079,.115,iron)
 block(x,b-.039,d,w+.066,3.735,.1,0x534f4e)
 block(x,b-.24,d+.38,w+.147,.066,.837,dark)
 A.billboard(f,x,b,d+.071,w,3.66,0xeee3d8)
 for(const a of [-4.17,-1.42,1.42,4.17]){
  block(x+a,b-.208,d+.63,.517,.181,.252,iron)
  block(x+a,b-.139,d+.492,.438,.086,.035,white,16)
 }
 // Chimneys, flues and exhaust hood
 for(const a of [2.2,5.43,8.41]){
  block(a,10.771,-7,.782,.824,.651,0xa85838,2)
  block(a,11.562,-7,.894,.126,.784,gravel)
  for(const s of [-1,1])f.lathe(a+s*.168,-7,[[.12,11.68],[.115,11.864],[.165,11.884],[.153,11.932],[0,11.932]],metal,8)
 }
 for(const a of [5.5,7.3])f.lathe(a,-2.61,[[.513,10.75],[.425,11.03],[.361,11.097],[.566,11.147],[.521,11.46],[.328,11.571],[0,11.58]],metal,12)
}


// A warm view into shallow dining bays. Booth tops, condiment sets,
// brass pendants, frames and the skewers are behind a separate glass mesh.
function glazing(T){
 const m=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.22,depthWrite:false})
 m.onBeforeCompile=s=>{
  const v='varying vec3 shopPoint, shopNormal;\n'
  s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshopPoint=position;shopNormal=normal;')
  s.fragmentShader=v+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 n=normalize(shopNormal), ray=reflect(normalize(shopPoint-cameraPosition),n);
   float az=dot(ray.xz,n.zx*vec2(1.,-1.))+shopPoint.x*.028;
   float skyline=.072+.095*sin(floor(az*8.)*22.);
   float sky=smoothstep(skyline-.014,skyline+.013,ray.y);
   vec2 cell=fract(vec2(az,ray.y)*vec2(35.,14.));
   float panes=step(.37,cell.x)*step(.39,cell.y);
   diffuseColor.rgb=mix(vec3(.069,.077,.084)+panes*vec3(.134,.122,.094),vec3(.39,.49,.58),sky);
   diffuseColor.a+=.36*pow(1.-abs(dot(n,ray)),3.);`)
 }
 nightGlass(m)
 const G=batch(T,m)
 return {pane(f,x,y,d,w,h){
  G.poly([f.p(x-w/2,y,d),f.p(x+w/2,y,d),f.p(x+w/2,y+h,d),f.p(x-w/2,y+h,d)],0xffffff)
 },finish(){return G.mesh('Santarpio’s • Chelsea and Porter glass')}}
}
function dining(G,f,x,w,n,grill){
 const {panel,block}=f,y=1.14,h=1.11
 block(x,.02,-.054,w,y-.019,.19,brick,2)
 block(x,y+h,-.054,w,3.51-y-h,.19,oak)
 block(x,y-.04,.063,w+.227,.082,.253,gravel)
 block(x,y+h-.019,.062,w+.135,.117,.158,trim)
 for(let i=0;i<=n;i++)block(x+w*(i/n-.5),y,.053,.069,h,.117,0x251c17)
 G.pane(f,x,y,.036,w,h)
}
function entry(f,A,G,x,service=false){
 const {block,panel}=f,wood=service?0xe4d6b2:trim
 block(x,0,-.025,1.66,.176,1.37,gravel,4)
 block(x,.162,-.26,1.53,.127,.877,0xb6aca0,4)
 for(const s of [-1,1]){
  block(x+s*.725,.28,-.31,.166,2.526,.75,wood)
  block(x+s*.653,.29,-.581,.107,2.37,.116,iron)
  f.beam([x+s*.726,.574,.562],[x+s*.726,1.077,.562],.032,iron)
  f.beam([x+s*.726,1.077,.562],[x+s*.726,1.253,.023],.032,iron)
  f.beam([x+s*.726,.183,.562],[x+s*.726,.574,.562],.039,iron)
 }
 block(x,.283,-.598,1.292,.606,.163,wood)
 block(x,2.316,-.598,1.292,.469,.163,wood)
 for(const s of [-1,1])block(x+s*.552,.88,-.598,.128,1.446,.163,wood)
 block(x,1.124,-.497,1.093,.069,.049,metal)
 f.beam([x+.413,.966,-.45],[x+.413,1.352,-.45],.024,0xd8af69,9)
 block(x,2.731,-.274,1.576,.476,.688,oak)
 if(!service)A.plaque(f,x,2.428,-.503,.42,.184)
 G.pane(f,x,.877,-.568,.998,1.465)
 block(x,.279,-.425,1.435,.023,.561,0x423932)
}
function vent(f,x,y,w,h){
 f.block(x,y,.085,w,h,.052,dark)
 for(let i=.029;i<h;i+=.046)f.block(x,y+i,.123,w-.039,.017,.044,metal)
}
function lowerWall(f,start,end,color=brick,tile=2){
 const x=(start+end)/2,w=end-start
 f.panel(x,-.161,.006,w,3.732,color,tile)
 if(tile===0)for(let a=start+.083;a<end;a+=.156)f.block(a,.274,.026,.017,3.19,.041,0x4b2f21)
}
function facade(B,A,G,scene,f){
 const {block,w}=f
 clapboard(f)
 for(const y of [4.57,7.91])for(const x of [4.811,7.736])sash(f,x,y)
 bay(B,f,[[.06,0],[.06,.834],[2.122,.834],[3.062,0]],[0,1,1])
 bay(B,f,[[9.16,0],[10.147,.874],[12.378,.874],[13.413,0]],[1,2,1])
 pipe(f,3.284,.169,.314)
 block(w/2,3.451,-1.35,w,.172,3.067,board)
 block(w/2,-.197,-.14,w,.521,.312,gravel,4)
 lowerWall(f,0,.61,oak,0)
 dining(G,f,2.734,4.248,2,true)
 lowerWall(f,4.858,5.149,oak,0)
 entry(f,A,G,5.94)
 lowerWall(f,6.731,8.584)
 dining(G,f,10.932,4.696,3,false)
 lowerWall(f,13.28,w)
 block(10.932,2.29,.025,4.677,1.222,.109,brick,2)
 A.lightbox(f,10.932,1.448,.024,4.298,.628)
 vent(f,9.86,.442,1.341,.364)
 vent(f,2.501,.441,.821,.342)
 canopy(B,f,5.94,2.341,2.939,.956)
 for(const x of [4.732,7.149]){
  block(x,.023,.123,.276,1.353,.431,brick,2)
  block(x,1.37,.118,.341,.107,.496,gravel)
  block(x,1.477,.121,.143,1.237,.147,oak)
 }
 // Standoff brackets keep the framed board clear of both projecting bays.
 for(const a of [3.436,6.056,8.992]){
  block(a,6.35,.4,.077,.088,.879,iron)
  block(a,7.591,.4,.078,.091,.879,iron)
  f.beam([a,6.364,.829],[a,7.585,.034],.034,iron)
 }
 block(6.15,6.143,.755,7.806,1.692,.239,board)
 A.sign(f,6.15,6.193,.885,7.746,1.602)
 A.chef(f,2.704,6.147,1.062,1.874,2.592)
 for(const x of [4.634,7.375,9.221])flood(scene,f,x,7.781,.785)
 for(const x of [2.236,5.947,11.199]){
  block(x,2.658,.17,.324,.117,.243,iron)
  block(x,2.632,.184,.257,.036,.224,white,16)
  opal(scene,f.p(x,2.585,.223),0xffc577,.46)
 }
}

function porter(B,A,G,scene,f){
 const {block,w}=f
 clapboard(f)
 block(w/2,3.441,-1.446,w,.151,3.131,trim)
 block(w/2,-.19,-.061,w,.542,.141,gravel,4)
 for(const x of [1.33,3.14,5.77,11.64,14.25,15.68,19.57])
  for(const y of [4.58,7.88])sash(f,x,y,.926,1.592)
 bay(B,f,[[w-3.417,0],[w-2.423,.794],[w-.091,.794],[w-.091,0]],[1,0,0])
 pipe(f,13.62)
 pipe(f,20.267)
 lowerWall(f,0,6.837,cream,1)
 entry(f,A,G,7.628,true)
 lowerWall(f,8.419,15.643,cream,1)
 dining(G,f,17.913,4.54,2,false)
 lowerWall(f,20.183,21.884,trim,0)
 entry(f,A,G,22.675)
 lowerWall(f,23.466,w,trim,0)
 block(8.716,3.153,.089,6.669,1.636,.183,board)
 A.takeout(f,8.716,3.187,.191,6.581,1.567)
 canopy(B,f,7.628,2.792,2.79,1.05)
 A.valance(f,7.628,2.575,1.151,2.73,.181)
 for(const a of [6.512,10.586])flood(scene,f,a,4.736,.149)
 for(const a of [7.628,22.675]){
  block(a,2.479,.306,.278,.049,.306,white,16)
  opal(scene,f.p(a,2.475,.41),0xffdca7,.351)
 }
 for(const x of [2.09,11.292,19.062])vent(f,x,.456,1.341,.317)
 // Galvanized exhaust flue, bends, junction boxes and surface conduit.
 f.lathe(4.24,.225,[[.173,1.437],[.177,11.272],[.267,11.344],[.243,11.416],[0,11.432]],metal,12)
 for(let y=1.674;y<10.717;y+=1.734){
  block(4.24,y,.116,.497,.061,.264,iron)
  f.lathe(4.24,.225,[[.188,y],[.188,y+.082]],iron,12)
 }
 for(const x of [1.027,1.634,2.241]){
  block(x,1.313,.123,.512,.732,.219,metal)
  block(x,1.447,.236,.339,.173,.024,dark)
  f.beam([x,.139,.151],[x,3.401,.151],.029,iron)
 }
 for(const y of [3.276,3.393])f.beam([.925,y,.111],[4.469,y,.111],.028,iron)
 rooftop(f,A)
}
// The lot widens at the intersection. Fit the sidewalk to each curb,
// keeping the fixtures out of both traffic lanes.
function sidewalk(B,f,depth,n){
 const step=f.w/n,m=Math.ceil(depth/1.8),rand=dice(n*111)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=i*step+.009,b=(i+1)*step-.009
  const d=depth*j/m+.008,e=depth*(j+1)/m-.008
  const pt=(x,z)=>f.p(x,.038,z)
  const shade=(1-.17*(j===0))*(.93+rand()*.07)
  B.poly([pt(a,e),pt(b,e),pt(b,d),pt(a,d)],0xd8cfc4,4,[0,0,1,0,1,1,0,1],shade)
 }
 f.block(f.w/2,-.056,depth+.043,f.w,.102,.104,gravel)
}
export function mailbox(B,A,f,x,d){
 const blue=0x114677,deep=0x13355d
 for(const a of [-1,1])for(const b of [-1,1]){
  f.block(x+a*.248,.025,d+b*.206,.066,.391,.067,deep)
  f.block(x+a*.248,.038,d+b*.206,.107,.029,.106,iron)
 }
 f.block(x,.373,d,.587,.708,.476,blue)
 for(let i=0;i<16;i++){
  const crown=(s,t)=>f.p(x+s*.293,1.078+.239*sin(t*PI/16),d+.239*cos(t*PI/16))
  B.poly([crown(-1,i),crown(1,i),crown(1,i+1),crown(-1,i+1)],blue)
  for(const s of [-1,1])B.poly([crown(s,i),crown(s,i+1),f.p(x+s*.293,1.075,d)],deep)
 }
 f.block(x+.019,.437,d+.238,.464,.381,.018,deep)
 f.block(x,.914,d+.244,.493,.131,.027,dark)
 f.block(x,1.022,d+.26,.527,.045,.108,blue)
 f.block(x,.915,d+.271,.4,.046,.094,blue)
 f.block(x,.936,d+.319,.225,.018,.012,metal)
 A.mail(f,x,.568,d+.251,.306,.148)
 for(const a of [-1,1])for(const h of [.491,.782])f.block(x+a*.2,h,d+.249,.011,.022,.008,metal)
}
function hydrant(f,x,d){
 const yellow=0xe2b02e
 f.lathe(x,d,[[.156,.03],[.156,.211],[.199,.211],[.199,.252],[.124,.265],
  [.124,.691],[.173,.7],[.173,.735],[.147,.756],[.107,.851],[.041,.888],[.041,.942],[0,.942]],yellow,12)
 for(let i=0;i<3;i++){
  const a=(i-1)*PI*.5,r=i===1?.096:.074
  const p=k=>[x+k*sin(a),.53,d+k*cos(a)]
  f.beam(p(.086),p(.197),r,yellow,12)
  f.beam(p(.194),p(.252),r*1.09,iron,12)
  f.beam(p(.25),p(.296),r*.48,metal,5)
 }
 for(let i=0;i<6;i++){
  const a=i*PI/3
  f.block(x+.152*sin(a),.25,d+.152*cos(a),.032,.028,.032,iron)
 }
}

export function santarpios(T,scene,buildings,catalog,mat){
 const id=buildings.findIndex(b=>b.p?.length===4&&b.p[0][0]===3257.1&&b.p[0][1]===-2071.6&&b.p[3][0]===3265.9)
 if(id<0)return
 const b=buildings[id],p=b.p
 b.handBuilt=true;b.h=10.9
 catalog.keys[id]=[...p[0],p.length]
 const row=[name,'restaurant','111',id,...p[3],...p[0],0,'Chelsea Street','custom',[3263,-2095.9]]
 const old=catalog.rows.findIndex(r=>r[3]===id)
 if(old<0)catalog.rows.push(row)
 else catalog.rows[old]=row
 const B=batch(T,mat),A=artwork(T,scene),G=glazing(T)
 B.poly(p.map(([x,z])=>[x,10.767,z]),0x5d5955,4)
 for(const i of [0,1]){
  const f=edge(B,p[i],p[i+1])
  f.panel(f.w/2,-.268,0,f.w,3.953,brick,2)
  clapboard(f)
  for(let x=1.737;x<f.w-1.2;x+=3.425)for(const y of [4.58,7.88])sash(f,x,y)
 }
 const front=edge(B,p[3],p[0]),side=edge(B,p[2],p[3])
 facade(B,A,G,scene,front)
 porter(B,A,G,scene,side)
 sidewalk(B,front,5.04,8)
 sidewalk(B,side,2.87,14)
 B.poly([front.p(-2.87,.037,5.04),front.p(0,.037,5.04),front.p(0,.037,0),front.p(-2.87,.037,0)],0xd4cabb,4)
 mailbox(B,A,front,8.034,4.862)
 hydrant(front,11.941,5.025)
 scene.add(B.mesh('Santarpio’s Pizza • 111 Chelsea Street'))
 A.finish();scene.add(G.finish())
}
