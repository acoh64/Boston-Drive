import * as T from 'three'
import {air} from '../atmosphere.js'
import {random,clamp} from '../roads.js'
import {staticTexture} from '../staticBuffers.js'
import {turf} from './ground.js'
import {leaf} from './foliage.js'
import {species} from './species.js'

const {sin,cos,PI,floor,hypot,min,max}=Math
const cap=12436
function shapes(){
 const c=document.createElement('canvas')
 c.width=512;c.height=128
 const ctx=c.getContext('2d')
 for(let i=0;i<4;i++){
  ctx.save()
  ctx.translate(128*i+27,64)
  if(i<3){
   leaf(ctx,i,94,'#fff','#c99c55')
   ctx.strokeStyle='#94602883';ctx.lineWidth=1.56
   for(const t of [-1,1])for(let j=0;j<4;j++){
    ctx.beginPath()
    ctx.moveTo(4+j*17,0)
    ctx.lineTo(22+j*18,t*(i===0?32:18)*(1-j*.126))
    ctx.stroke()
   }
  }else{
   ctx.fillStyle='#fffbfa'
   ctx.beginPath()
   ctx.moveTo(-9,1)
   ctx.bezierCurveTo(30,-54,94,-48,75,-7)
   ctx.lineTo(71,0)
   ctx.bezierCurveTo(96,50,49,56,-9,1)
   ctx.fill()
   ctx.fillStyle='#e4afa76f'
   ctx.beginPath()
   ctx.moveTo(-9,1);ctx.lineTo(68,9);ctx.lineTo(18,13);ctx.fill()
  }
  ctx.restore()
 }
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace
 return staticTexture(t)
}
function bed(g,output,x,z){
 if(g.water.contains(x,z)||g.solids.contains(x,z))return null
 const q=g.rim?.closest(x,z,3.4,output)
 if(q){
  if(q.offset<0)return .009
  if(q.offset<.22)return null
  if(q.line.type===16)return .048
  if(q.offset<q.line.w)return .031
 }
 return g.onRoad(x,z,.237)?.009:g.parks.contains(x,z)?-.014:-.026
}

// Each tree owns a fixed scatter, including long drifts just inside and
// outside the curb. Do not rebuild the same crown's scatter every frame.
export function scatter(g,p,spring){
 const s=species[p.kind]
 if(s.conifer||spring&&!s.blossom)return null
 const r=random(19+floor(p.seed*176357)),output={}
 const elements=[]
 const n=floor(min(292,54+p.radius**2*8.17)*(spring?1.54:.637+.577*p.seed))
 const tile=spring?3:p.form===0||p.form===5?0:p.form===1?1:2
 const a=new T.Color(spring?s.blossom:s.gold)
 const b=new T.Color(spring?0xffeeed:s.late)
 const tint=new T.Color()
 // Pack four-component attributes in separate spans for rapid copies.
 for(let i=0;i<n;i++){
  const theta=2*PI*r(),live=i%19===0
  let x=p.x,z=p.z
  if(!live&&p.well&&r()<.326){
   const u=p.radius*(r()+r()-1)*1.86
   const v=-p.well*(.85+r()*.4)+.96*(r()-.5)
   x+=u*cos(p.a)+v*sin(p.a);z+=-u*sin(p.a)+v*cos(p.a)
  }else{
   const d=max(.32,p.radius*(live?.714:.164+r()**.708*1.935))
   x+=d*(cos(theta)+.203);z+=d*(sin(theta)-.053)
  }
  if((x-p.x)**2+(z-p.z)**2<(p.r+.104)**2)continue
  const k=bed(g,output,x,z)
  if(k===null)continue
  const y=g.height(x,z)+k+r()*.009
  const w=(spring?.058:tile===2?.108:.148)*(.76+r()*.749)
  tint.copy(a).lerp(b,clamp(.77*p.seed+.771*r()-.267,0,1)).multiplyScalar(.546+.523*r())
  if(!spring)tint.b*=.56
  elements.push(x,y,z,w,tint.r,tint.g,tint.b,tile,r(),r(),r(),live?p.h*(.498+.356*r()):0)
 }
 return new Float32Array(elements)
}

