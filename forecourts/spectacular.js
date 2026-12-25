// 1933 Shell Oil “Spectacular”, relocated to Magazine Street in 1944.
// Cambridge Historical Commission survey, section II. Four tapering
// open-web trusses support 29'9" crossbars. The shape is empty between
// channels, so sky and structure show through the illuminated display.
import * as T from 'three'
import {batch} from '../architectural.js'
import {nightMix} from '../nightState.js'
import {staticGeometry} from '../staticBuffers.js'

const {PI,sin,cos,abs,max,min,hypot,ceil,round}=Math
const steel=0x4d5558,galvanized=0x92918b
const anchor=[-3243,-311],span=[-4.534,-1.505,1.505,4.534]
const front=.79,rear=-1.26
export function supports(post){
 for(const x of span)for(const y of [front,rear])post(anchor[0]+y,anchor[1]-x,.34)
}
function frame(B,g){
 const floor=g.height(...anchor)
 const f=B.frame(...anchor,0,-1,floor)
 const levels=[.47,2.93,5.43,7.87,10.33,12.7,14.88,16.71,18.27]
 const back=y=>rear+1.52*y/18.27
 for(const x of span){
  const end=abs(x)>3?16.71:18.27
  for(const z of [rear,front]){
   const local=g.height(anchor[0]+z,anchor[1]-x)-floor
   f.block(x,local-.24,z,.548,.627-local,.578,0xa8a39b,4)
   f.block(x,.346,z,.375,.167,.42,steel)
  }
  f.block(x,.414,front,.079,end-.367,.074,steel)
  f.beam([x,.426,rear],[x,end,back(end)],.052,steel,4)
  for(let j=1;j<levels.length;j++){
   const y=levels[j-1],h=levels[j]
   if(h>end)break
   f.beam([x,y,back(y)],[x,h,front],.036,steel,4)
   f.beam([x,h,back(h)],[x,y,front],.036,galvanized,4)
   f.beam([x,h,front],[x,h,back(h)],.04,steel,4)
   f.block(x,h-.086,front,.176,.171,.087,steel)
  }
 }
 for(let j=1;j<levels.length;j++){
  const y=levels[j]
  for(const d of [front,back(y)])f.block(0,y-.027,d,y>17?6.63:9.14,.068,.064,steel)
  if(j>1&&j<8)for(let k=1;k<span.length;k++){
   const a=span[k-1],b=span[k]
   f.beam([a,levels[j-1],front],[b,y,front],.031,steel,4)
   if(j<5)f.beam([b,levels[j-1],front],[a,y,front],.032,steel,4)
  }
 }
 f.block(.01,9.956,.487,9.292,.094,1.128,steel)
 f.block(-1.061,10.058,.467,.563,.872,.387,0x737982)
 // Outer arms, top cross stays and the service ladder.
 for(const s of [-1,1]){
  f.beam([4.53*s,12.698,front],[6.286*s,15.638,front],.043,steel,4)
  f.beam([4.53*s,16.709,front],[3.126*s,19.479,front],.042,steel,4)
  f.beam([1.505*s,18.266,front],[1.189*s,20.272,front],.041,steel,4)
 }
 for(const [y,w]of [[10.34,5.11],[13.11,10.82],[15.64,12.48],[17.47,10.96],[19.36,6.39]])f.block(0,y,.921,w,.063,.083,galvanized)
 for(const x of [1.061,1.487])f.beam([x,1.492,back(1.492)],[x,9.974,back(9.974)],.027,steel,5)
 for(let j=0;j<26;j++){
  const y=1.56+j*.316
  f.block(1.274,y,back(y),.419,.033,.037,galvanized)
 }
 return f
}
function signMaterial(phase){
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'Cambridge shell channels v1'
 mat.onBeforeCompile=s=>{
  s.uniforms.shellPhase=phase
  s.uniforms.shellNight=nightMix
  s.vertexShader='attribute float finishId;varying float currentAt;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   currentAt=finishId*.05;
  `)
  s.fragmentShader='varying float currentAt;uniform float shellPhase,shellNight;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float ramp=smoothstep(currentAt-.034,currentAt+.034,shellPhase);
   float blink=1.-smoothstep(9.0,9.08,shellPhase)+smoothstep(9.30,9.4,shellPhase);
   float live=mix(.063,2.28,ramp*blink);
   diffuseColor.rgb*=mix(1.,live,shellNight);
  `)
 }
 return mat
}

