import * as T from 'three'
import {air} from '../atmosphere.js'
import {nightMix} from '../nightState.js'
import {chaseCone} from '../chase.js'
import {arborAtlas} from './foliage.js'
import {species} from './species.js'

function palette(){
 const data=new Uint8Array(4*8*32)
 for(const row of species){
  const colors=[row.spring,row.summer,row.gold,row.late,row.bark,row.blossom||row.spring]
  for(let j=0;j<colors.length;j++){
   const color=colors[j],k=4*(row.id*8+j)
   data[k]=(color>>16)&255;data[k+1]=(color>>8)&255;data[k+2]=color&255
   data[k+3]=row.blossom?255:0
  }
 }
 const tex=new T.DataTexture(data,8,32)
 tex.colorSpace=T.SRGBColorSpace
 tex.needsUpdate=true
 return tex
}
const treeInput=`
attribute vec4 bough;
attribute vec2 speck;
attribute vec4 habit;
attribute vec4 pruning;
uniform float bdTime,bdSeason,bdSnow;
uniform vec2 bdWind;
uniform sampler2D arbPalette;
varying vec4 plantTint;
varying vec2 growth;
vec4 treeHue(float i){
 return texture2D(arbPalette,vec2((i+.5)/8.,(habit.x+.5)/32.));
}
`
const treeUV=`
 #include <uv_vertex>
 float family=habit.x;
 float seed=habit.y;
 float wood=bough.w;
 float needles=step(15.5,family)*step(family,17.5);
 float winter=step(2.5,bdSeason);
 float flower=fract(seed*61.971+speck.x*1.684);
 float sunlit=smoothstep(3.,10.,position.y);
 growth=vec2(sunlit,wood);
 if(wood>.5){
  float k=abs(family-14.)<.4?3.:(abs(family-7.)<.4?2.:mod(family,2.));
  vMapUv=(vec2(k,0.)+vec2(.05,.1)+fract(uv*vec2(1.,.637))*vec2(.9,.8))*.25;
  plantTint=vec4(treeHue(4.).rgb*speck.x*1.23,1.);
 }else{
  vec2 tile=vec2(mod(speck.y,4.),3.-floor(speck.y/4.));
  vMapUv=(tile+mix(vec2(.013),vec2(.987),uv))*.25;
  vec3 tint;
  if(bdSeason<.5){
   vec4 bloom=treeHue(5.);
   tint=mix(treeHue(0.).rgb,bloom.rgb,bloom.a*(.56+.44*flower));
  }else if(bdSeason<1.5)tint=treeHue(1.).rgb;
  else if(bdSeason<2.5){
   float turn=smoothstep(.024,.519,seed+.156*sunlit+.163*speck.x-.119);
   vec3 deep=mix(treeHue(2.).rgb,treeHue(3.).rgb,smoothstep(.396,1.,seed+.196*(speck.x-1.)));
   tint=mix(treeHue(1.).rgb,deep,turn);
  }else tint=treeHue(2.).rgb;
  tint*=vec3(.839+seed*.279,.895+seed*.139,.945+seed*.135);
  tint*=speck.x*1.246;
  if(needles>.5)tint=mix(tint,vec3(.84,.878,.901),bdSnow*smoothstep(-.35,.78,normal.y)*.918);
  plantTint=vec4(tint,0.);
 }
`
const growthVertex=`
 #include <begin_vertex>
 // Vary trunk caliper independently of height and crown diameter.
 transformed+=bough.xyz*(habit.z-1.);
 float swayBias=17.136*seed;
 float high=smoothstep(.561,6.633,position.y);
 vec2 drift=vec2(cos(swayBias),sin(swayBias));
 transformed.xz+=high*(.328*drift+vec2(sin(position.y*1.296+seed*15.),cos(position.y*1.931+seed*26.18))*.136);
 transformed.y+=high*dot(position.xz,drift)*.148;
 transformed.y+=habit.w*max(0.,min(.344*(position.y-.243),.153*(9.831-position.y)));
 // Shape the lower branches up and away from the nearest signal or lamp.
 // Pass one local clipping direction and keep the trunk where it was.
 if(pruning.w>0.){
  float front=dot(transformed.xz,pruning.xy);
  float y=(transformed.y-pruning.z)*instanceMatrix[1].y;
  float side=(transformed.x*pruning.y-transformed.z*pruning.x)*length(instanceMatrix[0].xz);
  float trim=(1.-smoothstep(1.651,3.366,abs(y)))*(1.-smoothstep(1.837,3.377,abs(side)));
  float retreat=max(0.,front-pruning.w)*trim;
  transformed.xz-=pruning.xy*retreat;
  transformed.y+=.116*retreat;
 }
 float t=dot(instanceMatrix[3].xz,vec2(.122,.046))+.19*position.y;
 float flutter=sin(1.59*bdTime+t)+.369*sin(bdTime*2.918+t*3.81);
 float flex=pow(max(position.y*.1,0.),2.)*.058;
 float inv=1./max(.041,dot(instanceMatrix[0].xz,instanceMatrix[0].xz));
 vec2 sway=bdWind*mat2(instanceMatrix[0].xz,instanceMatrix[2].xz)*inv;
 transformed.xz+=sway*flutter*flex;
 if(wood<.5){
  float ripple=bdTime*4.771+dot(position,vec3(2.67,1.725,1.373));
  transformed.y+=sin(ripple)*(.028+.01*length(bdWind))*sunlit;
  transformed.xz+=sway*cos(ripple)*.014*sunlit;
  if(winter>.5&&needles<.5)transformed=vec3(0.);
 }
`
const treeFragment=`
 varying vec4 plantTint;
 varying vec2 growth;
 uniform vec4 chaseCone;
 uniform float arbNight,bdRain,bdSnow;
 uniform vec3 bdSun;
`
const treePigment=`
 #include <color_fragment>
 if(chaseCone.w>0.&&vViewPosition.z<chaseCone.w&&growth.y<.5&&distance(cameraPosition,chaseCone.xyz)<.026){
  vec2 center=vViewPosition.xy-vec2(0.,.108*vViewPosition.z);
  if(length(center*vec2(.88,1.))<.49+.157*vViewPosition.z)discard;
 }
 diffuseColor.rgb*=plantTint.rgb;
 if(growth.y>.5){
  vec2 barkUV=vec2(vUv.x,vUv.y*.464);
  barkUV=fract(barkUV);
  vec2 tap=vec2(floor(vMapUv.x*4.),0.)+vec2(.021)+.958*barkUV;
  vec3 bark=texture2D(map,tap*.25).rgb;
  diffuseColor.rgb=bark*plantTint.rgb*(1.-.39*bdRain);
 }else diffuseColor.rgb*=1.-.12*bdRain;
`
const normalLight=`
 #include <normal_fragment_begin>
 if(growth.y<.5)normal*=faceDirection;
`
const light=`
 if(growth.y<.5){
  // Light transmitted through the leaf faces accounts for most of
  // the color when driving toward a low sun.
  vec3 view=normalize(-vViewPosition)*mat3(viewMatrix);
  float back=pow(max(0.,dot(bdSun,view)),5.);
  float edge=1.-abs(dot(normal,normalize(vViewPosition)));
  outgoingLight+=diffuseColor.rgb*(.136+.441*back+.126*edge)*(1.-arbNight)*vec3(1.21,1.,.752);
 }else if(bdSnow>.01){
  float top=(normal*mat3(viewMatrix)).y;
  outgoingLight=mix(outgoingLight,(.76-.688*arbNight)*vec3(.749,.809,.884),bdSnow*smoothstep(.21,.86,top));
 }
 #include <opaque_fragment>
`
export function crowns(){
 const map=arborAtlas(),arbPalette={value:palette()}
 const mat=new T.MeshLambertMaterial({map,alphaTest:.317,side:T.DoubleSide})
 const depth=new T.MeshDepthMaterial({map,alphaTest:.331,side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
 for(const m of [mat,depth]){
  m.customProgramCacheKey=()=>m===mat?'tree foliage v1':'tree silhouettes v1'
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,air,{arbPalette,arbNight:nightMix,chaseCone})
   s.vertexShader=treeInput+s.vertexShader.replace('#include <uv_vertex>',treeUV)
    .replace('#include <begin_vertex>',growthVertex)
   if(m===depth)return
   s.fragmentShader=treeFragment+s.fragmentShader.replace('#include <color_fragment>',treePigment)
    .replace('#include <normal_fragment_begin>',normalLight)
    .replace('#include <opaque_fragment>',light)
  }
 }
 mat.defines={USE_UV:''}
 return {mat,depth,arbPalette}
}
