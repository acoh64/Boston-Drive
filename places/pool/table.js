import * as T from 'three'
import {finish as M} from '../fitout.js'
import {ink,rect} from '../../panels.js'
import {batch} from '../../architectural.js'
import {staticTexture} from '../../staticBuffers.js'
import {bed,W,L,R,holes,spans} from './cloth.js'

export const tableX=-3.962,depth=15.837
export const ballColors=['#fff7e2','#ffc021','#1947af','#d62419','#803b8a','#f97417','#007343','#891e31','#13141a']
const {cos,sin,PI,min,max,abs,hypot}=Math
const chrome=0xc2beb2,graphite=0x282527,trim=0x19171d,teal=0x007c7a,slot=0x0c0b0d
const A=.686,B=1.221

// Pressed metal shell, flared legs, apron, ball return and coin slide.
export function table({B:batch,shadow,art},cx=tableX,d=depth){
 const f=batch.frame(cx,-d),top=bed+.056
 const panel=(points,col,t=0,shade=1)=>batch.poly(points.map(a=>f.p(...a)),col,t,null,shade)
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const leg=[
    [.023,.533,.982,.054],[.178,.473,.899,.066],[.354,.429,.846,.088],
    [.446,.427,.835,.087]
   ]
   for(let j=1;j<leg.length;j++){
    for(let i=0;i<8;i++){
     const k=(layer,n)=>{
      const [y,x,z,w]=leg[layer],a=PI*(.125+n*.25)
      return [x*s+w*cos(a),y,z*t+w*sin(a)]
     }
     panel([k(j-1,i),k(j-1,i+1),k(j,i+1),k(j,i)],0x474546,M.steel)
    }
   }
   f.lathe(.533*s,.982*t,[[.035,.004],[.043,.007],[.042,.024],[.029,.031]],trim,12)
   shadow(cx+.533*s,d-.982*t,.127,.127,.873,.091)
  }
  const end=batch.frame(cx,-d+s*1.146,s,0)
  end.block(0,.352,0,1.265,.391,.067,0x676562,M.steel)
  end.block(0,.336,-.009,1.266,.04,.068,0x363338)
  if(s<0){
   end.block(0,.451,.034,.581,.156,.018,trim)
   end.block(0,.466,.046,.547,.129,.016,slot)
   end.block(0,.648,.039,.382,.037,.021,slot)
   end.block(0,.633,.043,.369,.014,.019,chrome,M.chrome)
   end.block(0,.457,.061,.553,.018,.024,chrome,M.chrome)
   for(const side of [-1,1])end.block(side*.253,.462,.055,.04,.023,.026,slot)
  }else{
   end.block(0,.459,.039,.268,.216,.015,0x4a4846,M.steel)
   end.block(0,.466,.047,.261,.204,.008,0x676562,M.steel)
   end.beam([0,.608,.052],[0,.608,.058],.018,chrome,14)
   end.beam([0,.608,.058],[0,.608,.064],.009,slot,12)
   end.beam([0,.494,.052],[0,.494,.066],.06,trim,24)
   end.beam([0,.494,.066],[0,.494,.068],.05,slot,24)
   art.plate('Table · rules',248,61,(c,w,h)=>{
    rect(c,0,0,w,h,'#f4e8d7')
    ink(c,'FREE PLAY',124,31,43,227,'#34262b')
   })(end,-.314,.659,.042,.174,.041)
  }
  const side=batch.frame(cx+s*.609,-d,0,-s)
  side.block(0,.346,0,2.321,.401,.071,0x676561,M.steel)
  side.block(0,.339,.008,2.324,.027,.052,0x39373b)
  side.block(.29,.533,.042,1.216,.118,.014,graphite)
  side.block(.29,.551,.049,1.141,.085,.011,slot)
  side.block(.29,.581,.055,1.024,.046,.013,chrome,M.chrome)
  side.block(.29,.547,.055,1.155,.014,.015,0x86817c,M.steel)
  if(s>0){
   side.block(-.549,.404,.042,.287,.284,.019,trim)
   side.block(-.541,.472,.059,.22,.144,.026,slot)
   side.block(-.556,.511,.096,.111,.071,.079,chrome,M.chrome)
   for(const k of [-1,1]){
    side.block(-.557+k*.031,.55,.14,.017,.021,.062,0x373638,M.chrome)
    side.block(-.538+k*.077,.664,.052,.113,.017,.022,0xd6c6b0)
   }
  }
  for(let i=-5;i<=5;i++)side.beam([i*.205,.698,.034],[i*.205,.698,.041],.0065,chrome,7)
  for(const k of [-1,1]){
   const x=A*s,z=B*k
   f.block(x*.887,.356,z*.92,.077,.397,.099,0x414041,M.steel)
   f.block(x*.894,.692,z*.94,.12,.035,.13,chrome,M.chrome)
  }
 }
 f.block(0,.327,0,1.129,.415,2.179,0x302f2f)
 f.block(0,.708,0,1.306,.041,2.38,graphite)
 f.block(0,.735,0,1.332,.031,2.407,trim)
 shadow(cx,d,1.168,2.201,.825,.176)
 shadow(cx,d,1.307,2.246,.378,.445)
 // The nap darkens along the cloth-covered cushions.
 f.block(0,bed-.0156,0,2*W+.107,.0155,2*L+.105,0x053432)
 const xx=[-W-.049,-W,-W+.019,-W+.069,0,W-.069,W-.019,W,W+.049]
 const zz=[-L-.049,-L,-L+.019,-L+.069,-.089,0,.089,L-.069,L-.019,L,L+.049]
 for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
  const points=[[xx[i-1],bed,zz[j-1]],[xx[i],bed,zz[j-1]],[xx[i],bed,zz[j]],[xx[i-1],bed,zz[j]]]
  panel(points,0x008885,M.felt,points.map(([x,,z])=>max(.368,min(1,.54+min(W-abs(x),L-abs(z))*9.6))))
 }
 f.lathe(0,-W,[[0,bed+.0018],[.0114,bed+.0018],[.0114,bed+.0002]],0x1e2529,19)
 for(const {a,b,c,d:e,side} of spans){
  const corners=[a,b,c,e]
  function rim(i,out,y){
   const h=corners[i],k=i<2?b:c,s=Math.sign(k[side?0:1])
   const lift=side?W:L
   const x=side?(lift+out)*s:h[0],z=side?h[1]:(lift+out)*s
   return [x,y,z]
  }
  panel([rim(0,.053,top),rim(3,.053,top),rim(3,.155,top),rim(0,.155,top)],graphite,M.enamel)
  panel([rim(0,.155,top),rim(3,.155,top),rim(3,.155,bed-.019),rim(0,.155,bed-.019)],graphite,M.enamel)
  panel([rim(0,.048,top-.008),rim(3,.048,top-.008),rim(3,.056,top),rim(0,.056,top)],0x171820,M.enamel)
  for(let j=1;j<=3;j++){
   const p=corners[j-1],q=corners[j]
   for(const [y,y2,h,k] of [[bed,bed+.036,.008,0],[bed+.036,bed+.049,0,.017],[bed+.049,bed+.051,.017,.052]]){
    const at=(pt,h,z)=>[pt[0]+(side?Math.sign(pt[0])*h:0),z,pt[1]+(side?0:Math.sign(pt[1])*h)]
    panel([at(p,h,y),at(q,h,y),at(q,k,y2),at(p,k,y2)],j===2?teal:0x075b58,M.felt)
   }
  }
  for(let i=1;i<=3;i++){
   const [x,,z]=rim(1,.107,top)
   const X=side?x:W*(i*.5-1),Z=side?i*.5*W*Math.sign(z):z
   panel([[X-.0068,top+.0011,Z],[X,top+.0011,Z-.0084],[X+.0068,top+.0011,Z],[X,top+.0011,Z+.0084]],0xe9e4d2,M.enamel)
  }
 }
 for(const h of holes){
  const {x,z,r}=h,s=Math.sign(x),t=Math.sign(z)
  // Countersunk rubber liner and metal corner shelf, with a real opening.
  const n=48
  function ring(i,radius,y){
   const a=2*PI*i/n
   return [x+radius*cos(a),y,z+radius*sin(a)]
  }
  function edge(i,y,dist){
   const a=2*PI*i/n,u=cos(a),v=sin(a)
   const path=1/max(1e-6,abs(u)/(dist+(u*s>0?.033:0)),abs(v)/(dist+(v*t>0?.033:0)))
   return [x+u*min(dist*1.36,path),y,z+v*min(dist*1.36,path)]
  }
  for(let i=0;i<n;i++){
   const metal=(cos((i+.5)*2*PI/n)*s+sin((i+.5)*2*PI/n)*t)>(z?-.08:.14)
   panel([[x,bed+.002,z],ring(i,r+.001,bed+.002),ring(i+1,r+.001,bed+.002)],slot)
   if(metal)panel([ring(i,r,bed+.001),ring(i+1,r,bed+.001),ring(i+1,r+.006,top),ring(i,r+.006,top)],0x19181b)
   if(metal){
    panel([ring(i,r+.006,top),ring(i+1,r+.006,top),edge(i+1,top+.005,.1),edge(i,top+.005,.1)],chrome,M.chrome)
    panel([edge(i,top+.005,.1),edge(i+1,top+.005,.1),edge(i+1,bed-.033,.1),edge(i,bed-.033,.1)],0xa5a399,M.chrome)
   }
  }
 }
}

