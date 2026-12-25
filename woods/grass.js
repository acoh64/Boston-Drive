import * as T from 'three'
import {air} from '../atmosphere.js'
import {random} from '../roads.js'
import {staticGeometry} from '../staticBuffers.js'
import {windfall} from './litter.js'
import {groundField,turf,heightShader} from './ground.js'

const {PI,sin,cos,hypot,floor}=Math
const period=4
function blades(){
 const pos=[],normal=[],paint=[],bunch=[]
 const r=random(192421)
 function tip(x,z,X,Z,y,k,l,w,v){
  pos.push(X,y,Z)
  normal.push(w,.899,v)
  paint.push(l*.87,l,l*.839)
  bunch.push(x,z,k)
 }
 for(let i=0;i<654;i++){
  const u=period*r(),v=period*r(),a=PI*2*r()
  const h=.056+r()*.068
  const t=.72+.446*r()
  for(let j=0,n=i%4?3:6;j<n;j++){
   const x=u+(r()-.5)*.158,z=v+(r()-.5)*.158
   const phi=a+2.441*j
   const w=.008+.011*r(),c=cos(phi),s=sin(phi)
   const len=h*(.58+.53*r()),b=.02+.067*r()
   const k=.76+.426*r()
   tip(x,z,x-w*c,z-w*s,-.006,0,t*.633*k,-s*.427,c*.427)
   tip(x,z,x+w*c,z+w*s,-.006,0,t*.68*k,-s*.427,c*.427)
   tip(x,z,x-s*b,z+c*b,len,1,t*1.628*k,-s*.568,c*.568)
  }
 }
 const geo=new T.BufferGeometry()
 for(const [name,data]of [['position',pos],['normal',normal],['color',paint],['clump',bunch]]){
  geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
 }
 return staticGeometry(geo)
}
const vertex=`
 #include <begin_vertex>
 vec2 center=instanceMatrix[3].xz+clump.xy;
 vec2 uvPlot=(center-arbPatch.xy)*arbPatch.z;
 float d=distance(center,cameraPosition.xz);
 vec3 bed=texture2D(arbMap,uvPlot).rgb;
 float reach=(1.-smoothstep(10.,19.,d))*smoothstep(.47,.964,bed.r);
 vec3 patch0=texture2D(bdNoise,center*.0067).rgb;
 float growth=(.735+.413*patch0.g+.157*patch0.b);
 float gust=dot(center,vec2(.745,.634))+bdTime*2.;
 float wave=cos(gust)+.384*sin(2.37*gust+.127*bdTime);
 float wind=wave*.009*clump.z*growth;
 transformed.xz+=bdWind*wind;
 float brush=length(center-arbCar.xy);
 float tire=(1.-smoothstep(.76,1.721,brush))*step(.5,arbCar.w);
 transformed.y*=reach*growth*(1.-.825*tire);
 transformed.y+=landHeight(center)-.054;
 if(reach<.018)transformed=vec3(clump.x,landHeight(center)-.15,clump.y);
 vec3 color0=bdSeason<.5?vec3(.139,.31,.05):bdSeason<1.5?vec3(.121,.236,.051):
  bdSeason<2.5?vec3(.16,.201,.052):vec3(.22,.165,.071);
 float dry=smoothstep(.62,.932,patch0.b*.784+.215*patch0.r);
 vColor*=bed.g*mix(color0,vec3(.287,.244,.092),dry);
 if(bdSeason>1.5&&bdSeason<2.5)vColor*=1.-.241*bed.b;
`
function lawn(){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.customProgramCacheKey=()=> 'new england lawn'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,turf,air)
  s.vertexShader=heightShader+`
   attribute vec3 clump;
   uniform float bdTime,bdSeason;
   uniform vec4 arbCar;
   uniform vec2 bdWind;
   uniform sampler2D bdNoise,arbMap;
   `+s.vertexShader.replace('#include <begin_vertex>',vertex)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal*=faceDirection;
  `)
 }
 return m
}
export function grass(scene,g,data,quiet=false){
 const leaves=windfall(scene,g,quiet)
 const mask=groundField(g,data)
 const geom=blades(),mat=lawn()
 const show=new T.InstancedMesh(geom,mat,192)
 show.name='Grass · blades and low clumps'
 show.frustumCulled=false;show.matrixAutoUpdate=false
 show.receiveShadow=true;show.visible=false;show.count=0
 show.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(show)
 const matrix=new T.Matrix4()
 let lastX=Infinity,lastZ=Infinity
 function step(x,z,hide){
  mask.step(x,z)
  leaves.step(x,z,hide)
  const p=g.player
  turf.arbCar.value.set(p.x||0,p.z||0,p.yaw||0,g.aboard||g.under||g.over?0:1)
  show.visible=mask.lawns&&!hide&&air.bdSnow.value<.5
  if(!show.visible||hypot(x-lastX,z-lastZ)<2.714)return
  lastX=x;lastZ=z
  const i=floor(x/period),j=floor(z/period)
  let n=0
  for(let s=i-6;s<=i+6;s++)for(let t=j-6;t<=j+6;t++){
   const h=s*period,k=t*period
   if(hypot(h+period/2-x,k+period/2-z)>24.839)continue
   show.setMatrixAt(n++,matrix.makeTranslation(h,0,k))
  }
  const a=show.instanceMatrix
  a.clearUpdateRanges();a.addUpdateRange(0,n*16);a.needsUpdate=true;show.count=n
 }
 return {mask,show,step,leaves}
}
