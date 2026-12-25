// One Cambridge four-decker, drawn in metres on a street-facing local grid.
// Survey outline, porch limits and eave height from Cambridge GIS (PDDL).
// All surfaces, glazing, joinery and plantings are constructed here in 3D.
import {nightMix} from './nightState.js'
import {film} from './glazing/film.js'
import {makeLocust} from './locust.js'
import {makePlanting} from './planting.js'

const X=-2530.183371,Z=-1089.738479,yaw=-2.25125658
export const isFourDecker=b=>b.p.length===33 && b.p[0][0]===-2505.7 && b.p[0][1]===-1084.9
export const frontTree=(x,z)=>x===-2534.3&&z===-1092.5
const {sqrt,hypot,sin,cos,PI}=Math
const footprint=[
 [-11.594,-.075],[-10.098,1.564],[-7.683,1.564],[-6.619,.446],[-2.242,.446],
 [-1.11,1.552],[1.332,1.552],[2.396,.446],[6.968,.446],[8.083,1.41],[10.525,1.41],[11.952,-.058],
 [11.959,-4.702],[12.641,-5.833],[12.644,-7.921],[11.966,-8.915],[11.972,-12.466],
 [12.654,-13.624],[12.658,-15.922],[11.979,-16.783],[11.988,-22.117],[11.721,-22.117],
 [11.727,-25.655],[7.117,-25.655],[7.102,-24.823],[4.552,-24.823],[4.522,-6.747],
 [2.103,-6.747],[2.133,-24.803],[-10.92,-24.804],[-10.991,-22.227],[-11.634,-22.086],
 [-11.638,-16.716],[-12.131,-15.689],[-12.129,-13.61],[-11.618,-12.517],
 [-11.589,-8.872],[-12.131,-7.855],[-12.132,-5.749],[-11.627,-4.727]
]

function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function texture(T,w,h,draw){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h)
 const t=new T.CanvasTexture(canvas)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
function finishMap(T,kind){
 const rand=random(696)
 return texture(T,512,512,(c,w,h)=>{
  const rect=(x,y,dx,dy,col)=>{c.fillStyle=col;c.fillRect(x,y,dx,dy)}
  if(kind==='boards'){
   for(let i=0;i<8;i++){
    const y=i*64,gradient=c.createLinearGradient(0,y,0,y+64)
    for(const [f,v] of [[0,119],[.027,138],[.057,178],[.12,210],[.26,232],[.87,249],[.966,255],[1,210]])
     gradient.addColorStop(f,'rgb('+v+','+v+','+v+')')
    rect(0,y,512,64,gradient)
    for(let j=0;j<164;j++){
     const a=rand()*512,l=1+rand()*72,b=y+rand()*64
     for(const x of [a,a-512])rect(x,b,l,rand()*1.2,rand()<.3?'#fff2':'#472c1610')
    }
   }
  }else if(kind==='brick'){
   rect(0,0,w,h,'#8d7770')
   for(let j=0;j<16;j++)for(let i=-1;i<6;i++){
    const x=(i+(j%2)*.5)*w/6,y=j*32
    rect(x+1,y+1,w/6-2,30,'#432e2c')
    rect(x+2,y+2,w/6-4,27,['#823e32','#874735','#7b3e30','#924c37','#783628','#694038'][rand()*6|0])
    rect(x+2,y+2,w/6-4,1.4,'#ffd8b055')
    for(let k=0;k<18;k++)rect(x+4+rand()*59,y+2+rand()*26,rand()*19,rand()*3,'#331d1920')
   }
  }else if(kind==='earth'){
   rect(0,0,w,h,'#573827')
   for(let j=0;j<13000;j++){
    const x=rand()*w,y=rand()*h
    c.save();c.translate(x,y);c.rotate(rand()*PI)
    rect(-5,0,rand()*21,1+rand()*4,['#725037','#936046','#52301d','#835137','#523423','#312422','#5e3b27','#af6c37'][rand()*8|0])
    c.restore()
   }
  }else{
   rect(0,0,w,h,'#eeedea')
   // Aggregate at three sizes, with the occasional dark pore and pale rim.
   for(let j=0;j<7300;j++){
    const x=rand()*w,y=rand()*h,s=.5+rand()**3*3.4
    rect(x,y,s,s*.94,rand()<.23?'#5856505a':'#a2968936')
    if(s>2.1)rect(x+.3,y+s*.92,s-.3,.88,'#ffffffb2')
   }
  }
  const im=c.getImageData(0,0,w,h),d=im.data
  const grain=kind==='boards'?9:kind==='stone'?56:38
  for(let i=0;i<d.length;i+=4){
   const q=(rand()+rand()-1)*grain-(kind==='stone'&&rand()<.027?rand()*85:0)
   d[i]+=q;d[i+1]+=q;d[i+2]+=q
  }
  c.putImageData(im,0,0)
 })
}

