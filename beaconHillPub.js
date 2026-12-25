import {batch,dice,nightGlass} from './architectural.js'
import {pubInside} from './pubInside.js'
import {pubNextDoor} from './pubNextDoor.js'

// Historical 147–149 Charles Street. See tools/shops/beaconHillPub.md.
// Left jamb is zero, negative depth runs into the two former rowhouses.
const {sin,cos,hypot,PI,atan2}=Math
const W=40*.3048,L=hypot(2.2,46.3),u=2.2/L,v=46.3/L
const black=0x19191d,oak=0x30272a,slate=0x343134,iron=0x242428,lime=0xc5b49c,
 brass=0xbb9250,nickel=0xc9c5b8,rust=0x86432a,white=0xffffff
export const pubStreet=[340.52,-713.49]
export const pubCameras={
 street:null,
 bar:[3.16,1.67,-2.84,3.52,1.49,-6.95,76],
 mirror:[3.64,1.61,-5.52,1.53,1.61,-5.526,87],
 games:[7.72,1.69,-2.23,8.44,1.45,-7.8,78]
}
export function pubView(stop,room){
 if(!Object.hasOwn(pubCameras,room))room='street'
 const view={...stop.shopView,room}
 if(room==='street')return view
 const [x,y,d,X,Y,D,fov]=pubCameras[room]
 const dx=X-x,dz=D-d
 return {...view,x:352.8+x*u-d*v,z:-717.9+x*v+d*u,eye:y,
  yaw:atan2(dz*v-dx*u,-dx*v-dz*u),pitch:atan2(Y-y,hypot(dx,dz)),fov}
}

function signs(T,scene){
 const board=document.createElement('canvas')
 board.width=2048;board.height=512
 const c=board.getContext('2d'),rand=dice(149)
 const map=new T.CanvasTexture(board)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const B=batch(T,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.37}))
 function art(x,y,w,h,paint){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  c.textAlign='center';c.textBaseline='middle'
  paint(w,h)
  c.restore()
  const a=(x+2)/2048,b=(x+w-2)/2048,t=1-(y+2)/512,l=1-(y+h-2)/512
  return (f,X,Y,d,width,height,inward=false)=>{
   const A=X-width*.5*(inward?-1:1),C=2*X-A
   B.poly([f.p(A,Y,d),f.p(C,Y,d),f.p(C,Y+height,d),f.p(A,Y+height,d)],
    white,0,[a,l,b,l,b,t,a,t])
  }
 }
 function title(text,x,y,w,h,ink,face='bold 150px "Times New Roman",serif'){
  c.save();c.font=face;c.fillStyle=ink;c.translate(x,y)
  c.scale(w/Math.max(1,c.measureText(text).width),h/105)
  c.fillText(text,0,0);c.restore()
 }
 // A faded, sewn burgundy valance. A few shallow tension folds break up
 // the long straight seams at the edges of the fabric.
 const valance=art(0,0,2048,160,(w,h)=>{
  const fade=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#b44656'],[.05,'#882038'],[.43,'#862336'],[.87,'#741c30'],[.96,'#a5364b'],[1,'#470f1f']])fade.addColorStop(t,col)
  c.fillStyle=fade;c.fillRect(0,0,w,h)
  for(let i=0;i<9;i++){
   const x=i*w/8
   const fold=c.createLinearGradient(x-31,0,x+60,22)
   fold.addColorStop(0,'#22000000');fold.addColorStop(.38,'#22000035')
   fold.addColorStop(.51,'#fff4d415');fold.addColorStop(1,'#ffeddc00')
   c.fillStyle=fold;c.fillRect(x-54,0,123,h)
  }
  title('BEACON HILL PUB',w/2+3,90,945,106,'#48212a')
  title('BEACON HILL PUB',w/2,86,945,106,'#fff8ec')
  for(let j=0;j<10000;j++){c.fillStyle=rand()<.5?'#51162a22':'#ffb68613';c.fillRect(rand()*w,rand()*h,1+rand()*3,2)}
 })
 const plate=art(0,166,1000,167,(w,h)=>{
  c.fillStyle='#392a25';c.fillRect(0,0,w,h);c.strokeStyle='#b6975e'
  c.lineWidth=5;c.strokeRect(9,9,w-18,h-18)
  title('BEACON HILL PUB',w/2,91,908,88,'#d4ae6d')
 })
 const address=art(1010,166,264,167,()=>title('149',132,96,207,99,'#d6c599'))
 const exit=art(1280,166,362,167,(w,h)=>{
  c.fillStyle='#fff3db';c.fillRect(0,0,w,h)
  title('EXIT',181,96,296,103,'#df3421','bold 150px Arial')
 })
 const fire=art(1648,166,245,167,(w,h)=>{
  c.fillStyle='#ab211a';c.fillRect(0,0,w,h)
  title('BFD',122,90,152,55,'#fff0df','bold 150px Arial')
 })
 const stone=art(0,341,1270,171,(w,h)=>{
  c.fillStyle='#494342';c.fillRect(0,0,w,h)
  for(let j=0;j<24000;j++){
   c.fillStyle=['#d9bd9d65','#232022ab','#64595a88','#221816ad','#e2d8b949'][j%5]
   c.fillRect(rand()*w,rand()*h,rand()*2.89,rand()*3)
  }
  for(let j=0;j<3;j++){c.fillStyle='#15151796';c.fillRect(j*w/3,0,2,h)}
 })
 const notice=art(1280,341,133,171,(w,h)=>{
  c.fillStyle='#f3e9d6';c.fillRect(0,0,w,h)
  title('21+',w/2,51,97,52,'#8e1612','bold 150px Arial')
  title('ID REQUIRED',w/2,112,110,14,'#242225','bold 150px Arial')
  for(let i=0;i<3;i++){c.fillStyle='#70625c';c.fillRect(18,132+i*7,93-i*8,3)}
 })
 return {valance,plate,fire,exit,address,stone,notice,finish(){
  const mesh=B.mesh('Beacon Hill Pub • canvas and enamel signs')
  mesh.castShadow=mesh.receiveShadow=false;scene.add(mesh)
 }}
}

