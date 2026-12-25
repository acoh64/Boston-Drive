import * as T from 'three'
import {HEIGHT,HALF,FRONT,BACK,smooth} from './impact.js'

const {sin,cos,min,max,sqrt,abs,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const width=BACK-FRONT
const tear=(x,w)=>3.506+.037*sin(2.3*x+18.7*w)+.012*cos(69.3*w-5.6*x)+.014*sin(47.5*w+3*x)
const edge=(site,x)=>site.flange*smooth((x-site.edge)/.19)

// Follow a material point on the sheet. Until it reaches the plate, it
// travels with the truck. Steel turns it upwards, then the leading edge
// rolls toward the tail. Arc length sets the angle of the tightening roll.
export function metal(p,x,w,lift=0){
 const q=p.rigid(x,HEIGHT,w)
 const wall=edge(p.site,q[0]),fed=wall-q[2]
 if(fed<=0)return lift?p.rigid(x,HEIGHT+lift,w):q
 const h=smooth(fed/.46)
 const r=.551+.012*x+.008*abs(x-.19)-.014*abs(x+.74)
 const rise=r+.062+.022*sin(3.47*x+.84)
 const d=max(0,fed-rise),taper=.0118
 const theta=2*d/(r+sqrt(max(.056,r*r-2*taper*d)))
 const curl=smooth(d/.49)
 const wrinkle=(.022*abs(sin(w*4.78+1.12*x))-.024+.013*abs(cos(w*6.87-3.08*x)))*h
 const radius=r-taper*theta+curl*(wrinkle+.012*sin(3*theta+1.29*x)+.008*sin(5*theta))
 const flare=.026*sin(4*x+3.64*w)+.033*sin(6.2*w+1.7*x)
 const bend=smooth(fed/.095)
 const Y=q[1]+min(rise,fed)+(radius-lift*bend)*sin(theta)+.61*wrinkle+lift*(1-bend)
 const Z=wall+max(0,r-(radius-lift*bend)*cos(theta)+h*(.026+.56*wrinkle))
 const X=q[0]+h*(flare+.049*x)
 return [X,Y,max(edge(p.site,X),Z)]
}
function lower(p,x,w,t){
 const ripped=smooth((.27-p.rigid(x,3.506,w)[2])/.52)
 const pos=p.rigid(x,mix(3.212,mix(3.506,tear(x,w),ripped),t),w)
 const feed=-pos[2]
 const dent=smooth((feed+.23)/.56)*t
 pos[0]+=Math.sign(x)*dent*(.079+.043*sin(10.93*w)+.02*sin(41.77*w))
 pos[1]-=dent*(.033+.025*sin(8.35*w))
 return pos
}
// The top side panels tear on the rivet line. Their free edges splay
// out and trail the rolled skin. The lower side stays fixed to the box.
export function flap(p,x,w,t,thickness=0){
 const a=lower(p,x,w,1),b=metal(p,x,w)
 const side=Math.sign(x),fed=edge(p.site,a[0])-a[2]
 const turn=smooth((fed+.06)/.5)
 const rag=.052*sin(x*3.91+w*19.21)+.031*cos(w*31.42+4.7*x)
 const r=.235+.077*sin(6.3*w+x)+rag
 const theta=max(0,fed-.67)*1.881
 const loose=[b[0]+side*r,b[1]-.311*sin(theta+.42)-.71*rag,b[2]+.073+.213*cos(theta)+.037*sin(w*8.84)]
 const v=blend(blend(a,loose,turn),b,t)
 const fold=Math.sin(PI*t)*turn
 v[0]+=side*(thickness+fold*(.098*abs(sin(6.94*w))+.046*sin(23.35*w)))
 v[1]+=fold*(.06*sin(15*w+x)+rag)
 v[2]=max(v[2]+fold*.088,edge(p.site,v[0]))
 return v
}

// A dynamic, regularly sampled surface keeps real creases and normals
// under grazing light. Neither the cab nor the livery gets UV-stretched.
export function rollingBox(root){
 const pieces=[]
 const finish=(hex,metalness=.28,roughness=.51)=>new T.MeshStandardMaterial({
  color:hex,side:T.DoubleSide,metalness,roughness,flatShading:true,vertexColors:true})
 const white=finish(0xe0dfd6,.1),aluminum=finish(0xb4b9b6,.58,.29)
 const rim=finish(0xe1e4df,.39,.31),underside=finish(0x676a68,.51)
 const shadow=finish(0x565b5a,.36),amber=finish(0xe57919,.26)
 // The top of the roof is white, the underside is bare aluminum. The
 // strike exposes the lining and the channel flanges one bay at a time.
 const skin=finish(0xdadfdc,.43,.37)
 skin.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(!gl_FrontFacing)diffuseColor.rgb*=vec3(.55,.59,.62);
  `)
 }
 function mesh(name,n,m,material,point){
  const geo=new T.BufferGeometry(),faces=[]
  const a=new T.BufferAttribute(new Float32Array((n+1)*(m+1)*3),3).setUsage(T.DynamicDrawUsage)
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const k=j*(n+1)+i
   faces.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)
  }
  const occlusion=new T.BufferAttribute(new Float32Array(a.array.length),3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',a);geo.setAttribute('color',occlusion);geo.setIndex(faces)
  const obj=new T.Mesh(geo,material)
  obj.name=name;obj.frustumCulled=false;obj.castShadow=obj.receiveShadow=true
  root.add(obj)
  pieces.push(p=>{
   let k=0
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const v=point(p,i/n,j/m)
    a.setXYZ(k,v[0],v[1],v[2])
    const contact=1-smooth((v[2]+.22)/.88)
    const under=1-smooth((v[1]-4.03)/.5)
    const light=1-.37*contact-.314*under*smooth((p.run+.17)/1.8)*(1-smooth(v[2]/1.53))
    occlusion.setXYZ(k++,light,light,light)
   }
   a.needsUpdate=occlusion.needsUpdate=true
  })
 }
 const along=t=>FRONT+t*width,across=t=>HALF*(2*t-1)
 mesh('Rolled aluminum skin',30,232,skin,(p,u,v)=>metal(p,across(u),along(v)))
 for(let j=0;j<13;j++){
  const at=FRONT+.257+j*.69
  mesh('Roof bow '+j,30,2,aluminum,(p,u,v)=>metal(p,across(u),at+.053*(v-.5),.014+.011*sin(v*PI)))
  mesh('Roof bow web',30,4,shadow,(p,u,v)=>metal(p,across(u),at+.073*(v-.5),-.006-.043*sin(v*PI)))
  mesh('Roof bow return',30,3,aluminum,(p,u,v)=>metal(p,across(u),at+.061*(v-.5),-.052))
 }
 for(let s of [-1,1]){
  const x=s*HALF
  mesh('Side wall',174,3,white,(p,u,v)=>lower(p,x,along(u),v))
  mesh('Exposed tear',196,1,underside,(p,u,v)=>{
   const a=lower(p,x,along(u),1)
   a[0]-=s*.046*v
   a[1]+=.005
   return a
  })
  mesh('Folded side panel',214,7,white,(p,u,v)=>flap(p,x,along(u),v))
  mesh('Torn inner lip',214,1,shadow,(p,u,v)=>flap(p,x,along(u),v*.024*smooth((.22-p.rigid(x,3.5,along(u))[2])/.47),.003))
  mesh('Bent upper rail',214,4,aluminum,(p,u,v)=>flap(p,x,along(u),.807+.193*v,.041+.009*sin(v*PI)))
  mesh('Hem',214,1,rim,(p,u,v)=>flap(p,x,along(u),.956+.043*v,.054))
  mesh('Rail flange',214,1,aluminum,(p,u,v)=>flap(p,x,along(u),.99,.05*v))
  for(let i=0;i<9;i++){
   const w=i?FRONT+.44+i*.949:FRONT+.081
   mesh('Side post',2,12,aluminum,(p,u,v)=>flap(p,x,w+.036*(u-.5),v,.008+.009*sin(u*PI)))
   mesh('Lower post',2,3,aluminum,(p,u,v)=>{
    const a=lower(p,x,w+.036*(u-.5),v)
    a[0]+=s*(.008+.009*sin(u*PI))
    return a
   })
   if(i%2===0)mesh('Reflector',4,2,amber,(p,u,v)=>flap(p,x,w+.13*(u-.5),.85+.079*v,.053))
  }
 }
 // The long roadside extrusion parts from the sheet at the third
 // upright. Feed the unsupported end around a dogleg while its tail
 // stays riveted to the truck. It swings under gravity as the cab stops.
 const channel=(p,u,v)=>{
  const w=mix(FRONT+3.704,BACK,u)
  const q=p.rigid(-HALF-.037-.036*v,HEIGHT-.142,w)
  const d=max(0,-q[2])
  if(!d)return q
  const fall=max(0,p.time-.219)
  const sag=1.33-1.1*cos(7.7*fall)*Math.exp(-2.63*fall)
  const ds=d/28
  q[2]=0
  // Accumulating unit tangents conserves metal length through both
  // sharp corners instead of stretching the free end to a target.
  for(let j=0;j<28;j++){
   const t=ds*(j+.5)
   const kink=smooth((t-.73)/.21)-smooth((t-1.52)/.13)
   const tilt=sag*smooth(t/.56)+.226*kink
   const yaw=.21+1.18*Math.exp(-3.54*t)+.47*kink+.13*sin(5.37*t+.16)
   q[0]-=ds*cos(tilt)*sin(yaw)
   q[1]-=ds*sin(tilt)
   q[2]+=ds*cos(tilt)*cos(yaw)
  }
  q[2]=max(.004,q[2])
  return q
 }
 const channelEdge=(p,u,v)=>{
  const a=channel(p,u,0)
  const d=max(0,-p.rigid(-HALF,HEIGHT,mix(FRONT+3.704,BACK,u))[2])
  const twist=.64*d+.53*sin(4*d)
  a[0]-=.076*v*sin(twist)
  a[1]-=.076*v*cos(twist)
  return a
 }
 mesh('Split channel',139,2,aluminum,channelEdge)
 mesh('Split channel top',139,2,rim,channel)
 mesh('Split channel return',139,2,shadow,(p,u,v)=>{
  const a=channelEdge(p,u,1)
  a[0]-=.031*v
  return a
 })
 mesh('Header wall',28,3,white,(p,u,v)=>lower(p,across(u),FRONT+.009,v))
 const header=(p,x,t)=>{
  const a=metal(p,x,FRONT)
  const h=smooth(-p.rigid(x,HEIGHT,FRONT)[2]/.61)
  const base=lower(p,x,FRONT,1)
  const bound=edge(p.site,a[0])
  const b=metal(p,x,FRONT-.586*(1-t))
  const pt=blend(blend(base,a,t),b,h)
  pt[2]+=.175*sin(h*PI)*sin(t*PI)
  pt[2]=max(pt[2],bound)
  return pt
 }
 mesh('Buckling header',36,8,white,(p,u,v)=>header(p,across(u),v))
 mesh('Folded header molding',36,2,aluminum,(p,u,v)=>{
  const a=header(p,across(u),.81+.19*v)
  a[2]-=min(.016,max(0,a[2]))
  return a
 })
 for(let j=-2;j<=2;j++){
  const w=j*(abs(j)===2?.557:.194)
  mesh('Cabover lens',4,2,amber,(p,u,v)=>{
   const a=header(p,w+.12*(u-.5),.776+.097*v)
   a[2]-=min(.025,max(0,a[2]))
   return a
  })
 }
 mesh('Rear extension',12,2,white,(p,u,v)=>p.rigid(across(u),mix(3.224,HEIGHT,v),BACK))
 return p=>{for(const update of pieces)update(p)}
}