function labels(){
 const sheet=document.createElement('canvas')
 sheet.width=1024;sheet.height=512
 const c=sheet.getContext('2d')
 for(let i=0;i<16;i++){
  c.save();c.translate(256*(i%4),Math.floor(i/4)*128)
  const color=ballColors[i>8?i-8:i]
  rect(c,0,0,256,128,i>8?ballColors[0]:color)
  if(i>8)rect(c,0,36,256,56,color)
  if(i){
   for(const x of [64,192]){
    c.beginPath();c.arc(x,64,21,0,PI*2);c.fillStyle='#fffcf1';c.fill()
    ink(c,String(i),x,i===6||i===9?62:65,33,32,'#10101b','900 33px Arial')
    if(i===6||i===9)rect(c,x-6,76,12,2,'#14131b')
   }
  }
  c.restore()
 }
 const map=staticTexture(new T.CanvasTexture(sheet))
 map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 return map
}
const vertex=`
 attribute vec2 patchUV;
 varying vec2 at;
 varying vec3 N,toEye;
 void main(){
  at=patchUV+vec2(.004,.006)+vec2(.242,.238)*uv;
  vec4 p=instanceMatrix*vec4(position,1.);
  N=mat3(instanceMatrix)*normal;
  toEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-p.xyz;
  gl_Position=projectionMatrix*modelViewMatrix*p;
 }
`
const surface=`
 uniform sampler2D enamel;
 uniform samplerCube roomMap;
 uniform bool captured;
 varying vec2 at;
 varying vec3 N,toEye;
 void main(){
  vec3 n=normalize(N),v=normalize(toEye),r=reflect(-v,n);
  vec3 color=texture2D(enamel,at).rgb;
  float a=clamp(1.-dot(n,v),0.,1.);
  float l=.73+.37*n.y-.14*n.x+.15*n.z;
  color*=l*mix(.15,1.,smoothstep(-1.,-.23,n.y));
  color+=vec3(.001,.021,.017)*max(0.,-n.y);
  if(captured)color+=textureCube(roomMap,r,1.2).rgb*(.136+.249*pow(a,3.));
  vec3 spot=normalize(vec3(.51,.89,-.35));
  color+=vec3(1.4,1.18,.86)*pow(max(0.,dot(r,spot)),108.);
  color+=vec3(.67,.72,.86)*pow(max(0.,dot(r,normalize(vec3(-.5,.84,.29)))),137.);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`