function upper(B,f){
 const {block,panel,beam}=f
 // The two 20-foot facades kept different lintels, sash patterns, eaves
 // and attic heights despite the common pub below.
 for(let k=0;k<2;k++){
  const m=(k+.5)*W/2
  panel(m,3.46,0,W/2,8.56,k?0x9e543b:0xae6040,2)
  const cornice=k?0x686255:0x343132
  for(const [y,w,d,c] of [[11.64,.089,.145,0x793927],[11.76,.154,.249,cornice],[11.91,.112,.34,cornice],[12.014,.068,.41,0x5c7168]]){
   block(m,y,d*.395,W/2,w,d,c)
  }
  for(let j=0;j<34;j++)block(k*W/2+(j+.5)*W/68,11.607,.094,.094,.143,.114,cornice)
  for(let i=0;i<3;i++){
   const x=k*W/2+1.04+i*1.977
   for(let level=0;level<3;level++){
    const y=[3.789,7.003,9.977][level],h=[1.935,1.709,k?1.016:1.503][level],w=1.084
    const frame=k?0x483b35:black
    block(x,y+h+.073,.038,w+.159,.195,.108,k?0xaf6b4d:0xb7987d,4)
    block(x,y-.104,.061,w+.19,.121,.209,0x998774,4)
    panel(x,y-.026,.03,w+.137,h+.104,0x452e26)
    panel(x,y,.05,w+.037,h,frame)
    panel(x,y+.065,.071,w-.111,h-.136,k?0xc4b9aa:0xe4e6e6,11)
    if(k&&i===1||!k&&i===2&&level===0){
     const drop=(level===2?.74:level?.32:.6)*h
     panel(x,y+h-.068-drop,.082,w-.11,drop,0xb8b2a6)
     for(let j=0;j<drop;j+=.038)panel(x,y+h-.068-j,.084,w-.11,.009,0x726e66)
    }
    block(x,y+h*.5,.105,w,.063,.046,frame)
    if(!k){
     for(const side of [-1,1]){
      panel(x+side*.16,y+.032,.103,.025,h-.064,iron)
      panel(x,y+h*(.5+side*.226),.103,w,.026,iron)
     }
    }
    for(const side of [-1,1])block(x+side*.534,y-.011,.081,.066,h+.06,.1,frame)
    if(!level&&!k&&i===2){
     block(x,y+.045,.151,.621,.424,.369,0xcac4ad)
     panel(x,y+.107,.346,.52,.311,0x686566,7)
    }
   }
  }
 }
 for(const x of [6.027,12.08]){
  beam([x,3.51,.129],[x,11.71,.129],.046,0x5f5046,9)
  for(let y=4;y<11.6;y+=1.872)block(x,y,.122,.152,.057,.113,0x373334)
 }
 block(W/2,11.99,-.57,.97,1.26,.756,0x944433,2)
 block(W/2,13.24,-.57,1.101,.126,.89,0x795947)
 block(W/2,12.82,-.122,.31,.534,.263,0x93604c,2)
 block(W/2,13.35,-.125,.36,.07,.34,0x746255)
}

