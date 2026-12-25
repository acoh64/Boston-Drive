import * as T from 'three'
import {staticTexture} from '../../../staticBuffers.js'
import {nightMix} from '../../../nightState.js'
import {air} from '../../../atmosphere.js'

export const sticker={1:'#fffbed',3:'#ff762d',5:'#ffdc27'}
export const soot='#221e21'
const lime=`
float lotSalt(vec2 v){
 vec3 a=fract(vec3(v.xyx)*vec3(.1248,.09367,.148));
 a+=dot(a,a.yzx+29.61);
 return fract((a.x+a.z)*a.y);
}
float lotGrain(vec2 u){
 vec2 p=floor(u),f=fract(u);
 f=f*f*(3.-2.*f);
 vec2 mixed=mix(vec2(lotSalt(p),lotSalt(p+vec2(0.,1.))),
                vec2(lotSalt(p+vec2(1.,0.)),lotSalt(p+1.)),f.x);
 return mix(mixed.x,mixed.y,f.y)-.5;
}
`
const patina=`
 vec2 wall=vec2(abs(lp.x-12.54+.038*lp.z)<.015?lp.z:lp.x,lp.y);
 float grain=(lotSalt(floor(wall*176.))-.5)*(1.-smoothstep(.007,.048,length(fwidth(wall))));
 float splash=lotGrain(wall*vec2(1.13,.65));
 float run=lotGrain(wall*vec2(5.33,.29));
 float stain=splash*.27+run*.255;
 float limewash=.63*smoothstep(.034,.31,stain+.11*lotGrain(wall*7.2));
 outgoingLight*=1.+stain+grain*.22;
 outgoingLight=mix(outgoingLight,outgoingLight*vec3(.75,1.3,1.72)+vec3(.12,.115,.093)*(1.-.85*lotNight),limewash);
`
export function sheet(w,h,paint,repeating=false){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 if(repeating)map.wrapS=map.wrapT=T.RepeatWrapping
 return staticTexture(map)
}

// Amber pools are tied to the six fixtures over the wall stacks and
// the smaller one over the gate. No new scene lights or shadow maps.
export function lamplight(mat,kind='wall'){
 const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>key+'|brattle-yard-'+kind
 mat.onBeforeCompile=function(s,r){
  previous.call(this,s,r)
  s.uniforms.lotNight=nightMix
  s.uniforms.lotSnow=air.bdSnow
  s.uniforms.lotRain=air.bdRain
  const vars='varying vec4 lotPoint;\n'
  s.vertexShader=vars+(kind==='steel'?'attribute float finishId;\n':'')+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   lotPoint=vec4(position,${kind==='steel'?'step(15.,finishId)':'0.'});
   #ifdef USE_INSTANCING
    lotPoint.xyz=(instanceMatrix*vec4(position,1.)).xyz;
   #endif
  `)
  s.fragmentShader=vars+(kind==='brick'?lime:'')+'uniform float lotNight,lotSnow,lotRain;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 lp=lotPoint.xyz;
   float crossLane=lp.x+.0365*lp.z-9.;
   float distanceAlong=clamp(floor((-lp.z-.4)/6.),0.,2.)*6.+3.4;
   vec3 gap=vec3(abs(crossLane)-3.,lp.y-2.36,lp.z+distanceAlong);
   float terrace=1./(1.+dot(gap,gap)*.32);
   vec3 gate=lp-vec3(9.55,3.25,-18.85);
   float cone=terrace+1./(1.+dot(gate,gate)*.58);
   float surround=smoothstep(.25,4.3,-lp.z)*(1.-smoothstep(4.8,12.,lp.y));
   outgoingLight*=1.-.21*surround;
   vec3 amber=vec3(1.,.667,.39);
   float underAwning=1.-.54*smoothstep(2.43,3.19,lp.y);
   outgoingLight+=diffuseColor.rgb*(.067+(.032+lotNight*.722)*cone*underAwning*amber);
   outgoingLight+=lotPoint.w*amber*(.41+lotNight*1.22);
   ${kind==='brick'?patina:''}
   ${kind==='asphalt'?`
    float path=abs(crossLane)+.043*sin(lp.z*9.)+.1*sin(lp.z*2.3)+diffuseColor.r;
    float melt=.18+.68*smoothstep(.31,1.77,path);
    outgoingLight=mix(outgoingLight,outgoingLight*2.1+vec3(.27,.3,.34)*(1.-lotNight*.73),lotSnow*melt);
    outgoingLight*=1.-lotRain*.142;
    outgoingLight+=lotRain*terrace*.064*amber*smoothstep(.046,.18,diffuseColor.r);
   `:''}
   #include <opaque_fragment>
  `)
 }
 return mat
}
export function lit(map,kind){
 return lamplight(new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true}),kind)
}