function raceways(B,light,f){
 const red=0xd21a22,yellow=0xefa820
 // Tube and bulb vertices carry their individual switch-on times. One
 // uniform drives the entire three-part sequence, even when stationary.
 const timer=(y,phase)=>phase===0?0:round(20*((phase===1?.36:7)+max(0,min(1,(y-10.23)/10.49))*(phase===1?6.64:2)))
 function strip(from,to,w,depth,tone,phase,offset=0){
  const [x,y]=from,[X,Y]=to
  const L=hypot(X-x,Y-y)
  if(L<.001)return
  const u=(y-Y)/L,v=(X-x)/L
  const point=(i,s)=>f.p(x+(X-x)*i+u*(offset+s),y+(Y-y)*i+v*(offset+s),depth)
  const corners=(a,b,r)=>[point(a,-r),point(b,-r),point(b,r),point(a,r)]
  if(phase==null){
   B.poly(corners(-.008/L,1+.008/L,w*.5),tone)
   return
  }
  const n=max(1,ceil(L/(phase?.164:.328)))
  for(let i=0;i<n;i++){
   const c=(i+.5)/n
   const time=timer(y+(Y-y)*c,phase)
   light.poly(corners(i/n,(i+1)/n,w*.5),tone,time)
   if(phase){
    const z=depth+.016,r=min(.041,L/n*.39),a=x+(X-x)*c,b=y+(Y-y)*c
    light.poly([f.p(a-r,b-r,z),f.p(a+r,b-r,z),f.p(a+r,b+r,z),f.p(a-r,b+r,z)],0xffdb54,time)
   }
  }
 }
 function path(points,phase){
  for(let j=1;j<points.length;j++){
   const A=points[j-1],D=points[j]
   if(phase===0){
    strip(A,D,.372,1.327,red,null)
    for(const s of [-1,1])strip(A,D,.082,1.365,0xff3124,0,s*.127)
   }else{
    const w=phase===1?.186:.122
    strip(A,D,w,1.176,yellow,null)
    strip(A,D,w*.676,1.205,0xfbb629,phase)
   }
  }
 }
 const rim=[]
 for(let k=0;k<=14;k++){
  const a=PI*(k/14-.5)
  rim.push([6.294*sin(a),14.657+5.821*cos(a)])
 }
 const left=[[-.03,10.227],[-.293,10.414],[-2.417,10.414],[-2.966,10.724],[-3.507,11.537],[-4.631,12.464],[-5.731,13.654],rim[0]]
 path(left,1)
 path(left.map(([x,y])=>[-x,y]),1)
 for(let j=0;j<14;j++){
  const [x,y]=rim[j],[X,Y]=rim[j+1]
  const arc=[]
  for(let k=0;k<=7;k++){
   const t=k/7,r=.248*sin(t*PI),a=PI*((j+t)/14-.5)
   arc.push([x+(X-x)*t+r*sin(a),y+(Y-y)*t+r*cos(a)])
  }
  path(arc,1)
 }
 for(let j=1;j<=13;j++){
  const [x,y]=rim[j],a=(j-7)*.288
  const b=(h)=>a+(x-a)*(h-10.417)/(y-10.417)
  const low=13.412,high=16.193
  path([[a,10.417],[b(low),low]],2)
  if(y>high)path([[b(high),high],[x,y]],2)
 }
 // Wide red steel letters with glowing twin outlines. No opaque
 // background between the letterforms or in the gaps beside them.
 const glyphs=[
  [[1.47,1.987],[1.316,2.191],[1.017,2.27],[.39,2.27],[.127,2.156],[.04,1.857],[.04,1.564],[.211,1.346],[1.19,1.059],[1.453,.884],[1.485,.43],[1.324,.152],[1.02,.062],[.387,.062],[.125,.166],[.032,.387]],
  [[0,0],[0,2.31]],[[0,1.131],[1.474,1.131]],[[1.474,0],[1.474,2.31]],
  [[1.45,2.214],[0,2.214],[0,.112],[1.45,.112]],[[0,1.163],[1.214,1.163]],
  [[0,2.307],[0,.115],[1.425,.115]],[[0,2.307],[0,.115],[1.425,.115]]
 ]
 const origins=[-4.709,-2.661,-2.661,-2.661,-.635,-.635,1.277,3.177]
 glyphs.forEach((p,i)=>path(p.map(([x,y])=>[x+origins[i],y+13.631]),0))
}

export function spectacular(g,material,phase){
 const structure=batch(T,material),lit=batch(T,signMaterial(phase))
 const f=frame(structure,g)
 raceways(structure,lit,f)
 const group=new T.Group()
 group.name='Shell Spectacular | Magazine Street, 1933'
 const metal=structure.mesh('Galvanized truss and channels')
 const bulbs=lit.mesh('Phased amber bulbs and red neon')
 bulbs.castShadow=bulbs.receiveShadow=false
 staticGeometry(metal.geometry);staticGeometry(bulbs.geometry)
 group.add(metal,bulbs)
 return group
}
