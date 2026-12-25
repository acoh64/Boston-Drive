import * as T from 'three'
import {track,radius,opening,trackLength} from './slideTrack.js'
import {groundY} from './slidePlaza.js'

const V=(...p)=>new T.Vector3(...p),pi=Math.PI
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const mix=T.MathUtils.lerp

// Coordinates follow the red hillside in plaza space. Batch like materials
// into instances so all the individual slats, cables and fasteners stay cheap.
function fittings(scene){
 const stock=new Map(),shapes={
  block:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,10),
  pin:new T.SphereGeometry(1,8,6)}
 function add(shape,color,pos,scale,q){
  const key=shape+color
  if(!stock.has(key))stock.set(key,{shape,color,parts:[]})
  stock.get(key).parts.push(new T.Matrix4().compose(pos,q||new T.Quaternion(),scale))
 }
 function box(c,x,y,z,w,h,d,rz=0,ry=0){
  add('block',c,V(x,y,z),V(w,h,d),new T.Quaternion().setFromEuler(new T.Euler(0,ry,rz)))
 }
 function rod(c,a,b,r){
  const v=b.clone().sub(a)
  add('rod',c,a.clone().lerp(b,.5),V(r,v.length(),r),new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
 }
 const pin=(c,p,r)=>add('pin',c,p,V(r,r,r))
 function finish(){
  for(const {shape,color,parts} of stock.values()){
   const mat=new T.MeshStandardMaterial({color,roughness:shape==='rod'?.47:.75})
   const m=new T.InstancedMesh(shapes[shape],mat,parts.length)
   parts.forEach((p,i)=>m.setMatrixAt(i,p))
   m.castShadow=m.receiveShadow=true
   scene.add(m)
  }
 }
 return {box,pin,rod,finish}
}
export function playground(scene){
 const {rod,box,pin,finish}=fittings(scene)
 const orange=0xe86118,blue=0x1475be,concrete=0xd5c9b6,steel=0xabbac4,rope=0x33394a
 function circle(center,rad,x,y,sides=28){
  const at=t=>center.clone().addScaledVector(x,Math.cos(t)*rad).addScaledVector(y,Math.sin(t)*rad)
  return Array.from({length:sides},(_,i)=>at(i*2*pi/sides))
 }
 function hoop(c,points,r){
  points.forEach((p,i)=>rod(c,p,points[(i+1)%points.length],r))
 }
 // The welded frame supports two perforated decks and a rope crawl barrel.
 const X=-6,Z=-2.7
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=X+i*1.22,z=Z+j*1.22
  box(concrete,x,3.65,z,.24,1.56,.24)
  box(steel,x,6.21,z,.079,3.98,.079)
 }
 for(const y of [4.33,6,8.15])box(y===4.33?concrete:0x59626d,X,y,Z,2.62,.104,2.62)
 for(let side=0;side<4;side++)for(let i=0;i<16;i++){
  const span=(i-7.5)*.162,t=pi/2*side
  const x=X+Math.cos(t)*span+Math.sin(t)*1.29,z=Z-Math.sin(t)*span+Math.cos(t)*1.29
  for(const high of [false,true]){
   const c=high?blue:orange,lo=high?6.045:4.38,hi=high?8.18:6
   const gap=high&&side===1&&Math.abs(span)<.64
   if(side===0&&Math.abs(span-(high?.34:-.34))<.46)continue
   const base=gap?7.21:lo
   box(c,x,(base+hi)*.5,z,i%3===0?.082:.12,hi-base,.055,0,t)
   for(const yy of [base+.07,hi-.07])pin(steel,V(x+.025*Math.sin(t),yy,z+.025*Math.cos(t)),.016)
  }
 }
 for(let i=0;i<8;i++)box(steel,X-.75,4.46+i*.193,Z-.85,.66,.045,.155)
 let prev
 for(let i=0;i<=14;i++){
  const a=i/14,p=V(X-.34+a*.68,5.34+1.38*a,Z+1.83+.11*Math.sin(a*pi))
  const ring=circle(p,.456,V(.897,-.442,0),V(0,0,1),18)
  hoop(rope,ring,i%7?.011:.024)
  if(prev)ring.forEach((v,j)=>rod(steel,v,prev[j],.009))
  prev=ring
 }
 for(const [dx,y] of [[-.34,5.34],[.34,6.72]]){
  for(const f of [1.32,1.82])hoop(steel,circle(V(X+dx,y,Z+f),.48,V(1,0,0),V(0,1,0)),.034)
 }
 // Concrete cubby and slanted blue climbing frame on the near slope.
 for(const s of [-1,1]){
  box(concrete,-6+s*1.24,3.25,3.9,.17,3,2.46)
  box(concrete,-6,3.65,3.9+s*1.13,2.46,.38,.19)
  box(concrete,-6,4.67,3.9+s*1.13,2.46,.18,.19)
  for(let j=0;j<=3;j++)box(concrete,-7.16+j*.773,4.2,3.9+s*1.13,.15,.89,.19)
 }
 box(concrete,-6,4.76,3.9,2.65,.12,2.47)
 box(concrete,-6,3.09,3.9,2.54,1.1,2.34)
 const net=(u,v,d=0)=>V(-2.1+u*3.14+.16*v,.2+2.7*v+.13*u,9.82-v*.86-d*2.3)
 for(const d of [0,1]){
  for(const s of [0,1]){
   const end=net(s,0,d)
   rod(blue,net(s,1,d),V(end.x,groundY(end.x,end.z)-.06,end.z),.073)
   rod(blue,net(s,1,0),net(s,1,1),.069)
  }
  rod(blue,net(0,1,d),net(1,1,d),.073)
 }
 for(let i=0;i<=13;i++){
  const u=i/13
  rod(rope,net(u,0),net(u,1),.016)
  rod(rope,net(u,1),net(u,1,1),.015)
  for(let j=0;j<10;j++)pin(rope,net(u,j/10),.027)
 }
 for(let i=0;i<=10;i++){
  const v=i/10
  rod(rope,net(0,v),net(1,v),.016)
  for(const u of [0,1])rod(rope,net(u,v),net(u,v,1),.015)
 }
 for(let i=0;i<4;i++){
  const p=net(.65,.16+i*.13)
  box(0xf3ad50,p.x,p.y,p.z+.04,.55,.071,.073,-.22)
 }
 for(const u of [.15,.45,.78])rod(rope,net(u,.09),V(-2.1+u*3.14,0,11.86),.018)
 for(const u of [.19,.34,.51,.62,.704,.79,.87,.94,.986]){
  // Fit a cradle to the changing cross-section, including the flat apron.
  const frame=track(u),flare=ease(u,.76,.965)
  const underside=angle=>{
   const p=rimPoint(frame,angle,flare)
   return p.addScaledVector(p.clone().sub(frame.center).normalize(),.043)
  }
  for(const s of [-1,1]){
   let p=underside(0)
   for(let i=1;i<=5;i++){
    const q=underside(s*.12*i)
    rod(steel,p,q,.041);p=q
   }
   const base=groundY(p.x,p.z)
   rod(steel,V(p.x,base-.075,p.z),p,.037)
   box(steel,p.x,base+.009,p.z,.16,.022,.16)
  }
 }
 finish()
}