// Reflections use a small original environment painting, wrapped around
// each bay and reprojected per fragment as the player's viewpoint changes.
function glazing(T){
 const rand=random(81044)
 const env=texture(T,2048,768,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  for(const [v,col] of [[0,'#6392bb'],[.47,'#c7dbe6'],[.65,'#d9d4c5'],[1,'#473730']])grad.addColorStop(v,col)
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let i=0;i<55;i++){
   let x=rand()*w,y=60+rand()*250
   for(let k=0;k<19;k++){
    const r=rand()*48+8
    c.fillStyle='#fff8df0c';c.beginPath();c.ellipse(x+k*6,y+rand()*17,r,r*.38,0,0,2*PI);c.fill()
   }
  }
  for(let i=0;i<w;i+=115){
   const y=282+rand()*99
   c.fillStyle=['#917465','#5d686a','#675049','#7c7774'][rand()*4|0];c.fillRect(i,y,115,225)
   c.fillStyle='#bdafa0';c.fillRect(i-1,y,117,4)
   for(let r=0;r<6;r++)for(let j=0;j<4;j++){
    c.fillStyle='#bcae98';c.fillRect(i+j*26+10,y+r*37+11,14,24)
    c.fillStyle='#253747';c.fillRect(i+j*26+11,y+r*37+12,12,21)
   }
  }
  function branch(x,y,angle,r,d){
   const X=x+cos(angle)*r,Y=y+sin(angle)*r
   c.strokeStyle='#272926';c.lineWidth=.38+.46*d*d;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
   if(d<3)for(let k=0;k<29;k++){
    c.fillStyle=['#554e30cc','#2f3928cf','#1c2629cd','#4c5d39ba','#746437c9'][rand()*5|0]
    c.beginPath();c.arc(X+(rand()-.5)*34,Y+(rand()-.5)*32,rand()*4+.8,0,PI*2);c.fill()
   }
   if(d)for(let j=-1;j<=1;j+=2)branch(X,Y,angle+j*(.14+rand()*.67),r*(.65+rand()*.23),d-1)
  }
  for(let i=0;i<11;i++)branch(i*200+rand()*64,503,-1.54,.72*(98+rand()*60),6)
 })
 env.wrapT=T.ClampToEdgeWrapping
 const mat=new T.MeshBasicMaterial({map:env,vertexColors:true})
 mat.userData.nightProvided=true
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uWindowNight=nightMix
  shader.vertexShader='varying vec3 viewRay, faceAxis, pointOnWall;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   pointOnWall=position;
   viewRay=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
   faceAxis=normalize(mat3(modelMatrix)*normal);
  `)
  shader.fragmentShader=film(shader)+'uniform float uWindowNight; varying vec3 viewRay, faceAxis, pointOnWall;\n'+shader.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
   vec3 v=normalize(viewRay),n=normalize(faceAxis);
   vec3 r=reflect(v,n);
   vec2 sky=vec2(atan(r.z,r.x)/6.2831853+.5, .50 + asin(clamp(r.y,-1.,1.))*.366);
   sky+=vec2(.0037*pointOnWall.x-.0024*pointOnWall.z,.006*pointOnWall.y);
   vec3 outdoors=texture2D(map,sky).rgb*vec3(.77,.94,1.11);
   float sheen=.82+.18*smoothstep(.012,.092,min(fract(vMapUv.x),1.-fract(vMapUv.x)));
   float glassNoise=fract(52.982*fract(dot(floor(pointOnWall.xy*225.+.2*pointOnWall.z),vec2(.06711,.0058388))));
   float dirt=mix(.93,1.04,glassNoise);
   float fres=pow(max(0.,1.-abs(dot(n,v))),3.);
   vec2 uv=vec2(mod(vMapUv.x,2.),vMapUv.y);
   float windowId=floor(vMapUv.x*.5);
   float shade=step(1.,uv.x);
   float slat=1.-.13*(.5+.5*cos(uv.y*230.))*(1.-smoothstep(.003,.032,fwidth(uv.y)));
   float room=1.-.15*abs(sin(uv.x*16.+.8))-.43*pow(abs(2.*fract(uv.x)-1.),6.);
   vec3 inside=vColor*mix(1.,slat*max(.15,room),shade);
   if(pointOnWall.y<3.5){
    outdoors*=vec3(.59,.61,.53);
   }
   if(pointOnWall.y<3.5 && pointOnWall.z<.5 && pointOnWall.z>.28){
    float panels=sin(pointOnWall.x*4.+r.x*2.1);
    float wallLight=step(.32,panels)*smoothstep(1.15,2.3,pointOnWall.y);
    inside*=.56;
    inside+=vec3(.052,.033,.011)*wallLight;
    // Indistinct highlights behind the lobby glass, offset with the eye.
    float depth=pointOnWall.x+r.x*.94;
    float jamb=1.-smoothstep(.033,.051,abs(fract(depth*1.14)-.5));
    float strip=1.-smoothstep(.03,.055,abs(pointOnWall.y+.78*r.y-2.05));
    inside+=vec3(.059,.045,.027)*max(jamb,strip)*(.27+.73*wallLight);
    outdoors*=1.22;
   }
   if(uWindowNight>0.){
    outdoors*=mix(vec3(1.),vec3(.048,.079,.165),uWindowNight);
    bool entry=windowId==0.;
    float lit=entry?1.:step(3.5,windowId);
    float y=entry?(pointOnWall.y-1.1)/2.42:fract((pointOnWall.y-1.34)/3.08)*1.54;
    float x=fract(uv.x);
    vec2 bulb=vec2(x-.24-.52*fract(.59*windowId)+.164*(r.z+r.x),y-.705+.16*r.y);
    float cone=1./(1.+dot(bulb,bulb)*47.);
    vec3 tone=entry?vec3(1.,.52,.21):mix(vec3(1.,.39,.119),vec3(1.,.762,.499),fract(.313*windowId));
    float transmission=mix(1.,.62*slat,shade)*(.62+.38*smoothstep(.0,.172,min(x,1.-x)));
    float light=.148*smoothstep(.018,.49,y)+.31*cone+.079;
    inside=mix(inside,.18*inside+tone*light*transmission*lit,uWindowNight);
   }
   outdoors=bwReflect(viewRay+cameraPosition,n,r,outdoors);
   diffuseColor.rgb=dirt*sheen*(inside+outdoors*(.22+.37*fres)+vec3(.003,.006,.009));
  `)
 }
 return mat
}