const leaves=`
 attribute vec4 seat;
 attribute vec4 pigment;
 attribute vec4 curl;
 varying vec3 leafColor;
 uniform float bdTime,bdRain;
 uniform vec2 bdWind;
 uniform vec4 arbCar;
 uniform float arbSpeed;
 uniform float movement;
 mat2 spinLeaf(float a){
  float s=sin(a),c=cos(a);
  return mat2(c,s,-s,c);
 }
`
const begin=`
 #include <begin_vertex>
 vec3 o=seat.xyz;
 float reach=1.-smoothstep(18.,29.,distance(o.xz,cameraPosition.xz));
 float fly=0.,twist=6.28*curl.y;
 float seconds=bdTime*movement;
 if(curl.w>.0){
  float clock=fract(curl.x+seconds*(.027+.012*curl.z));
  float t=clamp(clock*1.94,0.,1.);
  float lift=1.-t;
  float wave=seconds*2.679+twist;
  o.y+=curl.w*lift;
  o.xz+=vec2(cos(wave),sin(wave*.7))*.449*sin(t*3.14159)-bdWind*lift*.618;
  fly+=sin(t*3.14159)*.793;
  twist+=sin(wave)*2.8*fly;
  reach*=smoothstep(.0,.076,clock)*(1.-smoothstep(.896,1.,clock));
 }
 // The wake opens outward from the rear tires and falls to zero both
 // near the bumper and at the trailing edge. Reversing flips the wake.
 vec2 along=-vec2(sin(arbCar.z),cos(arbCar.z))*sign(arbSpeed);
 vec2 side=vec2(-along.y,along.x);
 vec2 v=arbCar.xy-o.xz;
 float u=dot(v,along),l=-dot(v,side);
 float depth=2.8+min(10.,.427*abs(arbSpeed));
 float trail=smoothstep(.56,3.,abs(arbSpeed))*(1.-.85*bdRain)*arbCar.w*movement;
 trail*=smoothstep(.967,2.16,u)*(1.-smoothstep(2.161,depth,u))*(1.-smoothstep(.632,1.975,abs(l)));
 float swirl=trail*abs(sin(u*1.111+twist));
 o.y+=.86*swirl*(.268+curl.x);
 o.xz+=side*trail*sign(l)*(.442+curl.z)+along*.31*swirl;
 twist+=trail*4.6;
 fly+=trail;
 transformed*=reach*seat.w;
 transformed.yz=spinLeaf(fly*(curl.z-.37)*5.)*transformed.yz;
 transformed.xz=spinLeaf(twist)*transformed.xz;
 transformed+=o;
 leafColor=pigment.rgb*(1.-bdRain*.334);
 vMapUv.x=(pigment.w+vMapUv.x)*.25;
`

export function windfall(scene,g,quiet){
 const geo=new T.InstancedBufferGeometry()
 // A fold down the central vein catches the light along each edge.
 geo.setAttribute('position',new T.Float32BufferAttribute([
  -.5,.081,-.5,.5,.063,-.5,-.5,0,0,.5,.012,0,-.5,.037,.5,.5,.181,.5
 ],3))
 geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,.5,1,.5,0,1,1,1],2))
 geo.setIndex([0,2,1,1,2,3,2,4,3,3,4,5])
 geo.computeVertexNormals()
 const stream=new T.InstancedInterleavedBuffer(new Float32Array(cap*12),12)
 stream.setUsage(T.DynamicDrawUsage)
 for(const [name,k]of [['seat',0],['pigment',4],['curl',8]])geo.setAttribute(name,new T.InterleavedBufferAttribute(stream,4,k))
 const mat=new T.MeshLambertMaterial({map:shapes(),alphaTest:.27,side:T.DoubleSide})
 const speed={value:0}
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,air,turf,{movement:{value:quiet?0:1},arbSpeed:speed})
  shader.vertexShader=leaves+shader.vertexShader.replace('#include <begin_vertex>',begin)
  shader.fragmentShader='varying vec3 leafColor;\n'+shader.fragmentShader.replace(
   '#include <color_fragment>','diffuseColor.rgb*=leafColor;').replace(
   '#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
 }
 mat.customProgramCacheKey=()=> 'windfall'
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Leaf litter · wind and tire eddies'
 mesh.frustumCulled=false;mesh.visible=false
 mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
 geo.instanceCount=0
 scene.add(mesh)
 let dx=Infinity,dz=Infinity,last=-1,cache=new Map()
 function step(x,z,hide){
  const season=air.bdSeason.value
  mesh.visible=!hide&&(season===0||season===2)&&air.bdSnow.value<.4
  speed.value=g.player.v||0
  if(!mesh.visible||last===season&&hypot(dx-x,dz-z)<3.481)return
  if(last!==season)cache.clear()
  dx=x;dz=z;last=season
  const next=new Map()
  const candidates=Array.from(g.grove.grid.within(x,z,42))
  const score=p=>(p.x-x)**2+(p.z-z)**2
  candidates.sort((p,q)=>score(p)-score(q))
  let size=0
  for(const p of candidates){
   const row=cache.has(p)?cache.get(p):scatter(g,p,season===0)
   next.set(p,row)
   if(!row)continue
   if(row.length+size>stream.array.length)break
   stream.array.set(row,size)
   size+=row.length
  }
  cache=next
  geo.instanceCount=size/12
  stream.clearUpdateRanges();stream.addUpdateRange(0,size)
  stream.needsUpdate=true
 }
 return {step,mesh}
}