function awning(B,f,S){
 const {block,p,beam}=f,c=W/2,w=5.58
 for(const [y,h,d,color] of [[2.592,.994,.137,0x242126],[2.58,.077,.225,black],[2.66,.024,.206,0x534440],
  [3.471,.052,.219,0x443d3c],[3.535,.113,.308,0x19191a],[3.644,.033,.34,0x55736c]]){
  block(c,y,d*.39,W,h,d,color)
 }
 for(let k=0;k<2;k++){
  const x=1.944+.297*k
  beam([x,3.551,.184],[x,3.7,.524],.027,black,8)
  block(x,3.61,.537,.178,.137,.203,0x9f9887)
  block(x,3.605,.646,.129,.084,.048,0x272526)
 }
 for(const s of [-1,1]){
  const x=c+s*w/2
  B.poly([p(x,3.428,.128),p(x,2.957,1.291),p(x,2.551,1.291),p(x,2.551,.128)],0x812038)
  beam([x,2.562,.136],[x,2.562,1.288],.017,0x571329)
  beam([x,2.94,.123],[x,2.94,1.295],.018,0xbc7780)
  beam([x,3.43,.126],[x,2.96,1.29],.02,0xaf384d)
 }
 for(let i=0;i<48;i++){
  const pt=(k,j)=>p(c-w/2+k*w/48,3.43-.47*j-.009*sin(k*.86),.133+j*1.166)
  B.poly([pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1)],0xa12844,0,null,.92+.06*sin(i*.86))
 }
 for(let j=0;j<=4;j++)beam([c-w/2+w*j/4,3.43,.133],[c-w/2+w*j/4,2.959,1.29],.009,0xbb5060)
 for(const [y,d] of [[2.55,1.29],[2.96,1.3],[3.435,.156]])block(c,y,d,w+.032,.024,.024,0xae5964)
 block(c,2.546,1.283,w,.417,.033,0x842239)
 S.valance(f,c,2.551,1.306,w,.407)
 for(const x of [3.76,5.07,7.12,8.44])block(x,2.907,1.087,.205,.029,.092,0xffdfab,16)
}