function labelSheet(T){
 return texture(T,512,512,c=>{
  c.clearRect(0,0,512,512)
  c.textAlign='center';c.fillStyle='#191e21';c.font='500 98px Arial'
  c.fillText('22',128,110);c.fillText('24',384,110)
  c.fillStyle='#ece9df';c.fillRect(0,248,128,264)
  c.fillStyle='#ecae32';c.beginPath();c.arc(64,247,64,PI,0);c.fill();c.fillRect(0,247,128,12)
  c.fillStyle='#18222c';c.strokeStyle='#18222c';c.lineWidth=5
  c.beginPath();c.arc(64,225,24,0,2*PI);c.stroke()
  c.font='bold 46px Arial';c.fillText('T',64,241)
  c.beginPath();c.roundRect(28,284,72,81,12);c.fill()
  c.fillStyle='#e2e2df';c.fillRect(34,301,60,36);c.fillRect(41,290,46,4)
  for(const x of [40,88]){
   c.beginPath();c.arc(x,351,6,0,PI*2);c.fill();c.fillStyle='#161823';c.fillRect(x-6,361,12,12);c.fillStyle='white'
  }
  c.fillStyle='#a42d26';c.fillRect(6,438,116,56);c.fillStyle='#eeb642';c.fillRect(6,494,116,15)
  c.fillStyle='white';c.font='bold 16px Arial';c.fillText('NO PARKING',64,459);c.fillText('BUS STOP',64,483)
  c.fillStyle='#f4f2e9';c.fillRect(202,203,286,286)
  c.fillStyle='#ae2b25';c.beginPath();c.arc(345,346,136,0,2*PI);c.fill()
  c.fillStyle='white';c.fillRect(244,331,202,31)
  c.font='bold 37px Arial';c.fillText('DO NOT',345,308);c.fillText('ENTER',345,408)
 })
}

