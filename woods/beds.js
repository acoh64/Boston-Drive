import * as T from 'three'
import {nearby} from '../nearby.js'
import {air} from '../atmosphere.js'
import {press} from '../traffic/press.js'
import {staticGeometry} from '../staticBuffers.js'

const {sin,cos,max,PI,hypot}=Math
const border=0x928779,iron=0x323637,edge=0x504d44
const earth=[0x7a5842,1],grate=[0x474948,2]
function plan(style){
 const {pipe,block,sheet,finish}=press(false)
 const dark=style===1
 block(0,-.059,0,1.994,.118,1.994,edge)
 // Vertical returns and narrow perimeter lip.
 for(const s of [-1,1]){
  block(.958*s,.006,0,.084,.021,2,dark?iron:border)
  block(0,.006,.96*s,1.844,.021,.078,dark?iron:border)
  block(.91*s,.004,0,.019,.014,1.827,iron)
  block(0,.004,.906*s,1.827,.014,.019,iron)
 }
 sheet(14,14,(u,v)=>{
  const x=u*1.822-.911,z=.911-1.822*v
  const h=(1-max(x*x,z*z))*(.034+.011*cos(31*u)*sin(23*v))
  return [x,dark?.003:.002+h,z]
 },earth)
 if(style===1){
  // Two half grates, perforated slots and a pair of concentric cast rings.
  for(const s of [-1,1]){
   for(const v of [-.911,.911])for(const u of [.294,.726]){
    pipe([s*u,.009,v],[s*u,.025,v],.032,iron,7)
   }
  }
  for(let i=0;i<4;i++){
   const a=i*PI*.5
   const ray=(t,r,y)=>[r*cos(a+t*PI*.5),y,r*sin(a+t*PI*.5)]
   sheet(9,1,(t,k)=>{
    const r=.497*(1-k)+k*.917/max(Math.abs(cos(t*PI*.5)),Math.abs(sin(t*PI*.5)))
    return ray(t,r,.018)
   },grate)
   for(const r of [.488,.556]){
    for(let j=0;j<8;j++)pipe(ray(j/8,r,.015),ray((j+1)/8,r,.015),.021,iron,4,.021,false)
   }
   pipe(ray(0,.506,.021),ray(0,.91,.021),.016,0x252828,4,.016,false)
  }
 }
 if(style===2){
  for(const s of [-1,1])for(const r of [-1,1]){
   const u=s*.884,z=r*.883
   block(u,.199,z,.033,.384,.039,iron)
   block(u,.372,z,.053,.064,.065,edge)
   block(u,.415,z,.037,.045,.049,iron)
   block(u,.055,z,.061,.113,.082,iron)
  }
  for(const s of [-1,1]){
   for(const y of [.092,.364]){
    block(.884*s,y,0,.03,.024,1.796,iron)
    block(0,y,.883*s,1.796,.029,.034,iron)
   }
   for(let i=1;i<9;i++){
    const t=-.884+.221*i
    block(t,.226,.884*s,.021,.263,.026,iron)
    block(s*.884,.226,t,.018,.263,.024,iron)
   }
  }
 }
 const geo=finish()
 const c=geo.getAttribute('color'),col=new Float32Array(c.count*3),code=new Float32Array(c.count)
 for(let i=0;i<c.count;i++){
  col[i*3]=c.getX(i);col[i*3+1]=c.getY(i);col[i*3+2]=c.getZ(i);code[i]=c.getW(i)
 }
 geo.setAttribute('color',new T.BufferAttribute(col,3))
 geo.setAttribute('bed',new T.BufferAttribute(code,1))
 return geo
}