// Brushed sheet formed around the same arc as the player. The lower half
// unrolls into a flat apron, with a rounded return lip at the rubber surface.
function rimPoint(frame,theta,flare){
 const p=frame.center.clone()
 p.addScaledVector(frame.right,mix(Math.sin(theta)*radius,.59*theta/(pi/2),flare))
 p.addScaledVector(frame.up,-radius*mix(Math.cos(theta),1,flare))
 return p
}
function sheet(top,material){
 const start=top?pi/2:-pi/2,rows=top?105:186,steps=52
 const pos=[],indices=[],uv=[]
 for(let i=0;i<=rows;i++){
  const u=top?i/rows*opening:i/rows,frame=track(u)
  for(let j=0;j<=steps;j++){
   const p=rimPoint(frame,start+j*pi/steps,ease(u,.76,.965))
   pos.push(p.x,p.y,p.z);uv.push((top?1:0)+j/steps,u)
   if(i&&j){
    const b=i*(steps+1)+j,a=b-steps-1
    indices.push(a-1,a,b,b,b-1,a-1)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,material)
 mesh.name=top?'Enclosed elbow':'Open chute'
 mesh.castShadow=true
 return mesh
}

export function steelSlide(scene,env){
 // A single local reflection probe captures the real playground. Grazing
 // highlights and directional brushing make the bends readable from inside.
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{plazaMap:{value:env},lengthM:{value:trackLength}},
 vertexShader:`
 varying vec3 world, n;
 varying vec2 sheetUV;
 void main(){
  world=position;n=normal;sheetUV=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform samplerCube plazaMap;
 uniform float lengthM;
 varying vec3 world,n;
 varying vec2 sheetUV;
 float hash(vec2 v){return fract(sin(dot(v,vec2(41.23,71.18)))*43758.54);}
 float strip(float d,float width){return 1.-smoothstep(width,width*2.,abs(d));}
 void main(){
  vec3 eye=normalize(world-cameraPosition);
  vec3 N=normalize(n);
  if(dot(N,eye)>0.)N=-N;
  vec3 ray=reflect(eye,N);
  vec2 coord=sheetUV*vec2(1.72,lengthM);
  float scuff=hash(floor(coord*vec2(800.,3.)))-.5;
  float metal=hash(floor(coord*vec2(3.,640.)))-.5;
  float g=1.-abs(dot(N,eye));
  vec3 sky=textureCube(plazaMap,ray,2.3+metal*.36).rgb;
  vec3 base=mix(vec3(.137,.09,.075),vec3(.33,.41,.49),ray.y*.5+.5);
  vec3 col=sky*(.39+g*.63)+base*.125;
  col*=.73+.27*smoothstep(-.35,.22,N.y);
  vec3 A=normalize(vec3(-2.7,6.,.4)-world);
  vec3 B=normalize(vec3(9.,4.,4.)-world);
  col+=vec3(1.,.70,.41)*(pow(max(0.,dot(ray,A)),85.)+pow(max(0.,dot(ray,B)),90.))*1.85;
  col+=vec3(.5,.69,1.)*pow(max(0.,dot(ray,normalize(vec3(.2,.7,.6)))),44.);
  float side=abs(fract(sheetUV.x)-.5);
  float lumen=smoothstep(0.,.17,sheetUV.y)*(1.-smoothstep(.39,.59,sheetUV.y));
  vec3 interior=mix(vec3(.075,.093,.126),vec3(.018,.039,.071),lumen);
  interior+=vec3(.33,.52,.72)*strip(side-.32,.027);
  interior+=vec3(.89,.58,.24)*strip(side-.45,.015);
  interior+=vec3(.75,.82,.91)*strip(side-.10,.038)*.23;
  interior*=.8+.23*cos(coord.y*3.9+side*4.);
  // Faces wound toward centre. Distinguish the dark bore from the outside.
  if(gl_FrontFacing)col=mix(col,interior,lumen*.965);
  float seam=abs(fract(coord.y/1.27+.5)-.5);
  col*=1.-.68*strip(seam,.005);
  col+=.08*strip(seam-.01,.008);
  col*=1.+metal*.152+scuff*.11;
  col+=vec3(.62,.67,.72)*(.014+.072*g*g)*sin(side*6.283185);
  col+=vec3(.83,.69,.52)*pow(max(0.,dot(ray,A)),17.)*.17;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 const trim=new T.MeshStandardMaterial({color:0xb8c1c9,metalness:.51,roughness:.31,side:T.DoubleSide})
 const steel=new T.Group();steel.name='City Hall slide'
 steel.add(sheet(false,material),sheet(true,material))
 function edge(points,r){
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(24,points.length),r,8,false)
  steel.add(new T.Mesh(geo,trim))
 }
 for(const s of [-1,1]){
  const path=[]
  for(let i=0;i<=64;i++){
   const u=mix(opening,1,i/64)
   path.push(rimPoint(track(u),s*pi/2,ease(u,.76,.965)))
  }
  edge(path,.023)
 }
 for(const u of [0,.088,.208,.277,.355,.44,.49,opening]){
  const frame=track(u)
  edge(Array.from({length:61},(_,i)=>rimPoint(frame,i*pi/30,0)),u===opening||!u?.023:.012)
 }
 const frame=track(.29),outer=new T.Mesh(new T.RingGeometry(.55,.97,60,1,0,pi),new T.MeshStandardMaterial({color:0xa2a1a0,side:T.DoubleSide}))
 outer.position.copy(frame.center)
 outer.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(frame.right,frame.up,frame.forward.clone().negate()))
 steel.add(outer)
 const tip=track(1),strip=[]
 for(let i=0;i<=15;i++){
  const a=i*pi/30
  const p=tip.center.clone().addScaledVector(tip.forward,.24*Math.sin(a)).addScaledVector(tip.up,-.55-.29*(1-Math.cos(a)))
  for(const s of [-1,1])strip.push(...p.clone().addScaledVector(tip.right,s*.588).toArray())
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(strip,3))
 geo.setIndex(Array.from({length:15},(_,i)=>[i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2]).flat())
 geo.computeVertexNormals()
 const lip=new T.Mesh(geo,trim);steel.add(lip)
 scene.add(steel)
 return steel
}