function shadePlane(){
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=96
 const c=sheet.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'#02000afd');g.addColorStop(.43,'#030314cf')
 g.addColorStop(.62,'#0a0a214e');g.addColorStop(1,'#00000000')
 rect(c,0,0,96,96,g)
 const geo=new T.PlaneGeometry(R*3.961,R*3.961)
 geo.rotateX(-PI/2)
 return new T.InstancedMesh(geo,new T.MeshBasicMaterial({map:staticTexture(new T.CanvasTexture(sheet)),transparent:true,depthWrite:false}),16)
}
export function marbles(group,K){
 const geo=new T.SphereGeometry(R,26,16)
 const tile=[]
 for(let i=0;i<16;i++)tile.push((i%4)*.25,.75-Math.floor(i/4)*.25)
 geo.setAttribute('patchUV',new T.InstancedBufferAttribute(new Float32Array(tile),2))
 const map=labels()
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:surface,
  uniforms:{roomMap:K.uniforms.roomMap,captured:K.uniforms.captured,enamel:{value:map}}})
 mat.map=map
 const stones=new T.InstancedMesh(geo,mat,16),shadow=shadePlane()
 group.add(stones,shadow)
 shadow.name='Ball contact shadows';stones.name='Numbered phenolic resin'
 for(const mesh of [stones,shadow]){
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
 }
 const visual=Array.from({length:16},()=>new T.Object3D()),hidden=new T.Matrix4().makeScale(0,0,0)
 const matrix=new T.Matrix4(),axis=new T.Vector3()
 const rolled=new T.Quaternion()
 let previous=null
 function update(balls,dt=0){
  for(const b of balls){
   const k=b.id,o=visual[k]
   if(previous!==balls){
    o.rotation.set(1.436,.087,.097*sin(k*36.37))
    o.position.set(b.x,R,b.z)
   }
   if(b.out&&!b.slide){
    stones.setMatrixAt(k,hidden);shadow.setMatrixAt(k,hidden)
    continue
   }
   const dx=b.x-o.position.x,dz=b.z-o.position.z,s=hypot(dx,dz)
   if(s>.000001&&s<.443){
    axis.set(dz/s,0,-dx/s)
    o.quaternion.premultiply(rolled.setFromAxisAngle(axis,s/R))
   }
   if(b.spin)o.quaternion.premultiply(rolled.setFromAxisAngle(axis.set(0,1,0),b.spin*dt/R))
   if(b.out){
    b.slide=max(0,b.slide-dt)
    const k=1-b.slide/.195,t=1-(1-k)**3
    o.position.set(b.x+(b.pocketX-b.x)*t,R-.094*k*k,b.z+(b.pocketZ-b.z)*t)
   }else o.position.set(b.x,R,b.z)
   o.updateMatrix();stones.setMatrixAt(k,o.matrix)
   shadow.setMatrixAt(k,b.out?hidden:matrix.makeTranslation(b.x+.004,.00268,b.z-.0024))
  }
  shadow.instanceMatrix.needsUpdate=stones.instanceMatrix.needsUpdate=true;previous=balls
 }
 return update
}
function cueStick(){
 const B=batch(T,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
  emissive:0x251914,shininess:67,specular:0x575551}))
 const f=B.frame(0,0)
 f.lathe(0,0,[[0,0],[.0059,0],[.0064,.004],[.0064,.019,0xf1dfc6],
  [.0066,.034,0xddd3b5],[.0096,.638,0xeec588],[.00986,.724,0xffd996],[.01,.738,0x181719],
  [.01,.755,0xd8b170],[.011,.811,0x632411],[.012,.889,0x7b3017],[.0121,.912,0xe1c8a7],
  [.0123,.928,0x321e1b],[.0135,1.011,0x471b17],[.015,1.304,0x2c1d1c],[.015,1.341,0xe4bd75],
  [.0155,1.397,0x491518],[.0156,1.411,0xe5c282],[.0157,1.473,0x2d2023],[0,1.48,0x1a191f]],0x4179a5,16)
 const stick=B.mesh('Maple cue')
 stick.geometry.rotateX(PI/2-.069)
 stick.castShadow=stick.receiveShadow=false
 return stick
}
export function aids(group){
 const set=new T.Group()
 group.add(set)
 const cue=cueStick()
 set.add(cue)
 function part(geo,tint,alpha){
  const mat=new T.MeshBasicMaterial({color:tint,transparent:true,opacity:alpha,depthWrite:false,toneMapped:false})
  const m=new T.Mesh(geo,mat)
  m.renderOrder=4;set.add(m)
  return m
 }
 const stripe=(color,opacity,width=.0047)=>{
  const segment=part(new T.CylinderGeometry(width/2,width/2,1,7).rotateX(PI/2),color,opacity)
  return (a,b)=>{
   if(!b){segment.visible=false;return}
   segment.visible=true
   segment.scale.z=hypot(b.x-a.x,b.z-a.z)
   segment.position.set((a.x+b.x)*.5,.039,(a.z+b.z)*.5)
   segment.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)
  }
 }
 const line=stripe(0xfffffc,.91),kick=stripe(0xe5faff,.649),target=stripe(0xffcd4d,.926,.0068)
 const mark=part(new T.TorusGeometry(R,.00251,8,48),0xffffef,.936)
 const move=part(new T.TorusGeometry(R+.012,.0037,8,48),0x86fff5,.854)
 mark.rotation.x=move.rotation.x=PI/2
 const dot=part(new T.SphereGeometry(.0089,10,6),0xffdd7b,.99)
 function show(c,aim,ray,shotPower,spin,top,moving,legal,display=true){
  set.visible=true
  const x=sin(aim),z=-cos(aim)
  cue.rotation.y=-aim
  const pull=R+.014+shotPower*.319
  cue.position.set(c.x-pull*x+.013*spin*z,R+.003+.012*top+pull*.061,c.z-pull*z-.013*spin*x)
  move.visible=moving
  move.position.set(c.x,.007,c.z)
  mark.visible=dot.visible=false
  target();kick();line()
  if(!display||!ray)return
  function point(p,u,v,len){
   const limit=(a,b,c)=>b>1e-8?(c-a)/b:b< -1e-8?(-c-a)/b:1e4
   const d=min(len,limit(p.x,u,W),limit(p.z,v,L))
   return {x:p.x+u*d,z:p.z+v*d}
  }
  line(point(c,x,z,R),point(ray,x,z,-R*.785))
  const {nx,nz,ball}=ray
  const k=-(x*nx+z*nz)
  if(ball){
   mark.visible=dot.visible=true;dot.position.set(ball.x,.064,ball.z)
   dot.material.color.set(legal?0xffd447:0xff564c)
   mark.material.color.set(legal?0xfffff3:0xff5e63)
   mark.position.set(ray.x,.037,ray.z)
   target(point(ball,-nx,-nz,R),point(ball,-nx,-nz,.093+.774*k))
   const factor=k*(.972-top*.314)
   kick(ray,point(ray,x+factor*nx,z+factor*nz,.485))
  }else if(ray.rail)kick(ray,point(ray,x+2*k*nx,z+2*k*nz,.419))
 }
 set.visible=false
 return {show,hide(){set.visible=false}}
}