function mulch(){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'urban tree pits'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,air)
  const pass='varying vec3 rootPit;\n'
  s.vertexShader=pass+'attribute float bed;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   rootPit=vec3(position.xz,bed);`)
  s.fragmentShader=pass+'uniform sampler2D bdNoise;uniform float bdSnow,bdRain;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 a=rootPit.xy;
    vec3 soil=texture2D(bdNoise,a*.174).rgb;
    vec3 n=texture2D(bdNoise,a*vec2(.063,.29)).rgb;
    float rad=length(a);
    float cover=.12;
    if(rootPit.z>1.5){
     vec2 p=abs(a);
     float d=max(p.x,p.y);
     float v=p.x>p.y?p.y:p.x;
     vec2 slot=vec2(fract(v*13.)-.5,(d-.706)*3.13);
     float cut=smoothstep(-.14,.11,.28-length(vec2(slot.x,max(0.,abs(slot.y)-.249))));
     float metal=1.-.91*cut*smoothstep(.47,.67,rad)*(1.-smoothstep(.822,.95,d));
     diffuseColor.rgb*=metal*(.796+.425*soil.b);
    }else if(rootPit.z>.5){
     float root=smoothstep(.206,.574,rad);
     float rim=smoothstep(.013,.19,.935-max(abs(a.x),abs(a.y)));
     diffuseColor.rgb*=mix(.223,1.,root)*mix(.337,1.,rim)*(.4+n.x*.765+.348*soil.b);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.324,.186,.06),step(.936,n.y)*soil.r);
     cover=.724+.27*soil.r;
    }else diffuseColor.rgb*=.78+.332*soil.r;
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.-bdRain*.344),vec3(.67,.73,.825),bdSnow*cover);
   `)
 }
 return mat
}

export function treeBeds(scene,g){
 const count=196
 const mat=mulch()
 const beds=[0,1,2].map((i)=>{
  const m=new T.InstancedMesh(staticGeometry(plan(i)),mat,count)
  m.name=['Mulched tree wells','Cast grates','Wrought tree guards'][i]
  m.frustumCulled=false;m.castShadow=i===2;m.receiveShadow=true
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.matrixAutoUpdate=false;m.count=0
  scene.add(m)
  return m
 })
 const matrix=new T.Matrix4()
 const {grid,trees}=g.grove
 for(const p of trees){
  if(!p.well)continue
  const {x,z,r,seed,well}=p
  const backBay=x> -1341&&x<847&&z<868&&z> -816
  const guard=backBay&&well>.549&&seed>.51&&z<629&&[-.916,0,.916].every(d=>{
   const X=x+d*cos(p.a)+(well+.831)*sin(p.a)
   const Z=z-d*sin(p.a)+(well+.831)*cos(p.a)
   return !g.solids.contains(X,Z)&&!g.onRoad(X,Z,.096)
  })
  const downtown=(x> -1624&&x<2261&&z<1173&&z> -1588)||x< -2000&&z< -1222&&z> -2257
  const grated=!guard&&r<well*.292&&seed<(downtown?.337:.049)
  p.bed=guard?2:grated?1:0
  if(guard)p.guard=true
 }
 function plant(p){
  const {x,z,a,well:w,bed:k}=p
  const u=cos(a),v=-sin(a),W=w*1.16
  const y=g.height(x,z)+(g.cambridge(x,z)?.056:.037)
  const dx=.5*(g.height(x+W*u,z+W*v)-g.height(x-W*u,z-W*v))
  const dz=.5*(g.height(x-w*v,z+w*u)-g.height(x+w*v,z-w*u))
  matrix.set(W*u,0,-w*v,x,dx,1,dz,y,W*v,0,w*u,z,0,0,0,1)
  const m=beds[k]
  if(m.count<count)m.setMatrixAt(m.count++,matrix)
 }
 const guards=nearby(trees.filter(p=>p.guard),8)
 const previous=g.pedBlocked
 g.pedBlocked=(x,z,b=.281)=>{
  for(const q of guards.within(x,z,b+1.344)){
   const dx=x-q.x,dz=z-q.z
   if(Math.abs(dx*cos(q.a)-dz*sin(q.a))<q.well*1.04+b&&Math.abs(dx*sin(q.a)+dz*cos(q.a))<q.well*.9+b)return true
  }
  return !!previous?.(x,z,b)
 }
 let X=Infinity,Z=Infinity
 function step(x,z){
  if(hypot(x-X,z-Z)<4.69)return
  X=x;Z=z
  for(const b of beds)b.count=0
  for(const p of grid.within(x,z,53))if(p.well)plant(p)
  for(const m of beds){
   m.visible=m.count>0
   if(!m.count)continue
   m.instanceMatrix.clearUpdateRanges()
   m.instanceMatrix.addUpdateRange(0,16*m.count)
   m.instanceMatrix.needsUpdate=true
  }
 }
 return {step,beds}
}