function flowers(B,f,x,seed){
 const {p,block,beam}=f,r=dice(seed),w=2.447
 block(x,.94,.367,w,.253,.417,0x38241c)
 block(x,1.164,.387,w+.063,.046,.445,0x40291c)
 for(let i=0;i<4;i++){
  const a=x+(i-1.5)*.644
  block(a,.889,.603,.037,.34,.032,iron)
  beam([a,.911,.584],[a,.659,.169],.018,iron)
 }
 const colors=[0xf6e9d5,0xac2c40,0xf9a13d,0xe3614b,0xeed7d6,0xfacf49]
 for(let i=0;i<116;i++){
  const a=x+(r()-.5)*w*.99,y=1.218+r()*.244,d=.228+r()*.371
  const h=.065+r()*.163,sign=i%2?1:-1
  const leaf=[0x304127,0x618042,0x87934e,0x394e30][i%4]
  B.poly([p(a,1.161,d),p(a-.048,y,d+.029),p(a+.083*sign,y+h*.38,d+.105),p(a+.063,y,d+.041)],leaf)
  if(i%3===0){
   const X=a+.033*sign,Y=y+.047,D=d+.118
   const shade=colors[Math.floor(r()*colors.length)]
   for(let j=0;j<5;j++){
    const u=cos(j*PI*.4),v=sin(j*PI*.4)
    B.poly([p(X,Y,D),p(X+.031*u+.022*v,Y+.031*v-.022*u,D+.016),p(X+.057*u,Y+.057*v,D+.025),p(X+.031*u-.022*v,Y+.031*v+.022*u,D+.016)],shade)
   }
  }
  if(i%5===0)B.poly([p(a-.039,1.285,.613),p(a+.027,1.249,.633),p(a+sign*.096,.906+r()*.195,.689)],leaf)
 }
}

