import * as T from 'three'
import {nightMix} from '../../nightState.js'
import {batch,dice} from '../../architectural.js'
import {banks,courts} from './plan.js'

// A screen-space box filter keeps the painted 5 cm lines intact at a
// glancing angle. The surface and all the paint live on the same mesh.
const paint=`
 varying vec2 hardcourt;
 uniform float twilight;
 uniform sampler2D aggregate;
 float whiteStripe(float x,float width,float px){
  return max(0.,min(.5*px,x+.5*width)-max(-.5*px,x-.5*width))/px;
 }
 const float across[12]=float[12](`+courts.map(x=>x.toFixed(2)).join(',')+`);
`
const coats=`
 vec2 P=hardcourt;
 int court=clamp(int(floor((abs(P.x)-5.85)/14.65)),0,5);
 float X=across[P.x>0.?6+court:5-court];
 float x=abs(P.x-X),z=abs(P.y);
 vec2 pixel=max(fwidth(P),vec2(.001));
 float w=pixel.x,d=pixel.y;
 vec2 edge=1.-smoothstep(vec2(5.485,11.885)-pixel*.5,vec2(5.485,11.885)+pixel*.5,vec2(x,z));
 float blue=edge.x*edge.y;
 float boxEdge=1.-smoothstep(4.115-w*.5,4.115+w*.5,x);
 float Tline=1.-smoothstep(6.40-d*.5,6.40+d*.5,z);
 float service=max(whiteStripe(z-6.375,.05,d)*boxEdge,whiteStripe(x,.05,w)*Tline);
 float tramlines=max(whiteStripe(x-5.46,.05,w),whiteStripe(x-4.09,.05,w))*edge.y;
 float baseline=whiteStripe(z-11.84,.09,d)*edge.x;
 float notch=whiteStripe(x,.05,w)*whiteStripe(z-11.742,.116,d);
 float stripes=max(service,max(max(baseline,notch),tramlines));
 vec3 colorA=vec3(.238,.357,.18),colorB=vec3(.062,.198,.426);
 vec3 dust=vec3(texture2D(aggregate,P*.482).r,texture2D(aggregate,P*.022).r,texture2D(aggregate,P*2.47).r)-.5;
 float edgeShadow=1.-.41*smoothstep(16.98,18.41,z)-.163*smoothstep(92.85,95.72,abs(P.x));
 float wear=exp(-pow(abs(z-11.7)*.67,2.)-.038*x*x);
 float scatter=dot(dust,vec3(.66,.24,.59));
 vec3 coat=mix(colorA,colorB,blue)*(edgeShadow+.16*wear+scatter+.04*cos(X*2.7));
 float scuff=texture2D(aggregate,P*mat2(.5,.1,-.12,3.8)).r;
 coat=mix(coat,vec3(.878,.924,.923)*(1.+.6*scatter),stripes*(.975-.23*wear*scuff));
 float netOcclusion=exp(-z*3.58)*(1.-smoothstep(6.4,6.97,x));
 diffuseColor.rgb=coat*(1.-.28*netOcclusion);
`
const glow=`
 float uLum=.46+.274*exp(-pow(abs(abs(P.x)-52.)*.046,2.))+.097*cos(P.x*.131);
 outgoingLight+=twilight*(uLum+.067*P.y/17.)*diffuseColor.rgb*vec3(.936,.983,1.073);
 #include <opaque_fragment>
`
// Wire is integrated across the projected pixel as well. Thin filaments
// disappear into an even partial shade in the distance, not a moire screen.
const wiring=`
 varying vec2 opening;
 varying float isNet;
 uniform float twilight;
 float wire(float u,float width,float gradient){
  float h=abs(fract(u)-.5);
  return mix(whiteStripe(h,width,max(.001,gradient)),width,smoothstep(.42,1.15,gradient));
 }
`
const alpha=`
 vec2 wireCoord=mix(vec2(opening.x-opening.y,opening.y+opening.x)/.074,opening/.043,isNet);
 vec2 curve=fwidth(wireCoord);
 float thick=mix(.061,.068,isNet);
 float cutX=wire(wireCoord.x,thick,curve.x);
 float cutY=wire(wireCoord.y,thick,curve.y);
 diffuseColor.a=1.-(1.-cutX)*(1.-cutY);
 if(diffuseColor.a<.008)discard;
`
export function courseNoise(){
 const rand=dice(35858),pixels=new Uint8Array(256*256)
 for(let i=0;i<pixels.length;i++)pixels[i]=Math.min(255,Math.max(0,128+(rand()+rand()+rand()-1.5)*80))
 const map=new T.DataTexture(pixels,256,256,T.RedFormat)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 map.generateMipmaps=map.needsUpdate=true
 return map
}
function acrylic(){
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 const map=courseNoise()
 mat.customProgramCacheKey=()=> 'W53 · acrylic'
 mat.onBeforeCompile=s=>{
  s.uniforms.twilight=nightMix;s.uniforms.aggregate={value:map}
  s.vertexShader='varying vec2 hardcourt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhardcourt=position.xz;')
  s.fragmentShader=paint+s.fragmentShader.replace('#include <color_fragment>',coats).replace('#include <opaque_fragment>',glow)
 }
 mat.addEventListener('dispose',()=>map.dispose())
 return mat
}
export function chain(){
 const mat=new T.MeshBasicMaterial({color:0x132026,transparent:true,depthWrite:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 mat.customProgramCacheKey=()=> 'W53 · chain link and nets'
 mat.onBeforeCompile=s=>{
  s.uniforms.twilight=nightMix
  s.vertexShader='attribute float finishId;varying vec2 opening; varying float isNet;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n opening=uv; isNet=finishId;')
  s.fragmentShader=paint.slice(paint.indexOf('float whiteStripe'),paint.indexOf('const float across'))+wiring+s.fragmentShader
   .replace('#include <alphatest_fragment>',alpha)
 }
 return batch(T,mat)
}

const iron=0x263336,coal=0x172125,aluminum=0x97a4a8,white=0xf9fbf4

function tennisNet(f,wire,x){
 const cord=u=>.914+.156*(u/6.4)**2
 const u=-6.4
 for(const s of [-1,1]){
  const a=x+6.4*s
  f.lathe(a,0,[[.099,0],[.099,.037],[.058,.053],[.041,1.085],[.054,1.094],[.054,1.116],[.001,1.136]],iron,12)
  f.block(a+.06*s,.642,0,.076,.125,.086,aluminum)
  f.beam([a+.043*s,.686,0],[a+.043*s,1.064,0],.0062,white)
  f.beam([a+.13*s,.673,0],[a+.13*s,.569,0],.012,aluminum)
  f.beam([a+.13*s,.569,0],[a+.197*s,.569,0],.013,iron)
 }
 for(let j=0;j<16;j++){
  const a=u+j*.8,b=a+.8,y=cord(a),Y=cord(b)
  const A=x+a,R=x+b
  wire.poly([[A,.025,0],[R,.025,0],[R,Y,0],[A,y,0]],coal,1,[a,0,b,0,b,Y,a,y])
  f.beam([A,.029,0],[R,.029,0],.013,iron,4)
  f.beam([A,y-.008,0],[R,Y-.008,0],.012,white,5)
  f.beam([A,y-.055,.001],[R,Y-.055,.001],.0055,0xd2dad9,4)
  f.block(A+.4,(y+Y)*.5-.031,-.001,.802,.01,.019,white)
  for(const s of [-1,1]){
   const z=s*.007
   wire.tape.poly([[A,y-.057,z],[R,Y-.057,z],[R,Y,z],[A,y,z]],white)
  }
 }
 f.block(x,0,0,.047,.921,.031,white)
 f.block(x,.476,0,.056,.059,.037,aluminum)
}
function fence(B,wire,corners,behind=false){
 const nearEnd=(x,z)=>Math.abs(x)<5&&Math.abs(z)<6.27
 const metal=0x273033
 for(let k=0;k<corners.length;k++){
  const [x,z]=corners[k],[X,Z]=corners[(k+1)%corners.length]
  const w=Math.hypot(X-x,Z-z),count=Math.ceil(w/3.014)
  const u=(X-x)/w,v=(Z-z)/w,f=B.frame(x,z,u,v)
  const tall=behind?3.68:3.057
  const height=a=>nearEnd(x+a*u,z+a*v)?1.17:tall
  const gap=a=>Math.abs(x+a*u)<5&&Math.abs(z+a*v-9.2)<.9
  for(let i=0;i<count;i++){
   const l=i*w/count,r=(i+1)*w/count
   const a=(l+r)*.5,h=height(a),b=height(l-w/count*.5)
   const post=Math.max(h,b)
   f.beam([l,-.053,0],[l,post+.041,0],i?.032:.055,iron,7)
   f.block(l,post+.016,0,.082,.049,.082,metal)
   const gate=gap(a)
   for(const y of [.093,h])f.beam([l,y,0],[r,y,0],.026,metal,6)
   if(h>1.8&&!gate)f.beam([l,h*.5,0],[r,h*.5,0],.016,metal,5)
   if(gate){
    for(const e of [l+.088,r-.088,a-.022,a+.022])f.beam([e,.078,0],[e,h,0],.023,metal,6)
    f.block(a-.031,1.06,0,.11,.25,.125,aluminum)
    f.block(a+.052,1.011,0,.14,.04,.156,aluminum)
   }
   const xx=x+a*u,zz=z+a*v
   const wind=(!behind&&Math.abs(zz)>16.1&&Math.abs(xx)>15.6)||(Math.abs(xx)>94.4&&!behind)
   if(wind){
    // Windscreens sit just inside the mesh. Rolled edge, corner ties and
    // regularly spaced grommets keep long runs from becoming blank walls.
    const d=u*zz-v*xx>0?-.041:.041
    for(let j=0;j<5;j++){
     const q=l+(r-l)*j/5,t=l+(r-l)*(j+1)/5
     const val=k=>.86+Math.sin(k*4.16+i*23)*.136
     const A=f.p(q,.239+.021*val(q),d),C=f.p(t,.237+.021*val(t),d)
     const D=f.p(t,h-.169,d),E=f.p(q,h-.169,d)
     B.poly([A,C,D,E],0x233031,4,[0,0,.37,0,.37,1.76,0,1.76],[.6*val(q),.6*val(t),val(t),val(q)])
     for(const y of [.296,h-.222])f.block(q,y,d*1.3,.021,.027,.009,0x899493)
    }
    f.block(a,h-.181,d,r-l,.02,.016,coal)
    f.block(a,.236,d,r-l,.021,.016,coal)
   }else wire.poly([f.p(l,.078,0),f.p(r,.078,0),f.p(r,h,0),f.p(l,h,0)],metal,0,[l,.078,r,.078,r,h,l,h])
  }
 }
}

export function courtside(group,B,other=[]){
 const paint=batch(T,acrylic()),wire=chain(),f=B.frame(0,0)
 wire.tape=B
 for(const p of banks){
  const faces=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const face of faces)paint.poly(face.map(j=>[p[j][0],0,p[j][1]]),white)
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],w=Math.hypot(X-x,Z-z)
   B.poly([[x,-.55,z],[X,-.55,Z],[X,0,Z],[x,0,z]],0x838884,4,[0,0,w/2.4,0,w/2.4,.25,0,.25])
  }
  fence(B,wire,p)
 }
 for(const x of courts)tennisNet(f,wire,x)
 for(const p of other)fence(B,wire,p,true)
 const deck=paint.mesh('W53 · twelve blue hardcourts'),nets=wire.mesh('W53 · chain link and 43 mm net cord')
 nets.renderOrder=2;nets.receiveShadow=nets.castShadow=deck.castShadow=false
 group.add(deck,nets)
}