// Static geometry is batched by finish, including the railings and windows.
function builder(T,group){
 const bins={},cache=new Map()
 const solid=(o={})=>new T.MeshLambertMaterial({vertexColors:true,...o})
 function make(kind){
  const mat=kind==='glass'?glazing(T):kind==='sign'?solid({map:labelSheet(T),alphaTest:.42,side:T.DoubleSide}):
   kind==='paint'?solid():solid({map:finishMap(T,kind)})
  if(kind==='boards'){
   mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 posOnPanel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nposOnPanel=position;')
    shader.fragmentShader='varying vec3 posOnPanel;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     // Ambient contact shadows under the cornice and on recessed faces.
     vec3 p=posOnPanel;
     float distanceToEntry=min(abs(p.x+4.43),abs(p.x-4.682));
     float entry=1.-smoothstep(1.74,2.38,distanceToEntry);
     float alcove=entry*smoothstep(.35,1.3,p.z+.44)*(1.-smoothstep(.46,1.66,p.z));
     float porch=alcove*smoothstep(1.21,3.68,p.y)*(1.-step(3.96,p.y));
     float eaves=smoothstep(12.48,13.26,p.y);
     float age=.98+.016*cos(p.y*31.+floor(p.x*1.4)*.024);
     float ao=age*(1.-.19*alcove)*(1.-.62*porch)*(1.-.24*eaves);
     diffuseColor.rgb*=ao*vec3(.98,1.,1.025);
    `)
   }
  }
  return {mat,pos:[],colors:[],uv:[],indices:[]}
 }
 function write(kind,points,color,shades,uv){
  const b=bins[kind]??=make(kind),i=b.pos.length/3
  if(!cache.has(color))cache.set(color,new T.Color(color))
  const c=cache.get(color)
  for(let k=0;k<points.length;k++){
   const shade=shades[k]??1
   b.pos.push(...points[k]);b.colors.push(c.r*shade,c.g*shade,c.b*shade)
  }
  b.uv.push(...uv);b.indices.push(i,i+1,i+2)
  if(points.length===4)b.indices.push(i,i+2,i+3)
 }
 const quad=(p,q,r,s,color,kind='paint',shade=[],uv=[0,0,1,0,1,1,0,1])=>write(kind,[p,q,r,s],color,shade,uv)
 function panel(a,b){
  const l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
  const p=(x,y,z)=>[a[0]+x*u-z*v,y,a[1]+v*x+z*u]
  const face=(x,y,z,w,h,col,kind='paint',ao=[],uv)=>quad(p(x-w*.5,y,z),p(x+w*.5,y,z),p(x+w*.5,y+h,z),p(x-w*.5,y+h,z),col,kind,ao,uv)
  function box(x,y,z,w,h,d,col,kind='paint',light=1){
   const L=x-w*.5,R=x+w*.5,Y=y+h,F=z+d*.5,B=z-d*.5
   const p0=p(L,y,F),p1=p(R,y,F),p2=p(R,Y,F),p3=p(L,Y,F),
    q0=p(L,y,B),q1=p(R,y,B),q2=p(R,Y,B),q3=p(L,Y,B)
   const sc=kind==='brick'?1.24:kind==='stone'?2.03:1.1
   const strip=(a,b,c,d,w,h,s)=>quad(a,b,c,d,col,kind,[s*.87,s*.87,s,s],[0,0,w/sc,0,w/sc,h/sc,0,h/sc])
   strip(p0,p1,p2,p3,w,h,light);strip(q1,q0,q3,q2,w,h,light)
   strip(q0,p0,p3,q3,d,h,light*.89);strip(p1,q1,q2,p2,d,h,light*.89)
   strip(p3,p2,q2,q3,w,d,light);strip(q0,q1,p1,p0,w,d,light*.72)
  }
  return {p,box,l,face}
 }
 function lid(points,y,col){
  const shape=points.map(([x,z])=>new T.Vector2(x,z))
  for(const tri of T.ShapeUtils.triangulateShape(shape,[])){
   write('paint',tri.reverse().map(i=>[points[i][0],y,points[i][1]]),col,[],[0,0,0,0,0,0])
  }
 }
 function rail(a,b,r,col,n=7){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize()
  const u=v.clone().cross(new T.Vector3(0,Math.abs(v.y)<.94?1:0,Math.abs(v.y)<.94?0:1)).normalize()
  const w=v.clone().cross(u)
  let P,Q
  for(let j=0;j<=n;j++){
   const d=u.clone().multiplyScalar(r*cos(j*2*PI/n)).addScaledVector(w,r*sin(j*2*PI/n))
   const p=A.clone().add(d).toArray(),q=B.clone().add(d).toArray()
   if(j)quad(P,p,q,Q,col)
   P=p;Q=q
  }
 }
 function finish(){
  for(const [kind,b] of Object.entries(bins)){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(b.colors,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
   geo.setIndex(b.indices);geo.computeVertexNormals();geo.computeBoundingSphere()
   const mesh=new T.Mesh(geo,b.mat);mesh.name='Four-decker | '+kind
   mesh.castShadow=kind!=='glass'&&kind!=='earth';mesh.receiveShadow=true
   group.add(mesh)
  }
 }
 return {quad,panel,rail,lid,finish}
}

const ivory=0xfffffe, cool=0xe8ebed, trim=0xffffff, zinc=0xb3b6b4, iron=0x22252a, seal=0x282d2e
const blue=0x7ea6cf, pale=0xdbe0e3, cement=0xc4c0b9
const uvRect=(u,v,U,V)=>[u,v,U,v,U,V,u,V]
function shell(B,near){
 const {quad,lid,panel}=B,rand=random(4617)
 const count=footprint.length
 const prev=i=>(i+count-1)%count,next=i=>(i+1)%count
 const shift=footprint.map(([x,z],i)=>{
  const normal=([a,b],[c,d])=>{const l=hypot(c-a,d-b);return [(b-d)/l,(c-a)/l]}
  const [u,v]=normal(footprint[prev(i)],[x,z]),[a,b]=normal([x,z],footprint[next(i)])
  const k=1/(1+u*a+v*b)
  return d=>[x+d*(u+a)*k,z+d*(v+b)*k]
 })
 function surround(stages){
  for(let i=0;i<count;i++){
   const pt=(j,[y,d])=>{const [x,z]=shift[j](d);return [x,y,z]}
   for(let j=1;j<stages.length;j++){
    const a=stages[j-1],b=stages[j],k=next(i)
    quad(pt(i,a),pt(k,a),pt(k,b),pt(i,b),b[2],'paint',[.81,.81,1,1])
   }
  }
 }
 function sash(wall,x,y,w,h,pair,ground){
  const {box,face}=wall
  const n=pair?2:1,outer=.106,wd=(w-(n+1)*outer)/n,hh=h-.212
  if(!near){
   face(x,y,.032,w,h,ivory)
   for(let j=0;j<n;j++){
    const px=x+(j-.5*(n-1))*(wd+outer)
    face(px,y+.106,.054,wd,hh,0x354552)
   }
   return
  }
  // The trim sits proud of the lap siding. The glass is behind the seal.
  face(x,y+.042,-.075,w-.06,h-.08,0x171a1b)
  const f=(x,y,w,h)=>box(x,y,.009,w,h,.152,trim)
  f(x,y,w,.107);f(x,y+h-.104,w,.104)
  for(let j=0;j<=n;j++)f(x-w*.5+outer*.5+j*(wd+outer),y+.1,outer,h-.2)
  box(x,y-.012,.074,w+.042,.046,.102,cool)
  box(x,y+h-.005,.04,w+.066,.031,.157,ivory)
  box(x,y+.021,.086,w-.059,.014,.029,0xefefee)
  for(const side of [-1,1])box(x+side*(w*.5-.081),y+.078,.084,.018,h-.165,.022,cool)
  face(x,y-.067,.014,w+.03,.053,0x9a9d9e,'paint',[1,1,.48,.48])
  for(let j=0;j<n;j++){
   const px=x+(j-.5*(n-1))*(wd+outer),at=y+.106
   const drawn=rand(),partial=drawn<.36?.08+rand()*.39:drawn<.69?.55+rand()*.43:0
   // An even offset shares one lighting state across a divided sash
   // and its blinds. ID zero is reserved for the two lobby entries.
   const code=2*(1+Math.floor(drawn*6))
   const blinds=ground?(.758+.227*drawn):partial
   const shade=ground?0x565a51:[0x5b6463,0x5b6061,0x59666d,0x454f55,0x706f63][rand()*5|0]
   const room=ground?0x212c31:[0x162026,0x182026,0x26323a,0x26343a,0x2f3534][rand()*5|0]
   for(let step=0;step<2;step++){
    const z=step?.004:.031,H=hh/2
    const cy=at+H*step
    for(const k of [-1,1])box(px+k*(wd/2-.019),cy,z,.038,H,.034,seal)
    box(px,cy+H-.035,z,wd,.035,.039,seal)
    box(px,cy,z,wd,.033,.039,seal)
    const base=cy+.033,end=cy+H-.035,s=at+hh*(1-blinds)
    if(s>base)face(px,base,z-.021,wd-.076,Math.min(s,end)-base,room,'glass',[],uvRect(code+.001,0,code+.999,.97))
    if(s<end)face(px,Math.max(s,base),z-.021,wd-.076,end-Math.max(s,base),shade,'glass',[],uvRect(code+1.001,.01,code+1.999,(end-Math.max(s,base))/1.12))
   }
   box(px,at+hh*.5-.022,.05,wd,.04,.053,0x343936)
   box(px,at+hh*.5+.018,.055,wd,.009,.056,0x77756c)
  }
 }
 const top=13.26
 for(let i=0;i<count;i++){
  const a=footprint[i],b=footprint[next(i)],wall=panel(a,b),{l,face,box}=wall
  const street=i<=10,entrance=i===3||i===7,front=street||i<=19||i>=31
  const central=[1,5,9].includes(i)
  const double=entrance
  const foundation=(x,y,w,h)=>face(x,y,0,w,h,0xffffff,'brick',[.54,.54,.92,.92],uvRect(0,0,w/1.34,h/1.25))
  foundation(l/2,-.084,l,.938)
  if(near&&central){
   box(l*.5,.34,.017,.857,.453,.056,0xb6b5b0)
   for(let j=0;j<10;j++)box(l*.5,.36+j*.04,.048,.805,.022,.012,0xddd8cf)
  }
  const wide=i===1||i===5||i===9||i===13||i===17||i===33||i===37
  const countWindows=street?1:wide?1:l<1.06?0:Math.max(1,Math.round(l/3.23))
  for(let story=0;story<4;story++){
   const ground=!story,finish=ground?pale:blue
   const floor=ground?.854:4.015+(story-1)*3.08,ceiling=ground?4.016:story===3?top:floor+3.08
   const y=ground?1.476:4.433+(story-1)*3.08
   const h=ground?1.927:1.996
   const spacing=ground?.182:.101
   const baseLight=front?1:.84
   function laps(L,R,bottom,upper){
    if(R-L<.001||upper-bottom<.001)return
    const ys=[bottom,...[1.07,3.55,3.72,4.07,12.91,13.14].filter(n=>n>bottom&&n<upper),upper]
    const ao=v=>baseLight*(v<1?.68:v>13.1?.54:v>12.8?.84:v>=3.71&&v<4?.55:v>=3.55&&v<4?.85:1)
    for(let k=1;k<ys.length;k++){
     const y1=ys[k-1],y2=ys[k]
     face((L+R)/2,y1,0,R-L,y2-y1,finish,'boards',[ao(y1),ao(y1),ao(y2),ao(y2)],uvRect(L/1.965,y1/(8*spacing),R/1.965,y2/(8*spacing)))
    }
   }
   if(!countWindows){laps(0,l,floor,ceiling);continue}
   if(entrance&&ground){
    const dp=i===3?-.005:.014
    laps(0,l*.5-1.53+dp,floor,ceiling);laps(l*.5+1.53+dp,l,floor,ceiling)
    laps(l*.5-1.53+dp,l*.5+1.53+dp,3.543,ceiling)
    if(!near)face(l*.5,floor,.03,3.1,2.84,0x2b393a)
    continue
   }
   const w=Math.min(l/countWindows-.155,double?2.268:wide?1.265:1.21)
   for(let j=0;j<countWindows;j++){
    const m=l*(j+.5)/countWindows
    const L=m-(w/2-.044),R=m+(w/2-.044)
    laps(j*l/countWindows,L,floor,ceiling)
    laps(L,R,floor,y+.043);laps(L,R,y+h-.044,ceiling)
    laps(R,(j+1)*l/countWindows,floor,ceiling)
    sash(wall,m,y,w,h,double,ground)
   }
  }
  if(near){
   for(const [bottom,h,color] of [[.838,2.94,0xd4d4cf],[4.01,9.23,0x7691ad]]){
    for(const x of [.022,l-.022])box(x,bottom,.013,.047,h,.05,color)
   }
  }
 }
 surround([[.82,0],[.83,.047,zinc],[.875,.047,cool],[.88,0,pale]])
 surround([[3.731,0],[3.734,.045,zinc],[3.852,.045,cool],[3.888,.094,ivory],[3.934,.094,ivory],[3.941,.132,cool],[3.986,.132,ivory],[4.018,.0,trim]])
 surround([[13.21,0],[13.21,.06,zinc],[13.4,.06,trim],[13.42,.14,cool],[13.53,.14,ivory],
  [13.54,.438,0xe2dccf],[13.59,.458,cool],[13.648,.458,ivory],[13.653,.494,zinc],[13.777,.494,ivory],
  [13.81,.535,cool],[13.86,.535,trim],[13.87,.56,zinc],[13.899,.56,0xdbdcdb],[13.907,0,0xb0afaa]])
 lid(footprint,13.907,0x747779)
 const {box}=panel([0,0],[1,0])
 for(const x of [-6.2,8.1]){
  box(x,13.906,-8.3,2.66,1.12,3.6,0x8d9395)
  box(x,15.02,-8.3,2.89,.16,3.82,0x6c7378)
 }
}

function entrances(B){
 const {panel,rail,quad}=B
 const {box,face}=panel([0,0],[1,0])
 // Two mirror-image vestibules, each with a transom, sidelights and a
 // narrow service panel. Numerals are on the joinery, never a map label.
 for(const [x,side] of [[-4.43,1],[4.682,-1]]){
  const X=u=>x+side*u
  const level=1.086
  box(x,.04,.935,3.52,level-.154,1.087,0xffffff,'brick')
  box(x,level-.114,.943,3.69,.114,1.153,cement,'stone')
  const frame=0xe7e6df
  box(x,level,.212,3.14,2.528,.09,seal)
  for(const s of [-1,1])box(x+s*1.507,level,.397,.083,2.493,.227,frame)
  for(const h of [level,level+.875,3.461])box(x,h,.373,2.984,.06,.108,frame)
  const glass=(m,w,b,h,c)=>face(X(m),b,.361,w,h,c,'glass',[],uvRect(0,.015,.998,.98))
  for(const [m,w] of [[-1.005,.92],[1.02,.886]]){
   glass(m,w,level+.047,.838,0x253336)
   glass(m,w,level+.936,1.476,m>0?0x304343:0x273633)
  }
  box(X(.384),level,.415,.305,2.43,.14,frame)
  box(X(-.59),level,.416,.08,2.42,.14,frame)
  glass(-.15,.772,3.148,.331,0x2a241c)
  box(X(-.16),3.113,.422,.823,.045,.128,frame)
  box(X(-.16),level+.011,.409,.792,2.014,.068,0xd5d1c7)
  face(X(-.16),level+.206,.458,.655,1.723,0x263238,'glass',[],uvRect(.13,.06,.85,.92))
  for(const s of [-1,1])box(X(-.16+s*.374),level+.015,.478,.082,1.998,.061,frame)
  box(X(-.16),level+.016,.474,.818,.192,.057,frame)
  box(X(-.16),level+1.928,.474,.817,.098,.057,frame)
  box(X(-.16),level+.941,.466,.655,.028,.019,iron)
  rail([X(.118),1.971,.557],[X(.118),2.452,.557],.015,0x989894)
  for(const h of [1.996,2.424])box(X(.118),h,.511,.029,.023,.109,zinc)
  // Access panel, weather hood, electric strike and house number.
  face(X(.386),3.066,.49,.341,.178,0xffffff,'sign',[],uvRect(side===1?.035:.535,.75,side===1?.465:.965,.974))
  box(X(.383),1.921,.505,.049,.096,.028,iron)
  box(X(.383),1.111,.451,.222,.827,.028,0x434644)
  box(X(.383),1.121,.475,.197,.801,.027,0x2d3436)
  box(X(.383),2.611,.513,.128,.11,.064,iron)
  box(X(.383),2.011,.504,.203,.398,.054,0x9d9484)
  box(X(.383),2.081,.532,.115,.264,.021,0x20222a)
  face(X(.383),2.204,.546,.074,.088,0x93c7fe)
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)box(X(.383+i*.029),2.118+j*.024,.548,.015,.012,.008,0xdedfcd)
  for(const [y,w,d,h,col] of [[3.51,3.485,1.281,.096,cool],[3.606,3.645,1.355,.138,ivory],
   [3.744,3.797,1.44,.054,cool],[3.798,3.949,1.526,.108,ivory],[3.906,4.007,1.555,.036,0xa5a29b]]){
   box(x,y,.369+d/2,w,h,d,col)
  }
  box(x,3.484,1.115,.24,.027,.24,0x767873)
  box(x,3.476,1.115,.165,.012,.165,0xffefcb)
  box(X(-1.933),3.241,.504,.137,.117,.138,0x763733)
  box(X(-1.933),3.356,.551,.164,.025,.188,ivory)
  // Six risers with aggregate treads, granite cheeks and steel pickets.
  const lip=3.082,run=.307,rise=(level-.045)/6
  for(let i=0;i<6;i++){
   const z=lip-run*i,y=.045+rise*(i+1)
   box(x,.038,z-run*.5,2.19,y-.038,run+.008,0xbcb9b4,'stone',.87)
   box(x,y-.04,z-run*.5+.011,2.2,.04,run+.028,0xe2dfd9,'stone')
  }
  box(x,.93,1.555,2.188,.116,.051,0xc0bab2,'stone')
  for(const s of [-1,1]){
   const a=x+1.19*s,r=x+1.026*s
   let last
   for(let j=0;j<=14;j++){
    const t=j/14,z=3.102-t*1.606,h=.243+.856*(t*t*(3-2*t))
    if(last){
     const [Z,H]=last
     for(const k of [-1,1]){
      const u=a+k*.105
      const ps=[[u,.043,Z],[u,.043,z],[u,h,z],[u,H,Z]]
      if(k<0)ps.reverse()
      quad(...ps,cement,'stone',[.69,.69,.89,.89],uvRect(z,0,Z,H))
     }
     quad([a-.105,H,Z],[a+.105,H,Z],[a+.105,h,z],[a-.105,h,z],0xe5dfd4,'stone',[],uvRect(0,z,.21,Z))
    }
    last=[z,h]
   }
   box(a,.042,3.102,.212,.201,.01,0xcac8bf,'stone')
   const post=(x,z,y,h)=>{
    box(x,y,z,.045,h,.045,iron)
    box(x,y,z,.088,.025,.088,0x49463f)
    box(x,y+h-.014,z,.061,.033,.061,iron)
   }
   const railTop=2.066
   post(r,2.968,.19,1.038);post(r,1.479,level,1.013)
   post(x+s*1.724,1.479,level,1.013);post(x+s*1.724,.522,level,1.013)
   for(const offset of [0,-.847]){
    rail([r,railTop+offset,1.479],[r,1.206+offset,2.968],offset?.014:.026,iron)
    box(x+s*1.375,railTop+offset-.021,1.479,.697,.039,.04,iron)
    box(x+s*1.724,railTop+offset-.021,1,.041,.039,.964,iron)
   }
   for(let i=1;i<14;i++)box(r,railTop-.847-i*.86/14,1.479+i*1.489/14,.018,.845,.018,iron)
   for(let i=1;i<6;i++)box(r+s*.698*i/6,railTop-.847,1.479,.019,.847,.019,iron)
   for(let i=1;i<9;i++)box(x+s*1.724,railTop-.847,.522+i*.957/9,.019,.847,.019,iron)
  }
 }
}

function grounds(B){
 const {quad,rail,panel}=B,{box,face}=panel([0,0],[1,0])
 for(const [a,b] of [[-11.85,-5.723],[-3.132,3.384],[5.979,12.46]]){
  const w=b-a
  quad([a,.17,2.97],[b,.17,2.97],[b,.17,.19],[a,.17,.19],0xffffff,'earth',[.95,.96,.32,.34],uvRect(0,0,w/1.89,1.58))
  const n=Math.ceil(w/1.3)
  for(let i=0;i<n;i++)box(a+w*(i+.5)/n,.035,2.994,w/n-.006,.155,.14,0xcfccc6,'stone')
 }
 for(const x of [-11.84,12.46])box(x,.034,1.584,.143,.16,2.928,cement,'stone')
 box(-11.603,.04,-10.96,1.102,.048,22.59,0x999790,'stone')
 // Street furniture at the approach and on the cross street.
 const x=-7.69,z=4.976
 box(x,0,z,.052,2.97,.042,0x343531)
 for(let j=0;j<36;j++)face(x,.17+j*.045,z+.023,.017,.018,0x9b9c95)
 face(x,1.981,z+.026,.389,1.052,0xf7f5ee,'sign',[],uvRect(.001,.002,.248,.655))
 const post=panel([-12.624,-.704],[-12.634,.296])
 post.box(.49,.023,0,.049,2.982,.043,0x555a57)
 post.face(.49,2.202,.034,.736,.736,0xfffcf6,'sign',[],uvRect(.397,.047,.951,.602))
 // Exposed service connections on the long elevation.
 const back=panel([-11.63,-5],[-11.63,-4])
 back.box(2.314,.954,.069,.148,.139,.143,0xa02f24)
 for(const s of [-1,1])back.box(2.314+s*.091,.983,.113,.055,.075,.103,0xba392b)
 rail([-11.62,1.03,-2.7],[-11.83,1.03,-2.7],.048,0x9f1f24)
}

export function fourDecker(T){
 const lod=new T.LOD()
 lod.position.set(X,0,Z);lod.rotation.y=yaw
 lod.name='Four-decker'
 const near=new T.Group(),far=new T.Group()
 const simple=builder(T,far);shell(simple,false);simple.finish()
 lod.addLevel(near,0);lod.addLevel(far,122,.13)
 const update=lod.update.bind(lod)
 lod.update=camera=>{
  update(camera)
  if(!near.visible||near.children.length)return
  const B=builder(T,near)
  shell(B,true);entrances(B);grounds(B);B.finish()
  const tree=makeLocust(T);tree.position.set(.502,0,4.938)
  near.add(makePlanting(T),tree);near.updateMatrixWorld(true)
 }
 return lod
}