function entry(T,scene,B,f,S){
 const {p,panel,block,beam}=f,c=W/2
 // A single recessed door pair between splayed shop windows. The two
 // separate light-colored doors outboard of the black bays lead upstairs.
 block(c,-.097,-.42,9.42,.212,1.045,0x554946,4)
 block(c,.028,.481,2.33,.061,.832,0x978e83,4)
 for(const side of [-1,1]){
  const x=side<0?.695:W-.695
  for(const sign of [-1,1])block(x+sign*.633,-.13,-.365,.139,2.809,1.058,rust,2)
  block(x,0,-.977,1.16,2.691,.135,0x49352b)
  block(x,.054,-.866,1.006,2.399,.115,0xcac2b0)
  panel(x,1.382,-.796,.732,.842,0x948d79,11)
  for(const k of [-1,1])block(x+.19*k,.24,-.796,.319,.982,.055,0xaea491)
  block(x+.329,1.028,-.732,.084,.239,.091,brass)
  block(x,-.048,-.42,1.282,.144,1.361,0x8e8378,4)
  block(x,2.54,-.417,1.282,.152,1.561,oak)
  const X=c+side*.405
  block(X,.112,-.761,.797,2.123,.08,0x242124)
  panel(X,.113,-.712,.712,.167,0xa7a099)
  block(X-side*.322,.787,-.702,.126,.389,.031,nickel)
  if(side===1){
   block(X-.179,1.18,-.702,.228,.811,.04,0x777266)
   panel(X-.179,1.229,-.678,.165,.698,0x5a625b,11)
  }
  for(const y of [.833,1.229])beam([X-side*.187,y,-.716],[X-side*.187,y,-.584],.015,nickel,8)
  beam([X-side*.187,.832,-.584],[X-side*.187,1.23,-.584],.017,nickel,8)
  for(const t of [.117,.48,2.024])block(X+side*.385,t,-.707,.029,.129,.022,brass)
  block(c+side*.86,.083,-.698,.095,2.493,.17,iron)
  block(c+side*1.024,.089,-1.022,.094,1.015,.422,oak)
 }
 block(c,2.226,-.759,1.717,.414,.103,black)
 S.plate(f,c,2.311,-.692,.987,.189);S.address(f,c,2.223,-.685,.164,.083)
 block(c-.701,2.472,-.635,.216,.183,.113,0x9f1a1f)
 S.fire(f,c-.7,2.483,-.569,.205,.153)
 block(c,2.578,-.333,2.392,.475,1.08,iron)
 block(c,2.589,-.597,.104,.052,.104,0xee3626)
 block(c,2.283,-.92,.453,.233,.201,black)
 S.exit(f,c,2.304,-1.028,.414,.197,true)
 // A vestibule screen immediately behind the doors.
 block(c,.099,-2.373,2.26,2.948,.124,0x59362b,1)
 block(c,1.001,-2.373,2.308,.096,.185,0x311c1b)
 block(c,.146,-2.373,2.34,.086,.175,0x36211e)
 for(const s of [-1,1])block(c+s*1.115,.092,-2.372,.088,2.94,.197,0x311f1b)
 S.notice(f,c,1.383,-2.458,.319,.437,true)
 const G=batch(T,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true}))
 function window(a,b,d,D,n){
  const orient=side=>p(side?a:b,0,side?d:D)
  const [X,,Z]=orient(true),[x,,z]=orient(false),w=hypot(x-X,z-Z)
  const g=B.frame(X,Z,(x-X)/w,(z-Z)/w),pt=g.p
  g.block(w/2,-.156,-.103,w,1.019,.219,0x453c37,4)
  S.stone(g,w/2,.019,.013,w,.829)
  g.block(w/2,.863,-.053,w,.552,.125,0x221f22)
  for(let i=0;i<=n;i++){
   g.block(w*i/n,.812,.027,.065,1.805,.119,black)
   g.panel(w*i/n,.895,.094,.011,1.641,0x564947)
  }
  for(const y of [.809,1.371,1.975,2.542])g.block(w/2,y,.032,w,.065,.139,black)
  for(let j=0;j<n;j++){
   const l=w*j/n,r=w*(j+1)/n
   for(const [y,h] of [[1.412,.548],[2.013,.517]]){
    G.poly([pt(l,y,-.017),pt(r,y,-.017),pt(r,y+h,-.017),pt(l,y+h,-.017)],0xdee5e0)
   }
   if(n>1){
    for(let k=0;k<10;k++)g.panel((r+l)/2,2.509-k*.024,-.054,r-l-.029,.016,0xb0a996)
   }
  }
 }
 window(1.43,4.983,.161,.161,6)
 window(4.983,5.206,.161,-.732,1)
 window(W-5.206,W-4.983,-.732,.161,1)
 window(W-4.983,W-1.43,.161,.161,6)
 for(const x of [3.155,9.037]){
  flowers(B,f,x,x>5?149:147)
  block(x,.263,.196,.679,.479,.041,0x575554)
  panel(x,.286,.222,.626,.412,0x524f4e,7)
  for(let i=0;i<8;i++)panel(x+.08*(i-3.5),.29,.229,.016,.41,black)
 }
 // Oblique sky and the houses opposite slide over the glazing. Keep the
 // lights and bar visible at a normal viewing angle from Charles Street.
 const m=G.mesh('Beacon Hill Pub • dark divided glass')
 m.castShadow=m.receiveShadow=false
 m.material.forceSinglePass=true
 m.material.onBeforeCompile=s=>{
  const defs='varying vec3 pubPoint,pubNormal;\n'
  s.vertexShader=defs+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npubPoint=position;pubNormal=normal;')
  s.fragmentShader=defs+s.fragmentShader.replace('#include <color_fragment>',`
   vec3 ray=normalize(pubPoint-cameraPosition),n=normalize(pubNormal);
   vec3 refl=reflect(ray,n);
   vec2 q=vec2(pubPoint.z*.08+refl.z*1.61,refl.y+pubPoint.y*.04);
   vec2 lite=fract(q*vec2(12.,17.));
   float sash=step(.61,lite.x)*step(.28,lite.y);
   float sky=smoothstep(.46,.49,q.y+.17*sin(floor(q.x*3.)*7.));
   diffuseColor.rgb*=mix(vec3(.123,.096,.083)-sash*.076,vec3(.47,.57,.64),sky);
   diffuseColor.a=.34+.36*pow(1.-abs(dot(ray,n)),2.);
  `)
 }
 nightGlass(m.material)
 scene.add(m)
}

function shell(T,B,b,f){
 const {block,p}=f
 // Leave the storefront open so that the actual two rooms are visible.
 // Split the joined map parcel at the southern party wall above the pub.
 for(const [j,[x,z]] of b.p.entries()){
  if(j===9)continue
  const [X,Z]=b.p[(j+1)%b.p.length],w=hypot(X-x,Z-z)
  const wall=B.frame(x,z,(X-x)/w,(Z-z)/w)
  const h=j===7||j===8?12.02:14.2
  wall.panel(w/2,-.44,0,w,h+.44,0x934f3a,2)
  wall.block(w/2,h-.17,.019,w,.21,.217,lime)
  if(w>5)for(let i=0;i<Math.floor(w/3.19);i++){
   const t=(i+.5)*w/Math.floor(w/3.19)
   for(const y of [4.15,7.53,10.17]){
    wall.panel(t,y,.016,1.12,1.722,0x241d20)
    wall.panel(t,y+.072,.024,.963,1.568,0xb9af9e,11)
    wall.block(t,y-.096,.067,1.248,.115,.166,lime)
   }
  }
 }
 const roof=(x,d,y)=>p(x,y,d)
 const a=roof(W,0,14.2),c=roof(W,-12.785,14.2)
 const south=[a,[355,14.2,-671.6],...b.p.slice(0,5).map(([x,z])=>[x,14.2,z]),c]
 const north=[roof(0,0,12),roof(W,0,12),roof(W,-12.8,12),...b.p.slice(4,9).map(([x,z])=>[x,12,z])]
 for(const group of [south,north]){
  const poly=group.map(q=>new T.Vector2(q[0],q[2]))
  for(const ids of T.ShapeUtils.triangulateShape(poly,[]))B.poly(ids.map(i=>group[i]),0x504b46)
 }
 block(W+.021,3.46,-6.44,.082,10.74,12.88,0x934932,2)
 for(const side of [0,W])block(side,3.46,-6.322,.075,8.48,12.65,0xa04532,2)
 block(W/2,2.583,-.241,W,1.018,.778,iron)
 block(W/2,3.051,-6.16,W,.187,12.376,0x36232a)
 // Cover the gap between the two rooms at the connecting doorway.
 block(W/2,.041,-1.644,.675,.075,1.723,0x65392b)
 block(W/2,3.019,-1.722,.772,.062,1.829,0x5c4534)
 for(const x of [1.406,W-1.406])block(x,.032,-.462,.087,3.161,1.255,black)
 // Brick walk with granite curb and a small iron tree grate.
 for(let k=0;k<10;k++){
  const a=k*W/10,r=(k+1)*W/10,d=4.867
  B.poly([p(a,.016,.026),p(r,.016,.026),p(r,.016,d),p(a,.016,d)],0xb66a51,2,
   [a/1.86,0,r/1.86,0,r/1.86,d/1.89,a/1.86,d/1.89],[.55,.55,.93,.94])
  block((a+r)/2,-.113,d,r-a-.009,.134,.235,0xc6b7a6,4)
 }
 block(10.31,.022,3.96,1.298,.017,1.309,0x433a36)
 for(let j=0;j<25;j++)block(9.735+j*.048,.04,3.96,.024,.013,1.298,iron)
}

export function beaconHillPub(T,scene,buildings,catalog,mat){
 const b=buildings[13072],row=catalog.rows.find(r=>r[3]===13072&&r[0]==='Beacon Hill Pub')
 if(!b||!row||b.p.length!==11||b.p[9][0]!==352.8||b.p[9][1]!==-717.9)return
 const B=batch(T,mat),f={...B.frame(352.8,-717.9,u,v),u,v,w:L}
 const S=signs(T,scene)
 b.handBuilt=true;b.h=14.2
 const [x,,z]=f.p(.03,0,0),[X,,Z]=f.p(W-.03,0,0)
 row.splice(4,4,x,z,X,Z);row[10]='custom';row[11]=pubStreet
 shell(T,B,b,f);upper(B,f);entry(T,scene,B,f,S);awning(B,f,S);S.finish()
 pubNextDoor(T,scene,B,f,buildings,catalog)
 scene.add(B.mesh('Charles Street • Beacon Hill Pub, 147–149'))
 return pubInside(T,scene,B,f)
}
